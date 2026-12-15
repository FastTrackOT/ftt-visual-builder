/* === Worker API & Static Asset Router == */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const jsonHeaders = { "Content-Type": "application/json" };

    // 1. Search Public AI & Bulk Visual Cache Strictly Filtered by Domain (recipe vs routine)
    if (url.pathname === "/api/cached-images" && request.method === "GET") {
      try {
        const q = (url.searchParams.get("q") || "").toLowerCase().trim();
        const reqType = url.searchParams.get("type") === "routine" ? "routine" : "recipe";
        const indexRaw = await env.FTT_STORE.get("img_index");
        const index = indexRaw ? JSON.parse(indexRaw) : [];

        const domainItems = index.filter(item => {
          const itemDomain = item.guideType || (String(item.key || "").startsWith("routine:") ? "routine" : "recipe");
          return itemDomain === reqType;
        });

        const matches = q
          ? domainItems.filter(item =>
              (item.prompt || "").toLowerCase().includes(q) ||
              (item.tags || "").toLowerCase().includes(q)
            )
          : domainItems.slice(0, 36);

        const results = await Promise.all(
          matches.slice(0, 24).map(async (meta) => {
            const dataUrl = await env.FTT_STORE.get(`img:${meta.key}`);
            return dataUrl ? { name: meta.prompt, url: dataUrl, guideType: reqType } : null;
          })
        );
        return new Response(JSON.stringify(results.filter(Boolean)), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify([]), { headers: jsonHeaders });
      }
    }

    // 2. Generate & Cache High-Contrast Image-Only Visual (Strictly Domain-Isolated)
    if (url.pathname === "/api/generate-image" && request.method === "POST") {
      try {
        const body = await request.json();
        const rawPrompt = String(body.prompt || "").trim().slice(0, 180);
        const context = body.context === "step" ? "step" : "item";
        const guideType = body.guideType === "routine" ? "routine" : "recipe";

        if (!rawPrompt) {
          return new Response(JSON.stringify({ error: "Please enter a description." }), { status: 400, headers: jsonHeaders });
        }

        const cacheKey = `${guideType}:${context}:${rawPrompt.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
        const cached = await env.FTT_STORE.get(`img:${cacheKey}`);
        if (cached) {
          return new Response(JSON.stringify({ image: cached, cached: true }), { headers: jsonHeaders });
        }

        const framing = context === "step"
          ? "Wide angle full scene with generous empty margin around all edges so nothing is cropped, zoomed out view"
          : "Centered single object with wide padding around all edges, zoomed out isolated subject";

        const domainGuard = guideType === "routine"
          ? "Everyday personal care, hygiene, or home daily living routine scene. Never include kitchen appliances, microwaves, ovens, oven mitts, food, or cooking utensils."
          : "Home kitchen cooking or food preparation scene.";

        const styledPrompt = `Wordless visual-only illustration, completely blank surfaces with zero writing, simple high-contrast flat cartoon art with bold dark outlines on a solid soft light background (#EDF8F7). ${domainGuard} ${framing}. Subject: ${rawPrompt}.`;

        const styleRefsRaw = await env.FTT_STORE.get("style_refs");
        const styleRefs = styleRefsRaw ? JSON.parse(styleRefsRaw) : [];

        let base64Image = null;

        if (styleRefs.length > 0) {
          try {
            const refPayload = {
              prompt: `Match the exact flat cartoon line weight, color palette, and illustration style of the reference images. ${styledPrompt}`
            };
            styleRefs.slice(0, 3).forEach((dataUrl, idx) => {
              refPayload[`input_image_${idx}`] = dataUrl.replace(/^data:image\/\w+;base64,/, "");
            });
            const flux2Res = await env.AI.run("@cf/black-forest-labs/flux-2-klein-4b", refPayload);
            base64Image = flux2Res?.image || null;
          } catch (styleErr) {
            base64Image = null;
          }
        }

        if (!base64Image) {
          const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
            prompt: styledPrompt,
            steps: 6
          });
          base64Image = aiResult?.image;
        }

        if (!base64Image) throw new Error("No image returned from AI.");

        const dataUrl = `data:image/jpeg;base64,${base64Image}`;
        await env.FTT_STORE.put(`img:${cacheKey}`, dataUrl);

        const indexRaw = await env.FTT_STORE.get("img_index");
        const index = indexRaw ? JSON.parse(indexRaw) : [];
        if (!index.some(i => i.key === cacheKey)) {
          index.unshift({ key: cacheKey, prompt: rawPrompt, context, guideType, createdAt: Date.now() });
          await env.FTT_STORE.put("img_index", JSON.stringify(index.slice(0, 600)));
        }

        return new Response(JSON.stringify({ image: dataUrl, cached: false }), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || "Could not create visual." }), { status: 500, headers: jsonHeaders });
      }
    }

    // 3. AI Full Recipe or Visual Story Generator
    if (url.pathname === "/api/generate-guide" && request.method === "POST") {
      try {
        const body = await request.json();
        const details = String(body.details || "").trim().slice(0, 8000);
        const type = body.type === "routine" ? "routine" : "recipe";

        if (!details) {
          return new Response(JSON.stringify({ error: "Please write some details first." }), { status: 400, headers: jsonHeaders });
        }

        const validCategories = type === "routine"
          ? ["Morning Routine", "Evening Routine", "Self-Care", "Community / Work"]
          : ["Breakfast", "Lunch", "Dinner", "Snacks"];

        const atomicRules = `CRITICAL TASK-ANALYSIS RULES:
1. If the user provides specific steps or detailed instructions, preserve EVERY single step they wrote in order—never skip, merge, or summarize away their steps.
2. Break every compound instruction into atomic, literal SINGLE-ACTION micro-steps (maximum 10 words per step). Never combine two actions with "and" or "then". For example, instead of "Turn on shower, check water, and get in", output separate steps: "Turn on the shower tap.", "Check the water temperature with your hand.", "Step into the shower.", "Put soap onto your hands."
3. Write in calm, clear Australian English (e.g. bench, frying pan, baking tray, capsicum, mince, tomato sauce).
4. For each step, provide a simple 2-to-3-word concrete visual search tag in "imageKeyword" describing only the key object or action (e.g. "shower tap", "soap hands", "towel dry", "frying pan").
5. Include a short calm safety or sensory reminder in "warning" only when genuinely helpful (otherwise "").
6. Set "timerSeconds" to a realistic integer number of seconds if waiting or timing is involved (otherwise 0).`;

        const systemPrompt = type === "routine"
          ? `You are an Australian Occupational Therapist creating an accessible step-by-step visual story. ${atomicRules} Keep "ingredients" and "tools" as empty arrays [].`
          : `You are an Australian Occupational Therapist creating an accessible step-by-step recipe. ${atomicRules} List every needed ingredient with clear quantities in "ingredients" and every kitchen item in "tools".`;

        const guideSchema = {
          type: "object",
          properties: {
            title: { type: "string" },
            category: { type: "string", enum: validCategories },
            difficulty: { type: "string", enum: ["Easy", "Medium", "More Steps"] },
            time: { type: "string" },
            desc: { type: "string" },
            ingredients: { type: "array", items: { type: "string" } },
            tools: { type: "array", items: { type: "string" } },
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  text: { type: "string" },
                  imageKeyword: { type: "string" },
                  warning: { type: "string" },
                  timerSeconds: { type: "integer" }
                },
                required: ["text", "imageKeyword", "warning", "timerSeconds"]
              }
            }
          },
          required: ["title", "category", "difficulty", "time", "desc", "ingredients", "tools", "steps"]
        };

        const llmRes = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: details }
          ],
          response_format: {
            type: "json_schema",
            json_schema: guideSchema
          },
          max_tokens: 3500
        });

        let parsed = llmRes?.response;
        if (typeof parsed === "string") {
          const cleaned = parsed.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
          const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
          if (!jsonMatch) throw new Error("AI response did not contain valid JSON.");
          parsed = JSON.parse(jsonMatch[0]);
        }

        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.steps) || !parsed.steps.length) {
          throw new Error("Could not structure guide.");
        }

        return new Response(JSON.stringify(parsed), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || "Could not build guide." }), { status: 500, headers: jsonHeaders });
      }
    }

    // 4. Admin Clear Image Cache
    if (url.pathname === "/api/admin/clear-cache" && request.method === "POST") {
      const { adminKey } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      const indexRaw = await env.FTT_STORE.get("img_index");
      const index = indexRaw ? JSON.parse(indexRaw) : [];
      for (const item of index) {
        if (item.key) await env.FTT_STORE.delete(`img:${item.key}`);
      }
      await env.FTT_STORE.put("img_index", "[]");
      return new Response(JSON.stringify({ status: "cleared", deleted: index.length }), { headers: jsonHeaders });
    }

    // 5. Admin Bulk Photo Upload (Strictly Tagged as recipe or routine) & Style Reference Management
    if (url.pathname === "/api/admin/bulk-images" && request.method === "POST") {
      const { adminKey, items, guideType } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      const domain = guideType === "routine" ? "routine" : "recipe";
      const indexRaw = await env.FTT_STORE.get("img_index");
      const index = indexRaw ? JSON.parse(indexRaw) : [];

      for (const item of (items || []).slice(0, 40)) {
        const label = String(item.name || "").trim().slice(0, 120);
        if (!label || !item.url) continue;
        const key = `${domain}:upload:${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
        await env.FTT_STORE.put(`img:${key}`, item.url);
        index.unshift({ key, prompt: label, context: "bulk", guideType: domain, createdAt: Date.now() });
      }

      await env.FTT_STORE.put("img_index", JSON.stringify(index.slice(0, 600)));
      return new Response(JSON.stringify({ status: "ok", totalCached: index.length }), { headers: jsonHeaders });
    }

    if (url.pathname === "/api/admin/style-refs" && request.method === "POST") {
      const { adminKey, action, images } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      if (action === "save") {
        await env.FTT_STORE.put("style_refs", JSON.stringify((images || []).slice(0, 3)));
      }
      const currentRaw = await env.FTT_STORE.get("style_refs");
      return new Response(currentRaw || "[]", { headers: jsonHeaders });
    }

    // 6. Save Updated Premade / Community Guides List in KV
    if (url.pathname === "/api/admin/save-guides" && request.method === "POST") {
      const { adminKey, guides } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      await env.FTT_STORE.put("approved_ideas", JSON.stringify(guides || []));
      return new Response(JSON.stringify({ status: "ok" }), { headers: jsonHeaders });
    }

    // 7. Admin Direct Publish / Upsert Single Guide
    if (url.pathname === "/api/admin/upsert-guide" && request.method === "POST") {
      const { adminKey, guide, previousId } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      if (!guide || !guide.title || !Array.isArray(guide.steps) || !guide.steps.length) {
        return new Response(JSON.stringify({ error: "Invalid guide data." }), { status: 400, headers: jsonHeaders });
      }

      delete guide._isPending;
      const targetId = previousId || guide.id || `community-${Date.now()}`;
      guide.id = targetId;

      const pendingRaw = await env.FTT_STORE.get("pending_ideas");
      const pending = pendingRaw ? JSON.parse(pendingRaw) : [];
      const filteredPending = pending.filter(item => item.id !== targetId && item.id !== previousId);
      await env.FTT_STORE.put("pending_ideas", JSON.stringify(filteredPending));

      const deletedRaw = await env.FTT_STORE.get("deleted_guides");
      const deletedIds = deletedRaw ? JSON.parse(deletedRaw) : [];
      if (deletedIds.includes(targetId)) {
        await env.FTT_STORE.put("deleted_guides", JSON.stringify(deletedIds.filter(x => x !== targetId)));
      }

      const approvedRaw = await env.FTT_STORE.get("approved_ideas");
      const approved = approvedRaw ? JSON.parse(approvedRaw) : [];
      const existingIdx = approved.findIndex(item => item.id === targetId || item.id === previousId);
      if (existingIdx >= 0) {
        approved[existingIdx] = guide;
      } else {
        approved.unshift(guide);
      }
      await env.FTT_STORE.put("approved_ideas", JSON.stringify(approved));

      return new Response(JSON.stringify({ status: "published", guide }), { headers: jsonHeaders });
    }

    // 8. Admin Delete Guide
    if (url.pathname === "/api/admin/delete-guide" && request.method === "POST") {
      const { adminKey, id } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      if (!id) {
        return new Response(JSON.stringify({ error: "Missing guide ID." }), { status: 400, headers: jsonHeaders });
      }

      const pendingRaw = await env.FTT_STORE.get("pending_ideas");
      const pending = pendingRaw ? JSON.parse(pendingRaw) : [];
      await env.FTT_STORE.put("pending_ideas", JSON.stringify(pending.filter(item => item.id !== id)));

      const approvedRaw = await env.FTT_STORE.get("approved_ideas");
      const approved = approvedRaw ? JSON.parse(approvedRaw) : [];
      await env.FTT_STORE.put("approved_ideas", JSON.stringify(approved.filter(item => item.id !== id)));

      const deletedRaw = await env.FTT_STORE.get("deleted_guides");
      const deletedIds = deletedRaw ? JSON.parse(deletedRaw) : [];
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        await env.FTT_STORE.put("deleted_guides", JSON.stringify(deletedIds));
      }

      return new Response(JSON.stringify({ status: "deleted", id }), { headers: jsonHeaders });
    }

    // 9. Submit Guide Idea for Admin Approval (Public Users)
    if (url.pathname === "/api/submit-idea" && request.method === "POST") {
      try {
        const idea = await request.json();
        if (!idea || !idea.title || !Array.isArray(idea.steps) || !idea.steps.length) {
          return new Response(JSON.stringify({ error: "Please complete all required fields." }), { status: 400, headers: jsonHeaders });
        }
        const submissionId = `sub-${Date.now()}`;
        idea.id = submissionId;
        idea.submittedAt = new Date().toISOString();

        const pendingRaw = await env.FTT_STORE.get("pending_ideas");
        const pending = pendingRaw ? JSON.parse(pendingRaw) : [];
        pending.unshift(idea);
        await env.FTT_STORE.put("pending_ideas", JSON.stringify(pending.slice(0, 100)));

        return new Response(JSON.stringify({ status: "submitted", id: submissionId }), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Could not send idea." }), { status: 500, headers: jsonHeaders });
      }
    }

    // 10. Fetch Publicly Approved Guides & Deleted Built-in IDs
    if (url.pathname === "/api/approved-guides" && request.method === "GET") {
      try {
        const [approvedRaw, deletedRaw] = await Promise.all([
          env.FTT_STORE.get("approved_ideas"),
          env.FTT_STORE.get("deleted_guides")
        ]);
        return new Response(
          JSON.stringify({
            guides: approvedRaw ? JSON.parse(approvedRaw) : [],
            deletedIds: deletedRaw ? JSON.parse(deletedRaw) : []
          }),
          { headers: jsonHeaders }
        );
      } catch (err) {
        return new Response(JSON.stringify({ guides: [], deletedIds: [] }), { headers: jsonHeaders });
      }
    }

    // 11. Admin Moderation Endpoints
    if (url.pathname === "/api/admin/pending" && request.method === "POST") {
      const { adminKey } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      const pendingRaw = await env.FTT_STORE.get("pending_ideas");
      return new Response(pendingRaw || "[]", { headers: jsonHeaders });
    }

    if (url.pathname === "/api/admin/moderate" && request.method === "POST") {
      const { adminKey, id, action } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin password." }), { status: 401, headers: jsonHeaders });
      }
      const pendingRaw = await env.FTT_STORE.get("pending_ideas");
      const pending = pendingRaw ? JSON.parse(pendingRaw) : [];
      const target = pending.find(item => item.id === id);
      const remaining = pending.filter(item => item.id !== id);
      await env.FTT_STORE.put("pending_ideas", JSON.stringify(remaining));

      if (action === "approve" && target) {
        const approvedRaw = await env.FTT_STORE.get("approved_ideas");
        const approved = approvedRaw ? JSON.parse(approvedRaw) : [];
        target.id = `community-${Date.now()}`;
        approved.unshift(target);
        await env.FTT_STORE.put("approved_ideas", JSON.stringify(approved));
      }

      return new Response(JSON.stringify({ status: "ok" }), { headers: jsonHeaders });
    }

    return env.ASSETS.fetch(request);
  }
};

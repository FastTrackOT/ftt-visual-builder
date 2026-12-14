/* === Worker API & Static Asset Router == */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const jsonHeaders = { "Content-Type": "application/json" };

    // 1. Search Public AI & Bulk Visual Cache by Description
    if (url.pathname === "/api/cached-images" && request.method === "GET") {
      try {
        const q = (url.searchParams.get("q") || "").toLowerCase().trim();
        const indexRaw = await env.FTT_STORE.get("img_index");
        const index = indexRaw ? JSON.parse(indexRaw) : [];
        const matches = q
          ? index.filter(item =>
              (item.prompt || "").toLowerCase().includes(q) ||
              (item.tags || "").toLowerCase().includes(q)
            )
          : index.slice(0, 36);

        const results = await Promise.all(
          matches.slice(0, 24).map(async (meta) => {
            const dataUrl = await env.FTT_STORE.get(`img:${meta.key}`);
            return dataUrl ? { name: meta.prompt, url: dataUrl } : null;
          })
        );
        return new Response(JSON.stringify(results.filter(Boolean)), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify([]), { headers: jsonHeaders });
      }
    }

    // 2. Generate & Cache High-Contrast Flat Cartoon Visual (With Optional Style References)
    if (url.pathname === "/api/generate-image" && request.method === "POST") {
      try {
        const body = await request.json();
        const rawPrompt = String(body.prompt || "").trim().slice(0, 140);
        const context = body.context === "step" ? "step" : "item";

        if (!rawPrompt) {
          return new Response(JSON.stringify({ error: "Please enter a description." }), { status: 400, headers: jsonHeaders });
        }

        const cacheKey = `${context}:${rawPrompt.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
        const cached = await env.FTT_STORE.get(`img:${cacheKey}`);
        if (cached) {
          return new Response(JSON.stringify({ image: cached, cached: true }), { headers: jsonHeaders });
        }

        const framing = context === "step"
          ? "Wide medium shot showing the full scene with generous empty margin around all edges so nothing is cropped, landscape framing"
          : "Centered single object with wide padding around all edges, isolated subject";

        const styledPrompt = `${framing}. Simple clean flat cartoon vector illustration, bold dark outlines, high contrast colors on a solid soft light background (#EDF8F7), accessible visual support card style, no text, no letters, no watermark: ${rawPrompt}.`;

        // Check for admin-uploaded style reference images
        const styleRefsRaw = await env.FTT_STORE.get("style_refs");
        const styleRefs = styleRefsRaw ? JSON.parse(styleRefsRaw) : [];

        let base64Image = null;

        if (styleRefs.length > 0) {
          try {
            const refPayload = {
              prompt: `Match the exact flat cartoon line weight, color palette, and illustration style of the reference images. ${styledPrompt}`,
              width: context === "step" ? 768 : 512,
              height: 512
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
            width: context === "step" ? 768 : 512,
            height: 512,
            steps: 4
          });
          base64Image = aiResult?.image;
        }

        if (!base64Image) throw new Error("No image returned from AI.");

        const dataUrl = `data:image/jpeg;base64,${base64Image}`;
        await env.FTT_STORE.put(`img:${cacheKey}`, dataUrl);

        const indexRaw = await env.FTT_STORE.get("img_index");
        const index = indexRaw ? JSON.parse(indexRaw) : [];
        if (!index.some(i => i.key === cacheKey)) {
          index.unshift({ key: cacheKey, prompt: rawPrompt, context, createdAt: Date.now() });
          await env.FTT_STORE.put("img_index", JSON.stringify(index.slice(0, 600)));
        }

        return new Response(JSON.stringify({ image: dataUrl, cached: false }), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || "Could not create visual." }), { status: 500, headers: jsonHeaders });
      }
    }

    // 3. Admin Bulk Photo Upload & Style Reference Management
    if (url.pathname === "/api/admin/bulk-images" && request.method === "POST") {
      const { adminKey, items } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin passphrase." }), { status: 401, headers: jsonHeaders });
      }
      const indexRaw = await env.FTT_STORE.get("img_index");
      const index = indexRaw ? JSON.parse(indexRaw) : [];

      for (const item of (items || []).slice(0, 40)) {
        const label = String(item.name || "").trim().slice(0, 120);
        if (!label || !item.url) continue;
        const key = `upload:${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
        await env.FTT_STORE.put(`img:${key}`, item.url);
        index.unshift({ key, prompt: label, context: "bulk", createdAt: Date.now() });
      }

      await env.FTT_STORE.put("img_index", JSON.stringify(index.slice(0, 600)));
      return new Response(JSON.stringify({ status: "ok", totalCached: index.length }), { headers: jsonHeaders });
    }

    if (url.pathname === "/api/admin/style-refs" && request.method === "POST") {
      const { adminKey, action, images } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin passphrase." }), { status: 401, headers: jsonHeaders });
      }
      if (action === "save") {
        await env.FTT_STORE.put("style_refs", JSON.stringify((images || []).slice(0, 3)));
      }
      const currentRaw = await env.FTT_STORE.get("style_refs");
      return new Response(currentRaw || "[]", { headers: jsonHeaders });
    }

    // 4. Submit Guide Idea for Admin Approval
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

    // 5. Fetch Publicly Approved Community Guides
    if (url.pathname === "/api/approved-guides" && request.method === "GET") {
      try {
        const approvedRaw = await env.FTT_STORE.get("approved_ideas");
        return new Response(approvedRaw || "[]", { headers: jsonHeaders });
      } catch (err) {
        return new Response("[]", { headers: jsonHeaders });
      }
    }

    // 6. Admin Moderation Endpoints
    if (url.pathname === "/api/admin/pending" && request.method === "POST") {
      const { adminKey } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin passphrase." }), { status: 401, headers: jsonHeaders });
      }
      const pendingRaw = await env.FTT_STORE.get("pending_ideas");
      return new Response(pendingRaw || "[]", { headers: jsonHeaders });
    }

    if (url.pathname === "/api/admin/moderate" && request.method === "POST") {
      const { adminKey, id, action } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Incorrect admin passphrase." }), { status: 401, headers: jsonHeaders });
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

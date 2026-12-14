/* === Worker API & Static Asset Router == */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const jsonHeaders = { "Content-Type": "application/json" };

    // 1. Search Public AI Visual Cache
    if (url.pathname === "/api/cached-images" && request.method === "GET") {
      try {
        const q = (url.searchParams.get("q") || "").toLowerCase().trim();
        const indexRaw = await env.FTT_STORE.get("img_index");
        const index = indexRaw ? JSON.parse(indexRaw) : [];
        const matches = q
          ? index.filter(item => item.prompt.toLowerCase().includes(q))
          : index.slice(0, 30);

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

    // 2. Generate & Cache High-Contrast Flat Cartoon Visual
    if (url.pathname === "/api/generate-image" && request.method === "POST") {
      try {
        const body = await request.json();
        const rawPrompt = String(body.prompt || "").trim().slice(0, 120);
        const context = body.context === "step" || body.context === "cover" ? "step" : "item";

        if (!rawPrompt) {
          return new Response(JSON.stringify({ error: "Description is required." }), { status: 400, headers: jsonHeaders });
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

        const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt: styledPrompt,
          width: context === "step" ? 768 : 512,
          height: 512,
          steps: 4
        });

        const base64Image = aiResult?.image;
        if (!base64Image) throw new Error("No image returned from AI.");

        const dataUrl = `data:image/jpeg;base64,${base64Image}`;
        await env.FTT_STORE.put(`img:${cacheKey}`, dataUrl);

        const indexRaw = await env.FTT_STORE.get("img_index");
        const index = indexRaw ? JSON.parse(indexRaw) : [];
        if (!index.some(i => i.key === cacheKey)) {
          index.unshift({ key: cacheKey, prompt: rawPrompt, context, createdAt: Date.now() });
          await env.FTT_STORE.put("img_index", JSON.stringify(index.slice(0, 500)));
        }

        return new Response(JSON.stringify({ image: dataUrl, cached: false }), { headers: jsonHeaders });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || "AI generation failed." }), { status: 500, headers: jsonHeaders });
      }
    }

    // 3. Submit Guide Idea for Admin Approval (Write-Only for Public)
    if (url.pathname === "/api/submit-idea" && request.method === "POST") {
      try {
        const idea = await request.json();
        if (!idea || !idea.title || !Array.isArray(idea.steps) || !idea.steps.length) {
          return new Response(JSON.stringify({ error: "Invalid guide data." }), { status: 400, headers: jsonHeaders });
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
        return new Response(JSON.stringify({ error: "Could not submit idea." }), { status: 500, headers: jsonHeaders });
      }
    }

    // 4. Fetch Publicly Approved Community Guides
    if (url.pathname === "/api/approved-guides" && request.method === "GET") {
      try {
        const approvedRaw = await env.FTT_STORE.get("approved_ideas");
        return new Response(approvedRaw || "[]", { headers: jsonHeaders });
      } catch (err) {
        return new Response("[]", { headers: jsonHeaders });
      }
    }

    // 5. Admin Moderation Endpoints (Protected by ADMIN_KEY)
    if (url.pathname === "/api/admin/pending" && request.method === "POST") {
      const { adminKey } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Invalid admin passphrase." }), { status: 401, headers: jsonHeaders });
      }
      const pendingRaw = await env.FTT_STORE.get("pending_ideas");
      return new Response(pendingRaw || "[]", { headers: jsonHeaders });
    }

    if (url.pathname === "/api/admin/moderate" && request.method === "POST") {
      const { adminKey, id, action } = await request.json();
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return new Response(JSON.stringify({ error: "Invalid admin passphrase." }), { status: 401, headers: jsonHeaders });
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

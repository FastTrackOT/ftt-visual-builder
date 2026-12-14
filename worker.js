/* === Worker API & Static Asset Router == */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const jsonHeaders = { "Content-Type": "application/json" };

    // 1. Submit Guide Idea for Admin Approval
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

    // 2. Fetch Publicly Approved Community Guides
    if (url.pathname === "/api/approved-guides" && request.method === "GET") {
      try {
        const approvedRaw = await env.FTT_STORE.get("approved_ideas");
        return new Response(approvedRaw || "[]", { headers: jsonHeaders });
      } catch (err) {
        return new Response("[]", { headers: jsonHeaders });
      }
    }

    // 3. Admin Moderation Endpoints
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

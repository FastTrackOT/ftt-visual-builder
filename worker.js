export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle AI Visual Generation endpoint
    if (url.pathname === "/api/generate-image" && request.method === "POST") {
      try {
        const body = await request.json();
        const item = String(body.prompt || "").trim().slice(0, 140);
        if (!item) {
          return new Response(JSON.stringify({ error: "Prompt is required" }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }

        const styledPrompt = `Clean, high-clarity, friendly flat vector illustration on a soft solid light background of: ${item}. Accessible visual support card style, no text, centered subject, bright clear colors.`;

        const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt: styledPrompt,
          steps: 4
        });

        // Flux returns { image: "<base64>" }
        const base64Image = aiResult?.image;
        if (!base64Image) {
          throw new Error("No image returned from Workers AI");
        }

        return new Response(JSON.stringify({ image: `data:image/jpeg;base64,${base64Image}` }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || "AI generation failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // Serve static frontend files from ./public
    return env.ASSETS.fetch(request);
  }
};

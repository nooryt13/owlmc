const DEFAULT_PASSWORD = "owlmcteam@321#";

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;

    if (path === "/api/publish") {
      if (request.method !== "POST") return new Response("POST only", { status: 405 });
      if (!env.SITE) return new Response("KV binding SITE nahi mili", { status: 500 });
      const form = await request.formData();
      if (form.get("password") !== (env.PUBLISH_PASSWORD || DEFAULT_PASSWORD)) return new Response("Galat server password", { status: 401 });
      const file = form.get("html");
      const html = file && file.text ? await file.text() : "";
      if (!html.includes('id="owl-data"')) return new Response("HTML file sahi nahi hai", { status: 400 });
      const old = await env.SITE.get("index");
      if (old) await env.SITE.put("backup", old);
      await env.SITE.put("index", html);
      return new Response("OK");
    }

    if (env.SITE && (path === "/" || path === "/index.html")) {
      const saved = await env.SITE.get("index");
      if (saved) return new Response(saved, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
    }
    return env.ASSETS.fetch(request);
  }
};

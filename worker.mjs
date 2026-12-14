// Only a fixed collection of public assets. No upstream, authentication, storage or trading bindings.
const views = new Set(["/", "/trade", "/scalp", "/research", "/tech"]);
const assets = new Set(["/index.html", "/app.css", "/app.js", "/brand.svg", "/summary.js",
  "/study.js", "/study.css", "/trade.js", "/trade.css", "/catalog.js", "/tech.js"]);
export const security = {
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cache-Control": "no-cache, must-revalidate"
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!["GET","HEAD"].includes(request.method))
      return new Response(null, {status:405,headers:{...security, Allow:"GET, HEAD"}});
    const path = url.pathname.replace(/\/$/, "") || "/";
    if (!views.has(path) && !assets.has(path))
      return new Response("Not found", {status:404,headers:security});
    url.pathname = views.has(path) ? "/index.html" : path;
    url.search = "";
    const asset = await env.ASSETS.fetch(new Request(url, {method:request.method}));
    const headers = new Headers(asset.headers);
    for (const [key,value] of Object.entries(security)) headers.set(key,value);
    return new Response(request.method === "HEAD" ? null : asset.body, {status:asset.status, headers});
  }
};

// Keeps the app shell on the phone (the models are kept in IndexedDB by app.js) and adds the COOP / COEP headers that
// WebAssembly threads need and GitHub Pages can't send.
const CACHE = "translate-v8";
const CORE = ["./", "app.js", "asr.js", "segment.js", "gain.js", "manifest.webmanifest", "icon.png", "vendor/tinyasr-threads.js", "vendor/tinyasr-helper.js",
  "vendor/tinyasr.wasm", "vendor/tinyasr-relaxed.wasm", "vendor/tinyasr-mt.wasm", "vendor/tinyasr-mt-relaxed.wasm",
  "mt.js", "vendor/bergamot-translator-worker.js", "vendor/bergamot-translator-worker.wasm", "vendor/bergamot-b.js", "vendor/bergamot-b.wasm"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("translate-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
function isolate(res) {
  if (!res || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const key = e.request.mode === "navigate" ? new URL("./", self.registration.scope).href : url.href;
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) return isolate(hit);
    try { return isolate(await fetch(e.request)); } catch { return new Response("offline", { status: 503 }); }
  })());
});

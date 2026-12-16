// v10: online, always fetch fresh files so the page and the game code match; offline, use the saved copies.
const CACHE = "robot-v13";
const CORE = ["./", "index.html", "game.js?v=13", "manifest.webmanifest", "icon.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("robot-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url); if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const key = e.request.mode === "navigate" ? new URL("./", self.registration.scope).href : url.href;
    try {
      const r = await fetch(url.href, { cache: "no-cache" });
      if (r.ok) { c.put(key, r.clone()); return r; }
      throw new Error("bad status");
    } catch (err) {
      return (await c.match(key)) || (await c.match(key, { ignoreSearch: true })) || new Response("offline", { status: 503 });
    }
  })());
});

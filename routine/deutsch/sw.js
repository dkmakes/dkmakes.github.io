// German section of the routine. Pages: newest first, saved copy when offline. Sound: saved copy first.
const CORE = "a1-core-1", AUDIO = "a1-audio-1";
const FILES = ["./", "index.html", "app.js", "days.js", "files.js", "qrcode.js", "icon.png", "icon.svg", "manifest.webmanifest", "listen/", "listen/index.html", "listen/app.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CORE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
// drop the caches of the old phrase app (de1-) and of dkmakes.com/german (deutsch-a1-)
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^(de1-|deutsch-a1-)/.test(x) || (/^a1-/.test(x) && x !== CORE && x !== AUDIO)).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const key = u.origin + u.pathname;
  if (u.pathname.endsWith(".mp3")) return e.respondWith(caches.open(AUDIO).then(async (c) => { const hit = await c.match(key); if (hit) return hit; const r = await fetch(e.request); if (r.status === 200) c.put(key, r.clone()); return r; }));
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CORE).then((x) => x.put(key, c))); } return r; }).catch(() => caches.open(CORE).then((c) => c.match(key)).then((r) => r || new Response("offline", { status: 503 }))));
});

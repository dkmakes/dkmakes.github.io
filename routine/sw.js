const CACHE = "routine-v3";
const CORE = ["./", "index.html", "app.js", "passages.js", "manifest.webmanifest", "icon.svg", "icon.png", "deutsch/data.js", "deutsch/files.js", "voice/10left.mp3", "voice/321.mp3", "voice/beep.mp3", "voice/done.mp3", "voice/legraises15.mp3", "voice/legraises20.mp3", "voice/legraises25.mp3", "voice/letsgo.mp3", "voice/press15.mp3", "voice/press20.mp3", "voice/press25.mp3", "voice/pullups15.mp3", "voice/pullups20.mp3", "voice/pullups25.mp3", "voice/pushups15.mp3", "voice/pushups20.mp3", "voice/pushups25.mp3", "voice/rest30.mp3", "voice/rest60.mp3", "voice/round1.mp3", "voice/round2.mp3", "voice/round3.mp3", "voice/squats20.mp3", "voice/squats30.mp3", "voice/squats50.mp3", "voice/stopped.mp3", "bible/b01.mp3", "bible/b02.mp3", "bible/b03.mp3", "bible/b04.mp3", "bible/b05.mp3", "bible/b06.mp3"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("routine-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Safari plays audio with Range requests: answer them from the cached file with a 206.
async function ranged(req, res) {
  const range = req.headers.get("range"); if (!range || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m && m[1] ? +m[1] : 0; let end = m && m[2] ? +m[2] : buf.byteLength - 1; end = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
    "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const key = e.request.mode === "navigate" && !url.pathname.includes("/deutsch/") ? new URL("./", self.registration.scope).href : url.href;
    let hit = (await c.match(key, { ignoreSearch: true })) || (await caches.match(url.href, { ignoreSearch: true }));
    if (hit && e.request.mode === "navigate") fetch(url.href).then((r) => { if (r.ok) c.put(key, r); }).catch(() => {});
    if (!hit) {
      try { const net = await fetch(url.href); if (net.ok && net.status === 200 && !url.pathname.includes("/deutsch/")) c.put(url.href, net.clone()); hit = net; }
      catch (err) { return new Response("offline", { status: 503 }); }
    }
    return url.pathname.endsWith(".mp3") ? ranged(e.request, hit) : hit;
  })());
});

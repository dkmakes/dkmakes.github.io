// v5: hard-sentence loop, square icon
const CACHE = "de1-v2";
const CORE = ["./", "index.html", "app.js", "data.js", "files.js", "manifest.webmanifest", "icon.svg", "icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Safari plays audio with Range requests: answer them from the cached file with a 206.
async function rangeResponse(req, res) {
  const range = req.headers.get("range"); if (!range) return res;
  const buf = await res.arrayBuffer(); const m = /bytes=(\d*)-(\d*)/.exec(range);
  let start = m && m[1] ? +m[1] : 0, end = m && m[2] ? +m[2] : buf.byteLength - 1; end = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "audio/mpeg", "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`,
    "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url); if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    let hit = await c.match(e.request.url, { ignoreSearch: true });
    if (!hit) {
      try {
        const net = await fetch(url.href);
        if (net.ok && net.status === 200) { c.put(e.request.url, net.clone()); }
        hit = net;
      } catch (err) { return new Response("offline", { status: 503 }); }
    }
    return url.pathname.endsWith(".mp3") ? rangeResponse(e.request, hit) : hit;
  })());
});

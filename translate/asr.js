// Recognition worker. Runs after vendor/tinyasr-threads.js in one blob: one model, one live session.
let x = null, M = 0, S = 0, LANG = "", WORDS = "";
let q = [], busy = false, base = 0, done = 0;   // base: samples heard before this session; done: samples recognised in all
const put = b => { const p = x.tinyasr_alloc(b.length); mem().set(b, p); return [p, b.length]; };
const free = ([p, n]) => x.tinyasr_dealloc(p, n);
function newSession() {
  const l = put(new TextEncoder().encode(LANG + "\0")), err = x.tinyasr_alloc(512);
  mem()[err] = 0;
  S = x.tinyasr_session_new(M, l[0], x.tinyasr_clock(), 1, 0, err, 512);
  const e = str(err); free(l); x.tinyasr_dealloc(err, 512);
  if (!S) throw new Error(e || "session");
  if (WORDS) { const w = put(new TextEncoder().encode(WORDS + "\0")); x.tinyasr_session_set_context(S, w[0], 0, 0, 0); free(w); }
  base = done;
}
function finish() {
  if (!S) return [];
  const ev = JSON.parse(str(x.tinyasr_session_finish(S)));
  x.tinyasr_session_free(S); S = 0;
  return ev;
}
const send = (ev, off) => postMessage({ type: "events", ev, base: off / 16000, done: done / 16000 });
function pump() {
  // everything waiting goes in together (at most 1 s), so a slow moment is caught up with fewer passes
  let n = 0, k = 0;
  while (k < q.length && n < 16000) n += q[k++].length;
  if (!n) { busy = false; return; }
  busy = true;
  const a = new Float32Array(n); let o = 0;
  for (const c of q.splice(0, k)) { a.set(c, o); o += c.length; }
  try {
    const p = x.tinyasr_alloc(n * 4);
    new Float32Array(MEM.buffer, p, n).set(a);
    const ev = JSON.parse(str(x.tinyasr_session_push(S, p, n)));
    x.tinyasr_dealloc(p, n * 4);
    done += n;
    send(ev, base);
    // a fresh session about every 10 minutes, at a moment when nothing is being said, keeps memory flat for hours
    const last = ev[ev.length - 1];
    if (done - base > 16000 * 600 && last && last.type === "partial" && !last.open.length && !last.tail.length) {
      const b = base; send(finish(), b); newSession();
    }
  } catch (e) { postMessage({ type: "error", text: String(e && e.message || e) }); }
  setTimeout(pump, 0);
}
onmessage = async ({ data: m }) => {
  try {
    if (m.type === "init") {
      x = await instantiate(m, "tinyasr");
      const a = put(new Uint8Array(m.model)), v = put(new Uint8Array(m.vad)), err = x.tinyasr_alloc(512);
      mem()[err] = 0;
      M = x.tinyasr_load(a[0], a[1], v[0], v[1], err, 512);
      const e = str(err); free(a); free(v); x.tinyasr_dealloc(err, 512);
      if (!M) throw new Error(e || "model");
      if (H) x.tinyasr_set_parallel_for(M, x.tinyasr_web_parallel_for(), 0, H + 1);
      LANG = m.lang;
      postMessage({ type: "ready", threads: H + 1 });
    } else if (m.type === "start") {
      finish(); q = []; done = 0; WORDS = m.words || ""; newSession();
    } else if (m.type === "audio") {
      if (S) { q.push(m.x); if (!busy) pump(); }
    } else if (m.type === "stop") {
      const wait = () => { if (busy) return setTimeout(wait, 20); const b = base; send(finish(), b); postMessage({ type: "stopped" }); };
      wait();
    }
  } catch (e) { postMessage({ type: "error", text: String(e && e.message || e), fatal: m.type === "init" }); }
};

"use strict";
const $ = id => document.getElementById(id);
const DIR = {
  enko: { from: "en", to: "ko", say: "ko-KR", name: "영어 → 한국어", asr: "en-ru-uk.tzf", mt: "model.enko.intgemm.alphas.bin", lex: "lex.50.50.enko.s2t.bin", vocabs: ["srcvocab.enko.spm", "trgvocab.enko.spm"] },
  koen: { from: "ko", to: "en", say: "en-US", name: "한국어 → 영어", asr: "ko.tzf", mt: "model.koen.intgemm.alphas.bin", lex: "lex.50.50.koen.s2t.bin", vocabs: ["vocab.koen.spm"] },
  // German has no translation engine on the phone: Gemini translates it directly, never through English, so it needs the internet
  deko: { from: "de", to: "ko", say: "ko-KR", name: "독일어 → 한국어", asr: "fr-de.tzf", net: true },
  kode: { from: "ko", to: "de", say: "de-DE", name: "한국어 → 독일어", asr: "ko.tzf", net: true }
};
const PAIR = { en: ["enko", "koen"], de: ["deko", "kode"] };
const needs = d => ["silero_vad.onnx", DIR[d].asr].concat(DIR[d].net ? [] : [DIR[d].mt, DIR[d].lex, ...DIR[d].vocabs]);
const SIZE = { "silero_vad.onnx": 1936861, "en-ru-uk.tzf": 33400935, "ko.tzf": 37771646, "fr-de.tzf": 32274593, "model.enko.intgemm.alphas.bin": 33695786, "lex.50.50.enko.s2t.bin": 3368988, "srcvocab.enko.spm": 404236, "trgvocab.enko.spm": 412353, "model.koen.intgemm.alphas.bin": 32118749, "lex.50.50.koen.s2t.bin": 4285458, "vocab.koen.spm": 701668 };
const TEST = new URLSearchParams(location.search);

/* storage: models, sessions, lines */
let dbp;
const db = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open("translate", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("models"); r.result.createObjectStore("sessions", { keyPath: "id" }); r.result.createObjectStore("lines", { keyPath: ["sid", "n"] }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function tx(store, mode, f) {
  const d = await db();
  return new Promise((ok, no) => { const t = d.transaction(store, mode), r = f(t.objectStore(store)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); });
}
const linesOf = sid => tx("lines", "readonly", s => s.getAll(IDBKeyRange.bound([sid, 0], [sid, Infinity])));

/* models */
async function missing() { const have = new Set(await tx("models", "readonly", s => s.getAllKeys())); return [...new Set(PAIR[pair].flatMap(needs))].filter(f => !have.has(f)); }
async function download() {
  $("dlb").hidden = true; $("dlp").hidden = false;
  const need = await missing(), total = need.reduce((a, f) => a + SIZE[f], 0); let got = 0;
  try {
    for (const f of need) {
      const r = await fetch("models/" + f + ".gz");
      if (!r.ok) throw new Error(r.status);
      const rd = r.body.getReader(), parts = []; let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; $("dlp").value = (got + n) / total; $("dln").textContent = `${Math.round((got + n) / 1e6)} / ${Math.round(total / 1e6)} MB · 이 화면을 켜 두세요`; }
      if (n !== SIZE[f]) throw new Error("size " + f);
      const buf = await new Blob(parts).arrayBuffer();
      await tx("models", "readwrite", s => s.put(buf, f));
      got += n;
    }
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) {
    $("dln").textContent = "받다가 끊겼습니다. 다시 누르면 이어서 받습니다. (" + e.message + ")";
    $("dlb").textContent = "이어서 받기"; $("dlb").hidden = false; return;
  }
  home();
}
async function model(f) {
  const buf = await tx("models", "readonly", s => s.get(f));
  if (!buf) throw new Error("모델이 없습니다: " + f);
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

/* engines */
const E = { dir: null, asr: null, mt: null, threads: 1 };
const text = u => fetch(u).then(r => r.text()), bytes = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); });
const pick = n => bytes(`vendor/${n}-relaxed.wasm`).catch(() => null).then(b => b && WebAssembly.validate(b) ? b : bytes(`vendor/${n}.wasm`));
function closeEngines() { E.asr?.terminate(); E.mt?.w.terminate(); E.asr = E.mt = E.dir = null; }
async function openAsr(d) {
  const want = self.crossOriginIsolated ? Math.max(1, Math.min(+TEST.get("threads") || 2, navigator.hardwareConcurrency || 1)) : 1;
  const [a, b, helper, wasm, mt, mdl, vad] = await Promise.all([text("vendor/tinyasr-threads.js"), text("asr.js"), text("vendor/tinyasr-helper.js"), pick("tinyasr"), want > 1 ? pick("tinyasr-mt") : null, model(DIR[d].asr), model("silero_vad.onnx")]);
  const u = URL.createObjectURL(new Blob([a, "\n", b], { type: "text/javascript" })), w = new Worker(u);
  await new Promise((ok, no) => {
    w.onerror = e => no(new Error(e.message || "recognition worker"));
    w.onmessage = ({ data }) => data.type === "ready" ? (E.threads = data.threads, ok()) : no(new Error(data.text));
    w.postMessage({ type: "init", wasm, mt, threads: want, helper, model: mdl, vad, lang: DIR[d].from }, [wasm, mdl, vad].concat(mt ? [mt] : []));
  });
  URL.revokeObjectURL(u);
  return w;
}
// Translation engine with a way back: if it fails, it is started again (the other build next) and the sentence is retried.
const KINDS = ["b", "a"];
let kindAt = 0, faults = [];
try { kindAt = +localStorage.getItem("translate.kind") || 0; } catch {}
async function openMt(d) {
  const D = DIR[d], kind = TEST.get("mt") || KINDS[kindAt % 2], w = new Worker("mt.js"), wait = {}; let id = 0;
  const fail = e => { for (const k in wait) { wait[k][1](e); delete wait[k]; } };
  w.onerror = e => { e.preventDefault?.(); fail(new Error(e.message || "worker stopped")); };
  w.onmessage = ({ data: m }) => { const p = wait[m.id]; delete wait[m.id]; if (p) m.error !== undefined ? p[1](new Error(m.error)) : p[0](m.out); };
  const call = (m, tr = [], ms = 30000) => new Promise((ok, no) => { m.id = ++id; wait[m.id] = [ok, no]; w.postMessage(m, tr); setTimeout(() => { if (wait[m.id]) { delete wait[m.id]; no(new Error("no answer")); } }, ms); });
  try {
    const [wasm, m, lex, ...vocabs] = await Promise.all([bytes(kind === "b" ? "vendor/bergamot-b.wasm" : "vendor/bergamot-translator-worker.wasm"), ...[D.mt, D.lex, ...D.vocabs].map(model)]);
    await call({ type: "init", kind, wasm, model: m, lex, vocabs, first: d === "enko" ? "Hello." : "안녕하세요." }, [wasm, m, lex, ...vocabs]);
  } catch (e) { w.terminate(); throw e; }
  return { w, kind, count: 0, run: async t => { const o = (await call({ type: "run", text: t })).trim(); if (!o) throw new Error("empty result"); return o; } };
}
async function toTarget(t) {
  for (let k = 0; k < 3; k++) {
    try {
      if (!E.mt) { const d = E.dir; E.mt = await openMt(d); }
      const o = await E.mt.run(t); E.mt.count++; return o;
    } catch (e) {
      const m = E.mt; E.mt = null; m?.w.terminate();
      faults.push(`엔진 ${m ? m.kind : KINDS[kindAt % 2]}, ${m ? m.count : 0}문장 뒤: ${e.message}`); if (faults.length > 20) faults.shift();
      if (!m || m.count < 30) { kindAt++; try { localStorage.setItem("translate.kind", kindAt % 2); } catch {} }
      stats();
    }
  }
  return "";
}
async function engines(d) {
  if (E.dir === d) return;
  closeEngines();
  const [asr, mt] = await Promise.allSettled([openAsr(d), DIR[d].net ? null : openMt(d)]);
  if (asr.status === "rejected" || mt.status === "rejected") {
    asr.value?.terminate(); mt.value?.w?.terminate();
    throw asr.reason || mt.reason;
  }
  E.asr = asr.value; E.mt = mt.value; E.dir = d;
}

/* AI translation (Gemini, through the vcall server). Only text is sent. Anything that goes wrong falls back to the phone's own engine. */
const API = /^(localhost|127\.)/.test(location.hostname) ? "http://127.0.0.1:8787" : "https://vcall.dkmakes-com.workers.dev";
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem("translate." + k); v === null ? localStorage.removeItem("translate." + k) : localStorage.setItem("translate." + k, v); } catch {} return null; };
const instead = () => R && DIR[R.dir].net ? "들은 글만 표시합니다." : "기기 번역으로 계속합니다.";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(Date.now());
const AI = {
  on: store("ai") !== "off", said: false, rest: 0, fails: 0, used: 0, n: 0, last: "",
  token() { const t = store("token"); return t && +t.split(".")[0] > Date.now() ? t : null; },
  spent: () => store("spent") === today(),
  ready() { return this.on && !!this.token() && !this.spent() && navigator.onLine !== false && performance.now() > this.rest; },
  async ask(text, to, before) {
    this.said = false;                                        // true: the server answered, but without a usable translation
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 3500);
    try {
      const r = await fetch(API + "/translate", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Authorization: "Bearer " + this.token() }, body: JSON.stringify({ text, from: R ? DIR[R.dir].from : undefined, to, before, words: store("words") || "", topic: store("topic") || "" }) });
      const d = await r.json().catch(() => ({}));
      this.said = r.status === 502 && !!d.detail && /source|empty/.test(d.detail);
      if (d.used !== undefined) this.used = d.used;
      if (r.ok && d.text) { this.fails = 0; this.n++; return d.text; }
      if (r.status === 429 && d.error === "daily_limit") { if (!this.spent()) { store("spent", today()); flash("오늘 AI 번역 3시간을 다 썼습니다. " + instead()); } return null; }
      if (r.status === 401) { store("token", null); flash("AI 번역 연결이 끝났습니다. " + instead()); return null; }
      if (r.status === 501) { this.rest = Infinity; this.last = "서버에 Gemini 키가 아직 없습니다"; return null; }
      throw new Error(`${r.status} ${d.error || ""} ${d.detail || ""}`);
    } catch (e) {
      this.last = e.name === "AbortError" ? "3.5초 안에 답이 없음" : e.message;
      if (++this.fails >= 3) { this.fails = 0; this.rest = performance.now() + 20000; }   // the network is struggling: leave it alone for a while
      return null;
    } finally { clearTimeout(timer); }
  }
};
// small spacing slips of the phone's engine
const tidy = t => t.replace(/([을를])(하|했|합|할|해)/g, "$1 $2").replace(/움이(됩|되|될)/g, "움이 $1").replace(/려고(하|했|합|할)/g, "려고 $1").replace(/수(있|없)/g, "수 $1").replace(/([가-힣])기(시작)/g, "$1기 $2");

/* microphone: the phone's own rate, resampled to 16 kHz in the worklet (after tinyasr's web demo) */
const PROC = `class P extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.t=0;this.p=0;this.q=0;this.o=[]}
process(i){const c=i[0][0];if(!c)return true;const r=this.r,n=c.length,x=new Float32Array(n);
for(let j=0;j<n;j++){const a=j>0?c[j-1]:this.p,b=c[j],d=j+1<n?c[j+1]:c[j];x[j]=r>=2?(a+b+d)/3:b}
let t=this.t;while(t<n-1){const k=Math.floor(t),f=t-k,a=k<0?this.q:x[k];this.o.push(a+(x[k+1]-a)*f);t+=r}
this.t=t-n;this.p=c[n-1];this.q=x[n-1];
if(this.o.length>=1600){const o=Float32Array.from(this.o);this.o=[];this.port.postMessage(o,[o.buffer])}return true}}
registerProcessor("p",P)`;
let pair = PAIR[store("pair")] ? store("pair") : "en";
let pctx = null, psrc = null;                               // plays samples on the start screen
let mic = null, micId = "", picked = false;                 // picked: the person chose a microphone in this session
const PHONE = /iphone|ipad|built-?in|macbook|내장/i;
// The phone's own microphone first: an earphone's is made for its wearer's voice, and using it turns the sound into call quality.
const nap = ms => new Promise(r => setTimeout(r, ms));
async function openMic(why = "시작") {
  await pctx?.close().catch(() => {}); pctx = null;           // the voice sample's own player must not share the phone's sound system with the microphone
  if (!picked && !micId) micId = store("phone") || "";
  try { await connectMic(); } catch (e) { if (picked || !micId || e.name === "NotAllowedError") throw e; micId = ""; store("phone", null); await connectMic(); }
  if (!picked && !PHONE.test(mic.label)) {
    const own = (await navigator.mediaDevices.enumerateDevices()).find(d => d.kind === "audioinput" && PHONE.test(d.label) && d.deviceId !== mic.id);
    if (own) {
      const was = micId; micId = own.deviceId;
      // let the phone finish changing its sound route before starting afresh
      await closeMic(); await nap(400);
      try { await connectMic(); } catch { micId = was; await connectMic(); }
    }
  }
  if (!picked && PHONE.test(mic.label) && mic.id) store("phone", micId = mic.id);
  jot(`마이크 열기(${why}): ${mic.label || "이름 없음"} · ${mic.ctx.sampleRate}Hz${mic.rate ? `, 마이크 ${mic.rate}Hz` : ""} · 이어폰 ${ear ? earName : "없음"}`);
}
// Order matters on the iPhone: first the sound processor with its module, then the microphone. The other way round Safari
// can garble the sound (WebKit bug 275801).
async function connectMic() {
  await closeMic();
  try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch {}
  const ctx = new AudioContext(); ctx.resume().catch(() => {});
  let stream;
  try {
    const u = URL.createObjectURL(new Blob([PROC], { type: "text/javascript" }));
    await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u);
    const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: true };
    if (micId) audio.deviceId = { exact: micId };
    stream = await navigator.mediaDevices.getUserMedia({ audio });
  } catch (e) { ctx.close().catch(() => {}); throw e; }
  const me = mic = { stream, ctx, at: performance.now(), t0: 0, n: 0, off: 0, speed: 0, gain: new Gain(), loud: [], top: [], hp: [0, 0, 0, 0] };
  const node = new AudioWorkletNode(ctx, "p");
  node.port.onmessage = ({ data }) => { if (mic === me) { meter(me, data); hear(me.gain.run(data)); } };
  me.src = ctx.createMediaStreamSource(stream); me.node = node; me.src.connect(node);
  if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {}), nap(1500)]);
  const tr = stream.getAudioTracks()[0];
  tr.onended = () => { if (mic === me) again("마이크 끊김"); };
  tr.onmute = () => setTimeout(() => { if (mic === me && tr.muted) again("마이크 막힘"); }, 600);
  const set = tr.getSettings?.() || {};
  me.label = tr.label; me.id = set.deviceId; me.rate = set.sampleRate;
  await devices();
}
function closeMic() { const m = mic; mic = null; if (!m) return; m.stream.getTracks().forEach(t => { t.onended = t.onmute = null; t.stop(); }); return m.ctx.close().catch(() => {}); }
// How the sound arrives: loudness, share above 4 kHz, and speed (sound received against the clock). A wrong speed means garbled sound.
function meter(m, x) {
  let e = 0, h = 0; const z = m.hp;
  for (const v of x) {
    e += v * v;
    let y = 0.29289 * (v - 2 * z[0] + z[1]) - 0.17157 * z[3]; // second-order high-pass, 4 kHz at 16 kHz
    z[1] = z[0]; z[0] = v; z[3] = z[2]; z[2] = y; h += y * y;
  }
  const db = a => 10 * Math.log10(a / x.length + 1e-10);
  m.loud.push(db(e)); m.top.push(db(h)); if (m.loud.length > 600) { m.loud.shift(); m.top.shift(); }
  const now = performance.now();
  if (!m.t0) { if (now - m.at > 800) m.t0 = now; return; }
  m.n += x.length; const t = now - m.t0;
  if (t < 5000) return;
  m.speed = m.n / 16 / t; m.t0 = now; m.n = 0;
  m.off = Math.abs(m.speed - 1) > 0.06 ? m.off + 1 : 0;
  if (m.off >= 2 && R?.live && !R.paused && R.fixes < 3) { m.off = 0; R.fixes++; again(`소리 속도 ${Math.round(m.speed * 100)}%`); }
}
function sound(m = mic) {
  if (!m?.loud.length) return "-";
  const a = m.loud.map((v, i) => [v, m.top[i]]).sort((p, q) => p[0] - q[0]), hi = a.slice(Math.floor(a.length * .8)), avg = (b, i) => b.reduce((p, q) => p + q[i], 0) / b.length;
  return `말소리 ${Math.round(avg(hi, 0))}dB · 바닥 ${Math.round(a[Math.floor(a.length * .1)][0])}dB · 고음 ${Math.round(avg(hi, 1) - avg(hi, 0))}dB · 속도 ${m.speed ? Math.round(m.speed * 100) + "%" : "-"} · 키움 +${Math.round(m.gain.db || 0)}dB`;
}
// a line in the record about the microphone, to compare good and bad runs
function jot(t) {
  if (!R) return;
  R.log.push(`[${hms(heardFor())}] ${t}`); if (R.log.length > 300) R.log.splice(20, 1);
  if (R.live) tx("sessions", "readwrite", s => s.put({ id: R.id, dir: R.dir, open: true, log: R.log })).catch(() => {});
}

/* earphones: speech only when one is confirmed */
const EAR = /airpods|buds|head(phone|set)|ear(phone|pods|piece)|beats|hands-?free|이어폰|에어팟|헤드폰|헤드셋|버즈/i, NOTEAR = /speaker|스피커|homepod|car\b|display|default|iphone|ipad|macbook|built-?in|내장|internal|기본|communications|^(microphone|마이크|mikrofon)\b|^마이크|(front|back|bottom|top) microphone/i;
let ear = false, earName = "", manual = false, known = {}, asking = "", lastSet = "";
try { known = JSON.parse(localStorage.getItem("translate.ears") || "{}"); } catch {}
async function devices() {
  const all = await navigator.mediaDevices.enumerateDevices(), ins = all.filter(d => d.kind === "audioinput");
  const names = [...new Set(all.filter(d => d.kind !== "videoinput" && d.label).map(d => d.label))];
  const set = names.slice().sort().join("|");
  if (lastSet && set !== lastSet) manual = false;              // something was plugged or unplugged: ask again
  lastSet = set;
  const hit = names.find(n => known[n] === true || (known[n] === undefined && EAR.test(n)));
  asking = hit ? "" : names.find(n => known[n] === undefined && !NOTEAR.test(n)) || "";
  const was = ear; ear = !!hit || manual; earName = hit || (manual ? "이어폰" : "");
  if (was && !ear) { Say.clear(); flash("이어폰이 빠져 자막만 표시합니다."); }
  const cur = mic?.label || "";
  $("mic").replaceChildren(...ins.map((d, i) => { const o = new Option(d.label || `마이크 ${i + 1}`, d.deviceId); o.selected = micId ? d.deviceId === micId : d.label === cur; return o; }));
  voiceBtn();
}
navigator.mediaDevices?.addEventListener?.("devicechange", () => { if (R) setTimeout(() => devices().catch(() => {}), 400); });

/* speech: made by Google Cloud and played as ordinary sound. The iPhone's own speech can't be used here: in Safari and
   Chrome it mutes the microphone (WebKit bug 218815). */
const Say = {
  q: [], cur: null, on: true, off: "", last: "",
  service() { return AI.on && !!AI.token() && !AI.spent() && navigator.onLine !== false && !this.off; },
  ok() { return this.on && ear && R && !R.paused && this.service(); },
  async fetch(text, to, rate) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 7000);
    try {
      const r = await fetch(API + "/say", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Authorization: "Bearer " + AI.token() }, body: JSON.stringify({ text, to, rate, voice: store("voice") || "Algieba" }) });
      if (r.ok) return await r.arrayBuffer();
      const d = await r.json().catch(() => ({}));
      if (r.status === 501) this.off = "음성 키가 아직 없습니다";
      else if (d.error === "monthly_limit") this.off = "이번 달 무료 음성을 다 썼습니다";
      else if (r.status === 404) this.off = "서버에 음성 기능이 없습니다";
      throw new Error(this.off || d.detail || d.error || String(r.status));
    } finally { clearTimeout(timer); }
  },
  add(l) {
    if (!this.ok() || !/[\p{L}\p{N}]/u.test(l.dst)) return;
    // the further behind, the faster (up to 1.3); more than three waiting: the oldest stay text only
    const ko = R.dir === "enko", wait = l.dst.length + this.q.reduce((a, b) => a + b.l.dst.length, 0), full = ko ? 45 : 110;
    const e = { l, rate: +Math.min(1.3, 1 + 0.3 * Math.max(0, wait - full) / (full * 2)).toFixed(2) };
    e.sound = this.fetch(l.dst, DIR[R.dir].to, e.rate).catch(err => { this.last = err.name === "AbortError" ? "음성이 늦음" : err.message; voiceBtn(); return null; });
    this.q.push(e); while (this.q.length > 3) this.q.shift();
    this.next();
  },
  async next() {
    if (this.cur || !this.q.length) return;
    const e = this.cur = this.q.shift(), l = e.l, ctx = mic?.ctx;
    const end = () => { if (this.cur !== e) return; clearTimeout(e.timer); this.cur = null; l.el.classList.remove("now"); this.next(); };
    try {
      const data = await e.sound;
      if (this.cur !== e) return;
      if (!data || !this.ok() || !ctx || mic?.ctx !== ctx) return end();
      const buf = await ctx.decodeAudioData(data);
      if (this.cur !== e || mic?.ctx !== ctx) return this.cur === e && end();
      const src = e.src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.onended = end; src.start();
      e.timer = setTimeout(end, buf.duration * 1000 + 1500);
      const d = performance.now() - l.heard; R.say.push(d); save(l, { say: Math.round(d) }); l.el.classList.add("now"); stats();
    } catch (err) { this.last = err.message; end(); }
  },
  clear() { this.q = []; const c = this.cur; this.cur = null; if (c) { clearTimeout(c.timer); c.l.el.classList.remove("now"); try { c.src?.stop(); } catch {} } }
};
function voiceBtn() {
  const b = $("voice"), on = Say.on && ear;
  if (ear && !Say.service()) { b.setAttribute("aria-pressed", false); b.textContent = "자막만 표시 중"; return; }
  b.setAttribute("aria-pressed", on); b.textContent = on ? "음성 켜짐" : ear ? "음성 꺼짐" : asking ? "이어폰 확인" : "자막만 표시 중";
}
$("voice").onclick = () => {
  if (ear && !Say.service()) { flash(Say.off || (!AI.on || !AI.token() ? "음성은 AI 번역을 켜야 나옵니다." : AI.spent() ? "오늘 3시간을 다 써서 음성도 쉽니다." : "인터넷이 없어 자막만 표시합니다.")); return; }
  if (ear) { Say.on = !Say.on; if (!Say.on) Say.clear(); voiceBtn(); return; }
  if (asking) {
    known[asking] = confirm(`'${asking}'이(가) 이어폰인가요?\n\n이어폰이면 확인을 누르세요. 스피커면 취소를 누르세요.`);
    try { localStorage.setItem("translate.ears", JSON.stringify(known)); } catch {}
  } else if (confirm("연결된 이어폰을 찾지 못했습니다.\n\n지금 이어폰을 끼고 있으면 확인을 누르세요. 스피커로 나오면 통역 소리를 다시 듣고 번역하게 됩니다.")) manual = true;
  Say.on = true; devices();
};

/* a running interpretation */
let R = null, lock = null, tick = 0, tape = null;
const two = n => String(n).padStart(2, "0"), hms = s => (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + two(Math.floor(s / 60) % 60) + ":" + two(Math.floor(s) % 60);
const heardFor = () => R.before + R.fed / 16000;
let flashT = 0;
function flash(t) { if (R?.paused) return; const m = $("msg"); m.textContent = t; m.hidden = false; clearTimeout(flashT); flashT = setTimeout(() => { if (!R?.paused) m.hidden = true; }, 5000); }
function hear(x) {
  if (tape) { tape.push(x); return; }
  if (!R || R.paused || !R.live || joining) return;
  R.fed += x.length; R.last = performance.now();
  // when sample k arrived: the earliest clock reading wins, so a late message doesn't shift the times
  const z = R.last - R.fed / 16; R.zero = R.zero === null ? z : Math.min(z, R.zero + 0.05);
  E.asr.postMessage({ type: "audio", x }, [x.buffer]);
}
async function begin(dir, old) {
  if (R || tape) return;
  if (DIR[dir].net && (!AI.on || !AI.token())) { $("aiE").textContent = "독일어는 AI 번역이 있어야 합니다. " + (AI.token() ? "위 스위치를 켜 주세요." : "vcall 비밀번호로 연결해 주세요."); if (!AI.token()) { $("login").hidden = false; $("pw").focus(); } $("ai").scrollIntoView({ block: "center" }); return; }
  picked = false; micId = ""; Say.off = Say.last = ""; Say.on = true;
  show("talk"); $("text").replaceChildren(); $("live").firstChild.textContent = ""; $("msg").hidden = true;
  const id = old?.id || Date.now();
  R = { id, dir, n: 0, before: 0, fed: 0, zero: null, last: performance.now(), paused: false, live: false, seg: new Segmenter({ lang: DIR[dir].from }), tr: [], said: [], say: [], lag: 0, para: null, pend: Promise.resolve(), follow: true, cuts: 0, bits: [], warned: 0, log: old?.log || [], owe: [], fixes: 0, heardBad: false, quiet: false, noted: 0 };
  const me = R;
  $("state").textContent = "준비 중"; $("clock").textContent = "00:00"; $("stats").textContent = "아직 측정값이 없습니다."; $("dot").style.opacity = .3;
  try {
    if (old) { for (const l of await linesOf(id)) { const el = draw(l); if (l.bad && DIR[dir].net) R.owe.push({ l: Object.assign(l, { el }), before: [], tries: 0 }); R.n = l.n + 1; R.before = Math.max(R.before, l.end); } R.para = null; }
    await openMic(old ? "이어서" : "시작");
    await engines(dir);
    if (R !== me) return;
    E.asr.onmessage = ({ data }) => onAsr(data);
    E.asr.onerror = () => pause("음성 인식이 멈췄습니다.");
    E.asr.postMessage({ type: "start", words: store("words") || "" });
    await tx("sessions", "readwrite", s => s.put({ id, dir, open: true, log: me.log }));
    R.live = true; R.last = performance.now(); $("state").textContent = "듣는 중"; $("dot").style.opacity = 1;
    wake(); tick = setInterval(beat, 500);
    $("owe").hidden = true; owing();
    if (DIR[dir].net && (navigator.onLine === false || AI.spent())) flash(AI.spent() ? "오늘 3시간을 다 써서 들은 글만 표시합니다." : "인터넷이 없어 들은 글만 표시합니다. 연결되면 번역을 채웁니다.");
    AI.n = 0; AI.last = ""; AI.fails = 0; AI.rest = 0;
    if (!ear) flash(asking ? "연결된 기기가 이어폰인지 '이어폰 확인'을 눌러 알려 주세요." : "이어폰이 없어 자막만 표시합니다.");
  } catch (e) {
    const t = !isSecureContext ? "보안 연결이 아닌 주소라 마이크를 쓸 수 없습니다. https://dkmakes.com/translate/ 로 열어 주세요." : e.name === "NotAllowedError" ? "마이크를 허용해야 들을 수 있습니다. 주소창의 설정에서 마이크를 허용한 뒤 다시 눌러 주세요." : "시작하지 못했습니다: " + e.message;
    closeMic(); closeEngines(); R = null; show("home"); await home(); alert(t);
  }
}
function beat() {
  if (!R) return;
  $("clock").textContent = hms(heardFor());
  if (R.owe.length) fill(R);
  if (!R.paused && !joining && performance.now() - R.last > 1500) again("소리가 안 들어옴");
  if (!R.paused && !joining && heardFor() - R.before >= R.noted + (R.noted ? 60 : 15)) { R.noted = heardFor() - R.before; jot(sound()); }
}
// The microphone stopped: open it again by itself, and mark what was missed. Only when that fails does the person have to tap.
let joining = false;
async function again(why) {
  if (!R?.live || R.paused || joining) return;
  if (document.visibilityState === "hidden") return;
  joining = true; const me = R; Say.clear(); jot(sound());
  $("state").textContent = "다시 연결 중"; $("dot").style.opacity = .3;
  let ok = false;
  for (let k = 0; k < 3 && !ok && R === me && !me.paused; k++) {
    try { await openMic(why); ok = true; } catch { await new Promise(r => setTimeout(r, 500)); }
  }
  joining = false;
  if (R !== me || me.paused) return;
  if (!ok) return pause("마이크가 끊겼습니다.");
  rejoin();
}
function rejoin() {
  const gone = (performance.now() - R.last) / 1000;
  if (gone > 1) {
    // a second of silence, so that words from before and after the gap aren't read as one sentence
    const x = new Float32Array(16000); R.fed += x.length; E.asr.postMessage({ type: "audio", x }, [x.buffer]);
    R.before += Math.max(0, gone - 1); R.cuts++;
    if (gone >= 2) { const g = document.createElement("p"); g.className = "gap"; g.textContent = `${Math.round(gone)}초 끊김`; box.append(g); R.para = null; if (R.follow) box.scrollTop = box.scrollHeight; }
  }
  R.zero = null; R.last = performance.now();
  $("state").textContent = "듣는 중"; $("dot").style.opacity = 1;
}
function pause(why) {
  if (!R || R.paused || !R.live) return;
  R.paused = true; Say.clear(); closeMic();
  $("state").textContent = "멈춤"; $("dot").style.opacity = .3;
  $("msg").textContent = why + " 여기를 눌러 계속하세요."; $("msg").hidden = false;
}
async function goOn() {
  if (!R?.paused) return;
  $("msg").textContent = "다시 연결하는 중";
  try {
    await openMic("계속"); R.paused = false; rejoin(); $("msg").hidden = true; wake();
  } catch (e) { $("msg").textContent = "마이크를 열지 못했습니다. 여기를 눌러 다시 시도하세요."; }
}
$("msg").onclick = () => R?.paused ? goOn() : ($("msg").hidden = true);
async function wake() { try { if (!lock || lock.released) lock = await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => {
  if (!R?.live) return;
  if (document.visibilityState === "visible") { wake(); if (!R.paused && mic && (mic.ctx.state !== "running" || mic.stream.getAudioTracks()[0].muted || performance.now() - R.last > 1500)) again("화면 복귀"); }
});
function onAsr(m) {
  if (!R) return;
  if (m.type === "error") return pause("음성 인식에 문제가 생겼습니다.");
  if (m.type === "stopped") return R.stopped?.();
  if (m.type !== "events") return;
  R.lag = R.fed / 16000 - m.done;
  const { segs, live } = R.seg.feed(m.ev, m.base, m.done);
  for (const s of segs) { translate(s); faint(s); }
  // speech is coming in, but hardly louder than the room: say so once
  const g = mic?.gain;
  if (segs.length && !R.quiet && g && g.b.length > 100 && R.seg.cut > 10 && g.hi < -55 && g.hi - g.lo < 16) { R.quiet = true; jot("소리가 작아 안내함"); flash("소리가 작습니다. 폰을 말하는 쪽이나 스피커에 더 가까이 두면 훨씬 잘 듣습니다."); }
  if (live !== null) $("live").firstChild.textContent = live;
}
// several scraps in a row usually mean that the microphone hears badly, not that people speak in scraps
function faint(s) {
  R.bits.push({ at: s.end, n: s.text.split(/\s+/).length }); R.bits = R.bits.filter(b => s.end - b.at < 30);
  const bad = R.bits.length >= 3 && R.bits.slice(-3).every(b => b.n <= 3);
  // right after the start: open the microphone once more by itself before asking the person to do anything
  if (bad && !R.heardBad && s.end < 90) { R.heardBad = true; R.bits = []; again("말이 토막토막 들림"); return; }
  if (bad && s.end - R.warned > 60) { R.warned = s.end || 1; flash(`소리가 잘 안 들립니다. 폰을 말하는 쪽에 가까이 두세요. 지금 마이크: ${mic?.label || "알 수 없음"}`); }
}
function translate(s) {
  const me = R, heard = me.zero === null ? performance.now() : me.zero + s.end * 1000, to = DIR[me.dir].to;
  // asked at once, shown in order
  const asked = AI.ready() ? AI.ask(s.text, to, me.said.slice(-4)) : null;
  const before = me.said.slice(-4);
  me.said.push(s.text); if (me.said.length > 8) me.said.shift();
  me.pend = me.pend.then(async () => {
    let dst = asked && await asked;
    const ai = !!dst;
    if (!ai && !DIR[me.dir].net) { dst = await toTarget(s.text); if (to === "ko") dst = tidy(dst); }
    if (R !== me) return;
    const bad = !dst; if (bad) dst = s.text;
    const l = { sid: me.id, n: me.n++, start: me.before + s.start, end: me.before + s.end, src: s.text, dst, bad, ai, ms: Math.max(0, Math.round(performance.now() - heard)) };
    me.tr.push(l.ms);
    l.el = draw(l); l.heard = heard;
    save(l); if (!bad) Say.add(l); else if (DIR[me.dir].net) { me.owe.push({ l, before, tries: 0 }); owing(); }
    stats();
  });
}
// German lines that could not be translated at the time (no internet): filled in, oldest first, as soon as it works again. Text only.
let filling = false;
async function fill(me, force) {
  if (filling || !me.owe.length || !(force || me === R) || !AI.ready()) return;
  filling = true;
  try {
    const o = me.owe[0], t = await AI.ask(o.l.src, DIR[me.dir].to, o.before);
    if (t) { o.l.dst = t; o.l.bad = false; o.l.ai = true; if (o.l.el) { o.l.el.textContent = t; o.l.el.className = ""; } save(o.l); me.owe.shift(); }
    else if (AI.said && ++o.tries >= 3) me.owe.shift();
    else await nap(1500);
  } finally { filling = false; }
  if (me === R) owing();
}
function owing() {
  const n = R?.owe.length || 0, w = $("owe"); w.hidden = !n; if (!n) return;
  w.textContent = (AI.spent() ? "오늘 3시간을 다 썼습니다" : !AI.token() ? "AI 번역 연결이 끝났습니다" : navigator.onLine === false ? "인터넷이 없습니다" : "번역을 기다리는 중") + ` · 번역 안 된 문장 ${n}개`;
}
function save(l, more) {
  if (more) Object.assign(l, more);
  const { el, heard, said, ...rec } = l;
  tx("lines", "readwrite", s => s.put(rec)).catch(() => flash("기록을 저장하지 못했습니다. 저장 공간을 확인해 주세요."));
}
const box = $("text");
function draw(l) {
  let p = R.para;
  if (!p || l.start - p.end > 3 || l.start - p.start > 60) {
    const el = document.createElement("div"); el.className = "p";
    el.innerHTML = '<time class="num"></time><div class="t"></div><div class="o"></div>';
    el.firstChild.textContent = hms(l.start); el.onclick = () => el.classList.toggle("open");
    box.append(el); p = R.para = { el, start: l.start };
  }
  p.end = l.end;
  const i = document.createElement("i"), ms = document.createElement("span");
  i.textContent = l.dst; if (l.bad) i.className = "bad"; ms.className = "ms num"; ms.textContent = (l.ms / 1000).toFixed(1) + "초" + (l.ai || l.ai === undefined || l.bad ? "" : " 기기");
  p.el.children[1].append(i, ms, " "); p.el.children[2].append(l.src + " ");
  if (R.follow) box.scrollTop = box.scrollHeight;
  return i;
}
// only a finger or wheel stops the auto-scroll, not the page's own movements
let hand = 0; for (const e of ["touchmove", "wheel"]) box.addEventListener(e, () => { hand = performance.now(); }, { passive: true });
box.addEventListener("scroll", () => {
  if (!R) return;
  if (box.scrollTop + box.clientHeight >= box.scrollHeight - 60) R.follow = true; else if (performance.now() - hand < 1500) R.follow = false;
  $("now").hidden = R.follow;
});
new ResizeObserver(() => { if (R?.follow) box.scrollTop = box.scrollHeight; }).observe(box);
$("now").onclick = () => { R.follow = true; box.scrollTop = box.scrollHeight; $("now").hidden = true; };
const mid = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? (b[b.length >> 1] / 1000).toFixed(1) + "초" : "-"; };
function stats() {
  if (!R) return;
  const t = R.tr, k = Math.min(20, t.length);
  $("stats").textContent = `AI 번역 ${AI.n}문장 · 오늘 ${Math.round(AI.used / 6e4)}분 / 180분${AI.last ? " · " + AI.last : ""}\n말이 끝난 뒤 자막까지: 처음 ${mid(t.slice(0, 20))} · 최근 ${mid(t.slice(-k))}\n음성까지: 최근 ${mid(R.say.slice(-20))}${Say.off || Say.last ? " · " + (Say.off || Say.last) : ""}\n지금 마이크: ${mic?.label || "-"} · 끊김 ${R.cuts}번\n${sound()}\n밀린 소리 ${Math.max(0, R.lag).toFixed(1)}초 · 문장 ${t.length}개 · 스레드 ${E.threads} · 엔진 ${E.mt?.kind || "-"}\n기기: ${lastSet || "-"}` + (faults.length ? `\n번역 엔진 다시 켬 ${faults.length}번\n${faults.slice(-2).join("\n")}` : "");
}
$("stats").style.whiteSpace = "pre-line";
$("opt").onclick = () => { const h = $("panel").hidden; $("panel").hidden = !h; $("opt").setAttribute("aria-expanded", h); };
$("mic").onchange = async () => { micId = $("mic").value; picked = true; if (!R?.live || R.paused) return; try { Say.clear(); joining = true; await openMic("직접 고름"); joining = false; rejoin(); flash("마이크를 바꿨습니다. 소리가 스피커로 나오면 음성을 꺼 주세요."); } catch { joining = false; micId = ""; picked = false; pause("그 마이크를 열지 못했습니다."); } };
$("stop").onclick = async () => {
  if (!R) return;
  const me = R; jot(`${sound()} · 통역 음성 ${me.say.length}번`); $("state").textContent = "마무리 중"; clearInterval(tick); Say.clear(); closeMic(); me.paused = true;
  if (me.live && E.asr) { await new Promise(ok => { me.stopped = ok; E.asr.postMessage({ type: "stop" }); setTimeout(ok, 8000); }); await me.pend; }
  for (const t0 = performance.now(); me.owe.length && AI.ready() && performance.now() - t0 < 12000;) await fill(me, true);
  $("owe").hidden = true;
  R = null; lock?.release?.().catch(() => {}); lock = null;
  if (me.n) await tx("sessions", "readwrite", s => s.put({ id: me.id, dir: me.dir, open: false, log: me.log })); else await drop(me.id);
  show("home"); home();
};

/* records */
async function drop(id) { await tx("lines", "readwrite", s => s.delete(IDBKeyRange.bound([id, 0], [id, Infinity]))); await tx("sessions", "readwrite", s => s.delete(id)); }
const day = id => new Date(id).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
const asText = (s, ls) => `${day(s.id)} · ${DIR[s.dir].name}\n\n` + ls.map(l => `[${hms(l.start)}] ${l.dst}\n${l.src}`).join("\n\n") + (s.log?.length ? "\n\n--- 마이크 기록 (시험판 9) ---\n" + s.log.join("\n") : "");
async function history() {
  show("hist");
  const ss = (await tx("sessions", "readonly", s => s.getAll())).reverse(), list = $("list"); list.replaceChildren();
  if (!ss.length) { const p = document.createElement("p"); p.className = "note"; p.textContent = "아직 기록이 없습니다."; list.append(p); }
  for (const s of ss) {
    const ls = await linesOf(s.id); if (!ls.length) continue;
    const el = document.createElement("div"); el.className = "box item";
    el.innerHTML = '<strong></strong><p class="note num"></p><pre hidden></pre><div class="row"><button class="sec">보기</button><button class="sec">복사</button><button class="sec">파일</button><button class="sec">삭제</button></div>';
    const [t, n, pre, row] = el.children, b = row.children, ms = ls.map(l => l.ms), txt = asText(s, ls);
    t.textContent = `${day(s.id)} · ${DIR[s.dir].name}`;
    n.textContent = `${hms(ls[ls.length - 1].end)} · 문장 ${ls.length}개 · 자막 지연 처음 ${mid(ms.slice(0, 20))}, 끝 ${mid(ms.slice(-20))}`;
    b[0].onclick = () => { pre.textContent = txt; pre.hidden = !pre.hidden; b[0].textContent = pre.hidden ? "보기" : "접기"; };
    b[1].onclick = async () => { try { await navigator.clipboard.writeText(txt); b[1].textContent = "복사됨"; } catch { b[1].textContent = "실패"; } };
    b[2].onclick = async () => {
      const f = new File([txt], `interpret-${new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short" }).format(s.id).replace(/[ :]/g, "-")}.txt`, { type: "text/plain" });
      if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    b[3].onclick = async () => { if (confirm("이 기록을 삭제할까요? 되돌릴 수 없습니다.")) { await drop(s.id); el.remove(); } };
    list.append(el);
  }
}
$("toHist").onclick = history; $("back").onclick = () => { show("home"); home(); };

/* start screen */
function show(id) { for (const s of ["home", "talk", "hist"]) $(s).hidden = s !== id; window.scrollTo(0, 0); }
async function home() {
  aiBox();
  document.querySelectorAll(".go").forEach((b, i) => { const d = PAIR[pair][i], [f, t] = DIR[d].name.split(" → "); b.dataset.dir = d; b.children[0].textContent = DIR[d].name; b.children[1].textContent = `${f}를 듣고 ${t}로`; });
  document.querySelectorAll("#langs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === pair));
  $("netn").hidden = pair !== "de"; $("aiE").textContent = "";
  const need = await missing(), shell = !!navigator.serviceWorker?.controller;
  $("dl").hidden = !need.length; $("dlb").hidden = !need.length;
  if (need.length) { $("dln").textContent = pair === "de" ? "독일어 듣기 파일입니다. 와이파이에서 받으세요." : "와이파이에서 받으세요. 받은 뒤에는 인터넷이 없어도 됩니다."; $("dlb").textContent = `받기 (약 ${Math.round(need.reduce((a, f) => a + SIZE[f], 0) / 1e6)}MB)`; $("dlp").hidden = true; }
  $("ready").textContent = need.length ? "처음 준비가 필요합니다" : pair === "de" ? "준비됨 · 인터넷 필요" : shell ? "오프라인 준비됨" : "준비됨 (한 번 더 열면 오프라인 가능)";
  for (const b of document.querySelectorAll(".go")) b.hidden = !!need.length;
  const open = (await tx("sessions", "readonly", s => s.getAll())).filter(s => s.open).pop();
  const have = new Set(await tx("models", "readonly", s => s.getAllKeys())), can = open && needs(open.dir).every(f => have.has(f));
  $("resume").hidden = !can;
  if (can) { $("resume").textContent = `중단된 통역 이어서 하기 (${DIR[open.dir].name})`; $("resume").onclick = () => begin(open.dir, open); }
}
for (const b of document.querySelectorAll("#langs button")) b.onclick = () => { if (!$("dlp").hidden) return; store("pair", pair = b.dataset.p); home(); };
function aiBox() {
  const t = AI.token();
  $("aiB").setAttribute("aria-checked", AI.on && !!t);
  $("aiN").textContent = !t ? "연결하면 문맥을 살려 더 자연스럽게 번역합니다" : !AI.on ? "끔 · 글자도 밖으로 나가지 않습니다" : AI.spent() ? "오늘 3시간을 다 썼습니다 · 내일 다시 켜집니다" : "켬 · 글자만 Google로 보냅니다 · 하루 3시간";
  if (t) $("login").hidden = true;
}
$("aiB").onclick = () => {
  if (!AI.token()) { AI.on = true; store("ai", "on"); $("login").hidden = !$("login").hidden; if (!$("login").hidden) $("pw").focus(); return; }
  AI.on = !AI.on; store("ai", AI.on ? "on" : "off"); aiBox();
};
$("pw").oninput = () => { $("pwE").textContent = ""; };
$("login").onsubmit = async e => {
  e.preventDefault();
  if (!$("pw").value) { $("pwE").textContent = "비밀번호를 입력해 주세요."; return; }
  $("pwE").textContent = "연결하는 중";
  try {
    const r = await fetch(API + "/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("pw").value, remember: true }) }), d = await r.json();
    if (r.ok && d.token) { store("token", d.token); $("pw").value = ""; $("pwE").textContent = ""; $("pw").blur(); aiBox(); }
    else $("pwE").textContent = d.error === "locked" ? "여러 번 틀려 15분 동안 막혔습니다." : d.error === "wrong_password" ? `비밀번호가 다릅니다. ${d.left}번 남았습니다.` : "연결하지 못했습니다.";
  } catch { $("pwE").textContent = "인터넷 연결을 확인해 주세요."; }
};
$("vsel").value = store("voice") || "Algieba"; $("vsel").onchange = () => store("voice", $("vsel").value);
$("vtry").onclick = async () => {
  const note = t => { $("vnote").textContent = t; };
  if (!AI.token()) { note("먼저 위에서 AI 번역을 연결해 주세요."); return; }
  try { psrc?.stop(); } catch {}
  try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch {}
  pctx ||= new AudioContext(); pctx.resume(); note("만드는 중"); Say.off = "";
  try {
    const b = await pctx.decodeAudioData(await Say.fetch("안녕하세요. 통역은 이 목소리로 들려 드립니다. 다음 회의는 오후 2시 30분에 시작합니다.", "ko", 1));
    psrc = pctx.createBufferSource(); psrc.buffer = b; psrc.connect(pctx.destination); psrc.onended = () => note(""); psrc.start(); note("재생 중");
  } catch (e) { note("들려 드리지 못했습니다: " + e.message); }
};
// microphone test: five seconds through the very same path as an interpretation, then played back. Kept in memory only.
let heard5 = null;
$("mtry").onclick = async () => {
  if (R || tape) return;
  const note = t => { $("mnote").textContent = t; }, b = $("mtry");
  b.disabled = true; $("mplay").hidden = true; picked = false; micId = ""; tape = []; note("마이크를 여는 중");
  try {
    try { psrc?.stop(); } catch {}
    await openMic(); tape = [];
    const m = mic, t0 = performance.now();
    for (let k = 5; k > 0; k--) { note(`녹음 중 ${k}`); await nap(1000); }
    const all = tape, n = all.reduce((a, c) => a + c.length, 0); m.speed = n / 16 / (performance.now() - t0);
    heard5 = new Float32Array(n); let o = 0; for (const c of all) { heard5.set(c, o); o += c.length; }
    note(`${m.label || "이름 없는 마이크"} · ${m.ctx.sampleRate}Hz\n${sound(m)}`); $("mplay").hidden = !n;
  } catch (e) { note(e.name === "NotAllowedError" ? "마이크를 허용해 주세요." : "마이크를 열지 못했습니다: " + e.message); }
  await closeMic(); tape = null; b.disabled = false;
};
$("mplay").onclick = () => {
  if (!heard5?.length || R || tape) return;
  try { psrc?.stop(); } catch {}
  try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch {}
  pctx ||= new AudioContext(); pctx.resume();
  const b = pctx.createBuffer(1, heard5.length, 16000); b.copyToChannel(heard5, 0);
  psrc = pctx.createBufferSource(); psrc.buffer = b; psrc.connect(pctx.destination); psrc.start();
};
$("topic").value = store("topic") || ""; $("topic").oninput = () => store("topic", $("topic").value.trim());
$("words").value = store("words") || ""; $("words").oninput = () => store("words", $("words").value.trim());
$("dlb").onclick = download;
for (const b of document.querySelectorAll(".go")) b.onclick = () => begin(b.dataset.dir);
(async () => {
  if ("serviceWorker" in navigator && isSecureContext) {
    // a new version takes over by itself, except in the middle of an interpretation
    if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { if (!R && $("dlp").hidden) location.reload(); });
    try {
      await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready;
      // one reload on the first visit, so the page gets the headers that allow threads
      if (!self.crossOriginIsolated && !sessionStorage.getItem("translate.coi")) { sessionStorage.setItem("translate.coi", "1"); location.reload(); return; }
    } catch (e) { console.warn(e); }
  }
  await home();
})().catch(e => { $("ready").textContent = "열지 못했습니다: " + e.message; });

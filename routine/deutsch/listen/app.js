// Phone listening: joins the clips into one looping track, so it keeps playing with the screen locked.
"use strict";
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], KEY = "deutsch-a1-listen", HARD = "deutsch-a1-hard";
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const fake = new URLSearchParams(location.search).get("date"), D0 = new Date(), today = fake || `${D0.getFullYear()}-${String(D0.getMonth() + 1).padStart(2, "0")}-${String(D0.getDate()).padStart(2, "0")}`;
const L = get(KEY, {}), p = new URLSearchParams(location.hash.slice(1));
const ready = DAYS.filter((d) => d.track.some((id) => DUR[id + (id[0] === "s" ? "a" : "x")]));
// Without a choice made today, the day follows the calendar; at weekends Friday's sentences stay.
const byDate = () => { let n = ready[0].n; PLAN.forEach(([dt], i) => { if (dt <= today && ready.some((d) => d.n === i + 1)) n = i + 1; }); return n; };
if (p.get("d")) Object.assign(L, { d: +p.get("d"), w: (p.get("w") || "").split(",").filter(Boolean), date: today });
else if (L.date !== today) Object.assign(L, { d: byDate(), w: [], date: today });
L.w ||= []; L.en ??= true; L.sl ??= true; if (!ready.some((d) => d.n === L.d)) L.d = ready.at(-1).n;
const keep = () => put(KEY, L); keep();
let mode = p.get("m") === "hard" ? "hard" : "day";
const W = Object.fromEntries(DAYS.flatMap((d) => d.words).map((w) => [w.id, w])), SP = Object.fromEntries(DAYS.flatMap((d) => d.speak).map((s) => [s.id, s]));
const item = (id, wrong) => SP[id] ? { id, de: SP[id].a, en: SP[id].en, n: id + "a", s: id + "s", e: id + "e" } : W[id] ? { id, de: W[id].ex, en: W[id].exen, n: id + "x", s: id + "s", e: id + "e", word: wrong ? id : null, wt: wrong ? W[id].de + ": " + W[id].en : "" } : null;
let items = [], starts = [], buf = {}, on = false, shown = -1, job = 0, total = 0;
const au = new Audio(); au.loop = true;
const load = (id) => buf[id] ||= fetch(`../audio/${id}.mp3`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch((e) => { delete buf[id]; throw e; });
const plan = (x) => [...(x.word ? [x.word, "sil1", x.word + "g", "sil1"] : []), x.n, "sil1", ...(L.en ? [x.e, "sil1"] : []), ...(L.sl ? [x.s, "sil2"] : []), x.n, "sil2"];
function list() {
  const day = DAYS.find((d) => d.n === L.d), h = get(HARD, []);
  items = (mode === "hard" ? h.map((id) => item(id)) : [...new Set([...L.w, ...day.track])].map((id) => item(id, L.w.includes(id)))).filter((x, i, all) => x && DUR[x.n] && all.findIndex((y) => y && y.de === x.de) === i);
  $("#h").textContent = mode === "hard" ? "어려운 문장" : `${day.n}일차 ${day.title}`;
  $$("[data-m]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === mode)); $("#step").hidden = mode === "hard";
  const i = ready.findIndex((d) => d.n === L.d); $("#pv").disabled = i <= 0; $("#nx").disabled = i >= ready.length - 1;
  $("#l").innerHTML = items.map((x, i) => `<li><button class="s" data-i="${i}">${x.wt ? `<span>틀린 단어 · ${x.wt}</span>` : ""}<b lang="de">${x.de}</b><span>${x.en}</span></button><button class="st" data-id="${x.id}" aria-label="어려운 문장" aria-pressed="${h.includes(x.id)}">${h.includes(x.id) ? "★" : "☆"}</button></li>`).join("");
  $$(".s").forEach((b) => b.onclick = () => { if (!starts.length) return; au.currentTime = starts[+b.dataset.i] + .02; au.play(); });
  $$(".st").forEach((b) => b.onclick = () => { const h = get(HARD, []), id = b.dataset.id, add = !h.includes(id); put(HARD, add ? [...h, id] : h.filter((x) => x !== id)); if (mode === "hard") return build(Math.min(now(), Math.max(0, items.length - 2))); b.textContent = add ? "★" : "☆"; b.setAttribute("aria-pressed", add); });
}
async function build(at = 0) {
  const me = ++job, was = on; list(); shown = -1; starts = [];
  if (!items.length) { au.pause(); au.removeAttribute("src"); $("#go").disabled = true; $("#st").textContent = mode === "hard" ? "문장 옆의 ☆를 누르면 여기에 모입니다." : "이 날은 음성을 준비하고 있습니다."; return; }
  const ids = [], st = []; let t = 0;
  for (const x of items) { st.push(t); for (const id of plan(x)) if (DUR[id]) { ids.push(id); t += DUR[id]; } }
  try { const parts = await Promise.all(ids.map(load)); if (me !== job) return; const old = au.src; au.src = URL.createObjectURL(new Blob(parts, { type: "audio/mpeg" })); if (old.startsWith("blob:")) URL.revokeObjectURL(old); }
  catch { if (me === job) $("#st").textContent = "음성을 불러오지 못했습니다. 와이파이를 확인하고 다시 열어 주세요."; return; }
  starts = st; total = t; $("#go").disabled = false; status();
  if (at) au.addEventListener("loadedmetadata", () => { au.currentTime = starts[at]; }, { once: true });
  if (was) au.play().catch(() => {});
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: $("#h").textContent, artist: "Deutsch A1", artwork: [{ src: "../icon.png", sizes: "512x512", type: "image/png" }] });
}
function status() { const n = get("de1_daylog", {})[today] || 0, m = Math.max(1, Math.round(total / 60)); $("#st").textContent = `문장 ${items.length}개, 한 바퀴 약 ${m}분. 끝나면 처음부터 다시 나옵니다.` + (mode === "day" ? n >= 3 ? ` 오늘 ${n}번 들었습니다. 완료!` : ` 오늘 ${n} / 3번` : ""); }
const now = () => { let i = 0; while (i + 1 < starts.length && starts[i + 1] <= au.currentTime + .05) i++; return i; };
// One full round counts when the loop wraps after most of it was really heard
let heard = 0, prev = 0;
au.ontimeupdate = () => {
  const c = au.currentTime, d = c - prev; if (d > 0 && d < 3) heard += d;
  if (d < -1 && prev > total - 4 && c < 4) { if (mode === "day" && heard > total * .8) { const g = get("de1_daylog", {}); g[today] = (g[today] || 0) + 1; put("de1_daylog", g); status(); } heard = 0; }
  prev = c;
  if (!starts.length) return; const i = now(); if (i === shown) return; shown = i; $$("li").forEach((l, n) => l.classList.toggle("on", n === i)); if (on) $$("li")[i]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
};
au.onplay = () => { on = true; $("#go").textContent = "멈춤"; }; au.onpause = () => { on = false; $("#go").textContent = "재생"; };
$("#go").onclick = () => on ? au.pause() : au.play();
const reset = () => { heard = 0; prev = 0; };
$$("[data-m]").forEach((b) => b.onclick = () => { if (b.dataset.m === mode) return; mode = b.dataset.m; reset(); build(); });
const move = (k) => { const i = ready.findIndex((d) => d.n === L.d) + k; if (!ready[i]) return; Object.assign(L, { d: ready[i].n, w: [], date: today }); keep(); reset(); build(); scrollTo(0, 0); };
$("#pv").onclick = () => move(-1); $("#nx").onclick = () => move(1);
for (const k of ["en", "sl"]) { const b = $("#" + k); b.setAttribute("aria-pressed", L[k]); b.onclick = async () => { L[k] = !L[k]; keep(); b.setAttribute("aria-pressed", L[k]); const at = starts.length ? now() : 0; reset(); await build(at); }; }
addEventListener("hashchange", () => location.reload());
build();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(() => {});

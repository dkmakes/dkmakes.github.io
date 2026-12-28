// Phone listening: joins the day's clips into one looping track, so it keeps playing with the screen locked.
"use strict";
const $ = (s) => document.querySelector(s), KEY = "deutsch-a1-listen";
let L = {}; try { L = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const p = new URLSearchParams(location.hash.slice(1));
if (p.get("d")) L = { ...L, d: +p.get("d"), w: (p.get("w") || "").split(",").filter(Boolean) };
L.d ||= 1; L.w ||= []; L.en ??= true; L.sl ??= true;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch {} }; keep();
const day = DAYS.find((d) => d.n === L.d) || DAYS[0], W = Object.fromEntries(DAYS.flatMap((d) => d.words).map((w) => [w.id, w])), SP = Object.fromEntries(DAYS.flatMap((d) => d.speak).map((s) => [s.id, s]));
const items = [...new Set([...L.w.filter((id) => W[id]), ...day.track])].map((id) => {
  const wrong = L.w.includes(id);
  return SP[id] ? { de: SP[id].a, en: SP[id].en, n: id + "a", s: id + "s", e: id + "e" } : { de: W[id].ex, en: W[id].exen, n: id + "x", s: id + "s", e: id + "e", word: wrong ? id : null, wt: wrong ? W[id].de + ": " + W[id].en : "" };
});
$("#h").textContent = `${day.n}일차 듣기`;
$("#l").innerHTML = items.map((x, i) => `<li><button data-i="${i}">${x.wt ? `<span>틀린 단어 · ${x.wt}</span>` : ""}<b lang="de">${x.de}</b><span>${x.en}</span></button></li>`).join("");
const au = new Audio(); au.loop = true; let starts = [], buf = {}, on = false;
async function get(id) { return buf[id] ||= await fetch(`../audio/${id}.mp3`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }); }
const plan = (x) => [...(x.word ? [x.word, "sil1", x.word + "g", "sil1"] : []), x.n, "sil1", ...(L.en ? [x.e, "sil1"] : []), ...(L.sl ? [x.s, "sil2"] : []), x.n, "sil2"];
async function build(at = 0) {
  const ids = [], was = on; starts = []; let t = 0;
  for (const x of items) { starts.push(t); for (const id of plan(x)) { ids.push(id); t += DUR[id]; } }
  try { const parts = []; for (const id of ids) parts.push(await get(id)); const old = au.src; au.src = URL.createObjectURL(new Blob(parts, { type: "audio/mpeg" })); if (old) URL.revokeObjectURL(old); }
  catch { $("#st").textContent = "음성을 불러오지 못했습니다. 와이파이를 확인하고 다시 열어 주세요."; return; }
  $("#go").disabled = false; const m = Math.max(1, Math.round(t / 60)); $("#st").textContent = `문장 ${items.length}개, 한 바퀴 약 ${m}분. 끝나면 처음부터 다시 나옵니다.`;
  if (at) au.addEventListener("loadedmetadata", () => { au.currentTime = starts[at]; }, { once: true });
  if (was) au.play().catch(() => {});
}
const now = () => { let i = 0; while (i + 1 < starts.length && starts[i + 1] <= au.currentTime + .05) i++; return i; };
let shown = -1; au.ontimeupdate = () => { const i = now(); if (i === shown) return; shown = i; document.querySelectorAll("li").forEach((l, n) => l.classList.toggle("on", n === i)); if (on) document.querySelectorAll("li")[i].scrollIntoView({ block: "nearest", behavior: "smooth" }); };
au.onplay = () => { on = true; $("#go").textContent = "멈춤"; }; au.onpause = () => { on = false; $("#go").textContent = "재생"; };
$("#go").onclick = () => on ? au.pause() : au.play();
document.querySelectorAll("li button").forEach((b) => b.onclick = () => { au.currentTime = starts[+b.dataset.i] + .02; au.play(); });
for (const k of ["en", "sl"]) { const b = $("#" + k); b.setAttribute("aria-pressed", L[k]); b.onclick = async () => { L[k] = !L[k]; keep(); b.setAttribute("aria-pressed", L[k]); await build(now()); }; }
if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: `Deutsch A1 ${day.n}일차`, artist: "듣기" });
addEventListener("hashchange", () => location.reload());
build();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js", { scope: "../" }).then(() => navigator.serviceWorker.ready).catch(() => {});

"use strict";
// 오늘의 루틴: hub, Bible, workout. German lives in deutsch/ as its own app.
const $app = document.getElementById("app");
const START = new Date(2026, 11, 8); // day 1 of the Bible list
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const mmss = (ms) => { if (ms == null) return "–"; const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + pad(s % 60); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }

// ---------- done state ----------
function doneMap() { return store.get("rt_done", {}); }
function setDone(k, v) { const m = doneMap(), d = dkey(); m[d] = m[d] || {}; m[d][k] = v; store.set("rt_done", m); }
// German is done after three listening rounds, or when a study day was finished on that date
function germanAuto(day) { const log = store.get("de1_daylog", {}); if (Object.values(store.get("deutsch-a1-v1", {}).days || {}).some((d) => d.finished === day)) return true; return !!(log[day + "_done"] || (log[day] || 0) >= 3); }
function isDone(k, day = dkey()) { const m = doneMap()[day] || {}; if (k in m) return !!m[k]; return k === "d" ? germanAuto(day) : false; }

// ---------- shared audio ----------
const A = new Audio(); A.preload = "auto";
let q = Promise.resolve(), qGen = 0;
function say(name) {
  const gen = qGen;
  q = q.then(() => new Promise((res) => {
    if (gen !== qGen) return res();
    A.onended = () => setTimeout(res, 220); A.onerror = () => res();
    A.src = "voice/" + name + ".mp3"; const p = A.play(); if (p) p.catch(() => res());
  }));
  return q;
}
function hush() { qGen++; q = Promise.resolve(); A.onended = null; A.pause(); }

// ---------- Bible ----------
const P = self.PASSAGES;
function todayPassage() { const n = Math.floor((new Date(new Date().toDateString()) - START) / 864e5); const i = ((n % P.length) + P.length) % P.length; return { i, p: P[i] }; }
const passageAudio = (i) => "bible/b" + pad(i + 1) + ".mp3";
const refShort = (p) => p.ref + " · WEB";

// ---------- German ----------
const PARTS = ["words", "rule", "read", "listen", "write", "speak"];
function german() {
  if (!self.DAYS) return null;
  const S = store.get("deutsch-a1-v1", {}).days || {}, D = self.DAYS, fin = (d) => S[d.n] && S[d.n].finished;
  const o = D.find((d) => fin(d) === dkey()) || D.find((d) => !fin(d)) || D[D.length - 1];
  return { day: o.n, title: o.title, parts: fin(o) ? PARTS.length : PARTS.filter((k) => S[o.n] && S[o.n].done && S[o.n].done[k]).length, n: store.get("de1_daylog", {})[dkey()] || 0, last: self.PLAN.length };
}

// ---------- router ----------
let view = "";
function route() {
  const h = location.hash.replace("#", "");
  if (view === "workout" && h !== "workout" && W.phase !== "start" && W.phase !== "done") { location.hash = "workout"; return; }
  if (view === "bible" && h !== "bible") stopBible();
  view = h === "bible" || h === "workout" ? h : "hub";
  document.body.classList.toggle("dark", view === "workout");
  document.querySelector('meta[name="theme-color"]').content = view === "workout" ? "#121211" : "#F6F4EF";
  if (view === "hub") renderHub(); else if (view === "bible") renderBible(); else renderWorkout(true);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

// ---------- hub ----------
const CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>';
function renderHub() {
  const now = new Date(), wd = ["일", "월", "화", "수", "목", "금", "토"][now.getDay()];
  const { p } = todayPassage(), g = german(), last = store.get("rt_wo_last", null), hist = store.get("rt_wo_hist", []);
  const d = { b: isDone("b"), d: isDone("d"), w: isDone("w") }, n = d.b + d.d + d.w;
  const lastDate = hist.length ? hist[hist.length - 1].date : null;
  const lastWhen = !lastDate ? "" : lastDate === dkey() ? "오늘" : lastDate === dkey(new Date(Date.now() - 864e5)) ? "어제" : lastDate.slice(5).replace("-", "/");
  // streak: consecutive past days with all three done
  let streak = 0; for (let k = 1; k < 400; k++) { const day = dkey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - k)); if (isDone("b", day) && isDone("d", day) && isDone("w", day)) streak++; else break; }
  const sq = []; for (let k = 6; k >= 0; k--) { const day = dkey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - k)); const all = isDone("b", day) && isDone("d", day) && isDone("w", day); sq.push(`<span class="sq" style="background:${all ? "#0F766E" : k === 0 ? "#D6D1C6" : "#E4E0D6"}"></span>`); }
  const streakTxt = n === 3 ? `${streak + 1}일째 모두 완료` : streak ? `연속 ${streak}일 · 오늘 ${3 - n}개 남음` : `오늘 ${3 - n}개 남음`;
  const chk = (k, col, label) => `<button class="check" data-t="${k}" aria-label="${label} 완료 표시" style="border-color:${col};background:${d[k] ? col : "transparent"};color:${k === "w" ? "#1C1B19" : "#fff"}">${d[k] ? CHECK : ""}</button>`;
  $app.innerHTML = `<div class="wrap">
  <div class="top" style="align-items:flex-end;padding:0 4px 6px">
    <div style="display:flex;flex-direction:column;gap:4px"><span class="eyebrow">${now.getMonth() + 1}월 ${now.getDate()}일 ${wd}요일</span><h1>오늘</h1></div>
    <div style="display:flex;align-items:center;gap:8px"><svg width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="오늘 완료 ${n}개"><circle cx="22" cy="22" r="18" fill="none" stroke="#E4E0D6" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="#0F766E" stroke-width="5" stroke-linecap="round" stroke-dasharray="113.1" stroke-dashoffset="${(113.1 * (1 - n / 3)).toFixed(1)}" transform="rotate(-90 22 22)"/></svg><span class="num" style="font-size:20px;font-weight:700">${n} / 3</span></div>
  </div>
  <section class="card ${d.b ? "done" : ""}">
    <div class="chead"><span class="dot" style="background:#0F766E"></span><span class="ctitle">오늘의 성경</span><span class="cmeta">${esc(refShort(p))}</span>${chk("b", "#0F766E", "성경")}</div>
    <p class="serif" style="margin:0;font-size:18px;line-height:1.5">“${esc(p.verses[0])}”</p>
    <div style="display:flex;gap:8px"><a class="go" href="#bible" style="flex:1;background:#0F766E;color:#fff">${PLAY}읽고 듣기</a></div>
  </section>
  <section class="card ${d.d ? "done" : ""}">
    <div class="chead"><span class="dot" style="background:#F59E0B"></span><span class="ctitle">독일어</span><span class="cmeta">${g ? `${g.day}일차 / ${g.last}일` : ""}</span>${chk("d", "#F59E0B", "독일어")}</div>
    ${g ? `<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:13px;color:#6B675F"><span>${esc(g.title)}</span><span>공부 ${g.parts} / ${PARTS.length} · 듣기 ${g.n}회</span></div><div class="pbar"><div style="width:${(g.parts / PARTS.length) * 100}%"></div></div></div>` : ""}
    <div style="display:flex;gap:8px"><a class="go" href="deutsch/" style="flex:1;background:#F59E0B;color:#1C1B19">공부하기</a><a class="go" href="deutsch/listen/" style="flex:1;background:#1C1B19;color:#fff">${PLAY}듣기</a></div>
  </section>
  <section class="card black ${d.w ? "done" : ""}">
    <div class="chead"><span class="dot" style="background:#F59E0B"></span><span class="ctitle">운동</span><span class="cmeta">3 rounds · 12세트</span>${chk("w", "#F59E0B", "운동")}</div>
    <div style="display:flex;gap:18px;font-size:13px;color:#A8A49B"><span>지난 기록 <b class="num" style="color:#F6F4EF">${last ? mmss(last.total) : "–"}</b></span>${lastWhen ? `<span>지난번 · ${lastWhen}</span>` : ""}</div>
    <a class="go" href="#workout" style="background:#F59E0B;color:#1C1B19">${PLAY}운동 시작</a>
  </section>
  <div class="streak"><span>${sq.join("")}</span><span>${streakTxt}</span></div>
  <div class="small" id="off">오프라인 저장 상태 확인 중…</div>
</div>`;
  $app.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.t; setDone(k, !isDone(k)); renderHub(); }));
  offlineStatus();
}

// offline: the routine part is cached by sw.js; German audio is saved on request.
async function offlineStatus() {
  const el = document.getElementById("off"); if (!el) return;
  if (!("caches" in window) || !self.FILES) { el.textContent = ""; return; }
  try {
    const c = await caches.open("a1-audio-1"), keys = await c.keys(), have = new Set(keys.map((r) => new URL(r.url).pathname));
    const base = new URL("deutsch/", location.href);
    const missing = self.FILES.filter((f) => !have.has(new URL(f, base).pathname));
    if (!missing.length) { el.textContent = "✓ 오프라인에서도 모두 들을 수 있어요"; return; }
    el.innerHTML = `지하처럼 인터넷이 없는 곳에서도 쓰려면 와이파이에서 한 번 <button class="linkbtn" id="dl">독일어 음성 모두 저장</button>`;
    document.getElementById("dl").onclick = () => saveGerman(missing, base, c);
  } catch (e) { el.textContent = ""; }
}
async function saveGerman(missing, base, c) {
  const el = document.getElementById("off"); let k = 0, fail = 0;
  for (const f of missing) {
    try { const u = new URL(f, base).href, r = await fetch(u, { cache: "reload" }); if (r.ok) await c.put(u, r); else fail++; } catch (e) { fail++; }
    k++; if (el) el.textContent = `저장 중… ${k} / ${missing.length}`;
  }
  if (el) el.textContent = fail ? `${fail}개를 저장하지 못했어요. 와이파이에서 다시 열어 주세요.` : "✓ 오프라인에서도 모두 들을 수 있어요";
}

// ---------- Bible view ----------
let bTimer = null;
function stopBible() { A.pause(); clearInterval(bTimer); bTimer = null; }
function renderBible() {
  hush();
  const { i, p } = todayPassage(), has = p.audio;
  $app.innerHTML = `<div class="wrap" style="gap:22px">
  <div class="top"><a class="back" href="#" style="display:flex;align-items:center;text-decoration:none">← 오늘</a><span class="eyebrow">오늘의 성경 · WEB</span></div>
  <h1 class="ref serif">${esc(p.ref)}</h1>
  <div class="verses serif">${p.verses.map((v, k) => `<p><sup>${p.start + k}</sup>${esc(v)}</p>`).join("")}</div>
  <div style="margin-top:auto;display:flex;flex-direction:column;gap:12px">
    <div class="player">
      <button class="pp" id="bp" aria-label="듣기" ${has ? "" : "disabled"}>${PLAYBIG}</button>
      <div style="flex:1;display:flex;flex-direction:column;gap:6px"><span style="font-size:14px;font-weight:600">${has ? "듣기" : "음성 준비 중"}</span><div class="pbar" style="height:4px;background:#E4E0D6"><div id="bprog" style="width:0%;background:#0F766E"></div></div></div>
      <span class="num" id="btime" style="font-size:13px;color:#6B675F"></span>
    </div>
    <div style="display:flex;gap:10px">
      <button class="kakao" id="share"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9L6.5 20l3.6-2.4c.6.1 1.2.1 1.9.1 5 0 9-3.1 9-7s-4-6.7-9-6.7z" fill="currentColor"/></svg>카톡으로 보내기</button>
      <button class="save" id="savep">사진에 저장</button>
    </div>
    <div class="small">링크 없이 카드 이미지만 보내요</div>
  </div></div>`;
  const bp = document.getElementById("bp"), prog = document.getElementById("bprog"), tm = document.getElementById("btime");
  const upd = () => { const playing = !A.paused && A.dataset.kind === "bible"; bp.innerHTML = playing ? PAUSEBIG : PLAYBIG; bp.setAttribute("aria-label", playing ? "멈춤" : "듣기");
    if (A.dataset.kind === "bible" && A.duration) { prog.style.width = (A.currentTime / A.duration * 100) + "%"; tm.textContent = mmss(A.currentTime * 1000) + " / " + mmss(A.duration * 1000); } };
  bp.onclick = () => {
    if (A.dataset.kind === "bible" && !A.paused) { A.pause(); upd(); return; }
    if (A.dataset.kind !== "bible" || !A.src.endsWith(passageAudio(i))) { A.dataset.kind = "bible"; A.src = passageAudio(i); }
    A.onended = () => { setDone("b", true); prog.style.width = "100%"; upd(); toast("아멘. 오늘의 성경 완료"); };
    A.onerror = null; const pr = A.play(); if (pr) pr.catch(() => {}); upd();
  };
  clearInterval(bTimer); bTimer = setInterval(upd, 300);
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: p.ref, artist: "오늘의 성경 · WEB" });
  document.getElementById("share").onclick = () => shareCard(p, true);
  document.getElementById("savep").onclick = () => shareCard(p, false);
}
const PLAYBIG = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const PAUSEBIG = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';

function drawCard(p) {
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  g.fillStyle = "#F6F4EF"; g.fillRect(0, 0, W, H);
  const serif = '"New York", Georgia, "Times New Roman", serif', padX = 120, maxW = W - padX * 2;
  const wrap = (text, size) => { g.font = `${size}px ${serif}`; const words = text.split(" "), lines = []; let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } if (line) lines.push(line); return lines; };
  let size = 58, blocks;
  for (; size >= 30; size -= 2) { blocks = p.verses.map((v) => wrap(v, size)); const h = blocks.reduce((a, b) => a + b.length * size * 1.5, 0) + (blocks.length - 1) * size * 0.7; if (h <= H - 420) break; }
  const lh = size * 1.5, total = blocks.reduce((a, b) => a + b.length * lh, 0) + (blocks.length - 1) * size * 0.7;
  let y = (H - total - 120) / 2;
  g.fillStyle = "#0F766E"; g.fillRect(padX, y - 70, 80, 6);
  g.fillStyle = "#1C1B19"; g.font = `${size}px ${serif}`; g.textBaseline = "top";
  blocks.forEach((b) => { b.forEach((l) => { g.fillText(l, padX, y + (lh - size) / 2); y += lh; }); y += size * 0.7; });
  g.fillStyle = "#0F766E"; g.font = `600 36px -apple-system, system-ui, sans-serif`; g.fillText(refShort(p), padX, y + 40);
  return cv;
}
async function shareCard(p, share) {
  const cv = drawCard(p), blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  const file = new File([blob], p.ref.replace(/[^A-Za-z0-9]+/g, "_") + ".png", { type: "image/png" });
  if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); setDone("b", true); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob), o = document.createElement("div"); o.className = "overlay";
  o.innerHTML = `<img alt="${esc(p.ref)} 카드" src="${url}"><div class="msg">이미지를 길게 눌러 「사진에 저장」을 고르세요</div><button>닫기</button>`;
  o.querySelector("button").onclick = () => { o.remove(); URL.revokeObjectURL(url); };
  document.body.appendChild(o);
}

// ---------- workout ----------
const EX = [["SQUATS", "스쿼트", [50, 30, 20], "squats"], ["PUSH-UPS", "푸쉬업", [25, 20, 15], "pushups"], ["LEG RAISES", "레그 레이즈", [25, 20, 15], "legraises"],
  ["PULL-UPS", "풀업", [20, 15, 10], "pullups"]];
const clip = (e, r) => EX[e][3] + EX[e][2][r];
const blank = () => EX.map(() => [null, null, null]);
let W = { phase: "start" }, wTimer = null, wakeLock = null;
async function lockScreen(on) {
  try { if (on && "wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => (wakeLock = null)); }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && view === "workout" && /intro|go|rest/.test(W.phase)) lockScreen(true); });

function wStart() {
  hush(); A.dataset.kind = "workout";
  const last = store.get("rt_wo_last", null);
  W = { phase: "intro", r: 0, ex: 0, t0: Date.now(), times: blank(), last: last ? last.sets : {}, restMs: 0 };
  lockScreen(true); renderWorkout(true);
  say("letsgo"); say("round1"); say(clip(0, 0)); say("321");
  say("beep").then(() => { if (W.phase === "intro") { W.phase = "go"; W.setStart = Date.now(); renderWorkout(true); } });
}
function wDone() {
  if (W.phase !== "go") return;
  const times = W.times; times[W.ex][W.r] = Date.now() - W.setStart;
  const finishedEx = W.ex, finishedR = W.r;
  let ex = W.ex + 1, r = W.r; const newRound = ex === EX.length; if (newRound) { ex = 0; r++; }
  if (r === 3) { wFinish(true); return; }
  const len = newRound ? 60 : 30;
  Object.assign(W, { phase: "rest", ex, nextR: r, newRound, restLen: len, restEnd: Date.now() + len * 1000 + 2000, w10: false, w3: false, ending: false, restMs: W.restMs + len * 1000, lastDone: { e: finishedEx, r: finishedR, ms: times[finishedEx][finishedR] } });
  say(newRound ? "rest60" : "rest30");
  renderWorkout(true);
}
function wTick() {
  if (W.phase === "rest") {
    const left = (W.restEnd - Date.now()) / 1000;
    if (!W.w10 && left <= 10 && W.restLen > 12) { W.w10 = true; say("10left"); }
    if (!W.w3 && left <= 3) { W.w3 = true; say("321"); }
    if (left <= 0 && !W.ending) {
      W.ending = true;
      if (W.newRound) say("round" + (W.nextR + 1));
      say(clip(W.ex, W.nextR));
      say("beep").then(() => { if (W.phase === "rest") { W.phase = "go"; W.r = W.nextR; W.newRound = false; W.setStart = Date.now(); renderWorkout(true); } });
    }
  }
  renderWorkout(false);
}
function wFinish(complete) {
  hush(); A.dataset.kind = "workout";
  const total = Date.now() - W.t0;
  if (complete) {
    const sets = {}; W.times.forEach((row, e) => row.forEach((v, r) => { if (v) sets[e + "-" + r] = v; }));
    store.set("rt_wo_last", { total, sets, date: dkey() });
    const h = store.get("rt_wo_hist", []); h.push({ date: dkey(), total }); store.set("rt_wo_hist", h.slice(-60));
    setDone("w", true); say("done");
  } else say("stopped");
  Object.assign(W, { phase: "done", totalMs: total, finished: complete });
  lockScreen(false); renderWorkout(true);
}

function renderWorkout(full) {
  if (view !== "workout") return;
  clearInterval(wTimer);
  if (/intro|go|rest/.test(W.phase)) wTimer = setInterval(wTick, 250);
  if (W.phase === "start") return full && wStartScreen();
  if (W.phase === "done") return full && wDoneScreen();
  if (full) wRunScreen();
  wUpdate();
}
function wStartScreen() {
  const last = store.get("rt_wo_last", null);
  $app.innerHTML = `<div class="wrap w" style="gap:18px">
  <div class="top"><a class="stopb" href="#" style="text-decoration:none">← 오늘</a><span class="eyebrow">오늘의 운동 · 3 ROUNDS</span></div>
  <h1>전신 루틴</h1>
  <div class="box" style="border-radius:18px;padding:6px 14px">
    <div class="plan-row" style="font-size:11px;font-weight:600;color:#A8A49B;padding:8px 0 4px"><b style="flex:1;font-weight:600">동작</b><span style="font-size:11px">1R</span><span style="font-size:11px">2R</span><span style="font-size:11px">3R</span></div>
    ${EX.map((e) => `<div class="plan-row"><b style="flex:1;font-size:15px">${e[1]}</b>${e[2].map((x) => `<span class="num">${x}</span>`).join("")}</div>`).join("")}
  </div>
  <div style="display:flex;gap:10px">
    <div class="box" style="flex:1"><div class="label">휴식</div><div style="font-size:15px;font-weight:600;margin-top:4px">30초 · 라운드 끝 60초</div></div>
    <div class="box" style="flex:1"><div class="label">지난 기록</div><div class="num" style="font-size:15px;font-weight:600;margin-top:4px">${last ? mmss(last.total) : "아직 없음"}</div></div>
  </div>
  <div class="small" style="color:#8A867D">운동하는 동안 화면이 꺼지지 않게 해 둘게요. 소리를 켜 주세요.</div>
  <button class="big-btn" id="ws" style="margin-top:auto;height:76px;border-radius:22px;font-size:20px;flex-direction:row;gap:10px"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>운동 시작</button>
</div>`;
  document.getElementById("ws").onclick = wStart;
}
function wRunScreen() {
  $app.innerHTML = `<div class="wrap w" style="gap:14px;min-height:100dvh">
  <div class="top"><button class="stopb" id="wx"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>끝내기</button><div class="num" id="wround" style="font-size:15px;font-weight:700;letter-spacing:.06em"></div></div>
  <div style="display:flex;align-items:center;gap:12px">
    <div style="display:flex;flex-direction:column"><span class="label">전체 시간</span><span class="num" id="wtotal" style="font-size:26px;font-weight:700"></span></div>
    <div style="flex:1;display:flex;flex-direction:column;gap:6px"><div class="segs" id="wsegs">${"<span></span>".repeat(EX.length * 3)}</div><span class="label" id="wsetno" style="text-align:right"></span></div>
  </div>
  ${W.phase === "rest" ? `<div class="center" style="gap:10px">
    <div style="position:relative;width:230px;height:230px"><svg width="230" height="230" viewBox="0 0 230 230" role="img" aria-label="휴식 남은 시간"><circle cx="115" cy="115" r="100" fill="none" stroke="#2E2D29" stroke-width="14"/><circle id="wring" cx="115" cy="115" r="100" fill="none" stroke="#F6F4EF" stroke-width="14" stroke-linecap="round" stroke-dasharray="628.3" transform="rotate(-90 115 115)"/></svg>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="num" id="wrest" style="font-size:64px;font-weight:700"></span><span id="wrestl" style="font-size:15px;color:#A8A49B">휴식</span></div></div>
    <div style="font-size:14px;color:#D6D1C6" id="wlast"></div></div>`
  : `<div class="center">
    <div id="wname" style="font-size:30px;font-weight:700;letter-spacing:.08em;color:#F59E0B;text-align:center"></div>
    <div class="num" id="wreps" style="font-size:150px;font-weight:700;line-height:1"></div>
    <div style="font-size:15px;color:#A8A49B;margin-top:-4px">회</div>
    <div style="display:flex;align-items:center;gap:8px;margin-top:18px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F6F4EF" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg><span class="num" id="wset" style="font-size:30px;font-weight:700"></span></div>
    <div id="wcmp" style="font-size:13px;color:#A8A49B"></div></div>`}
  <div class="box" style="display:flex;align-items:center;gap:10px"><span style="font-size:12px;font-weight:700;color:#A8A49B">다음</span><span class="num" id="wnext" style="font-size:16px;font-weight:700"></span></div>
  <button class="big-btn" id="wbtn" style="height:190px;font-size:24px"><span id="wbt"></span><span id="wbs" style="font-size:13px;font-weight:500;opacity:.8"></span></button>
</div>`;
  document.getElementById("wbtn").onclick = wDone;
  document.getElementById("wx").onclick = () => {
    const s = document.createElement("div"); s.className = "sheet";
    s.innerHTML = `<div><h2 style="margin:0;font-size:20px">운동을 끝낼까요?</h2><div style="font-size:14px;color:#A8A49B">끝까지 하지 않은 기록은 지난 기록으로 남지 않아요.</div>
      <button id="sn" style="height:56px;border:0;border-radius:16px;background:#F59E0B;color:#121211;font-size:16px;font-weight:700">계속하기</button>
      <button id="sy" style="height:56px;border:1px solid #3A3934;border-radius:16px;background:transparent;color:#F6F4EF;font-size:16px;font-weight:600">끝내기</button></div>`;
    document.body.appendChild(s);
    s.querySelector("#sn").onclick = () => s.remove();
    s.querySelector("#sy").onclick = () => { s.remove(); wFinish(false); };
  };
}
function wUpdate() {
  const $ = (id) => document.getElementById(id), now = Date.now();
  const r = W.phase === "rest" ? W.nextR : W.r, setIdx = r * EX.length + W.ex;
  const doneCount = W.times.reduce((a, row) => a + row.filter((x) => x != null).length, 0);
  if ($("wround")) $("wround").textContent = `ROUND ${Math.min(3, r + 1)} / 3`;
  if ($("wtotal")) $("wtotal").textContent = mmss(now - W.t0);
  if ($("wsetno")) $("wsetno").textContent = `${Math.min(EX.length * 3, doneCount + (W.phase === "rest" ? 0 : 1))} / ${EX.length * 3} 세트`;
  const segs = $("wsegs"); if (segs) [...segs.children].forEach((s, i) => { const e = i % EX.length, rr = Math.floor(i / EX.length); s.style.background = W.times[e][rr] != null ? "#F59E0B" : (i === setIdx && W.phase !== "rest" ? "#F6F4EF" : "#2E2D29"); });
  let ne, nr, pre = "";
  if (W.phase === "rest") { ne = W.ex; nr = W.nextR; if (W.newRound) pre = `ROUND ${nr + 1} · `; }
  else { ne = W.ex + 1; nr = W.r; if (ne === EX.length) { ne = 0; nr++; pre = `ROUND ${nr + 1} · `; } }
  if ($("wnext")) $("wnext").textContent = nr > 2 ? "마지막 세트예요" : pre + EX[ne][2][nr] + " " + EX[ne][0];
  if (W.phase === "rest") {
    const left = Math.max(0, (W.restEnd - now) / 1000), col = left <= 10 ? "#F59E0B" : "#F6F4EF";
    $("wrest").textContent = mmss(left * 1000); $("wrest").style.color = col; $("wring").setAttribute("stroke", col);
    $("wring").setAttribute("stroke-dashoffset", (628.3 * (1 - Math.min(1, left / W.restLen))).toFixed(1));
    $("wrestl").textContent = left <= 3 ? "준비!" : "휴식";
    const ld = W.lastDone; $("wlast").textContent = ld ? `방금 · ${EX[ld.e][1]} ${EX[ld.e][2][ld.r]}회 · ${mmss(ld.ms)}` : "";
  } else {
    $("wname").textContent = EX[W.ex][0]; $("wreps").textContent = EX[W.ex][2][W.r];
    const el = W.phase === "go" ? now - W.setStart : 0; $("wset").textContent = mmss(el);
    const prev = W.last && W.last[W.ex + "-" + W.r];
    if (prev && W.phase === "go") { const diff = Math.round((prev - el) / 1000); $("wcmp").textContent = `지난번 ${mmss(prev)}` + (diff >= 0 ? ` · 아직 ${diff}초 여유` : ` · ${-diff}초 느림`); $("wcmp").style.color = diff >= 0 ? "#A8A49B" : "#FDBA74"; }
    else { $("wcmp").textContent = W.phase === "intro" ? "곧 시작해요…" : "지난 기록 없음"; $("wcmp").style.color = "#A8A49B"; }
  }
  const b = $("wbtn"), rest = W.phase === "rest", intro = W.phase === "intro";
  b.disabled = rest || intro;
  b.style.background = rest ? "#2E2D29" : intro ? "#3A3934" : "#F59E0B"; b.style.color = rest || intro ? "#8A867D" : "#121211";
  $("wbt").textContent = rest ? "휴식 중…" : intro ? "준비" : "✓  완료 · 다음";
  $("wbs").textContent = rest ? "휴식은 건너뛸 수 없어요" : intro ? "삡 소리가 나면 시작" : "끝나면 눌러 주세요";
}
function wDoneScreen() {
  const T = W.times, work = T.reduce((a, row) => a + row.reduce((b, x) => b + (x || 0), 0), 0);
  const reps = T.reduce((a, row, e) => a + row.reduce((b, x, r) => b + (x != null ? EX[e][2][r] : 0), 0), 0);
  const col = (r) => T.reduce((a, row) => a + (row[r] || 0), 0);
  $app.innerHTML = `<div class="wrap w" style="gap:14px">
  <div class="eyebrow" style="color:#F59E0B">${W.finished ? "WORKOUT COMPLETE" : "중간에 끝냈어요"}</div>
  <div style="display:flex;align-items:baseline;gap:10px"><span class="num" style="font-size:52px;font-weight:700">${mmss(W.totalMs)}</span><span style="font-size:14px;color:#A8A49B">전체 시간</span></div>
  <div style="display:flex;gap:10px">
    <div class="box" style="flex:1;padding:10px 12px"><div class="label">운동</div><div class="num" style="font-size:18px;font-weight:700">${mmss(work)}</div></div>
    <div class="box" style="flex:1;padding:10px 12px"><div class="label">휴식</div><div class="num" style="font-size:18px;font-weight:700">${mmss(Math.max(0, W.totalMs - work))}</div></div>
    <div class="box" style="flex:1;padding:10px 12px"><div class="label">총 횟수</div><div class="num" style="font-size:18px;font-weight:700">${reps}회</div></div>
  </div>
  <div class="box" style="border-radius:16px;padding:6px 10px">
  <table class="t"><thead><tr><th scope="col" style="width:34%;text-align:left">동작별 시간</th><th scope="col" style="width:16%">R1</th><th scope="col" style="width:16%">R2</th><th scope="col" style="width:16%">R3</th><th scope="col" style="width:18%">합계</th></tr></thead>
  <tbody>${EX.map((e, i) => `<tr><th scope="row">${e[1]}</th>${T[i].map((x) => `<td class="num">${mmss(x)}</td>`).join("")}<td class="num">${mmss(T[i].reduce((a, x) => a + (x || 0), 0))}</td></tr>`).join("")}</tbody>
  <tfoot><tr><th scope="row">라운드</th><td class="num">${mmss(col(0))}</td><td class="num">${mmss(col(1))}</td><td class="num">${mmss(col(2))}</td><td class="num">${mmss(work)}</td></tr></tfoot></table></div>
  <a class="big-btn" href="#" style="margin-top:auto;height:60px;border-radius:18px;font-size:17px;text-decoration:none" id="wh">오늘 화면으로</a>
</div>`;
  document.getElementById("wh").onclick = () => { W = { phase: "start" }; };
}

// ---------- start ----------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.register("deutsch/sw.js", { scope: "deutsch/" }).catch(() => {});
}
window.addEventListener("pageshow", () => { if (view === "hub") renderHub(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && view === "hub") renderHub(); });
route();

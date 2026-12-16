"use strict";
// Robot Runner: a Chrome-dino style runner. World units: the view is 260 x 160.
(() => {
const VW = 260, VH = 160, GROUND_SY = 124, ROBOT_SX = 40;
const RS = 0.40, RW = 40 * RS, RH = 48 * RS; // robot body about the size of the obstacles
const cv = document.getElementById("game"), ctx = cv.getContext("2d");
const pad = document.getElementById("pad"), hint = document.getElementById("hint"), over = document.getElementById("over");
const hintBig = document.getElementById("hintBig");
const D = "#0B1020";
let scale = 1;
function resize() {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); scale = cv.width / VW;
}
window.addEventListener("resize", resize);

// ---------- palettes ----------
const PAL = [
  { s1: "#0E1330", s2: "#141A3D", far: "#1A2149", near: "#222A55", win: "#39437A", road: "#2E3560", line: "#A5B4FC", dash: "#6873A8", under: "#090C1E" }, // night
  { s1: "#3B2763", s2: "#5B3A78", far: "#4A3270", near: "#3A2760", win: "#6B4F8F", road: "#2F2450", line: "#E9D5FF", dash: "#8D74B3", under: "#160F2A" }, // dawn
  { s1: "#BFE3F5", s2: "#D8EEF8", far: "#A9C4D6", near: "#94B0C4", win: "#B7CAD8", road: "#6B7A90", line: "#F8FAFC", dash: "#C7D0DC", under: "#4E5B6E" }, // day
  { s1: "#5A2A1F", s2: "#7A3A25", far: "#6A3324", near: "#522719", win: "#8A4A30", road: "#3A2420", line: "#FED7AA", dash: "#9A6A50", under: "#22120D" }  // dusk
];
const TOD_NAMES = ["Night", "Dawn", "Day", "Sunset"], DIST_NAMES = ["Downtown", "Neon Market", "Skyway", "Factory"];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lerpC = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`; };
const TOD_LEN = 5200, DIST_LEN = 3400;
function palette(dist) {
  const p = dist / TOD_LEN, i = Math.floor(p) % 4, f = p - Math.floor(p), j = (i + 1) % 4;
  const t = f < 0.72 ? 0 : (f - 0.72) / 0.28, s = t * t * (3 - 2 * t), o = {};
  for (const k in PAL[0]) o[k] = s ? lerpC(PAL[i][k], PAL[j][k], s) : PAL[i][k];
  o.tod = i; return o;
}
const districtAt = (wx) => Math.floor(Math.max(0, wx) / DIST_LEN) % 4;

// ---------- random ----------
// Two fixed-seed generators: one for the course (the same every game, so it can be learned), one for the skyline.
let seed = 1, bgSeed = 1;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const brnd = () => { bgSeed = (bgSeed * 22695477 + 1) >>> 0; return bgSeed / 4294967296; };
const br = (a, b) => a + brnd() * (b - a);
// Speed and difficulty follow distance, not time, so every game builds the same course.
function speedAt(d) { const sc = d / 10; const base = Math.min(330, Math.sqrt(150 * 150 + 2.7 * Math.max(0, d))); return Math.min(430, base + (sc > 500 ? Math.min(100, (sc - 500) * 0.06) : 0)); }

// ---------- state ----------
let S;
function reset() {
  seed = 20261216; bgSeed = 77;
  S = {
    mode: "ready", t: 0, dist: 0, speed: 150, lives: 3, inv: 0, hitFace: 0, score: 0,
    segs: [], plats: [], obs: [], genX: 0, genY: 0, lastChunk: "flat",
    r: { x: 0, y: 0, vy: 0, ground: true, hold: 0, holding: false, rot: 0 }, bats: [], pops: [], bonus: 0, charge: 0, fly: null, flyUsed: false, flyRot: 0, moonY: 28,
    camY: 0, bg: [[], []], bgX: [0, 0], shake: 0, over: 0, buffer: 0, coyote: 0
  };
  addSeg(-200, 520, 0, 0, "road"); S.genX = 520; S.genY = 0;
  while (S.genX < 900) genChunk();
}
const addSeg = (x0, x1, y0, y1, kind) => S.segs.push({ x0, x1, y0, y1, kind });

// ---------- level generation ----------
function stage(x) { const s = x / 10; return s < 250 ? 0 : s < 520 ? 1 : s < 900 ? 2 : s < 1400 ? 3 : 4; }
function obstacleGap(x) { return speedAt(x) * rr(1.25, 2.45) + 55; }
const bat = (x, y) => S.bats.push({ x, y, taken: false });
function putObstacles(x0, x1, y, allowDrone) {
  let x = x0 + rr(60, 140);
  while (x < x1 - 30) {
    const sc = x / 10;
    const kinds = ["cone", "barrier", "crate", "cone", "barrier"]; if (allowDrone && sc > 120) kinds.push("droneLow", "droneMid"); if (allowDrone && sc > 300) kinds.push("droneLow", "droneMid");
    const k = kinds[Math.floor(rnd() * kinds.length)];
    const w = { cone: 14, barrier: 24, crate: 15, droneLow: 24, droneMid: 24 }[k];
    // some drones fly toward the robot, like the birds in the dino game
    const vx = k.startsWith("drone") && sc > 200 && rnd() < 0.55 ? -rr(40, 80) : 0;
    // a flying drone starts moving when it comes on screen and meets the robot at x
    const ox = vx ? x + (-vx) * 300 / (speedAt(x) - vx) : x;
    S.obs.push({ kind: k, x: ox, y, w, vx, trig: ox - 300, alive: true, fly: null });
    // batteries: on top of ground obstacles for a short jump, high up for a long jump, on the road before a mid drone
    const b = rnd();
    if (k === "droneMid") { if (b < 0.5) bat(x - 26, y - 3); }
    else if (k === "droneLow") { if (b < 0.35) bat(x + 8, y - 44); }
    else if (b < 0.35) bat(x + w / 2 - 3, y - 30);
    else if (b < 0.5) bat(x + w / 2 - 3, y - 62);
    if (sc > 600 && rnd() < 0.15 && (k === "cone" || k === "crate")) { S.obs.push({ kind: k, x: x + w + 2, y, w, alive: true, fly: null }); x += w + 2; }
    const g = obstacleGap(x); if (rnd() < 0.3) bat(x + g * 0.5, y - 3); x += g;
  }
}
function genChunk() {
  const x = S.genX, y = S.genY, st = stage(x), sp = speedAt(x);
  const choices = ["flat"]; if (st >= 1 && S.lastChunk !== "ramp") choices.push("ramp"); if (st >= 2 && S.lastChunk !== "plats") choices.push("plats", "plats");
  const c = S.lastChunk !== "flat" ? "flat" : choices[Math.floor(rnd() * choices.length)];
  S.lastChunk = c;
  if (c === "flat") {
    const L = st === 0 ? rr(500, 900) : rr(260, 520);
    addSeg(x, x + L, y, y, "road"); putObstacles(x, x + L, y, true); S.genX = x + L;
  } else if (c === "ramp") {
    const up = y > -60 ? 1 : -1, H = rr(60, 90) * up, run = Math.abs(H) * 3.1, top = rr(320, 520);
    addSeg(x, x + run, y, y - H, "ramp");
    addSeg(x + run, x + run + top, y - H, y - H, "road"); putObstacles(x + run, x + run + top, y - H, true);
    S.genX = x + run + top; S.genY = y - H;
  } else {
    // floating platforms: lengths are set in seconds of running, so they grow with speed
    const n = st === 2 ? 3 : st === 3 ? Math.floor(rr(4, 6)) : Math.floor(rr(5, 8));
    const lenT = st === 2 ? [0.7, 1.0] : st === 3 ? [0.55, 0.85] : [0.4, 0.7];
    const gapT = st === 2 ? [0.26, 0.34] : st === 3 ? [0.28, 0.38] : [0.3, 0.42];
    addSeg(x, x + 60, y, y, "road");
    let px = x + 60, py = y - 16;
    for (let i = 0; i < n; i++) {
      px += sp * rr(gapT[0], gapT[1]);
      if (st >= 3 && i > 0) py = Math.max(y - 48, Math.min(y - 8, py + [-16, 0, 16][Math.floor(rnd() * 3)]));
      if (i === n - 1) py = Math.max(py, y - 16);
      const w = sp * rr(lenT[0], lenT[1]);
      const moving = st >= 3 && i > 0 && i < n - 1 && rnd() < (st === 3 ? 0.25 : 0.4);
      S.plats.push({ x0: px, x1: px + w, y: py, moving, amp: 9, ph: rnd() * 6.28 });
      const pb = rnd();
      if (pb < 0.4) bat(px + w * 0.5, py - 3); else if (pb < 0.65 && i < n - 1) bat(px + w + 4, py - 46);
      if (st >= 4 && w > 110 && !moving && rnd() < 0.5) S.obs.push({ kind: "cone", x: px + w * 0.55, y: py, w: 14, alive: true, fly: null, plat: S.plats[S.plats.length - 1] });
      px += w;
    }
    px += sp * rr(gapT[0], gapT[1]);
    S.genX = px; S.genY = y;
    S.segs.push({ x0: x + 60, x1: px, gap: true, y0: y, y1: y, kind: "gap" });
  }
}
function platY(p) { return p.y + (p.moving ? Math.sin(S.t * 2.4 + p.ph) * p.amp : 0); }
function surfaceAt(x) {
  // highest solid surface under x (smallest y), or null
  let best = null;
  for (const s of S.segs) if (!s.gap && x >= s.x0 && x <= s.x1) { const y = s.y0 + (s.y1 - s.y0) * (x - s.x0) / (s.x1 - s.x0 || 1); if (best === null || y < best) best = y; }
  return best;
}
function platAt(x) { for (const p of S.plats) if (x >= p.x0 && x <= p.x1) return p; return null; }

// ---------- input ----------
let pressed = false;
const pull = { on: false, y0: 0, dy: 0, id: null };
const pullEl = document.getElementById("pull");
function pullShow() {
  pullEl.style.opacity = pull.on ? "1" : "0";
  pullEl.style.transform = `translate(-50%, ${Math.min(90, pull.dy) - 40}px)`;
  pullEl.textContent = pull.dy >= 80 ? "↻ Release to refresh" : "↓ Pull further to refresh";
  pullEl.classList.toggle("ready", pull.dy >= 80);
}
async function refresh() {
  pullEl.textContent = "Refreshing…";
  try {
    const ks = (await caches.keys()).filter((k) => k.startsWith("robot-"));
    for (const k of ks) {
      const c = await caches.open(k);
      for (const u of ["./", "index.html", "game.js?v=14", "manifest.webmanifest"]) {
        try { const r = await fetch(u, { cache: "reload" }); if (r.ok) await c.put(new URL(u, location.href).href, r); } catch (e) {}
      }
    }
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) reg.update();
  } catch (e) {}
  location.reload();
}
pad.addEventListener("pointerdown", (e) => { pull.id = e.pointerId; pull.y0 = e.clientY; pull.dy = 0; });
window.addEventListener("pointermove", (e) => {
  if (pull.id !== e.pointerId) return;
  pull.dy = e.clientY - pull.y0;
  if (!pull.on && pull.dy > 20) { pull.on = true; up(); }
  if (pull.on) pullShow();
});
window.addEventListener("pointerup", (e) => {
  if (pull.id !== e.pointerId) return;
  pull.id = null;
  if (pull.on) { const go = pull.dy >= 80; pull.on = false; pullShow(); if (go) refresh(); }
});
function down(e) {
  if (e) e.preventDefault();
  audioInit();
  if (S.mode === "over") { if (S.over > 0.6) start(); return; }
  pressed = true; pad.classList.add("press");
  if (S.mode === "ready") { start(); return; }
  if (S.mode !== "run") return;
  if (S.r.ground || S.coyote > 0) doJump(); else S.buffer = 0.15;
}
function doJump() {
  const r = S.r; r.vy = -235; r.ground = false; r.hold = 0; r.holding = true; S.coyote = 0; S.buffer = 0; S.jumps = (S.jumps || 0) + 1; beep(520, 0.06, "square", 0.05);
}
function up() { pressed = false; pad.classList.remove("press"); const r = S.r; if (r.holding) { r.holding = false; if (r.vy < -120) r.vy = -120; } }
pad.addEventListener("pointerdown", down);
// Easter egg: tap the moon (or sun) once per game to fly sideways for 3 seconds at 1.5x speed
cv.addEventListener("pointerdown", (e) => {
  const b = cv.getBoundingClientRect(), lx = (e.clientX - b.left) / b.width * VW, ly = (e.clientY - b.top) / b.height * VH;
  if (S.mode === "run" && !S.flyUsed && !pull.on && Math.hypot(lx - 150, ly - S.moonY) < 15) { e.preventDefault(); audioInit(); startFly(); return; }
  down(e);
});
function startFly() {
  const r = S.r; S.flyUsed = true; S.fly = { t: 0 }; r.ground = false; r.vy = 0; r.holding = false; S.buffer = 0;
  beep(200, 0.5, "sawtooth", 0.045, 900); setTimeout(() => beep(700, 0.25, "triangle", 0.04, 1100), 120);
}
function flyFloor(cx) { const p = platAt(cx), sy = surfaceAt(cx); let g = sy; if (p) { const py = platY(p); if (g === null || py < g) g = py; } return g; }
window.addEventListener("pointerup", up); window.addEventListener("pointercancel", (e) => { up(); if (pull.id === e.pointerId) { pull.id = null; pull.on = false; pullShow(); } });
document.getElementById("again").addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); start(); });
window.addEventListener("keydown", (e) => { if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); if (!e.repeat) down(); } });
window.addEventListener("keyup", (e) => { if (e.code === "Space" || e.code === "ArrowUp") up(); });

// ---------- sound ----------
let AC = null, muted = false;
try { muted = localStorage.getItem("robot_mute") === "1"; } catch (e) {}
const soundBtn = document.getElementById("sound");
function drawSoundBtn() { soundBtn.innerHTML = muted ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 8a5 5 0 010 8"/></svg>'; soundBtn.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound"); }
soundBtn.addEventListener("pointerdown", (e) => { e.stopPropagation(); muted = !muted; try { localStorage.setItem("robot_mute", muted ? "1" : "0"); } catch (x) {} drawSoundBtn(); });
drawSoundBtn();
function audioInit() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === "suspended") AC.resume(); }
function beep(f, d, type, vol, f2) {
  if (!AC || muted) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
}

// ---------- flow ----------
let best = 0; try { best = +localStorage.getItem("robot_best") || 0; } catch (e) {}
function start() {
  reset(); S.mode = "run"; hint.style.display = "none"; over.style.display = "none";
}
function gameOver() {
  S.mode = "over"; S.over = 0; best = Math.max(best, Math.floor(S.score)); try { localStorage.setItem("robot_best", String(best)); } catch (e) {}
  document.getElementById("sc").textContent = Math.floor(S.score); document.getElementById("bs").textContent = best;
  S.newBest = Math.floor(S.score) >= best && best > 0;
  document.getElementById("where").textContent = `You reached ${DIST_NAMES[districtAt(S.r.x)]} · ${TOD_NAMES[palette(S.dist).tod]}`;
  hint.style.display = "none"; over.style.display = "flex";
  beep(300, 0.5, "sawtooth", 0.05, 80);
}
// 10 batteries bring back one heart (max 3); a full gauge waits until a heart is lost
function refill() { S.lives++; S.charge = 0; S.pops.push({ x: S.r.x + RW / 2 - 3.5, y: S.r.y - RH - 6, t: 0, txt: "+1 \u2665", col: "248,113,113" }); setTimeout(() => beep(660, 0.09, "triangle", 0.06, 990), 0); setTimeout(() => beep(990, 0.14, "triangle", 0.06, 1320), 110); }
function hurt(fell) {
  if (S.inv > 0 && !fell) return;
  S.lives--; S.hitFace = 0.6; S.inv = 1.6; S.shake = 0.25; beep(180, 0.25, "square", 0.06, 90);
  if (S.lives > 0 && S.charge >= 10) refill();
  if (S.lives <= 0) { gameOver(); return; }
  if (fell) {
    const r = S.r; let tx = null, ty = 0;
    for (const p of S.plats) if (p.x0 > r.x + 10) { if (tx === null || p.x0 < tx) { tx = p.x0; ty = p.y; } }
    for (const s of S.segs) if (!s.gap && s.x0 > r.x + 10 && (tx === null || s.x0 < tx)) { tx = s.x0; ty = s.y0; }
    if (tx === null) tx = r.x + 80;
    r.x = tx + 4; r.y = ty - 70; r.vy = 0; r.ground = false;
    for (const o of S.obs) if (o.x > r.x - 10 && o.x < r.x + 140) o.alive = false;
  }
}

// ---------- update ----------
const G = 900, G_HOLD = 380, HOLD_MAX = 0.24;
function update(dt) {
  if (S.mode === "over") { S.over += dt; return; }
  if (S.mode !== "run" || pull.on) return;
  S.t += dt;
  const r = S.r;
  S.speed = speedAt(r.x);
  if (S.buffer > 0) S.buffer -= dt; if (S.coyote > 0) S.coyote -= dt;
  S.flyRot = S.fly ? Math.min(90, S.flyRot + dt * 450) : Math.max(0, S.flyRot - dt * 450);
  const dx = S.speed * (S.fly ? 1.5 : 1) * dt; r.x += dx; S.dist += dx;
  const before = S.score; S.score = S.dist / 10 + S.bonus;
  if (Math.floor(S.score / 100) !== Math.floor(before / 100)) beep(880, 0.08, "square", 0.035, 1320);
  if (S.inv > 0) S.inv -= dt; if (S.hitFace > 0) S.hitFace -= dt; if (S.shake > 0) S.shake -= dt;
  while (S.genX < r.x + 700) genChunk();
  // physics
  const cx = r.x + RW / 2;
  if (S.fly) {
    const f = S.fly; f.t += dt;
    const g = flyFloor(cx); if (g !== null) f.g = g;
    const target = (f.g ?? r.y) - 36; r.y += (target - r.y) * Math.min(1, dt * 5); r.vy = 0; r.rot += (0 - r.rot) * Math.min(1, dt * 10);
    if (f.t >= 3 && g !== null) { S.fly = null; r.vy = 0; S.inv = Math.max(S.inv, 0.6); }
  } else if (!r.ground) {
    if (r.holding && pressed && r.hold < HOLD_MAX && r.vy < 0) { r.hold += dt; r.vy += G_HOLD * dt; }
    else { r.holding = false; r.vy += G * dt; }
    const prev = r.y; r.y += r.vy * dt;
    if (r.vy >= 0) {
      const p = platAt(cx), sy = surfaceAt(cx);
      let land = null;
      if (p) { const py = platY(p); if (prev <= py + 3 && r.y >= py) land = py; }
      if (sy !== null && prev <= sy + 3 && r.y >= sy && (land === null || sy < land)) land = sy;
      if (land !== null) { r.y = land; r.vy = 0; r.ground = true; if (S.buffer > 0 || pressed) doJump(); }
    }
  } else {
    const p = platAt(cx), sy = surfaceAt(cx);
    let g = null;
    if (p) { const py = platY(p); if (Math.abs(py - r.y) < 12) g = py; }
    if (sy !== null && Math.abs(sy - r.y) < 12 && (g === null || sy < g)) g = sy;
    if (g === null) { r.ground = false; r.vy = 0; S.coyote = 0.1; } else r.y = g;
  }
  // slope rotation
  let target = 0;
  if (S.fly) target = r.rot;
  if (r.ground) { const a = surfaceAt(r.x + 4), b = surfaceAt(r.x + RW - 4); if (a !== null && b !== null && !platAt(cx)) target = Math.atan2(b - a, RW - 8) * 180 / Math.PI; }
  r.rot += (target - r.rot) * Math.min(1, dt * 12);
  // fall
  if (!S.fly && r.y > S.camY + 150) { hurt(true); if (S.mode !== "run") return; }
  // obstacles
  const bx0 = r.x + RW * 0.17, bx1 = r.x + RW * 0.83, by0 = r.y - RH * 0.92, by1 = r.y - 2;
  for (const o of S.obs) {
    if (o.fly) { o.fly.t += dt; o.fly.vy += G * dt; o.x += o.fly.vx * dt; o.fly.y += o.fly.vy * dt; continue; }
    if (!o.alive) continue;
    if (o.vx && r.x > o.trig) o.x += o.vx * dt;
    const oy = o.plat ? platY(o.plat) : o.y, box = obBox(o, oy);
    if (!S.fly && bx1 > box[0] && bx0 < box[2] && by1 > box[1] && by0 < box[3]) {
      if (S.inv <= 0) { hurt(false); o.fly = { vx: 120, vy: -200, y: 0, t: 0, rot: 0 }; o.alive = false; if (S.mode !== "run") return; }
    }
  }
  // batteries
  for (const b of S.bats) {
    if (b.taken) continue;
    if (bx1 > b.x && bx0 < b.x + 7 && by1 > b.y - 10 && by0 < b.y) { b.taken = true; S.bonus += 20; S.pops.push({ x: b.x, y: b.y - 12, t: 0, txt: "+20" }); beep(1100, 0.07, "triangle", 0.06, 1650);
      if (S.charge < 10) S.charge++;
      if (S.charge >= 10 && S.lives < 3) refill(); }
  }
  for (const p of S.pops) p.t += dt; S.pops = S.pops.filter((p) => p.t < (p.col ? 1.1 : 0.7));
  // camera follows the ground height smoothly
  S.camTarget = S.fly ? (S.fly.g ?? S.camTarget) : r.ground ? r.y : (S.camTarget ?? 0);
  S.camY += ((S.camTarget) - S.camY) * Math.min(1, dt * 3.2);
  // cleanup
  const cut = r.x - 300;
  S.segs = S.segs.filter((s) => s.x1 > cut); S.plats = S.plats.filter((p) => p.x1 > cut); S.obs = S.obs.filter((o) => o.x > cut - 100 && (!o.fly || o.fly.t < 2)); S.bats = S.bats.filter((b) => b.x > cut);
}
function obBox(o, y) {
  switch (o.kind) {
    case "cone": return [o.x + 1, y - 16, o.x + 13, y];
    case "barrier": return [o.x, y - 16, o.x + 24, y];
    case "crate": return [o.x, y - 15, o.x + 15, y];
    case "droneLow": return [o.x + 3, y - 18, o.x + 21, y - 8];
    case "droneMid": return [o.x + 3, y - 36, o.x + 21, y - 25];
  }
}

// ---------- drawing helpers ----------
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function fillStroke(fill, stroke, lw) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function circle(x, y, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); fillStroke(fill, stroke, lw); }
function poly(pts, fill, stroke, lw) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.lineJoin = "round"; fillStroke(fill, stroke, lw); }

function drawRobot(x, yb, face, rot, flame, alpha, big) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(x + RW / 2, yb); ctx.rotate(rot * Math.PI / 180); ctx.scale(RS, RS); ctx.translate(-20, -48);
  ctx.lineCap = "round";
  ctx.strokeStyle = D; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(20, 1); ctx.lineTo(20, 7); ctx.stroke();
  circle(20, 2.5, 2.4, "#2DD4BF", D, 1);
  rrect(4, 6, 32, 24, 5); fillStroke("#F1F5F9", D, 1.6);
  rrect(8, 10, 24, 13, 3); fillStroke("#0B1220");
  if (face === "run") { ctx.fillStyle = "#5EEAD4"; rrect(12, 14, 4, 5, 1.5); ctx.fill(); rrect(24, 14, 4, 5, 1.5); ctx.fill(); }
  else if (face === "jump") { ctx.strokeStyle = "#5EEAD4"; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(11.5, 18.5); ctx.lineTo(14, 15); ctx.lineTo(16.5, 18.5); ctx.moveTo(23.5, 18.5); ctx.lineTo(26, 15); ctx.lineTo(28.5, 18.5); ctx.stroke(); }
  else { ctx.strokeStyle = "#F87171"; ctx.lineWidth = 1.8; ctx.beginPath(); for (const ox of [12, 24]) { ctx.moveTo(ox, 14.5); ctx.lineTo(ox + 4, 18.5); ctx.moveTo(ox + 4, 14.5); ctx.lineTo(ox, 18.5); } ctx.stroke(); }
  ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(27, 11.8); ctx.lineTo(30, 11.8); ctx.stroke();
  circle(10, 26.5, 1.4, "#2DD4BF"); circle(30, 26.5, 1.4, "#F472B6");
  ctx.beginPath(); ctx.rect(16.5, 30, 7, 3); fillStroke("#94A3B8", D, 1);
  if (flame) {
    const f = big ? 24 + Math.sin(S.t * 40) * 6 : 6 + Math.sin(S.t * 40) * 2;
    const w = big ? 9 : 5; poly([20 - w, 47, 20, 47 + f + 4, 20 + w, 47], "#FB923C", D, 1); poly([20 - w / 2, 47, 20, 47 + f, 20 + w / 2, 47], "#FDE047");
  }
  poly([20, 33, 35.5, 46, 4.5, 46], "#334155", "#1F2937", 5);
  ctx.setLineDash([2, 1.7]); ctx.lineDashOffset = -(S.r.x * 0.35) % 3.7; poly([20, 33, 35.5, 46, 4.5, 46], null, "#64748B", 2.6); ctx.setLineDash([]);
  for (const [wx, wy, wr] of [[20, 36.5, 2.4], [9.5, 43.5, 3], [30.5, 43.5, 3]]) {
    circle(wx, wy, wr, "#94A3B8", D, 1);
    const a = S.r.x * 0.25; ctx.strokeStyle = D; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * wr * 0.8, wy + Math.sin(a) * wr * 0.8); ctx.lineTo(wx - Math.cos(a) * wr * 0.8, wy - Math.sin(a) * wr * 0.8); ctx.stroke();
    circle(wx, wy, wr * 0.35, D);
  }
  ctx.restore();
}
function drawObstacle(o, sx, sy) {
  ctx.save();
  if (o.fly) { ctx.translate(sx + o.w / 2, sy + o.fly.y - 8); ctx.rotate(o.fly.t * 6); ctx.translate(-(sx + o.w / 2), -(sy - 8)); ctx.globalAlpha = Math.max(0, 1 - o.fly.t / 1.2); }
  const x = sx, b = sy;
  ctx.lineJoin = "round";
  if (o.kind === "cone") {
    poly([x + 7, b - 17, x + 13, b - 3, x + 1, b - 3], "#FB923C", D, 1.4); poly([x + 5.2, b - 11, x + 8.8, b - 11, x + 10, b - 8, x + 4, b - 8], "#FFFFFF");
    rrect(x - 1, b - 3.5, 16, 3.5, 1); fillStroke("#C2410C", D, 1.2);
  } else if (o.kind === "barrier") {
    for (const lx of [x + 3, x + 18]) { ctx.beginPath(); ctx.rect(lx, b - 9, 2.4, 9); fillStroke("#94A3B8", D, 1); }
    rrect(x, b - 16, 24, 7.5, 1.5); fillStroke("#EF4444", D, 1.4);
    ctx.fillStyle = "#FFF"; for (const s of [4, 12]) { ctx.beginPath(); ctx.moveTo(x + s, b - 9.2); ctx.lineTo(x + s + 4, b - 15.2); ctx.lineTo(x + s + 7, b - 15.2); ctx.lineTo(x + s + 3, b - 9.2); ctx.fill(); }
  } else if (o.kind === "crate") {
    rrect(x, b - 15, 15, 15, 1.6); fillStroke("#F97316", D, 1.4);
    ctx.strokeStyle = "#C2410C"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 2.5, b - 12.5); ctx.lineTo(x + 12.5, b - 2.5); ctx.moveTo(x + 12.5, b - 12.5); ctx.lineTo(x + 2.5, b - 2.5); ctx.stroke();
  } else {
    const y = (o.kind === "droneLow" ? b - 19 : b - 37) + Math.sin(S.t * 5 + o.x * 0.1) * 1.2;
    ctx.strokeStyle = D; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 3, y + 2); ctx.lineTo(x + 21, y + 2); ctx.stroke();
    const sp = 3 + Math.abs(Math.sin(S.t * 30)) * 2.5;
    for (const rx of [x + 3, x + 21]) { ctx.beginPath(); ctx.ellipse(rx, y + 1, sp, 1.3, 0, 0, 6.28); fillStroke("#E2E8F0", D, 0.8); }
    rrect(x + 5, y + 3, 14, 7, 3.5); fillStroke("#F87171", D, 1.3); circle(x + 12, y + 6.5, 1.8, "#FEF08A");
  }
  ctx.restore();
}
function drawBattery(x, b) {
  // b is the bottom of the battery
  rrect(x + 2, b - 11, 3, 1.8, 0.6); fillStroke("#94A3B8", D, 0.8);
  rrect(x, b - 9.5, 7, 9.5, 1.4); fillStroke("#FDE047", D, 1.2);
  ctx.fillStyle = "#0F766E"; ctx.beginPath(); ctx.moveTo(x + 4, b - 8.2); ctx.lineTo(x + 1.9, b - 4.4); ctx.lineTo(x + 3.4, b - 4.4); ctx.lineTo(x + 2.9, b - 1.3); ctx.lineTo(x + 5.1, b - 5.3); ctx.lineTo(x + 3.6, b - 5.3); ctx.closePath(); ctx.fill();
}
function drawPlatform(p, sx, sy) {
  const w = (p.x1 - p.x0);
  ctx.fillStyle = "rgba(45,212,191,.22)"; ctx.fillRect(sx, sy + 8, w, 4);
  rrect(sx, sy + 4.5, w, 4, 1); fillStroke("#475569", D, 1.2);
  rrect(sx, sy, w, 5.5, 1.5); fillStroke("#E2E8F0", D, 1.4);
  ctx.fillStyle = "#5EEAD4"; for (let lx = 5; lx < w - 8; lx += 12) { rrect(sx + lx, sy + 6, 4, 1.6, 0.8); ctx.fill(); }
}
function drawHeart(x, y, full) {
  ctx.beginPath(); ctx.moveTo(x + 5, y + 8.5); ctx.bezierCurveTo(x - 2, y + 4, x + 0.5, y - 1.5, x + 5, y + 2); ctx.bezierCurveTo(x + 9.5, y - 1.5, x + 12, y + 4, x + 5, y + 8.5); ctx.closePath();
  fillStroke(full ? "#F87171" : "rgba(255,255,255,.08)", full ? D : "rgba(203,213,225,.55)", 1);
}

// ---------- background layers ----------
const PAR = [0.18, 0.42];
function genBg(L, upTo) {
  const arr = S.bg[L];
  while (S.bgX[L] < upTo) {
    const x = S.bgX[L], d = districtAt(x / PAR[L]);
    let w, h, kind = d;
    if (d === 1) { w = br(24, 38); h = L ? br(18, 30) : br(16, 32); }
    else if (d === 3) { w = br(24, 40); h = L ? br(16, 30) : br(20, 44); }
    else if (d === 2) { w = br(16, 28); h = L ? br(30, 56) : br(24, 50); }
    else { w = br(14, 26); h = L ? br(34, 72) : br(24, 52); }
    const wins = []; if (L) for (let wy = 5; wy < h - 4; wy += 7) for (let wx = 3; wx < w - 3; wx += 6) if (brnd() < 0.16) wins.push(wx, wy);
    arr.push({ x, w, h, kind, wins, chim: d === 3 && L && brnd() < 0.5 ? br(4, w - 8) : -1, chimH: br(16, 30) });
    S.bgX[L] = x + w + (L ? br(3, 9) : br(0, 4));
  }
  while (arr.length && arr[0].x + arr[0].w < upTo - 600) arr.shift();
}
function drawBg(pal, camX, base) {
  ctx.fillStyle = pal.s1; ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = pal.s2; ctx.fillRect(0, base * 0.55, VW, VH);
  // sun / moon
  const tod = pal.tod, ox = 150, oy = tod === 2 ? 26 : 28;
  S.moonY = oy + (base - GROUND_SY) * 0.15;
  ctx.fillStyle = tod === 2 ? "rgba(254,240,138,.9)" : tod === 3 ? "rgba(253,186,116,.8)" : "rgba(241,245,249,.55)"; ctx.beginPath(); ctx.arc(ox, S.moonY, 7, 0, 6.28); ctx.fill();
  for (let L = 0; L < 2; L++) {
    const off = camX * PAR[L]; genBg(L, off + VW + 40);
    const col = L ? pal.near : pal.far, by = base + (L ? 0 : -6);
    for (const b of S.bg[L]) {
      const x = b.x - off; if (x > VW || x + b.w < 0) continue;
      ctx.fillStyle = col; ctx.fillRect(x, by - b.h, b.w, b.h + 200);
      if (b.kind === 1 && L) { ctx.beginPath(); ctx.moveTo(x - 2, by - b.h); ctx.lineTo(x + b.w + 2, by - b.h); ctx.lineTo(x + b.w - 2, by - b.h - 5); ctx.lineTo(x + 2, by - b.h - 5); ctx.fill(); }
      if (b.kind === 2 && L) { ctx.fillRect(x - 3, by - 40, b.w + 10, 5); ctx.fillRect(x + b.w / 2, by - 35, 4, 35); }
      if (b.chim >= 0) ctx.fillRect(x + b.chim, by - b.h - b.chimH, 5, b.chimH);
      if (L && pal.tod !== 2) { ctx.fillStyle = pal.win; for (let i = 0; i < b.wins.length; i += 2) ctx.fillRect(x + b.wins[i], by - b.h + b.wins[i + 1], 2, 3); }
    }
  }
  ctx.fillStyle = pal.under; ctx.fillRect(0, base, VW, VH);
}

// ---------- render ----------
// the strip above the canvas (kept clear of the iPhone status-bar blur) takes the sky colour
const topEl = document.getElementById("top"); let lastSky = "";
function render() {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const r = S.r, pal = palette(S.dist), camX = r.x - ROBOT_SX;
  const shake = S.mode === "run" && S.shake > 0 ? (Math.random() - 0.5) * 3 : 0;
  const camY = S.camY;
  const SY = (wy) => wy - camY + GROUND_SY;
  const base = GROUND_SY + (-camY) * 0.55;
  if (pal.s1 !== lastSky) { lastSky = pal.s1; topEl.style.background = pal.s1; }
  drawBg(pal, camX, Math.max(GROUND_SY, base));
  ctx.save(); ctx.translate(shake, 0);
  // road segments
  for (const s of S.segs) {
    const x0 = s.x0 - camX, x1 = s.x1 - camX; if (x1 < -5 || x0 > VW + 5) continue;
    if (s.gap) continue;
    const y0 = SY(s.y0), y1 = SY(s.y1), elevated = s.y0 < -30 && s.y1 < -30 && s.kind === "road";
    ctx.fillStyle = pal.road; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    if (elevated) { ctx.lineTo(x1, y1 + 13); ctx.lineTo(x0, y0 + 13); } else { ctx.lineTo(x1, VH + 5); ctx.lineTo(x0, VH + 5); }
    ctx.closePath(); ctx.fill();
    if (elevated) {
      ctx.fillStyle = pal.under; ctx.fillRect(x0, y0 + 13, x1 - x0, 2.5);
      ctx.fillStyle = pal.near; for (let px = Math.ceil(s.x0 / 70) * 70; px < s.x1; px += 70) ctx.fillRect(px - camX, y0 + 15, 8, VH);
      ctx.fillStyle = "#5C6699"; ctx.fillRect(x0, y0 - 7, x1 - x0, 1.4); for (let px = Math.ceil(s.x0 / 14) * 14; px < s.x1; px += 14) ctx.fillRect(px - camX, y0 - 7, 1.4, 7);
    }
    ctx.strokeStyle = pal.line; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    // no lane dashes: they flicker at speed and pull the eye away from the obstacles
    // gap edges
    ctx.fillStyle = pal.line;
    if (!S.segs.some((o) => o !== s && !o.gap && Math.abs(o.x0 - s.x1) < 1)) ctx.fillRect(x1 - 1.6, y1, 1.6, elevated ? 13 : VH);
    if (!S.segs.some((o) => o !== s && !o.gap && Math.abs(o.x1 - s.x0) < 1)) ctx.fillRect(x0, y0, 1.6, elevated ? 13 : VH);
  }
  for (const p of S.plats) { const x = p.x0 - camX; if (x > VW + 5 || p.x1 - camX < -5) continue; drawPlatform(p, x, SY(platY(p))); }
  for (const b of S.bats) { if (b.taken) continue; const x = b.x - camX; if (x > VW + 10 || x < -10) continue; drawBattery(x, SY(b.y) + Math.sin(S.t * 4 + b.x * 0.05) * 1.2); }
  ctx.textAlign = "center"; ctx.font = "800 7px -apple-system, system-ui, sans-serif";
  for (const p of S.pops) { const L = p.col ? 1.1 : 0.7; ctx.fillStyle = `rgba(${p.col || "253,224,71"},${1 - p.t / L})`; ctx.fillText(p.txt, p.x + 3.5 - camX, SY(p.y) - p.t * 16); }
  ctx.textAlign = "left";
  for (const o of S.obs) { const x = o.x - camX; if (x > VW + 30 || x < -60) continue; const oy = o.plat ? platY(o.plat) : o.y; drawObstacle(o, x, SY(oy)); }
  {
    const face = S.hitFace > 0 || S.mode === "over" ? "hit" : r.ground ? "run" : "jump";
    const blink = S.inv > 0 && S.mode === "run" ? (Math.floor(S.t * 12) % 2 ? 0.35 : 1) : 1;
    // while flying the robot turns about its centre, so the tread flame points backwards
    const fr = S.flyRot * Math.PI / 180, fdx = -RH / 2 * Math.sin(fr), fdy = -RH / 2 * (1 - Math.cos(fr));
    drawRobot(ROBOT_SX + fdx, SY(r.y) + fdy, S.fly ? "jump" : face, S.mode === "over" ? -16 : r.rot + S.flyRot, !!S.fly || (!r.ground && r.vy < 60), blink, !!S.fly);
  }
  ctx.restore();
  // speed streaks when fast
  if (S.mode === "run" && (S.speed > 230 || S.fly)) { ctx.strokeStyle = "rgba(125,211,252,.35)"; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { const yy = SY(r.y) - RH * 0.8 + k * 7, len = S.fly ? 22 : (S.speed - 200) / 8; ctx.beginPath(); ctx.moveTo(ROBOT_SX - 4 - k * 3, yy); ctx.lineTo(ROBOT_SX - 4 - k * 3 - len, yy); ctx.stroke(); } }
  // HUD
  for (let i = 0; i < 3; i++) drawHeart(8 + i * 14, 8, i < S.lives);
  // battery gauge: 10 fills a heart
  const full = S.charge >= 10, glow = full && Math.floor(S.t * 3) % 2 === 0;
  ctx.save(); ctx.translate(54, 7); ctx.scale(0.85, 0.85); drawBattery(0, 12); ctx.restore();
  ctx.font = "700 6.5px ui-monospace, Menlo, monospace"; ctx.fillStyle = full ? (glow ? "#FDE047" : "#FBBF24") : pal.tod === 2 ? "rgba(15,23,42,.7)" : "rgba(226,232,240,.8)";
  ctx.fillText(S.charge + "/10", 62, 16);
  ctx.textAlign = "right"; ctx.font = "700 6.5px ui-monospace, Menlo, monospace"; ctx.fillStyle = pal.tod === 2 ? "rgba(15,23,42,.6)" : "rgba(203,213,225,.65)";
  ctx.fillText("HI " + String(Math.max(best, 0)).padStart(5, "0"), VW - 8, 12);
  ctx.font = "700 9px ui-monospace, Menlo, monospace"; ctx.fillStyle = pal.tod === 2 ? "#0F172A" : "#F1F5F9";
  ctx.fillText(String(Math.floor(S.score)).padStart(5, "0"), VW - 8, 23);
  ctx.textAlign = "left";
  if (S.mode === "over") {
    ctx.fillStyle = "rgba(5,7,15,.35)"; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = "center"; ctx.fillStyle = "#F8FAFC"; ctx.font = "800 18px -apple-system, system-ui, sans-serif";
    ctx.fillText("GAME OVER", VW / 2, 66);
    if (S.newBest) { ctx.fillStyle = "#FBBF24"; ctx.font = "800 10px -apple-system, system-ui, sans-serif"; ctx.fillText("NEW BEST!", VW / 2, 82); }
    ctx.textAlign = "left";
  }
  if (pull.on) {
    ctx.fillStyle = "rgba(5,7,15,.45)"; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = "center"; ctx.fillStyle = "#F8FAFC"; ctx.font = "700 11px -apple-system, system-ui, sans-serif";
    ctx.fillText("Paused", VW / 2, 70); ctx.textAlign = "left";
  }
}

// ---------- loop ----------
let last = 0, paused = false;
function frame(ts) {
  const dt = Math.min(0.033, (ts - last) / 1000 || 0); last = ts;
  requestAnimationFrame(frame);
  try { if (!paused) update(dt); } catch (e) { console.error(e); }
  try { render(); } catch (e) { console.error(e); }
}
document.addEventListener("visibilitychange", () => { paused = document.hidden; });
reset(); resize(); requestAnimationFrame((t) => { last = t; frame(t); });
window.__robot = { get S() { return S; }, start, down, up };
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js?v=14").catch(() => {});
})();

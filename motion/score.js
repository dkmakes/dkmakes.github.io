/* How alike are two dances? The dancer's joints are known; the player's joints come from the camera.
   Compared over a whole 8 counts: which way each part of the arms and legs points, and how it moves. Body size does not matter.
   Joints use the numbers of the camera engine (11/12 shoulders … 27/28 ankles) as a mirror shows them: x right on screen, y up, z to the viewer. */
export const SPB = 16, N = 128, BEAT = .5, MAXLAG = 1.0;
const Z = .3;                                  // one camera sees depth badly: count it less
export const PARTS = { arms:[[11,13,1],[13,15,1.2],[12,14,1],[14,16,1.2]], legs:[[23,25,1],[25,27,.8],[24,26,1],[26,28,.8]] };
export const WEIGHT = { roof:[.7,.3], wave:[.7,.3], open:[.7,.3], groove:[.5,.5], knee:[.5,.5], run:[.3,.7], shuffle:[.3,.7] };
// ---- the dancer's joints from the recorded turns
const TREE = { 0:-1, 1:0, 2:1, 3:2, 4:3, 5:4, 6:3, 7:6, 8:7, 9:8, 10:3, 11:10, 12:11, 13:12, 14:0, 15:14, 16:15, 17:16, 18:0, 19:18, 20:19, 21:20 };
const TO = { 7:11, 8:13, 9:15, 11:12, 12:14, 13:16, 14:23, 15:25, 16:27, 18:24, 19:26, 20:28 };
const mul = (a, b) => [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1], a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0], a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3], a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const rot = (q, v) => { const [x,y,z,w] = q, a = 2*(y*v[2]-z*v[1]), b = 2*(z*v[0]-x*v[2]), c = 2*(x*v[1]-y*v[0]); return [v[0]+w*a+y*c-z*b, v[1]+w*b+z*a-x*c, v[2]+w*c+x*b-y*a]; };
export function jointsOf(q, rest){             // q: 22 turns, rest: 22 resting places -> 33 joints, hips in the middle
  const W = [], P = [], J = Array.from({ length:33 }, () => [0,0,0,1]);
  for (let i = 0; i < 22; i++){ const t = [q[i*4],q[i*4+1],q[i*4+2],q[i*4+3]], p = TREE[i]; if (p < 0){ W[i] = t; P[i] = [0,0,0]; continue; }
    W[i] = mul(W[p], t); const o = rot(W[p], rest[i].map((v, k) => v - rest[p][k])); P[i] = P[p].map((v, k) => v + o[k]); }
  for (const i in TO) J[TO[i]] = [...P[i], 1]; return J;
}
// ---- numbers that describe a body at one moment
function feat(J, part){ const f = []; for (const [a, b, w] of PARTS[part]){ let x = J[b][0]-J[a][0], y = J[b][1]-J[a][1], z = J[b][2]-J[a][2]; const l = Math.hypot(x, y, z) || 1; f.push(x/l*w, y/l*w, z/l*w*Z); } return f; }
const smooth = (R) => R.map((r, i) => { const a = R[Math.max(0, i-1)], b = R[Math.min(R.length-1, i+1)]; return r.map((v, k) => (a[k] + 2*v + b[k])/4); });
export function reference(joints){             // joints: N moments of one move
  const o = {}, flip = (J) => { const M = J.map(j => [-j[0], j[1], j[2], j[3]]); for (const a of [11,13,15,23,25,27]){ const t = M[a]; M[a] = M[a+1]; M[a+1] = t; } return M; };
  for (const p in PARTS) o[p] = smooth(joints.map(J => feat(J, p))); o.flip = {}; for (const p in PARTS) o.flip[p] = smooth(joints.map(J => feat(flip(J), p))); return o;
}
// the player's moments {t (s), J} looked up at any time; null when the player was not seen
function track(S, part){ const F = S.map(s => feat(s.J, part)); let i = 0; return (t) => { if (i && S[i].t > t) i = 0; while (i < S.length-2 && S[i+1].t <= t) i++; const a = S[i], b = S[i+1]; if (!b || a.t > t || b.t < t || b.t - a.t > .35) return null; const f = (t - a.t)/(b.t - a.t || 1); return F[i].map((v, k) => v + (F[i+1][k] - v)*f); }; }
const clamp = (x) => Math.max(0, Math.min(1, x));
function compare(R, P){                        // same length lists of features; P may have gaps
  const ix = []; for (let i = 0; i < R.length; i++) if (P[i]) ix.push(i); if (ix.length < R.length*.6) return null;
  const n = ix.length, K = R[0].length, mr = new Array(K).fill(0), mp = new Array(K).fill(0); for (const i of ix) for (let k = 0; k < K; k++){ mr[k] += R[i][k]/n; mp[k] += P[i][k]/n; }
  let rr = 0, pp = 0, rp = 0, e = 0; for (const i of ix){ let d = 0; for (let k = 0; k < K; k++){ const a = R[i][k]-mr[k], b = P[i][k]-mp[k]; rr += a*a; pp += b*b; rp += a*b; d += (R[i][k]-P[i][k])**2; } e += Math.sqrt(d/(K/3)); }
  rr /= n; pp /= n; rp /= n;
  const sync = clamp(rp/Math.sqrt(rr*(pp + .06*rr + .004))), size = Math.sqrt(pp/rr), shape = clamp(1.25 - e/n/.75);
  return { sync, size, shape, power:rr };
}
/* S: the player's moments, start: time (s) of count 1. Tries every delay up to one second and keeps the best.
   Danced the other way round (left for right) counts almost as much: children often start on the other side. */
export function score(id, ref, S, start, legsSeen = true){
  const a = scoreOne(id, ref, S, start, legsSeen), b = scoreOne(id, ref.flip, S, start, legsSeen); b.total *= .92; b.flipped = true; return b.total > a.total + .03 ? b : a;
}
function scoreOne(id, ref, S, start, legsSeen){
  const best = { total:0, arms:0, legs:null, lag:0, seen:false }; if (S.length < 20) return best;
  const parts = legsSeen ? ["arms","legs"] : ["arms"], look = {}; for (const p of parts) look[p] = track(S, p); const step = BEAT/SPB, ws = WEIGHT[id];
  for (let l = 0; l*step <= MAXLAG + 1e-6; l++){ const r = {}; let sum = 0, w = 0;
    for (const p of parts){ const P = []; for (let i = 0; i < N; i++) P.push(look[p](start + (i + l)*step)); const c = compare(ref[p], P); if (!c) continue;
      c.score = c.sync*Math.min(1, c.size/.75)*(.55 + .45*c.shape); r[p] = c; const k = ws[p === "arms" ? 0 : 1]; sum += c.score*k; w += k; }
    if (!w || !r.arms) continue; const total = sum/w; if (!best.seen || total > best.total) Object.assign(best, { total, arms:r.arms.score, legs:r.legs ? r.legs.score : null, lag:l*step, seen:true, detail:r }); }
  return best;
}
/* ---------- a whole song ----------
   The dance is laid out as one long row of moments (Q per beat); any stretch of it can be compared with the player. */
export const Q = 8;
const PAIRS = [11,13,15,23,25,27], flip = (J) => { const M = J.map(j => [-j[0], j[1], j[2], j[3]]); for (const a of PAIRS){ const t = M[a]; M[a] = M[a+1]; M[a+1] = t; } return M; };
export function songReference(jointsAt, from, to){          // jointsAt(beat) -> 33 joints
  const J = []; for (let i = 0; i <= (to - from)*Q; i++) J.push(jointsAt(from + i/Q)); const r = { from, to, flip:{} };
  for (const p in PARTS){ r[p] = smooth(J.map(j => feat(j, p))); r.flip[p] = smooth(J.map(j => feat(flip(j), p))); } return r;
}
export class Player {                                       // the player's moments, ready to be looked up by song time
  constructor(){ this.t = []; this.f = { arms:[], legs:[] }; this.seen = []; }
  add(t, J){ const n = this.t.length; if (n && t <= this.t[n-1]) return; this.t.push(t); this.f.arms.push(feat(J, "arms")); this.f.legs.push(feat(J, "legs")); this.seen.push([25,26,27,28].every(i => J[i][3] > .5)); }
  at(t, part){ const T = this.t; let a = 0, b = T.length - 1; if (b < 1 || t < T[0] || t > T[b]) return null; while (b - a > 1){ const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; }
    if (T[b] - T[a] > .35) return null; const f = (t - T[a])/(T[b] - T[a] || 1), A = this.f[part][a], B = this.f[part][b]; return A.map((v, k) => v + (B[k] - v)*f); }
  legsSeen(t0, t1){ let n = 0, s = 0; for (let i = this.t.length - 1; i >= 0 && this.t[i] >= t0; i--) if (this.t[i] <= t1){ n++; if (this.seen[i]) s++; } return n > 5 && s > n*.6; }
}
/* compare beats b0..b1 of the dance with the player, `lag` seconds later. Returns the best delay inside [l0, l1]. */
export function match(ref, P, b0, b1, l0, l1, part = "arms", step = .04, only){
  const i0 = Math.round((b0 - ref.from)*Q), n = Math.round((b1 - b0)*Q), best = { score:0, lag:l0, flipped:false, seen:false }; if (i0 < 0) return best;
  for (let l = l0; l <= l1 + 1e-6; l += step){ const L = []; for (let i = 0; i < n; i++) L.push(P.at((b0 + i/Q)*BEAT + l, part));
    for (const m of only === undefined ? [false, true] : [only]){ const c = compare((m ? ref.flip : ref)[part].slice(i0, i0 + n), L); if (!c) continue; const s = c.sync*Math.min(1, c.size/.75)*(.55 + .45*c.shape)*(m ? .92 : 1);
      if (!best.seen || s > best.score) Object.assign(best, { score:s, lag:l, flipped:m, seen:true, detail:c }); } }
  return best;
}
/* ---------- judging while the song plays ----------
   The player may run behind (reaction, or a TV that shows the picture late). The delay is found from the dance itself.
   It is taken as it comes at the start; later a big change needs two moves in a row that agree, because moves repeat themselves. */
export class Judge {
  constructor(ref, P, from){ this.ref = ref; this.P = P; this.from = from; this.lag = .5; this.sure = false; this.hint = null; }
  delay(e){ const a = Math.max(this.from, e - 16); if (e - a < 8) return; const { ref, P } = this, m = match(ref, P, a, e, 0, 3.4, "arms", .06), h = match(ref, P, a, e, Math.max(0, this.lag - .35), this.lag + .35, "arms", .06);
    if (!this.sure){ if (m.score > .24){ this.lag = h.score > m.score - .1 ? h.lag : m.lag; this.sure = true; } return; }
    if (m.score > .28 && m.score > h.score + .12 && Math.abs(m.lag - this.lag) > .6){ if (this.hint !== null && Math.abs(this.hint - m.lag) < .4){ this.lag = m.lag; this.hint = null; } else this.hint = m.lag; return; }
    this.hint = null; if (h.score > .24) this.lag += (h.lag - this.lag)*.5; }
  move(b, e, fresh){ const { ref, P } = this, L = this.lag; let a = match(ref, P, b, e, Math.max(0, L - .45), L + .45);
    if (fresh){ const c = match(ref, P, b, e, L + 1.5, L + 2.4); c.score *= .85; if (c.score > a.score) a = c; }           // a new move picked up half a phrase late is still a good start
    const legs = a.seen && P.legsSeen(b*BEAT, e*BEAT + a.lag) ? match(ref, P, b, e, Math.max(0, a.lag - .25), a.lag + .25, "legs", .05, a.flipped).score : 0; return { ...a, legs }; }
}

/* Dance moves for the neon dancer. Original 8-count moves, written as key poses.
   Dancer space: metres, facing the viewer; -x is the left of the screen. The player mirrors the screen, so a move starts on the player's left.
   pose: hip offset, yaw/roll of the hips, cyaw/croll/lean of the chest, head/hroll/nod, hl/hr hand positions, fl/fr feet [x, forward, lift] */
const REST = { hip:[0,-.04,0], yaw:0, roll:0, cyaw:0, croll:0, lean:.03, head:0, hroll:0, nod:.02, hl:[.32,1.13,.16], hr:[-.32,1.13,.16], fl:[.19,0,0], fr:[-.19,0,0] };
const P = (o) => Object.assign({}, REST, o);
const flip = (p) => { const m = (v) => [-v[0], v[1], v[2]]; return { hip:m(p.hip), yaw:-p.yaw, roll:-p.roll, cyaw:-p.cyaw, croll:-p.croll, lean:p.lean, head:-p.head, hroll:-p.hroll, nod:p.nod, hl:m(p.hr), hr:m(p.hl), fl:[-p.fr[0], p.fr[1], p.fr[2]], fr:[-p.fl[0], p.fl[1], p.fl[2]] }; };
// key: [beat, pose, travel]  travel = beats spent moving into the pose; the rest of the time is held, which is what makes a move look sharp
const both = (keys, half) => [...keys, ...keys.map(([t, p, d]) => [t + half, flip(p), d])];

const sky = { hip:[-.15,-.13,0], yaw:-.12, roll:.05, cyaw:-.22, croll:-.1, lean:-.03, head:-.45, nod:-.2, hr:[-.62,2.0,.08], hl:[.2,1.27,.24], fr:[-.45,.06,0], fl:[.22,0,0] };
const SKY = both([ [0, P(sky), .75], [1, P({ ...sky, hip:[-.17,-.17,0], hr:[-.66,1.97,.06] }), .4],
  [2, P({ hip:[-.05,-.07,0], cyaw:.12, croll:.05, head:-.1, hr:[-.34,1.08,.14], hl:[.46,1.32,.22], fr:[-.42,.05,0], fl:[.22,0,0] }), .45],
  [3, P({ hip:[.04,-.12,0], cyaw:.38, croll:.06, lean:.1, head:.2, nod:.08, hr:[.02,1.12,.34], hl:[.36,1.08,.12], fr:[-.17,.02,0], fl:[.2,0,0] }), .65] ], 4);

const sway = (s, k = 1) => P({ hip:[-.14*s*k,-.07,0], roll:.07*s, croll:.17*s*k, lean:-.02, head:-.12*s, hroll:.12*s, nod:-.1, hl:[.26 - .3*s*k, 2.0 - .05*k, .1], hr:[-.26 - .3*s*k, 2.0 - .05*k, .1], fl:[.31,0,0], fr:[-.31,0,0] });
const SWAY = [ [0, sway(1), .6], [1, sway(-1), .75], [2, sway(1), .75], [3, sway(1, 1.35), .4], [4, sway(-1), .75], [5, sway(1), .75], [6, sway(-1), .75], [7, sway(-1, 1.35), .4] ];

const see = (s, d = 0) => P({ hip:[.05*s,-.17 - d,0], roll:-.05*s, croll:.24*s, lean:.06, head:.15*s, hroll:.14*s, nod:.02, hl:[.6, 1.5 + .36*s, .1], hr:[-.6, 1.5 - .36*s, .1], fl:[.32,.02,0], fr:[-.32,.02,0] });
const SEESAW = [ [0, see(1), .6], [1, see(-1), .65], [2, see(1), .6], [2.5, see(-1), .5], [3, see(1, .03), .5], [4, see(-1), .65], [5, see(1), .65], [6, see(-1), .65], [6.5, see(1), .5], [7, see(-1, .03), .5] ];

const star = P({ hip:[0,-.15,0], lean:-.04, nod:-.12, hl:[.68,1.78,.04], hr:[-.68,1.78,.04], fl:[.47,0,0], fr:[-.47,0,0] });
const cross = P({ hip:[.05,-.03,0], cyaw:.1, lean:.08, head:.08, nod:.06, hl:[-.13,1.3,.3], hr:[.13,1.36,.33], fl:[.12,0,0], fr:[-.1,.26,.4] });
const STAR = [ [0, star, .7], [1, P({ ...star, hip:[0,-.19,0], hl:[.7,1.72,.04], hr:[-.7,1.72,.04] }), .4], [2, cross, .65], [3, P({ ...cross, hip:[.05,-.06,0], fr:[-.1,.27,.36] }), .4],
  [4, star, .7], [5, P({ ...star, hip:[0,-.19,0], hl:[.7,1.72,.04], hr:[-.7,1.72,.04] }), .4], [6, flip(cross), .65], [7, flip(P({ ...cross, hip:[.05,-.06,0], fr:[-.1,.27,.36] })), .4] ];

const squat = (d) => P({ hip:[0,-d,-.06], lean:.2 + d*.35, nod:-.12, hl:[.33,.98 - d*.75,.32], hr:[-.33,.98 - d*.75,.32], fl:[.33,.02,0], fr:[-.33,.02,0] });
const POP = [ [0, squat(.2), .6], [1, squat(.29), .5], [2, squat(.38), .5], [3, P({ hip:[0,.13,0], lean:-.08, nod:-.25, hl:[.4,2.12,.06], hr:[-.4,2.12,.06], fl:[.26,0,.15], fr:[-.26,0,.15] }), .85],
  [3.5, P({ ...star, hip:[0,-.2,0], hl:[.64,1.86,.05], hr:[-.64,1.86,.05], fl:[.38,0,0], fr:[-.38,0,0] }), .42], [4.5, P({ ...star, hip:[0,-.13,0], fl:[.38,0,0], fr:[-.38,0,0] }), .5],
  [5.5, P({ hip:[0,-.1,0], hl:[.36,1.9,.12], hr:[-.36,1.9,.12], fl:[.38,0,0], fr:[-.38,0,0] }), .5], [6, P({ hip:[0,-.14,0], nod:-.15, hl:[.035,1.98,.16], hr:[-.035,1.98,.16], fl:[.38,0,0], fr:[-.38,0,0] }), .35],
  [6.5, P({ hip:[0,-.09,0], hl:[.34,1.92,.12], hr:[-.34,1.92,.12], fl:[.38,0,0], fr:[-.38,0,0] }), .35], [7, P({ hip:[0,-.14,0], nod:-.15, hl:[.035,1.98,.16], hr:[-.035,1.98,.16], fl:[.38,0,0], fr:[-.38,0,0] }), .35] ];

const tap = P({ hip:[.1,-.07,0], roll:-.06, croll:.08, head:-.2, hroll:-.16, nod:-.04, hl:[.54,1.5,.2], hr:[-.54,1.5,.2], fl:[.13,0,0], fr:[-.5,.08,.02] });
const shut = P({ hip:[0,-.03,0], nod:.05, hl:[.2,1.25,.28], hr:[-.2,1.25,.28], fl:[.13,0,0], fr:[-.13,0,0] });
const TAP = [ [0, tap, .5], [1, shut, .5], [2, flip(tap), .5], [3, shut, .5], [4, tap, .5], [4.5, P({ ...tap, hip:[.1,-.05,0], fr:[-.38,.06,.1] }), .4], [5, P({ ...tap, hip:[.12,-.1,0], hl:[.6,1.56,.18], hr:[-.6,1.56,.18] }), .4],
  [6, flip(tap), .5], [6.5, flip(P({ ...tap, hip:[.1,-.05,0], fr:[-.38,.06,.1] })), .4], [7, flip(P({ ...tap, hip:[.12,-.1,0], hl:[.6,1.56,.18], hr:[-.6,1.56,.18] })), .4] ];

const GROOVE = both([ [0, P({ hip:[-.06,-.07,0], roll:.05, croll:-.04, cyaw:.1, hl:[.36,1.22,.24], hr:[-.32,1.12,.14] }), .8] ], 1);
const FINAL = [ [0, P({ hip:[0,-.12,0], lean:.12, nod:.1, hl:[.16,1.2,.34], hr:[-.16,1.2,.34] }), .5], [1, P(sky), .7] ];

export const MOVES = [
  { id:"sky",    name:"Sky Point",  keys:SKY,    show:0 },
  { id:"sway",   name:"High Sway",  keys:SWAY,   show:0 },
  { id:"seesaw", name:"Seesaw",     keys:SEESAW, show:0 },
  { id:"star",   name:"Star Snap",  keys:STAR,   show:0 },
  { id:"pop",    name:"Pop Up",     keys:POP,    show:3 },
  { id:"tap",    name:"Shrug Tap",  keys:TAP,    show:0 },
];
const by = Object.fromEntries(MOVES.map(m => [m.id, m]));
// the chorus of "Light Up the Night": [song beat, move, first count, last count]
export const DANCE = { from:76, to:147, parts:[
  [84,"sky",0,4],[88,"pop",0,4],[92,"star",0,8],[100,"sway",0,8],[108,"tap",0,4],[112,"seesaw",0,4],
  [116,"sky",0,4],[120,"pop",0,4],[124,"star",0,8],[132,"sway",0,8] ] };
function timeline(){
  const K = []; for (let b = 74; b < 84; b += 2) for (const [t, p, d] of GROOVE) K.push([b + t, p, d]);
  for (const [b, id, a, z] of DANCE.parts) for (const [t, p, d] of by[id].keys) if (t >= a && t < z) K.push([b + t - a, p, d]);
  for (const [t, p, d] of GROOVE) K.push([140 + t, p, d]); for (const [t, p, d] of FINAL) K.push([142 + t, p, d]); K.push([149, P(sky), 1]);
  return K;
}
const FULL = timeline();

const smooth = (f) => { f = Math.max(0, Math.min(1, f)); return f*f*f*(f*(f*6 - 15) + 10); };
// hands travel on an arc around the shoulder instead of cutting through the body
function arc(a, b, f, g){
  const S = [g*.17, 1.44, .02], u = a.map((v, i) => v - S[i]), w = b.map((v, i) => v - S[i]), lu = Math.hypot(...u), lw = Math.hypot(...w);
  const c = Math.max(-1, Math.min(1, (u[0]*w[0] + u[1]*w[1] + u[2]*w[2])/(lu*lw))), th = Math.acos(c), L = lu + (lw - lu)*f;
  if (th < .05 || th > 3.0) return a.map((v, i) => v + (b[i] - v)*f);
  const s0 = Math.sin((1 - f)*th)/Math.sin(th), s1 = Math.sin(f*th)/Math.sin(th);
  return u.map((v, i) => S[i] + (v/lu*s0 + w[i]/lw*s1)*L);
}
function sample(K, b, loop){                      // -> the two key poses around b, how far between them, and the time since the last arrival
  let i = K.length - 1; while (i > 0 && K[i][0] > b) i--;
  let A = K[i], C = K[i+1], tA = A[0], tC;
  if (b < K[0][0]){ if (!loop) return { A:K[0], C:K[0], f:0, prev:K[0], since:9 }; A = K[K.length-1]; tA = A[0] - loop; C = K[0]; tC = C[0]; }
  else if (!C){ if (!loop) return { A, C:A, f:0, prev:A, since:9 }; C = K[0]; tC = C[0] + loop; } else tC = C[0];
  const j = K.indexOf(A), prev = K[j-1] || (loop ? K[K.length-1] : A);
  return { A, C, f:smooth((b - (tC - Math.min(C[2], tC - tA)))/Math.min(C[2], tC - tA)), prev, since:b - tA };
}
const lerp = (a, b, f) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v)*f) : a + (b - a)*f;
/* pose at beat b. Hips lead, chest follows, arms and head trail a little; each arrival rebounds slightly. */
export function poseAt(what, b){
  const mv = by[what], K = mv ? mv.keys : FULL, loop = mv ? 8 : 0, wrap = (x) => loop ? ((x % loop) + loop) % loop : x;
  const part = (lag) => sample(K, wrap(b - lag), loop), H = part(-.05), T = part(0), A = part(.05), D = part(.09), o = {};
  const reb = (s) => .09*Math.exp(-5*s)*Math.sin(Math.min(s, .7)*9);
  const get = (s, k) => { let v = lerp(s.A[1][k], s.C[1][k], s.f); const q = reb(s.since)*(1 - s.f); return Array.isArray(v) ? v.map((x, i) => x + (s.A[1][k][i] - s.prev[1][k][i])*q) : v + (s.A[1][k] - s.prev[1][k])*q; };
  o.hip = get(H, "hip"); o.yaw = get(H, "yaw"); o.roll = get(H, "roll"); for (const k of ["cyaw","croll","lean"]) o[k] = get(T, k); for (const k of ["head","hroll","nod"]) o[k] = get(D, k);
  for (const [k, g] of [["hl", 1], ["hr", -1]]){ const v = arc(A.A[1][k], A.C[1][k], A.f, g), q = reb(A.since)*(1 - A.f); o[k] = v.map((x, i) => x + (A.A[1][k][i] - A.prev[1][k][i])*q); }
  for (const k of ["fl","fr"]){ const a = H.A[1][k], c = H.C[1][k], v = lerp(a, c, H.f), far = Math.hypot(c[0]-a[0], c[1]-a[1]); if (a[2] < .05 && c[2] < .05) v[2] += Math.min(.09, far*.35)*Math.sin(Math.PI*H.f); v[2] = Math.max(0, v[2]); o[k] = v; }
  const air = Math.min(o.fl[2], o.fr[2]) > .02, bounce = Math.pow(Math.cos(b*Math.PI)**2, 1.6);         // knees give on every beat
  if (!air){ o.hip = [o.hip[0], o.hip[1] - .026*bounce, o.hip[2]]; o.nod += .05*bounce; for (const k of ["hl","hr"]) o[k][1] -= .014*bounce; }
  return o;
}
export function moveAt(b){ for (const [s, id, a, z] of DANCE.parts) if (b >= s && b < s + z - a) return { id, name:by[id].name, count:Math.floor(b - s) + 1, left:s + z - a - b }; return null; }
export function nextMove(b){ const p = DANCE.parts.find(q => q[0] > b); return p ? { id:p[1], name:by[p[1]].name, in:p[0] - b } : null; }

/* Dance moves recorded from real dancers (Mixamo), cut to 8 counts and stretched to 120 BPM. 16 frames per beat.
   moves.bin holds, move after move: turns of 22 bones (x32000), then the travel of the hips (x8000), as 16-bit numbers. */
export const MOVES = [{"id": "roof", "name": "Raise the Roof", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 4.625}, {"id": "open", "name": "Open Up", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 0.0625}, {"id": "run", "name": "Running Man", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 6.4375}, {"id": "knee", "name": "Knee Bounce", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 4.5}, {"id": "wave", "name": "Arm Wave", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 1.875}, {"id": "shuffle", "name": "Shuffle", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 3.8125}, {"id": "groove", "name": "Street Groove", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 7.9375}, {"id": "elbow", "name": "Elbow Swing", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 2.5625}, {"id": "uprock", "name": "Uprock", "beats": 8, "frames": 129, "rest": 1.0271, "leg": 0.8241, "show": 0.0}];
const NB = 22, SPB = 16, by = {};
export async function loadMoves(url){ const a = new Int16Array(await (await fetch(url)).arrayBuffer()); let o = 0; for (const m of MOVES){ m.Q = a.subarray(o, o += m.frames*NB*4); m.H = a.subarray(o, o += m.frames*3); by[m.id] = m; } }
// the dance: [song beat, move, first count, loop, speed]. No jumping (it is played in flats): both feet stay close to the floor.
// Every new move comes twice in a row, so there is time to learn it, and all of them return in the choruses (from beat 84 and 116).
export const DANCE = { from:4, to:147, hold:142, parts:[ [4,"roof",0],[12,"roof",0],[20,"open",0],[28,"open",0],[36,"elbow",0],[44,"elbow",0],[52,"groove",0,4],[60,"groove",0,4],[68,"uprock",0],[76,"uprock",0],
  [84,"roof",0],[92,"open",0],[100,"groove",0,4],[108,"elbow",0],[116,"roof",0],[124,"uprock",0],[132,"groove",0,4],[140,"roof",0] ] };
// one dance for each song; setDance puts it on
export const DANCES = {
  medium: DANCE.parts,
  easy: [ [4,"roof",0],[12,"roof",0],[20,"open",0],[28,"open",0],[36,"roof",0],[44,"open",0],[52,"elbow",0],[60,"elbow",0],[68,"roof",0],[76,"open",0],[84,"elbow",0],[92,"open",0],[100,"wave",0],[108,"wave",0],[116,"roof",0],[124,"open",0],[132,"elbow",0],[140,"roof",0] ],
  hard: [ [4,"groove",0,4],[12,"groove",0,4],[20,"uprock",0],[28,"uprock",0],[36,"elbow",0],[44,"elbow",0],[52,"groove",0,4],[60,"uprock",0],[68,"run",0],[76,"run",0],[84,"groove",0,4],[92,"groove",0,4],[100,"uprock",0],[108,"uprock",0],[116,"elbow",0],[124,"run",0],[132,"groove",0,4],[140,"roof",0] ] };
export function setDance(k){ DANCE.parts = DANCES[k]; }
const slerpInto = (out, i, a, ai, b, bi, f) => { let d = 0; for (let k = 0; k < 4; k++) d += a[ai+k]*b[bi+k]; const s = d < 0 ? -1 : 1; let l = 0; for (let k = 0; k < 4; k++){ const v = a[ai+k]*(1 - f) + b[bi+k]*s*f; out[i+k] = v; l += v*v; } l = Math.sqrt(l) || 1; for (let k = 0; k < 4; k++) out[i+k] /= l; };
function sample(id, b){                      // one move at beat b (loops)
  const m = by[id], n = m.beats*SPB; let t = ((b*SPB) % n + n) % n; const i = Math.floor(t), f = t - i, j = i + 1, q = new Float32Array(NB*4), h = [0, 0, 0];
  for (let k = 0; k < NB; k++) slerpInto(q, k*4, m.Q, (i*NB + k)*4, m.Q, (j*NB + k)*4, f); for (let k = 0; k < 3; k++) h[k] = (m.H[i*3+k]*(1 - f) + m.H[j*3+k]*f)/8000;
  return { q, h:[h[0]/m.leg, (h[1] - m.rest)/m.leg, h[2]/m.leg], rest:0, leg:1 };
}
const mix = (A, B, f) => { const q = new Float32Array(NB*4); for (let k = 0; k < NB; k++) slerpInto(q, k*4, A.q, k*4, B.q, k*4, f); return { q, h:A.h.map((v, i) => v + (B.h[i] - v)*f), rest:0, leg:1 }; };
const MIX = 1;                               // beats of overlap between two moves, finished exactly on the first count
export function motionAt(what, b){
  if (by[what]) return sample(what, b);
  const p = DANCE.parts; b = Math.max(b, p[0][0]); let i = p.length - 1; while (i > 0 && p[i][0] > b) i--;
  const at = (k, x) => { const [b0, id, c0, L, v = 1] = p[k], t = (x - b0)*v; if (!L || t < 0) return sample(id, c0 + t); const c = t % L; if (c <= L - 1) return sample(id, c0 + c); let f = c - L + 1; f = f*f*(3 - 2*f); return mix(sample(id, c0 + c), sample(id, c0 + c - L), f); }, A = at(i, b), nx = p[i+1];
  if (nx && b > nx[0] - MIX){ let f = (b - nx[0] + MIX)/MIX; f = f*f*(3 - 2*f); return mix(A, at(i + 1, b), f); }
  if (b > 142){ let f = Math.min(1, b - 142); f = f*f*(3 - 2*f); const e = by.roof; const z = sample("roof", e.show + .04*Math.sin(b*1.5)); return mix(A, z, f); }          // "Hey!" and hold
  return A;
}
export function moveAt(b){ const p = DANCE.parts; for (let i = p.length - 1; i >= 0; i--) if (b >= p[i][0]) return b < 142 ? { id:p[i][1], name:by[p[i][1]].name, count:Math.floor(b - p[i][0]) % 8 + 1 } : null; return null; }
export function nextMove(b){ const p = DANCE.parts.find(q => q[0] > b); return p ? { id:p[1], name:by[p[1]].name, in:p[0] - b } : null; }

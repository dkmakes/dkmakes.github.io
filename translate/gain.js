// Brings quiet speech up to a level the recogniser hears well. The iPhone's unprocessed microphone is very quiet (speech near
// -70 dB); speech loudness is followed over 5 s and the background over 30 s, and the background is never raised above a fixed limit, so that pauses stay pauses.
(function (root) {
  const TARGET = -20, FLOOR = -38, MOST = 50, lin = d => 10 ** (d / 20);
  class Gain {
    constructor() { this.b = []; this.db = null; this.hi = this.lo = -100; }
    run(x) {
      let e = 0, p = 0; for (const v of x) { e += v * v; const a = Math.abs(v); if (a > p) p = a; }
      const d = 10 * Math.log10(e / x.length + 1e-10);
      if (d > -99) { this.b.push(d); if (this.b.length > 300) this.b.shift(); }
      const s = this.b.slice().sort((a, b) => a - b), n = s.length;
      if (n) { const r = this.b.slice(-50).sort((a, b) => a - b); this.lo = s[Math.floor(n * .1)]; this.hi = r[Math.floor(r.length * .85)]; }
      let want = n ? Math.max(0, Math.min(MOST, TARGET - this.hi, FLOOR - this.lo)) : 0;
      const was = this.db ?? want;
      want = Math.max(was - 2, Math.min(was + 1.5, want));          // no jumps
      if (p > 0) want = Math.min(want, Math.max(0, -1 - 20 * Math.log10(p)));   // never clip
      this.db = want;
      const g0 = Math.min(lin(was), lin(want) * 1.5), g1 = lin(want), y = new Float32Array(x.length);
      for (let i = 0; i < x.length; i++) { const v = x[i] * (g0 + (g1 - g0) * Math.min(1, i / 400)); y[i] = v > 1 ? 1 : v < -1 ? -1 : v; }
      return y;
    }
  }
  root.Gain = Gain;
  if (typeof module !== "undefined") module.exports = { Gain };
})(typeof self !== "undefined" ? self : globalThis);

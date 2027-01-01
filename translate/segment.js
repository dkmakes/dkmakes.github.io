// Turns recognition events into pieces to translate: whole sentences, and for a sentence that runs on too long, clauses.
(function (root) {
  const KO_END = /(고|며|면서|는데|은데|지만|니까|어서|아서|해서|라서|면|다가|때문에|위해|위해서|후에|전에|있도록|으며),?$/;
  const join = ws => ws.reduce((s, w) => s + (s && !w.join ? " " : "") + w.text, "").replace(/\s+/g, " ").trim();
  const bare = t => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  class Segmenter {
    constructor({ lang, soft = 9, hard = 15, settle = 1.2 }) { Object.assign(this, { lang, soft, hard, settle }); this.cut = -1; this.tailWord = ""; }
    left(ws, base) {
      const r = ws.filter(w => w.text.trim()).map(w => ({ ...w, start: w.start + base, end: w.end + base })).filter(w => (w.start + w.end) / 2 > this.cut);
      // word times shift a little between passes: don't say the word at a cut twice
      if (this.tailWord && r.length && r[0].start < this.cut + 0.4 && bare(r[0].text) === this.tailWord) r.shift();
      return r;
    }
    // events of one push -> { segs: [{ text, start, end, clause }], live: "text being heard" }
    feed(events, base, now) {
      const segs = []; let live = null;
      for (const e of events) {
        if (e.type === "commit") {
          const ws = this.left(e.words, base);
          if (ws.length) segs.push({ text: join(ws), start: ws[0].start, end: ws[ws.length - 1].end });
          if (ws.length) this.cut = Math.max(this.cut, ws[ws.length - 1].end - 0.01), this.tailWord = "";
          live = "";
        } else if (e.type === "partial") {
          let ws = this.left(e.open.concat(e.tail), base);
          const c = this.clause(ws, now);
          if (c) {
            const a = ws.slice(0, c);
            segs.push({ text: join(a).replace(/\.{3}$/, ""), start: a[0].start, end: a[c - 1].end, clause: true });
            this.cut = a[c - 1].end; this.tailWord = this.lang === "en" ? bare(a[c - 1].text) : "";
            ws = ws.slice(c);
          }
          live = join(ws);
        }
      }
      return { segs, live };
    }
    clause(ws, now) {
      if (!ws.length || now - ws[0].start < this.soft) return 0;
      const late = now - ws[0].start >= this.hard;
      let best = 0, score = 0, chunk = "";
      for (let i = 0; i < ws.length - 1; i++) {
        chunk = ws[i].join ? chunk + ws[i].text : ws[i].text;
        if (ws[i + 1].join) continue;                          // inside a word (Korean syllables)
        if (ws[i].end > now - this.settle) break;              // still changing
        if (ws[i].end - ws[0].start < 2.5) continue;           // too short to stand alone
        const gap = ws[i + 1].start - ws[i].end;
        let s = Math.min(gap, 1) * 2;
        if (/[,;:.?!]$/.test(chunk)) s += 3;
        if (this.lang === "ko" && KO_END.test(chunk)) s += 2;
        if (this.lang === "en" && /^(and|but|so|because|which|who|that|when|while|if|or|where|then)$/i.test(ws[i + 1].text)) s += 1.5;
        s += (ws[i].end - ws[0].start) / 20;                   // later is better, a little
        if (s > score) { score = s; best = i + 1; }
      }
      return score >= (late ? 0 : 2) ? best : 0;
    }
  }
  root.Segmenter = Segmenter;
  if (typeof module !== "undefined") module.exports = { Segmenter };
})(typeof self !== "undefined" ? self : globalThis);

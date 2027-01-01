// Turns recognition events into pieces to translate: whole sentences, and for a sentence that runs on too long, clauses.
(function (root) {
  // Korean: a finished sentence may be cut at once; links that keep the word order come next; "if", "in order to" and the
  // like belong to what follows and are cut only when the sentence runs on far too long
  const KO_STOP = /(니다|니까|세요|어요|아요|해요|에요|예요|이죠|하죠|네요|군요|거든요)[.?!]?$/;
  const KO_END = /(고|며|면서|는데|은데|지만|니까),?$/, KO_WEAK = /(어서|아서|해서|라서|면|다가|때문에|위해|위해서|후에|전에|있도록)$/;
  const join = ws => ws.reduce((s, w) => s + (s && !w.join ? " " : "") + w.text, "").replace(/\s+/g, " ").trim();
  const bare = t => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  // German: the verb often closes the clause, so a cut needs a comma with a linking word after it, or the end of a sentence
  const DE_LINK = /^(und|aber|denn|sondern|oder|also|dann|doch|deshalb|deswegen|trotzdem|außerdem)$/i, DE_SUB = /^(weil|obwohl|während|damit|sodass|nachdem|bevor|wenn)$/i;
  class Segmenter {
    constructor({ lang, soft = lang === "ko" ? 12 : lang === "de" ? 11 : 9, hard = lang === "en" ? 15 : 17, settle = 1.2 }) { Object.assign(this, { lang, soft, hard, settle }); this.cut = -1; this.tailWord = ""; }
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
            this.cut = a[c - 1].end; this.tailWord = this.lang !== "ko" ? bare(a[c - 1].text) : "";
            ws = ws.slice(c);
          }
          live = join(ws);
        }
      }
      return { segs, live };
    }
    clause(ws, now) {
      const ko = this.lang === "ko", early = ws.length && now - ws[0].start < this.soft;
      if (!ws.length || early && this.lang === "en") return 0;
      const late = now - ws[0].start >= this.hard;
      let best = 0, score = 0, chunk = "";
      for (let i = 0; i < ws.length - 1; i++) {
        chunk = ws[i].join ? chunk + ws[i].text : ws[i].text;
        if (ws[i + 1].join) continue;                          // inside a word (Korean syllables)
        if (ws[i].end > now - this.settle) break;              // still changing
        if (ws[i].end - ws[0].start < 2.5) continue;           // too short to stand alone
        const next = ws[i + 1].text.trim();
        // a full stop in the middle of German speech counts only when a pause and a capital letter follow: early guesses put stray ones
        const stop = ko ? KO_STOP.test(chunk) : this.lang === "de" && /[.?!]$/.test(chunk) && /^\p{Lu}/u.test(next) && ws[i + 1].start - ws[i].end >= 0.25 && ws[i].end < now - 2;
        if (early) { if (stop) best = i + 1; continue; }
        const gap = ws[i + 1].start - ws[i].end;
        let s = Math.min(gap, 1) * 2;
        if (this.lang === "de") {
          const comma = /,$/.test(chunk);
          if (stop || /[;:]$/.test(chunk)) s += 3; else if (comma && DE_LINK.test(next)) s += 3; else if (comma && DE_SUB.test(next)) s += 2; else if (!comma && !late) s = Math.min(s, 1);
        } else if (/[,;:.?!]$/.test(chunk)) s += 3;
        if (stop) s += 4; else if (ko && KO_END.test(chunk)) s += 2; else if (ko && KO_WEAK.test(chunk)) s -= late ? 0.5 : 2;
        if (this.lang === "en" && /^(and|but|so|because|which|who|that|when|while|if|or|where|then)$/i.test(ws[i + 1].text)) s += 1.5;
        s += (ws[i].end - ws[0].start) / 20;                   // later is better, a little
        if (s > score) { score = s; best = i + 1; }
      }
      if (early) return best;
      return score >= (late ? 0 : 2) ? best : 0;
    }
  }
  root.Segmenter = Segmenter;
  if (typeof module !== "undefined") module.exports = { Segmenter };
})(typeof self !== "undefined" ? self : globalThis);

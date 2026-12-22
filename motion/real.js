/* The filmed-looking dancer: AI pictures of each move with a clear background, shown by the beat of the song.
   Every picture belongs to a point in the beat, so moves can be joined in any order and never drift from the music. */
const N = 137, FIRST = 13, PB = 15, CLIP = { roof:0, open:1, groove:2 }, W = 832, H = 957, CX = 412, FOOT = 878, TALL = 811;
export async function createReal(url, parts, hold, progress = () => {}){
  const res = await fetch(url); if (!res.ok) throw new Error("dancer " + res.status);
  const size = +res.headers.get("content-length") || 0, rd = res.body?.getReader?.(), L = []; let got = 0;
  if (rd) for (;;){ const { done, value } = await rd.read(); if (done) break; L.push(value); got += value.length; if (size) progress(Math.min(1, got/size)); } else L.push(new Uint8Array(await res.arrayBuffer()));
  const all = await new Blob(L).arrayBuffer(), dv = new DataView(all), n = dv.getUint32(0, true), off = [4 + 4*n]; for (let i = 0; i < n; i++) off.push(off[i] + dv.getUint32(4 + 4*i, true));
  const pics = new Map(), wait = new Map(), keep = new Set(); let used = 0, lastPic = null;
  const open = (i) => { if (pics.has(i)) return Promise.resolve(pics.get(i)); if (wait.has(i)) return wait.get(i); const p = createImageBitmap(new Blob([new Uint8Array(all, off[i], off[i+1] - off[i])], { type:"image/webp" })).then(b => { pics.set(i, b); wait.delete(i); b.used = ++used; return b; }); p.catch(() => wait.delete(i)); wait.set(i, p); return p; };
  const pin = async (i) => { keep.add(i); return open(i); }, at = (id, x) => CLIP[id]*N + Math.max(0, Math.min(N - 1, Math.round(FIRST + x*PB)));
  const ease = (f) => f*f*(3 - 2*f), POSE = at("roof", 4.625), STILL = 0;
  // which picture(s) belong to beat b: [picture, next picture, how far over, strength of the cut]
  function pick(what, b){
    if (what === "still") return [STILL, 0, 0, 0];
    if (what !== "full"){ const c = ((b % 8) + 8) % 8, f = c > 7.8 ? ease((c - 7.8)/.2) : 0; return [at(what, c), at(what, c - 8), f, 0]; }
    if (b < parts[0][0] - FIRST/PB) return [STILL, 0, 0, 0];
    let i = parts.length - 1; while (i > 0 && parts[i][0] > b) i--; const [b0, id] = parts[i], nx = parts[i+1], here = at(id, b - b0);
    if (b >= hold){ const f = Math.min(1, (b - hold)/.3); return [here, POSE, ease(f), f < 1 ? 1 : 0]; }
    if (nx && b > nx[0] - .2) return [here, at(nx[1], b - nx[0]), ease((b - nx[0] + .2)/.2), nx[1] === id ? 0 : 1];
    return [here, 0, 0, 0];
  }
  await Promise.all([pin(STILL), pin(POSE)]);
  return { pin, at, W, H, CX, FOOT,
    ready: (what, b) => Promise.all(Array.from({ length:8 }, (_, k) => open(pick(what, b + k/PB)[0]))),
    // cx, floor: where the feet stand (px); S: pixels for one unit of the 3D stage, wide: width of the screen (she is as large as raised and open arms allow)
    draw(g, what, b, { cx, floor, S, wide, now, hue, pulse = 0, glow = 0 }){
      const [a, c, f, cut] = pick(what, b), k = S*Math.min(2.12, wide/S*.92)/TALL, want = new Set([a]); if (f > 0) want.add(c); if (what !== "still") for (let q = 1; q <= 9; q++){ const p = pick(what, b + q/PB); want.add(p[0]); if (p[2] > 0) want.add(p[1]); }
      for (const i of want){ const p = pics.get(i); if (p) p.used = ++used; else open(i).catch(() => {}); }
      if (pics.size > 26) for (const [i, p] of [...pics].sort((x, y) => x[1].used - y[1].used)){ if (pics.size <= 22) break; if (!want.has(i) && !keep.has(i) && p !== lastPic){ p.close?.(); pics.delete(i); } }
      const A = pics.get(a) || lastPic, C = f > 0 ? pics.get(c) : null, br = what === "still" || b >= hold && what === "full" ? 1 + .004*Math.sin(now/520) : 1; if (pics.get(a)) lastPic = pics.get(a); if (!A) return;
      const x = cx - CX*k, y = floor - FOOT*k, w = W*k, h = H*k;
      const R = S*(1.25 + .12*pulse), hg = g.createRadialGradient(cx, floor - S*1.05, 0, cx, floor - S*1.05, R); hg.addColorStop(0, `hsla(${hue},95%,62%,${.30 + .22*pulse + .3*glow})`); hg.addColorStop(1, `hsla(${hue},95%,50%,0)`); g.fillStyle = hg; g.fillRect(cx - R, floor - S*1.05 - R, 2*R, 2*R);
      const put = (p, al, mirror) => { if (al <= .01) return; g.globalAlpha = al; if (mirror){ g.save(); g.translate(0, 2*floor - 1); g.scale(1, -1); g.drawImage(p, x, y, w, h); g.restore(); } else g.drawImage(p, x, floor - (FOOT*k)*br, w, h*br); };
      const fa = C ? 1 - Math.max(0, f - .45)/.55 : 1, fc = C ? Math.min(1, f/.55) : 0;
      g.save(); g.beginPath(); g.rect(x, floor, w, S*.42); g.clip(); put(A, .15*fa, true); if (C) put(C, .15*fc, true); g.restore();
      put(A, fa); if (C) put(C, fc); g.globalAlpha = 1;
      if (cut && f > 0){ // a short burst of light covers the change of pose
        const u = Math.sin(Math.PI*Math.min(1, f)), fl = g.createRadialGradient(0, 0, 0, 0, 0, S*.8); fl.addColorStop(0, `hsla(${hue},100%,92%,${.8*u})`); fl.addColorStop(.5, `hsla(${hue},100%,80%,${.62*u})`); fl.addColorStop(1, `hsla(${hue},100%,60%,0)`);
        g.save(); g.translate(cx, floor - S*1.5); g.scale(1.5, 1.7); g.globalCompositeOperation = "lighter"; g.fillStyle = fl; g.fillRect(-S*.8, -S*.8, S*1.6, S*1.6); g.restore(); }
    } };
}

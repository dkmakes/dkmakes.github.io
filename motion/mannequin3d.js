// Light-suit mannequin in 3D, driven by joint positions (MediaPipe indices, metres, y up, z toward the viewer).
// Silver perforated suit, glowing light strips (left side cyan, right side pink), glossy black helmet with a light visor.
import * as THREE from "three";

export const CYAN = 0x00f0ff, PINK = 0xff2bd6, WHITE = 0xffffff;

function canvasTex(w, h, draw, repeat){
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 4; return t;
}
const glowTex = () => canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// fine perforation on a pale silver fabric
const fabricTex = () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = "#9eabb6"; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(40,60,80,0.35)";
  for (let y = 4; y < h; y += 8) for (let x = (y/8 % 2) * 4 + 4; x < w; x += 8){ g.beginPath(); g.arc(x, y, 1.3, 0, Math.PI*2); g.fill(); }
}, [6, 6]);

export function createMannequin(){
  const root = new THREE.Group();
  const GLOW = glowTex();
  const suit = new THREE.MeshStandardMaterial({ color:0x8d99a4, map:fabricTex(), metalness:0.3, roughness:0.55, envMapIntensity:0.4 });
  const gun = new THREE.MeshStandardMaterial({ color:0x2a2f38, metalness:0.85, roughness:0.28 });
  const gloss = new THREE.MeshStandardMaterial({ color:0x000000, metalness:0.8, roughness:0.16, envMapIntensity:0.12 });
  const chrome = new THREE.MeshStandardMaterial({ color:0x8c97a3, metalness:1.0, roughness:0.22, envMapIntensity:0.6 });
  const lightCore = (col) => new THREE.MeshBasicMaterial({ color:new THREE.Color(col).lerp(new THREE.Color(WHITE), 0.3).multiplyScalar(1.7), toneMapped:false });
  const lightHalo = (col) => new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:0.5, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false });
  const sprite = (col, size) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:GLOW, color:col, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true }));
    s.scale.set(size, size, 1); return s;
  };
  const cyl = (rt, rb, seg = 24) => { const g = new THREE.CylinderGeometry(rt, rb, 1, seg, 1); g.translate(0, 0.5, 0); return g; };

  const L = {}, J = {}, S = {};
  function limb(rTop, rBot){ const m = new THREE.Mesh(cyl(rTop, rBot), suit); root.add(m); m.userData.r = [rTop, rBot]; return m; }
  function ball(r, mat = suit){ const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); root.add(m); return m; }
  // a light strip running along a limb: bright core + soft halo
  function strip(col, w = 0.011){
    const g = new THREE.Group();
    const core = new THREE.Mesh(cyl(w, w, 8), lightCore(col));
    const halo = new THREE.Mesh(cyl(w*2.6, w*2.6, 8), lightHalo(col));
    g.add(core, halo); root.add(g); return g;
  }
  for (const [side, col] of [["L", CYAN], ["R", PINK]]){
    L["upperArm" + side] = limb(0.054, 0.044); L["foreArm" + side] = limb(0.044, 0.034);
    L["thigh" + side] = limb(0.075, 0.054);    L["shin" + side] = limb(0.054, 0.04);
    J["shoulder" + side] = ball(0.064); J["elbow" + side] = ball(0.046);
    J["hip" + side] = ball(0.07); J["knee" + side] = ball(0.056); J["ankle" + side] = ball(0.042);
    for (const k of ["upperArm","foreArm","thigh","shin"]) S[k + side] = strip(col);
    // glove: dark armoured hand with a glowing core (the hit point in the game)
    const glove = new THREE.Group();
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), gun); hand.scale.set(1, 1.15, 0.8);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshBasicMaterial({ color:new THREE.Color(col).lerp(new THREE.Color(WHITE), 0.4).multiplyScalar(2.5), toneMapped:false }));
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 8, 28), lightCore(col)); cuff.rotation.x = Math.PI/2;
    const glow = sprite(col, 0.3);
    glove.add(hand, core, cuff, glow); root.add(glove); J["glove" + side] = glove; glove.userData = { glow, cuff };
    // boot with a light sole
    const boot = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.24), gun); top.position.y = 0.05;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.018, 0.245), lightCore(col)); sole.position.y = 0.006;
    boot.add(top, sole); root.add(boot); J["boot" + side] = boot;
  }

  // torso: lathe profile (waist -> chest -> shoulders), flattened front to back
  const PROF = [[0.0,0.02],[0.1,0.0],[0.112,0.1],[0.105,0.25],[0.13,0.45],[0.175,0.66],[0.19,0.8],[0.175,0.9],[0.12,0.97],[0.06,1.0],[0.0,1.0]];
  const torsoGeo = new THREE.LatheGeometry(PROF.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  const torsoWrap = new THREE.Group(); root.add(torsoWrap);
  const torso = new THREE.Mesh(torsoGeo, suit); torsoWrap.add(torso);
  const rAt = (y) => { for (let i = 1; i < PROF.length; i++){ const [r0, y0] = PROF[i-1], [r1, y1] = PROF[i]; if (y <= y1 && y >= y0) return r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1); } return 0.1; };
  // chest light lines on the front surface: from the collar, out over the chest, in to the waist, out to the hip
  function chestLine(col){
    const pts = [[0.07,0.985],[0.135,0.86],[0.12,0.62],[0.062,0.4],[0.07,0.2],[0.105,0.06]].map(([x, y]) => {
      const r = rAt(y) * 1.015, z = Math.sqrt(Math.max(0, r*r - x*x));
      return new THREE.Vector3(x, y, z);
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.011, 8), lightCore(col)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.026, 8), lightHalo(col)));
    torso.add(g); return g;
  }
  const lineA = chestLine(CYAN), lineB = chestLine(PINK);
  // collar ring and belt
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 8, 32), lightCore(WHITE)); collar.rotation.x = Math.PI/2; collar.position.y = 0.995; torso.add(collar);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), lightCore(WHITE)); belt.rotation.x = Math.PI/2;
  const beltHalo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 48), lightHalo(0x9fe8ff)); beltHalo.rotation.x = Math.PI/2;
  torsoWrap.add(belt, beltHalo);
  const coreGlow = sprite(0xbfefff, 0.3); torsoWrap.add(coreGlow);
  // pelvis
  const pelvisWrap = new THREE.Group(); root.add(pelvisWrap);
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.6, 8, 24).rotateZ(Math.PI/2), suit); pelvisWrap.add(pelvis);
  // neck, helmet, visor, ear pieces
  const neck = new THREE.Mesh(cyl(0.046, 0.052), gun); root.add(neck);
  const head = new THREE.Group(); root.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.125, 40, 28), gloss); helmet.scale.set(1, 1.12, 1.05);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 28, 18, 0, Math.PI*2, Math.PI*0.55, Math.PI*0.45), chrome); chin.position.y = -0.035; chin.scale.set(1, 1.1, 1.08);
  const visorFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.133, 0.133, 0.075, 48, 1, true, -1.3, 2.6), chrome);
  visorFrame.material = visorFrame.material.clone(); visorFrame.material.side = THREE.DoubleSide;
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.1345, 0.1345, 0.046, 48, 1, true, -1.2, 2.4),
                               new THREE.MeshBasicMaterial({ color:new THREE.Color(0xe8fdff).multiplyScalar(2.4), side:THREE.DoubleSide, toneMapped:false }));
  const visorGlow = sprite(0x9ff6ff, 0.42); visorGlow.scale.set(0.5, 0.16, 1); visorGlow.position.set(0, 0, 0.13);
  for (const m of [visorFrame, visor]) m.position.y = 0.012;
  visorGlow.position.y = 0.012;
  head.add(helmet, chin, visorFrame, visor);
  for (const [sx, col] of [[1, CYAN], [-1, PINK]]){
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.03, 32), chrome); ear.rotation.z = Math.PI/2; ear.position.set(sx*0.128, 0.0, -0.005);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 8, 28), lightCore(col)); ring.rotation.y = Math.PI/2; ring.position.set(sx*0.145, 0.0, -0.005);
    head.add(ear, ring); head.userData["ring" + (sx > 0 ? "A" : "B")] = ring;
  }
  // contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map:GLOW, color:0x000000, transparent:true, opacity:0.6, depthWrite:false }));
  shadow.rotation.x = -Math.PI/2; shadow.scale.set(0.9, 0.55, 1); root.add(shadow);

  const UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), q = new THREE.Quaternion();
  const v = (p) => new THREE.Vector3(p[0], p[1], p[2]);
  function between(obj, a, b){
    tmp.subVectors(b, a); const len = tmp.length(); if (len < 1e-4) return;
    obj.position.copy(a); q.setFromUnitVectors(UP, tmp.multiplyScalar(1/len)); obj.quaternion.copy(q); obj.scale.set(1, len, 1);
  }
  // orient a group: y = up, z = forward (toward where the body faces), x = up x forward
  const basis = new THREE.Matrix4(), bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3();
  function frame(obj, origin, up, fwdHint){
    by.copy(up).normalize(); bz.copy(fwdHint).addScaledVector(by, -fwdHint.dot(by));
    if (bz.lengthSq() < 1e-6) bz.set(0, 0, 1); bz.normalize(); bx.crossVectors(by, bz).normalize();
    basis.makeBasis(bx, by, bz); obj.position.copy(origin); obj.quaternion.setFromRotationMatrix(basis);
    return bx.clone();
  }
  // a strip along a limb, on its outer side
  const out = new THREE.Vector3(), a2 = new THREE.Vector3(), b2 = new THREE.Vector3();
  function placeStrip(st, lim, A, B, lateral){
    tmp.subVectors(B, A).normalize();
    out.copy(lateral).addScaledVector(tmp, -lateral.dot(tmp)); if (out.lengthSq() < 1e-6) out.set(0, 0, 1); out.normalize();
    const [r0, r1] = lim.userData.r;
    a2.copy(A).addScaledVector(out, r0 + 0.002); b2.copy(B).addScaledVector(out, r1 + 0.002);
    between(st, a2, b2);
  }

  // P: 33 joints [x,y,z] in metres; fwd: optional facing direction hint
  function update(P, glowBoost = 1){
    const sL = v(P[11]), sR = v(P[12]), hL = v(P[23]), hR = v(P[24]);
    const sC = sL.clone().add(sR).multiplyScalar(0.5), hC = hL.clone().add(hR).multiplyScalar(0.5);
    const spine = sC.clone().sub(hC), sLen = spine.length(), shW = sL.distanceTo(sR);
    const nose = v(P[0]), earMid = v(P[7]).add(v(P[8])).multiplyScalar(0.5);
    // facing: perpendicular to the shoulder line, on the side the nose points to
    const across = sL.clone().sub(sR);
    let fwd = new THREE.Vector3().crossVectors(across, spine).normalize();
    const look = nose.clone().sub(earMid); if (look.dot(fwd) < 0) fwd.negate();
    const right = frame(torsoWrap, hC.clone().addScaledVector(spine, -0.02 / Math.max(sLen, 0.1)), spine, fwd);
    const k = shW / 0.36;
    torso.scale.set(k, sLen * 1.08, k * 0.62);
    const leftSign = Math.sign(across.dot(right)) || 1;               // which local x side is the body's left
    lineA.scale.x = leftSign; lineB.scale.x = -leftSign;
    belt.position.set(0, sLen * 0.13, 0); belt.scale.set(0.112 * k, 0.112 * k * 0.64, 1);
    beltHalo.position.copy(belt.position); beltHalo.scale.copy(belt.scale);
    coreGlow.position.set(0, sLen * 0.66, 0.12 * k * 0.62 + 0.02); coreGlow.scale.setScalar(0.22 + 0.1 * glowBoost);
    frame(pelvisWrap, hC.clone().addScaledVector(spine.clone().normalize(), 0.02), spine, fwd);
    pelvis.scale.set((hL.distanceTo(hR) + 0.13) / 1.6, 0.17, 0.16);
    // head
    const headC = earMid.clone().lerp(nose, 0.25).add(new THREE.Vector3(0, 0.03, 0));
    between(neck, sC, headC.clone().add(new THREE.Vector3(0, -0.09, 0)));
    const hfwd = look.clone(); hfwd.y *= 0.3;
    const headRight = frame(head, headC, headC.clone().sub(sC), hfwd.lengthSq() > 1e-6 ? hfwd : fwd);
    const earSign = Math.sign(across.dot(headRight)) || 1;           // keep the cyan ear on the body's left
    head.userData.ringA.material.color.set(earSign > 0 ? 0x9ff8ff : 0xffa8ee).multiplyScalar(2.2);
    head.userData.ringB.material.color.set(earSign > 0 ? 0xffa8ee : 0x9ff8ff).multiplyScalar(2.2);
    // limbs
    for (const [side, s, e, w, h, kn, a, t, lat] of [["L",11,13,15,23,25,27,31, 1],["R",12,14,16,24,26,28,32, -1]]){
      const Sh = v(P[s]), E = v(P[e]), W = v(P[w]), H = v(P[h]), K = v(P[kn]), A = v(P[a]), T = v(P[t]);
      between(L["upperArm" + side], Sh, E); between(L["foreArm" + side], E, W);
      between(L["thigh" + side], H, K); between(L["shin" + side], K, A);
      J["shoulder" + side].position.copy(Sh); J["elbow" + side].position.copy(E);
      J["hip" + side].position.copy(H); J["knee" + side].position.copy(K); J["ankle" + side].position.copy(A);
      const lateral = across.clone().normalize().multiplyScalar(lat).addScaledVector(fwd, 0.25);
      placeStrip(S["upperArm" + side], L["upperArm" + side], Sh, E, lateral);
      placeStrip(S["foreArm" + side], L["foreArm" + side], E, W, lateral);
      placeStrip(S["thigh" + side], L["thigh" + side], H, K, lateral.clone().addScaledVector(fwd, 0.6));
      placeStrip(S["shin" + side], L["shin" + side], K, A, lateral.clone().addScaledVector(fwd, 0.6));
      const glove = J["glove" + side], hand = W.clone().add(W.clone().sub(E).multiplyScalar(0.28));
      glove.position.copy(hand); q.setFromUnitVectors(UP, W.clone().sub(E).normalize()); glove.quaternion.copy(q);
      glove.userData.glow.scale.setScalar(0.22 + 0.1 * glowBoost);
      const boot = J["boot" + side], dir = T.clone().sub(A); dir.y = 0;
      boot.position.set((A.x + T.x)/2, Math.min(A.y, T.y) - 0.045, (A.z + T.z)/2);
      boot.rotation.set(0, Math.atan2(dir.x, dir.z || 1e-6), 0);
    }
    shadow.position.set(hC.x, Math.min(P[27][1], P[28][1]) - 0.045 + 0.002, hC.z);
  }
  return { root, update };
}

// rest pose + procedural slicing motion for previews (metres, y up, z toward viewer, facing the viewer)
export function demoPose(t, bpm = 120){
  const beat = t * bpm / 60, bob = 0.025 * (1 - Math.cos(beat * Math.PI * 2)) / 2;
  const P = Array.from({ length:33 }, () => [0, 1, 0]);
  const hy = 0.98 - bob, twist = 0.12 * Math.sin(beat * Math.PI);
  const rot = (x, z, a) => [x*Math.cos(a) + z*Math.sin(a), -x*Math.sin(a) + z*Math.cos(a)];
  const set = (i, x, y, z, a = 0) => { const [rx, rz] = rot(x, z, a); P[i] = [rx, y, rz]; };
  set(23,  0.1, hy, 0); set(24, -0.1, hy, 0);
  set(11,  0.19, hy + 0.5, 0, twist); set(12, -0.19, hy + 0.5, 0, twist);
  set(0, 0, hy + 0.73, 0.1, twist); set(7, 0.07, hy + 0.72, 0, twist); set(8, -0.07, hy + 0.72, 0, twist);
  for (const [i, sgn, off] of [[11, 1, 0], [12, -1, 1]]){
    const p = ((beat + off) % 2) / 2, ph = p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55;
    const e = Math.pow(ph, 0.6), Sh = P[i];
    const up = -0.35 + 1.25 * (1 - e), outw = 0.25 + 0.45 * (1 - e) - 0.2 * e, fw = 0.15 + 0.35 * e;
    const E = [Sh[0] + sgn * outw * 0.28, Sh[1] + up * 0.18 - 0.12, Sh[2] + fw * 0.2];
    const W = [E[0] + sgn * (outw * 0.26 - 0.05 * e), E[1] + up * 0.2 - 0.05, E[2] + fw * 0.26];
    P[i + 2] = E; P[i + 4] = W;
    const f = [W[0] - E[0], W[1] - E[1], W[2] - E[2]], fl = Math.hypot(...f) || 1;
    const H = [W[0] + f[0]/fl*0.08, W[1] + f[1]/fl*0.08, W[2] + f[2]/fl*0.08];
    P[i + 6] = [H[0], H[1] - 0.02, H[2]]; P[i + 8] = [H[0], H[1] + 0.02, H[2]]; P[i + 10] = H;   // pinky, index, thumb
  }
  for (const [h, k, a, t2, sgn] of [[23, 25, 27, 31, 1], [24, 26, 28, 32, -1]]){
    const H = P[h];
    P[k] = [H[0] + sgn * 0.02, 0.52 - bob * 0.5, 0.06 + bob];
    P[a] = [H[0] + sgn * 0.03, 0.09, 0];
    P[t2] = [H[0] + sgn * 0.04, 0.03, 0.14];
  }
  return P;
}

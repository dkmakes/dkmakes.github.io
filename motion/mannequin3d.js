// Neon mannequin in 3D, driven by joint positions (MediaPipe indices, metres, y up, z toward the viewer).
import * as THREE from "./lib/three.module.min.js";

export const CYAN = 0x00f0ff, PINK = 0xff2bd6, VIOLET = 0xb9a7ff;

function glowTexture(){
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function visorTexture(){
  const c = document.createElement("canvas"); c.width = 256; c.height = 32;
  const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#00f0ff"); gr.addColorStop(0.5, "#8a7dff"); gr.addColorStop(1, "#ff2bd6");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 32);
  g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(40, 6, 70, 4);              // shine
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createMannequin(){
  const root = new THREE.Group();
  const GLOW = glowTexture();
  const body = new THREE.MeshStandardMaterial({ color:0x2a3180, metalness:0.45, roughness:0.3 });
  const jointMat = new THREE.MeshStandardMaterial({ color:0x2c3478, metalness:0.7, roughness:0.25, emissive:0x120a40 });
  const shell = (parent, geo, mat, sx, sy, sz) => { const o = new THREE.Mesh(geo, mat); o.scale.set(sx, sy, sz); parent.add(o); return o; };
  const rim = (col, op = 0.95) => new THREE.MeshBasicMaterial({ color:col, side:THREE.BackSide, transparent:true, opacity:op });
  const glowSprite = (col, size) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:GLOW, color:col, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true }));
    s.scale.set(size, size, 1); return s;
  };

  // a tapered limb between two joints, with a neon rim shell
  function limb(rTop, rBot, col){
    const g = new THREE.CylinderGeometry(rTop, rBot, 1, 24, 1);
    g.translate(0, 0.5, 0);
    const m = new THREE.Mesh(g, body), o = new THREE.Mesh(g, rim(col));
    o.scale.set(1.16, 1, 1.16); m.add(o); root.add(m);
    return m;
  }
  function ball(r, col){
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), jointMat);
    const o = new THREE.Mesh(m.geometry, rim(col, 0.9)); o.scale.setScalar(1.14); m.add(o);
    root.add(m); return m;
  }
  const L = {}, J = {};
  // arms and legs (upper, lower) per side
  for (const [side, col] of [["L", CYAN], ["R", PINK]]){
    L["upperArm" + side] = limb(0.052, 0.042, col);
    L["foreArm" + side]  = limb(0.042, 0.033, col);
    L["thigh" + side]    = limb(0.072, 0.052, col);
    L["shin" + side]     = limb(0.052, 0.038, col);
    J["shoulder" + side] = ball(0.068, col);
    J["elbow" + side]    = ball(0.047, col);
    J["hip" + side]      = ball(0.068, col);
    J["knee" + side]     = ball(0.055, col);
    J["ankle" + side]    = ball(0.045, col);
    // glove: bright core + glow
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), new THREE.MeshBasicMaterial({ color:col }));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshBasicMaterial({ color:0xffffff }));
    glove.add(core); glove.add(glowSprite(col, 0.42)); root.add(glove); J["glove" + side] = glove;
    // shoe with a glowing sole
    const shoe = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.24), body); top.position.y = 0.045;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.25), new THREE.MeshBasicMaterial({ color:col }));
    shoe.add(top, sole); root.add(shoe); J["shoe" + side] = shoe;
  }
  // torso: a lathe profile (waist -> chest -> shoulders), flattened front to back
  const prof = [[0.0,0.02],[0.1,0.0],[0.112,0.1],[0.105,0.25],[0.13,0.45],[0.175,0.66],[0.19,0.8],[0.175,0.9],[0.12,0.97],[0.06,1.0],[0.0,1.0]].map(([r,y]) => new THREE.Vector2(r, y));
  const torsoGeo = new THREE.LatheGeometry(prof, 32);
  const torso = new THREE.Mesh(torsoGeo, body); shell(torso, torsoGeo, rim(VIOLET), 1.06, 1.02, 1.1);
  const torsoWrap = new THREE.Group(); torsoWrap.add(torso); root.add(torsoWrap);
  const coreLight = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), new THREE.MeshBasicMaterial({ color:0xffffff }));
  const coreGlow = glowSprite(VIOLET, 0.36); coreLight.add(coreGlow); torsoWrap.add(coreLight);
  const vLine = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.006, 6, 32, Math.PI*0.7), new THREE.MeshBasicMaterial({ color:VIOLET }));
  vLine.visible = false;
  const belt = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color:VIOLET }));
  belt.rotation.x = Math.PI/2; torsoWrap.add(belt);
  // pelvis
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.6, 8, 24).rotateZ(Math.PI/2), body);
  shell(pelvis, pelvis.geometry, rim(VIOLET), 1.07, 1.07, 1.07);
  const pelvisWrap = new THREE.Group(); pelvisWrap.add(pelvis); root.add(pelvisWrap);
  // neck + helmet + visor
  const neck = limb(0.045, 0.05, VIOLET);
  const head = new THREE.Group(); root.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.125, 32, 24), body); helmet.scale.set(1, 1.1, 1.02);
  shell(helmet, helmet.geometry, rim(VIOLET), 1.07, 1.07, 1.07);
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.065, 40, 1, true, -1.2, 2.4),
                               new THREE.MeshBasicMaterial({ map:visorTexture(), side:THREE.DoubleSide }));
  visor.position.y = 0.01; visor.scale.set(1.01, 1, 1.03);
  head.add(helmet, visor);
  // contact shadow on the floor
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map:GLOW, color:0x000000, transparent:true, opacity:0.55, depthWrite:false }));
  shadow.rotation.x = -Math.PI/2; shadow.scale.set(0.9, 0.5, 1); root.add(shadow);

  const UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), q = new THREE.Quaternion();
  function between(mesh, a, b){
    tmp.subVectors(b, a); const len = tmp.length(); if (len < 1e-4) return;
    mesh.position.copy(a); q.setFromUnitVectors(UP, tmp.multiplyScalar(1/len)); mesh.quaternion.copy(q); mesh.scale.y = len;
  }
  const basis = new THREE.Matrix4(), right = new THREE.Vector3(), up = new THREE.Vector3(), fwd = new THREE.Vector3();
  function frame(group, origin, rightVec, upVec){
    up.copy(upVec).normalize(); right.copy(rightVec).addScaledVector(up, -rightVec.dot(up)).normalize();
    fwd.crossVectors(right, up).normalize();
    basis.makeBasis(right, up, fwd); group.position.copy(origin); group.quaternion.setFromRotationMatrix(basis);
  }
  const v = (p) => new THREE.Vector3(p[0], p[1], p[2]);

  // P: array of 33 [x,y,z] in metres (y up, z toward viewer); vis: optional visibility 0..1 per joint
  function update(P, glowBoost = 1){
    const sL = v(P[11]), sR = v(P[12]), hL = v(P[23]), hR = v(P[24]);
    const sC = sL.clone().add(sR).multiplyScalar(0.5), hC = hL.clone().add(hR).multiplyScalar(0.5);
    const across = sL.clone().sub(sR);                       // body's right -> left
    // torso from slightly below the hips' centre up to the shoulders
    const spine = sC.clone().sub(hC), sLen = spine.length();
    const base = hC.clone().addScaledVector(spine, -0.02 / Math.max(sLen, 0.1));
    frame(torsoWrap, base, across.clone().negate(), spine);
    const shW = across.length();
    torso.scale.set(shW / 0.36, sLen * 1.08, shW / 0.36 * 0.62);
    coreLight.position.set(0, sLen * 0.62, 0.115 * shW / 0.36);
    vLine.position.set(0, sLen * 0.7, 0.1 * shW / 0.36); vLine.scale.set(shW / 0.36, 1, 1);
    belt.position.set(0, sLen * 0.13, 0); belt.scale.set(0.11 * shW / 0.36, 0.11 * shW / 0.36 * 0.66, 1);
    coreGlow.scale.setScalar(0.3 + 0.12 * glowBoost);
    frame(pelvisWrap, hC.clone().addScaledVector(spine.clone().normalize(), 0.02), hL.clone().sub(hR).negate(), spine);
    pelvis.scale.set((hL.distanceTo(hR) + 0.13) / 1.6, 0.17, 0.17);
    // head: centred between the ears, facing where the nose points
    const nose = v(P[0]), earMid = v(P[7]).add(v(P[8])).multiplyScalar(0.5);
    const headC = earMid.clone().lerp(nose, 0.25).add(new THREE.Vector3(0, 0.03, 0));
    const neckTop = headC.clone().add(new THREE.Vector3(0, -0.1, 0));
    between(neck, sC, neckTop);
    const face = nose.clone().sub(earMid); face.y = 0; if (face.lengthSq() < 1e-6) face.set(0, 0, 1);
    const headUp = headC.clone().sub(sC).normalize();
    const headRight = new THREE.Vector3().crossVectors(headUp, face.normalize()).normalize();
    frame(head, headC, headRight, headUp);
    head.rotateY(0);
    for (const [side, s, e, w, h, k, a, t] of [["L",11,13,15,23,25,27,31],["R",12,14,16,24,26,28,32]]){
      const S = v(P[s]), E = v(P[e]), W = v(P[w]), H = v(P[h]), K = v(P[k]), A = v(P[a]), T = v(P[t]);
      between(L["upperArm" + side], S, E); between(L["foreArm" + side], E, W);
      between(L["thigh" + side], H, K); between(L["shin" + side], K, A);
      J["shoulder" + side].position.copy(S); J["elbow" + side].position.copy(E);
      J["hip" + side].position.copy(H); J["knee" + side].position.copy(K); J["ankle" + side].position.copy(A);
      const hand = W.clone().add(W.clone().sub(E).multiplyScalar(0.28));
      J["glove" + side].position.copy(hand);
      J["glove" + side].children[1].scale.setScalar(0.34 + 0.14 * glowBoost);
      const shoe = J["shoe" + side], dir = T.clone().sub(A); dir.y = 0;
      shoe.position.set((A.x + T.x)/2, Math.min(A.y, T.y) - 0.04, (A.z + T.z)/2);
      shoe.rotation.set(0, Math.atan2(dir.x, dir.z || 1e-6), 0);
    }
    const footY = Math.min(P[27][1], P[28][1]) - 0.06;
    shadow.position.set(hC.x, footY + 0.002, hC.z);
  }
  return { root, update };
}

// a simple rest pose + procedural motion, for previews (metres, y up, z toward viewer)
export function demoPose(t, bpm = 120){
  const beat = t * bpm / 60, bob = 0.025 * (1 - Math.cos(beat * Math.PI * 2)) / 2;
  const P = Array.from({ length:33 }, () => [0, 1, 0]);
  const hy = 0.98 - bob, twist = 0.12 * Math.sin(beat * Math.PI);
  const rot = (x, z, a) => [x*Math.cos(a) + z*Math.sin(a), -x*Math.sin(a) + z*Math.cos(a)];
  const set = (i, x, y, z, a = 0) => { const [rx, rz] = rot(x, z, a); P[i] = [rx, y, rz]; };
  set(23,  0.1, hy, 0); set(24, -0.1, hy, 0);
  set(11,  0.19, hy + 0.5, 0, twist); set(12, -0.19, hy + 0.5, 0, twist);
  set(0, 0, hy + 0.73, 0.1, twist); set(7, 0.07, hy + 0.72, 0, twist); set(8, -0.07, hy + 0.72, 0, twist);
  // slicing arms: each side swings out-up and down-across on alternate beats
  for (const [i, sgn, off] of [[11, 1, 0], [12, -1, 1]]){
    const p = ((beat + off) % 2) / 2, ph = p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55;   // fast cut, slow return
    const e = Math.pow(ph, 0.6);
    const S = P[i];
    const up = -0.35 + 1.25 * (1 - e), out = 0.25 + 0.45 * (1 - e) - 0.2 * e, fwd = 0.15 + 0.35 * e;
    const E = [S[0] + sgn * out * 0.28, S[1] + up * 0.18 - 0.12, S[2] + fwd * 0.2];
    const W = [E[0] + sgn * (out * 0.26 - 0.05 * e), E[1] + up * 0.2 - 0.05, E[2] + fwd * 0.26];
    P[i + 2] = E; P[i + 4] = W;
  }
  for (const [h, k, a, t2, sgn] of [[23, 25, 27, 31, 1], [24, 26, 28, 32, -1]]){
    const H = P[h];
    P[k] = [H[0] + sgn * 0.02, 0.52 - bob * 0.5, 0.06 + bob];
    P[a] = [H[0] + sgn * 0.03, 0.09, 0];
    P[t2] = [H[0] + sgn * 0.04, 0.03, 0.14];
  }
  return P;
}

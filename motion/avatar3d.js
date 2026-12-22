// A rigged human model (Mixamo skeleton) driven by body joints from the camera.
// Joints come as MediaPipe indices, metres, y up, z toward the viewer, facing the viewer.
// Each bone is turned so it points where the matching body segment points ("direction retargeting").
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const PFX = "mixamorig:";
// bone -> [from joint, to joint] (joint ids are MediaPipe indices or named mid-points)
const CHAINS = [
  ["LeftArm", 11, 13], ["LeftForeArm", 13, 15], ["LeftHand", 15, "handL"],
  ["RightArm", 12, 14], ["RightForeArm", 14, 16], ["RightHand", 16, "handR"],
  ["LeftUpLeg", 23, 25], ["LeftLeg", 25, 27], ["LeftFoot", 27, 31],
  ["RightUpLeg", 24, 26], ["RightLeg", 26, 28], ["RightFoot", 28, 32],
];
const CHILD = { LeftArm:"LeftForeArm", LeftForeArm:"LeftHand", LeftHand:"LeftHandMiddle1",
                RightArm:"RightForeArm", RightForeArm:"RightHand", RightHand:"RightHandMiddle1",
                LeftUpLeg:"LeftLeg", LeftLeg:"LeftFoot", LeftFoot:"LeftToeBase",
                RightUpLeg:"RightLeg", RightLeg:"RightFoot", RightFoot:"RightToeBase" };

// mirror a pose: swap left/right joints and flip x (what a mirror shows)
const SWAP = [[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];
export function mirrorPose(P){
  const Q = P.map(p => [-p[0], p[1], p[2]]);
  for (const [a, b] of SWAP){ const t = Q[a]; Q[a] = Q[b]; Q[b] = t; }
  return Q;
}

export async function createAvatar(url, opts = {}){
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = new THREE.Group();
  const model = gltf.scene; root.add(model);
  model.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    // FBX exports sometimes mark eyes/brows as fully transparent; show them, cut out by their texture's alpha
    for (const m of [].concat(o.material)){
      if (m.transparent && m.opacity < 0.05){ m.opacity = 1; m.transparent = false; m.alphaTest = 0.5; m.depthWrite = true; m.needsUpdate = true; }
    }
  });
  if (opts.style === "suit") applySuit(model);
  // every model to the same height (about 1.7 m), feet on the floor
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true), h = box.max.y - box.min.y;
  if (h > 0){ model.scale.multiplyScalar((opts.height || 1.7) / h); }

  const B = {}; model.traverse(o => { if (o.isBone && /^mixamorig:?/.test(o.name)) B[o.name.replace(/^mixamorig:?/, "")] = o; });
  model.updateMatrixWorld(true);
  const wpos = (b) => b.getWorldPosition(new THREE.Vector3());
  const wq = (b) => b.getWorldQuaternion(new THREE.Quaternion());
  // rest (bind) pose, captured once
  const rest = {};
  for (const name of Object.keys(B)) rest[name] = { q:wq(B[name]), p:wpos(B[name]), local:B[name].quaternion.clone() };
  for (const [name] of CHAINS){ const c = B[CHILD[name]]; rest[name].dir = wpos(c).sub(rest[name].p).normalize(); }
  // rest frames for the hips, chest and head (right = toward the model's left side... we use left-minus-right)
  const basisOf = (right, up) => {
    const y = up.clone().normalize(), x = right.clone().addScaledVector(y, -right.dot(y)).normalize(), z = new THREE.Vector3().crossVectors(x, y).normalize();
    return new THREE.Matrix4().makeBasis(x, y, z);
  };
  const restHips = basisOf(rest.LeftUpLeg.p.clone().sub(rest.RightUpLeg.p), rest.Spine2.p.clone().sub(rest.Hips.p));
  const restChest = basisOf(rest.LeftArm.p.clone().sub(rest.RightArm.p), rest.Neck.p.clone().sub(rest.Spine.p));
  const restHead = basisOf(rest.LeftArm.p.clone().sub(rest.RightArm.p), rest.HeadTop_End ? rest.HeadTop_End.p.clone().sub(rest.Head.p) : new THREE.Vector3(0, 1, 0));
  const hipsHeight = rest.Hips.p.y;
  const restFootLow = Math.min(...["LeftToeBase", "RightToeBase", "LeftFoot", "RightFoot"].filter(n => rest[n]).map(n => rest[n].p.y)) - (new THREE.Box3().setFromObject(model, true).min.y);
  const modelHeight = (rest.HeadTop_End ? rest.HeadTop_End.p.y : hipsHeight * 1.75);

  const tq = new THREE.Quaternion(), pq = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  // give a bone a desired WORLD rotation
  function setWorld(bone, qWorld){
    bone.parent.getWorldQuaternion(pq);
    const q = pq.invert().multiply(qWorld).normalize();
    if (!isFinite(q.x) || !isFinite(q.y) || !isFinite(q.z) || !isFinite(q.w)) return;   // never let a bad frame poison the pose
    bone.quaternion.copy(q);
    bone.updateMatrixWorld(true);
  }
  // world rotation that turns a rest frame into a current frame, applied on top of the bone's rest world rotation
  function setFromFrames(bone, restFrame, curFrame, restQ, amount = 1){
    m4.copy(curFrame).multiply(m4.clone().copy(restFrame).invert());
    tq.setFromRotationMatrix(m4);
    if (amount < 1) tq.slerp(new THREE.Quaternion(), 1 - amount);
    setWorld(bone, tq.clone().multiply(restQ));
  }
  const v = (p) => new THREE.Vector3(p[0], p[1], p[2]);
  const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
  let scale = 1;           // person metres -> model units, set from the first pose

  function update(P0){
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld);
    const P = P0.map(p => new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(inv).toArray());
    const J = (i) => {
      if (i === "handL") return P[17] && P[19] ? mid(v(P[17]), v(P[19])) : v(P[15]).add(v(P[15]).sub(v(P[13])).multiplyScalar(0.3));
      if (i === "handR") return P[18] && P[20] ? mid(v(P[18]), v(P[20])) : v(P[16]).add(v(P[16]).sub(v(P[14])).multiplyScalar(0.3));
      return v(P[i]);
    };
    const hL = J(23), hR = J(24), sL = J(11), sR = J(12), hC = mid(hL, hR), sC = mid(sL, sR);
    // size: match the person's hip-to-shoulder length to the model's
    const personTorso = sC.distanceTo(hC), modelTorso = rest.LeftArm.p.clone().add(rest.RightArm.p).multiplyScalar(0.5).distanceTo(rest.Hips.p);
    scale = modelTorso / Math.max(0.2, personTorso);
    // hips: position and full orientation
    const hipsFrame = basisOf(hL.clone().sub(hR), sC.clone().sub(hC));
    B.Hips.position.set(0, 0, 0);
    setFromFrames(B.Hips, restHips, hipsFrame, rest.Hips.q);
    const ankleY = Math.min(P[27][1], P[28][1]);
    const target = new THREE.Vector3(hC.x * scale, (hC.y - ankleY) * scale + rest.LeftFoot.p.y * 0.98, hC.z * scale);
    B.Hips.parent.updateMatrixWorld(true);
    B.Hips.position.copy(B.Hips.parent.worldToLocal(target)); B.Hips.updateMatrixWorld(true);
    // spine: blend from the hips' turn to the chest's turn
    const chestFrame = basisOf(sL.clone().sub(sR), sC.clone().sub(hC));
    setFromFrames(B.Spine, restChest, chestFrame, rest.Spine.q, 0.4);
    setFromFrames(B.Spine1, restChest, chestFrame, rest.Spine1.q, 0.7);
    setFromFrames(B.Spine2, restChest, chestFrame, rest.Spine2.q, 1);
    // shoulders (collar bones) keep their rest place relative to the chest
    for (const n of ["LeftShoulder", "RightShoulder", "Neck"]){ B[n].quaternion.copy(rest[n].local); B[n].updateMatrixWorld(true); }
    // head: ears give left-right, nose gives the facing
    if (P[7] && P[8]){
      const eL = J(7), eR = J(8), nose = J(0), earMid = mid(eL, eR);
      const fwd = nose.clone().sub(earMid), right = eL.clone().sub(eR);
      const up = new THREE.Vector3().crossVectors(fwd, right).normalize();      // fwd x right = up for a face toward +z
      if (up.y < 0) up.negate();
      setFromFrames(B.Head, restHead, basisOf(right, up), rest.Head.q);
    }
    // limbs: point each bone along its body segment
    for (const [name, a, b] of CHAINS){
      const bone = B[name]; if (!bone) continue;
      const d = J(b).sub(J(a)); if (d.lengthSq() < 1e-8) continue;
      d.normalize();
      if (name === "LeftHand" || name === "RightHand"){
        const fore = name === "LeftHand" ? J(15).sub(J(13)).normalize() : J(16).sub(J(14)).normalize();
        d.lerp(fore, 0.6).normalize();                       // a relaxed wrist: mostly in line with the forearm
      }
      // turn the bone's CURRENT direction (after its parents moved) onto the target direction
      const cur = wpos(B[CHILD[name]]).sub(wpos(bone));
      if (cur.lengthSq() < 1e-10) continue; cur.normalize();
      tq.setFromUnitVectors(cur, d);
      setWorld(bone, tq.multiply(wq(bone)));
    }
    // keep the lowest foot on the floor
    const feet = ["LeftToeBase", "RightToeBase", "LeftFoot", "RightFoot"].filter(n => B[n]).map(n => wpos(B[n]).y);
    const low = Math.min(...feet) - restFootLow;
    if (isFinite(low) && Math.abs(low) > 1e-4){
      const wp = wpos(B.Hips); wp.y -= low;
      B.Hips.position.copy(B.Hips.parent.worldToLocal(wp)); B.Hips.updateMatrixWorld(true);
    }
  }
  // world positions of the two hands (for glow and hit points)
  const handPos = () => ({ L:wpos(B.LeftHand), R:wpos(B.RightHand) });
  return { root, update, bones:B, handPos, height:modelHeight };
}

// light-suit look: pale silver suit, dark joints, glowing hands
function applySuit(model){
  model.traverse(o => {
    if (!o.isMesh) return;
    const joints = /Joints/i.test(o.name) || /Joints/i.test(o.material.name);
    o.material = new THREE.MeshStandardMaterial({
      color: joints ? 0x1e2430 : 0xaeb9c4, metalness: joints ? 0.8 : 0.3, roughness: joints ? 0.3 : 0.5, envMapIntensity: 0.5,
    });
  });
}

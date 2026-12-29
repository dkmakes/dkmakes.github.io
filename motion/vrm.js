// A VRM character (made in VRoid Studio) that dances the recorded moves. Any new move works at once: the skeleton turns are copied bone by bone.
import * as THREE from "three"; import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"; import { VRMLoaderPlugin, VRMUtils } from "./lib/vrm/three-vrm.module.min.js";
const MAP=["hips","spine","chest","upperChest","neck","head","leftShoulder","leftUpperArm","leftLowerArm","leftHand","rightShoulder","rightUpperArm","rightLowerArm","rightHand","leftUpperLeg","leftLowerLeg","leftFoot","leftToes","rightUpperLeg","rightLowerLeg","rightFoot","rightToes"];
const V=()=>new THREE.Vector3();
// new colours for a finished character: hair, clothes, gloves (character's left hand lime, right hand blue) and long leggings
function tint(tex,hex,gain,gam=1){const i=tex.image,c=document.createElement("canvas");c.width=Math.min(i.width,1024);c.height=Math.round(i.height*c.width/i.width);const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(i,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height),a=d.data,h=[hex>>16,hex>>8&255,hex&255];
  for(let p=0;p<a.length;p+=4){const l=((a[p]*.3+a[p+1]*.59+a[p+2]*.11)/255)**gam*gain;for(let k=0;k<3;k++)a[p+k]=l<1?h[k]*l:h[k]+(255-h[k])*Math.min(1,l-1)}g.putImageData(d,0,0);const t=tex.clone();t.source=new THREE.Source(c);t.needsUpdate=true;return t}
function recolour(root,D){const list=[];root.traverse(o=>o.isSkinnedMesh&&list.push(o));
  const each=(o,f)=>(Array.isArray(o.material)?o.material:[o.material]).forEach(f),paint=(m,hex,gain,gam)=>{if(!m.map||D.baked)return;const t=tint(m.map,hex,gain,gam);m.map=t;if(m.shadeMultiplyTexture)m.shadeMultiplyTexture=t;m.needsUpdate=true};
  const flat=(m,hex)=>{const c=m.clone();c.color.set(hex);c.shadeColorFactor.set(hex).multiplyScalar(.55);c.map=null;c.shadeMultiplyTexture=null;c.normalMap=null;c.needsUpdate=true;return c};
  for(const o of list){const n=(Array.isArray(o.material)?o.material[0]:o.material).name;
    if(/HAIR/.test(n))each(o,m=>{paint(m,D.hair,D.hairGain||(/Back/.test(n)?2.9:3));m.shadeColorFactor.setRGB(.62,.6,.85)});
    if(/Brow/.test(n))each(o,m=>paint(m,D.hair,1.6));
    if(/Tops/.test(n))each(o,m=>{paint(m,D.top,D.topGain||1,D.gamma);m.shadeColorFactor.setRGB(.55,.38,.62)});
    if(/Shoes/.test(n)&&D.shoes)each(o,m=>paint(m,D.shoes,D.shoeGain||1,D.gamma));
    if(/Bottoms/.test(n)&&(D.legGain||D.baked&&!D.flat))each(o,m=>paint(m,D.legs,D.legGain,D.gamma));else if(/Bottoms/.test(n))each(o,m=>{m.map=null;m.shadeMultiplyTexture=null;if(!m.isOutline){m.color.set(D.legs).multiplyScalar(.82);m.shadeColorFactor.set(D.legs).multiplyScalar(.5)}m.needsUpdate=true});
    if(/Body.*SKIN/.test(n)){const g=o.geometry,ix=g.index.array,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=o.skeleton.bones,part=new Uint8Array(si.count);
      const kind=b=>/J_Bip_L_(Hand|Thumb|Index|Middle|Ring|Little)/.test(b)?1:/J_Bip_R_(Hand|Thumb|Index|Middle|Ring|Little)/.test(b)?2:/_(UpperLeg|LowerLeg|Foot|ToeBase|Hips)/.test(b)?3:0;
      for(let v=0;v<si.count;v++){const w=[0,0,0,0];for(let k=0;k<4;k++)w[kind(B[si.getComponent(v,k)].name)]+=sw.getComponent(v,k);part[v]=w.indexOf(Math.max(...w))}
      const out=[[],[],[],[]];for(let t=0;t<ix.length;t+=3){const c=[part[ix[t]],part[ix[t+1]],part[ix[t+2]]];out[c[0]===c[1]||c[0]===c[2]?c[0]:c[1]===c[2]?c[1]:c[0]].push(ix[t],ix[t+1],ix[t+2])}
      const col=[null,D.left,D.right,D.legs],M=Array.isArray(o.material)?o.material:[o.material];
      if(D.bareLegs){for(const i of out[3])out[0].push(i);out[3]=[]}
      for(let p=1;p<4;p++){if(!out[p].length)continue;const e=g.clone();e.setIndex(out[p]);e.clearGroups();const ms=M.map(m=>m.isOutline?m:flat(m,col[p]));ms.forEach((_,i)=>e.addGroup(0,out[p].length,i));const s=new THREE.SkinnedMesh(e,ms.length>1?ms:ms[0]);s.frustumCulled=false;s.layers.mask=o.layers.mask;s.bind(o.skeleton,o.bindMatrix);o.parent.add(s)}
      const k=g.clone();k.setIndex(out[0]);k.clearGroups();M.forEach((_,i)=>k.addGroup(0,out[0].length,i));o.geometry=k}}}
export async function createVRM(url,{height=1.72,progress,dress,style={}}={}){
  const L=new GLTFLoader();L.register(p=>new VRMLoaderPlugin(p));
  const gltf=await L.loadAsync(url,e=>progress&&e.total&&progress(e.loaded/e.total)),vrm=gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(gltf.scene);VRMUtils.combineSkeletons(gltf.scene);VRMUtils.rotateVRM0(vrm);
  const scene=new THREE.Scene(),root=vrm.scene,H=vrm.humanoid;scene.add(root);root.traverse(o=>o.frustumCulled=false);
  const key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(.6,1.6,2.4);scene.add(key);const amb=new THREE.AmbientLight(0xffffff,.55);scene.add(amb);
  const bones=MAP.map(n=>H.getNormalizedBoneNode(n)),raw=n=>H.getRawBoneNode(n);
  root.updateMatrixWorld(true);const y=n=>raw(n).getWorldPosition(V()).y,rest={hip:bones[0].position.clone(),leg:y("leftUpperLeg")-y("leftFoot"),foot:y("leftFoot"),toe:y("leftToes")};
  // same height as the other dancers, measured to the top of the head
  const box=new THREE.Box3().setFromObject(root),k=height/box.max.y;root.scale.setScalar(k);
  const fing=[];for(const[S,s]of[["left",-1],["right",1]])for(const F of["Index","Middle","Ring","Little"])for(const[J,a]of[["Proximal",.2],["Intermediate",.3],["Distal",.2]]){const b=H.getNormalizedBoneNode(S+F+J);if(b)fing.push([b,new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,s*a*(style.fist||1)))])}
  if(dress)recolour(root,dress);
  // calmer hair and sleeves: they swing, but do not fly in front of the face
  if(vrm.springBoneManager)for(const j of vrm.springBoneManager.joints){const s=j.settings,hair=/Hair/.test(j.bone.name),arm=/UpperArm/.test(j.bone.name);s.dragForce=hair?.72:.6;s.stiffness*=hair?style.hair||1.9:arm?1.3:2.2;if(hair)s.gravityPower=Math.max(s.gravityPower,style.fall||.35);if(arm)s.gravityPower=.22}
  const E=vrm.expressionManager,old=vrm.meta&&vrm.meta.metaVersion==="0"?-1:1;   // files of the first VRM kind face the other way
 let blink=0,next=1.5,T=0,first=true;
  // a boy's way of dancing the same move: feet wider, knees lower, elbows further out, calmer hips, loose fists. Timing and shape stay the same.
  const Q=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*old,y,z*old)),one=new THREE.Quaternion(),st=style.wide||0,kn=style.knee||0,nrm=n=>H.getNormalizedBoneNode(n);
  const feet=()=>{bones[0].parent.updateWorldMatrix(true,true);return["left","right"].map(S=>nrm(S+"Foot").getWorldPosition(V()).y/k)},bend=(S,a)=>{nrm(S+"UpperLeg").quaternion.premultiply(Q(-a,0,0));nrm(S+"LowerLeg").quaternion.multiply(Q(a*2,0,0));nrm(S+"Foot").quaternion.premultiply(Q(-a,0,0))};
  function manner(){const a=feet();bones[0].quaternion.slerp(one,style.hips||0);for(const[S,s]of[["left",1],["right",-1]]){nrm(S+"UpperLeg").quaternion.premultiply(Q(0,0,s*st));nrm(S+"Foot").quaternion.premultiply(Q(0,0,-s*st));bend(S,kn);nrm(S+"UpperArm").quaternion.slerp(one,style.elbow||0)}
    // both feet must move by the same amount, or one would hang in the air: bend the leg that reaches lower a little more
    let b=feet();for(let n=0;n<5;n++){const d=(b[0]-a[0])-(b[1]-a[1]);if(Math.abs(d)<.002)break;const S=d<0?"left":"right",e=.03;bend(S,e);const c=feet(),i=d<0?0:1,g=(c[i]-b[i])/e;if(g<.02){bend(S,-e);break}bend(S,Math.max(-e,Math.min(.25,Math.abs(d)/g-e)));b=feet()}
    bones[0].position.y+=Math.min(a[0]-b[0],a[1]-b[1])}
  // his own smile: mouth and eyebrows only, so the eyes stay open (calm in the verse, wide in the chorus)
  let grin=0;const face=[];if(style.calm)root.traverse(o=>{const d=o.morphTargetDictionary&&Object.fromEntries(Object.entries(o.morphTargetDictionary).map(([k,v])=>["Fcl_"+k.split("Fcl_").pop(),v]));if(d){const l=[...new Set([...Object.keys(style.calm),...Object.keys(style.wild)])].filter(n=>d["Fcl_"+n]!==undefined).map(n=>[d["Fcl_"+n],style.calm[n]||0,style.wild[n]||0]);if(l.length)face.push([o,l])}});
  function pose(m){bones.forEach((b,i)=>b&&b.quaternion.set(m.q[i*4]*old,m.q[i*4+1],m.q[i*4+2]*old,m.q[i*4+3]));for(const[b,q]of fing)b.quaternion.set(q.x,q.y,q.z*old,q.w);
    const s=rest.leg/m.leg;bones[0].position.set(rest.hip.x+m.h[0]*s*old,rest.hip.y+(m.h[1]-m.rest)*s,rest.hip.z+m.h[2]*s*old);if(style.on)manner();H.update();root.updateMatrixWorld(true);
    let low=0;for(const S of["left","right"])low=Math.min(low,y(S+"Foot")/k-rest.foot,y(S+"Toes")/k-rest.toe);if(low<0){bones[0].position.y-=low;H.update()}root.updateMatrixWorld(true)}
  // joy: how wide the smile is; the eyes close now and then
  function update(m,dt,{joy=.5,hue=265,pulse=0}={}){pose(m);T+=dt;if(T>next){blink=1;next=T+1.8+Math.random()*2.6}blink=Math.max(0,blink-dt*7);
    if(E){E.setValue("happy",style.calm?0:Math.min(.75,joy));E.setValue("blink",joy>.6&&!style.calm?0:Math.sin(Math.min(1,blink)*Math.PI))}
    amb.color.setHSL(hue/360,.5,.8);amb.intensity=.55+pulse*.12;
    if(first){vrm.springBoneManager&&vrm.springBoneManager.reset();first=false}vrm.update(Math.min(dt,.05));if(style.calm){grin+=((joy>.6?1:0)-grin)*Math.min(1,dt*6);for(const[o,l]of face)for(const[i,a,c]of l)o.morphTargetInfluences[i]=a+(c-a)*grin}}
  return{vrm,scene,feet,legs:rest.leg*k,wide:style.wide||0,update,reset(){first=true},over:(r,cam)=>{r.clearDepth();r.render(scene,cam)},hipX:()=>raw("hips").getWorldPosition(V()).x,bone:n=>raw(n).getWorldPosition(V())}
}

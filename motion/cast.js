// The two cartoon dancers of the game. createCast(kind) gives a dancer with the same frame call for every page.
import { createVRM } from "./vrm.js?v=7";
const FACE={calm:{MTH_Fun:1,BRW_Fun:.6},wild:{MTH_Joy:.75,MTH_Up:.3,BRW_Fun:1,EYE_Spread:.3}},HANDS={left:0xa8e62e,right:0x2fb0ee};
const WHO={f:["./models/dancer-girl.vrm?v=1",{height:1.78,style:{...FACE,hair:2.8,fall:.5},dress:{baked:true,flat:true,legs:0x9a78d6,...HANDS}}],
  m:["./models/dancer-boy.vrm?v=3",{height:1.93,style:{...FACE,on:1,wide:.09,knee:.12,hips:.15,elbow:.1,fist:3},dress:{baked:true,bareLegs:true,legs:0x4a5ed6,...HANDS}}]};
const NB=22,flat=new Float32Array(NB*4);for(let i=0;i<NB;i++)flat[i*4+3]=1;
const turn=(q,i,z,y=0)=>{const a=Math.sin(z/2),b=Math.cos(z/2),c=Math.sin(y/2),d=Math.cos(y/2);q[i*4]=-a*c;q[i*4+1]=b*c;q[i*4+2]=a*d;q[i*4+3]=b*d};
// standing and breathing, for the moments without a dance
export function idle(now){const s=Math.sin(now/650),q=flat.slice();turn(q,7,-1.22+.03*s);turn(q,11,1.22-.03*s);turn(q,8,-.12,-.25);turn(q,12,.12,.25);turn(q,1,.012*s);turn(q,5,-.02*s);return{q,h:[.012*s,-.012-.006*s,0],rest:0,leg:1}}
const mix=(A,B,f)=>{const q=new Float32Array(NB*4);for(let i=0;i<NB;i++){const o=i*4;let d=0,l=0;for(let k=0;k<4;k++)d+=A.q[o+k]*B.q[o+k];const s=d<0?-1:1;for(let k=0;k<4;k++){const v=A.q[o+k]*(1-f)+B.q[o+k]*s*f;q[o+k]=v;l+=v*v}l=Math.sqrt(l)||1;for(let k=0;k<4;k++)q[o+k]/=l}return{q,h:A.h.map((v,i)=>v+(B.h[i]-v)*f),rest:0,leg:1}};
export async function createCast(kind,progress){const[u,o]=WHO[kind],D=await createVRM(u,{...o,progress});let was=null,from=null,shown=null,t=1;
  return Object.assign(D,{
    // scene: a name for what is going on; when it changes the dancer glides over instead of jumping
    dance(m,scene,dt,o){if(scene!==was){from=shown;t=from?0:1;was=scene}if(t<1){t=Math.min(1,t+dt/.35);m=mix(from,m,t*t*(3-2*t))}shown=m;D.update(m,dt,o)},
    still(m){D.reset();for(let i=0;i<20;i++)D.update(m,.05,{joy:1})},place(x){if(D.scene.position.x!==x){D.scene.position.x=x;D.scene.updateMatrixWorld(true);D.reset()}},fresh(){was=from=shown=null;t=1;D.reset()}})}

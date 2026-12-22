// Camera -> 3D body joints, turned to face front. No picture is shown, stored or sent: only joints leave this file.
const VERSION = "33";
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const DELEGATE = IS_IOS ? "CPU" : "GPU";
const tlog = (t) => console.log(t);
function withTimeout(promise, ms, label){
  let timer;
  return Promise.race([promise, new Promise((_, rej) => { timer = setTimeout(() => rej(new Error("TIMEOUT:" + label)), ms); })])
    .finally(() => clearTimeout(timer));
}

class MediaPipeWorkerEngine {
  constructor(){ this.name = "MediaPipe"; this.worker = null; this.pending = new Map(); this.nextId = 1; }
  init(model, say){
    if (this.worker) this.worker.terminate();
    this.worker = new Worker(new URL("./pose-worker.js?v=" + VERSION, location.href), { type:"module" });
    return new Promise((resolve, reject) => {
      this.worker.onerror = (e) => reject(new Error("WORKER:" + (e.message || "load failed")));
      this.worker.onmessage = (e) => {
        const m = e.data;
        tlog("worker: " + (m.type === "stage" ? m.text : m.type + (m.message ? " " + m.message : "")));
        if (m.type === "stage") say(m.text);
        else if (m.type === "ready") { this.worker.onmessage = (ev) => this.onResult(ev.data); resolve(); }
        else if (m.type === "error") reject(new Error(m.message));
      };
      tlog("worker init (" + DELEGATE + ")");
      this.worker.postMessage({ type:"init", model, delegate:DELEGATE });
    });
  }
  onResult(m){
    if (m.type !== "result") return;
    const cb = this.pending.get(m.id); if (!cb) return;
    this.pending.delete(m.id); cb(m);
  }
  async process(video, ts){
    const bitmap = await createImageBitmap(video);
    const id = this.nextId++;
    return new Promise((resolve) => {
      this.pending.set(id, (m) => resolve({ landmarks:m.landmarks, world:m.world, ms:m.ms }));
      this.worker.postMessage({ type:"frame", id, ts, bitmap }, [bitmap]);
    });
  }
  stop(){ if (this.worker) this.worker.terminate(); this.worker = null; this.pending.clear(); }
}
/* ---------- One Euro filter: smooth when slow, responsive when fast ---------- */
class LowPass { constructor(){ this.y=null; } f(x,a){ this.y = this.y===null ? x : a*x + (1-a)*this.y; return this.y; } }
class OneEuro {
  constructor(minCutoff=1.2, beta=0.02, dCutoff=1.0){ this.minCutoff=minCutoff; this.beta=beta; this.dCutoff=dCutoff;
    this.x=new LowPass(); this.dx=new LowPass(); this.tPrev=null; this.xPrev=null; }
  alpha(cutoff, dt){ const tau = 1/(2*Math.PI*cutoff); return 1/(1+tau/dt); }
  filter(x, t){
    if (this.tPrev===null){ this.tPrev=t; this.xPrev=x; return this.x.f(x,1); }
    const dt = Math.max((t-this.tPrev)/1000, 1/240); this.tPrev=t;
    const dx = (x-this.xPrev)/dt; this.xPrev=x;
    const edx = this.dx.f(dx, this.alpha(this.dCutoff, dt));
    return this.x.f(x, this.alpha(this.minCutoff + this.beta*Math.abs(edx), dt));
  }
}
let filters = [];
let wfilters = [];
// arms and legs react fast (they are what you hit with); the torso stays calm
const LIMB = new Set([13,14,15,16,17,18,19,20,21,22,25,26,27,28,29,30,31,32]);
const LEAD = 0.06;                 // seconds of prediction drawn ahead for limbs
let prevRaw = null, prevRawW = null, prevT = 0;
function resetFilters(){
  filters = Array.from({length:33}, (_, i) => LIMB.has(i) ? { x:new OneEuro(2.0, 4.0), y:new OneEuro(2.0, 4.0) } : { x:new OneEuro(1.2, 0.3), y:new OneEuro(1.2, 0.3) });
  wfilters = Array.from({length:33}, (_, i) => LIMB.has(i)
    ? { x:new OneEuro(2.0, 2.0), y:new OneEuro(2.0, 2.0), z:new OneEuro(1.2, 0.5) }
    : { x:new OneEuro(1.2, 0.2), y:new OneEuro(1.2, 0.2), z:new OneEuro(1.0, 0.1) });
  prevRaw = prevRawW = null;
}
function lead(cur, prev, dt, keys){
  if (!prev || dt <= 0 || dt > 0.2) return cur;
  return cur.map((p, i) => {
    if (!LIMB.has(i)) return p;
    const q = { ...p };
    for (const k of keys){ const v = (p[k] - prev[i][k]) / dt; q[k] = p[k] + Math.max(-3, Math.min(3, v)) * LEAD; }
    return q;
  });
}
resetFilters();


const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z}), dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z, mul=(a,k)=>({x:a.x*k,y:a.y*k,z:a.z*k}),
  cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x}), norm=(a)=>mul(a,1/(Math.hypot(a.x,a.y,a.z)||1)), mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2});
const SWAP=[[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];
export class Tracker {
  constructor(){ this.video=document.createElement("video"); this.video.playsInline=true; this.video.muted=true;
    Object.assign(this.video.style,{position:"fixed",width:"2px",height:"2px",opacity:"0",pointerEvents:"none"}); document.body.append(this.video);
    this.facing="user"; this.engine=null; this.busy=false; this.calib=null; this.want=true; this.out=null; this.seq=0; this.inferMs=0; this.count=0; this.lastSeen=0; this.still=0; this.buf=[]; this.dims="";
    this.video.addEventListener("resize",()=>{const d=this.video.videoWidth+"x"+this.video.videoHeight;if(this.dims&&d!==this.dims)this.recalibrate();this.dims=d}); }
  recalibrate(){ this.calib=null; this.want=true; this.still=0; this.buf=[]; resetFilters(); }
  async camera(){ if(this.stream)this.stream.getTracks().forEach(t=>t.stop());
    this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:this.facing,width:{ideal:640},height:{ideal:480}}});
    this.video.srcObject=this.stream; await this.video.play(); this.lastT=-1; this.movedAt=performance.now(); resetFilters(); }
  async start(say){ say("Starting the camera…"); await this.camera(); await this.boot(say); }
  async boot(say){ this.gen=(this.gen||0)+1; if(this.engine)this.engine.stop(); const e=new MediaPipeWorkerEngine(); await withTimeout(e.init("lite",say),25000,"mediapipe"); this.engine=e; this.busy=false; }
  // call once per drawn frame
  tick(now){ const v=this.video; if(!this.engine||!this.stream)return;
    if(v.currentTime!==this.camT){this.camT=v.currentTime;this.movedAt=now;this.nudged=false}
    else if(!this.fixing){const q=now-this.movedAt; if(q>800&&!this.nudged){this.nudged=true;v.play().catch(()=>{})}
      if(q>2500){this.fixing=true;this.camera().catch(()=>{}).finally(()=>{this.fixing=false;this.movedAt=performance.now()})}}
    if(this.busy){ if(now-this.busyAt>3500){this.busy=false;this.engine.stop();this.engine=null;this.boot(()=>{}).catch(e=>this.onerror?.(e))} return; }
    if(v.readyState<2||v.currentTime===this.lastT)return; this.lastT=v.currentTime; this.busy=true; this.busyAt=now; const g=this.gen;
    this.engine.process(v,now).then(r=>{if(g===this.gen)this.apply(r,now)}).catch(e=>this.onerror?.(e)).finally(()=>{if(g===this.gen)this.busy=false}); }
  apply(r,t){ this.inferMs=this.inferMs*.9+r.ms*.1; this.count++;
    if(!r.landmarks||!r.world){ if(t-this.lastSeen>500){this.P=null;this.out=null;this.still=0;resetFilters()} return; }
    const dt=(t-prevT)/1000; prevT=t;
    const p=r.landmarks.map((q,i)=>({x:filters[i].x.filter(q.x,t),y:filters[i].y.filter(q.y,t),v:q.v}));
    const w=r.world.map((q,i)=>({x:wfilters[i].x.filter(q.x,t),y:wfilters[i].y.filter(q.y,t),z:wfilters[i].z.filter(q.z,t)}));
    this.P=p; this.W=lead(w,prevRawW,dt,["x","y","z"]); prevRawW=w; this.lastSeen=t; this.stillness(t); if(this.calib)this.emit(); }
  stillness(t){ const P=this.P; this.torso=[11,12,23,24].every(i=>P[i].v>.6); if(!this.want)return; if(!this.torso){this.buf=[];this.still=0;return}
    const c={t,x:(P[11].x+P[12].x+P[23].x+P[24].x)/4,y:(P[11].y+P[12].y+P[23].y+P[24].y)/4}; this.buf.push(c); while(t-this.buf[0].t>600)this.buf.shift();
    if(this.buf.some(b=>Math.hypot(b.x-c.x,b.y-c.y)>.02)){this.still=0;return} if(!this.still)this.still=t; if(t-this.still>1500)this.calibrate(); }
  px(){ const P=this.P,w=this.video.videoWidth||480,h=this.video.videoHeight||640; return {s:{x:(P[11].x+P[12].x)/2*w,y:(P[11].y+P[12].y)/2*h},h:{x:(P[23].x+P[24].x)/2*w,y:(P[23].y+P[24].y)/2*h}}; }
  calibrate(){ const W=this.W,ms=mid(W[11],W[12]),mh=mid(W[23],W[24]),u=norm(sub(ms,mh)); let a=sub(mid(W[11],W[23]),mid(W[12],W[24])); a=norm(sub(a,mul(u,dot(a,u))));
    let f=norm(cross(u,a)); if(dot(f,sub(W[0],ms))<0)f=mul(f,-1); const x=this.px();
    const n=sub(W[0],mid(W[7],W[8]));
    this.calib={a,u,f,roll:Math.atan2(x.s.x-x.h.x,x.h.y-x.s.y),hip:x.h,spine:Math.hypot(ms.x-mh.x,ms.y-mh.y,ms.z-mh.z),nod:Math.atan2(dot(n,u),dot(n,f))}; this.want=false; this.calibAt=performance.now(); }
  // joints as a mirror would show them: x right on screen, y up, z toward the viewer; left/right swapped
  emit(){ const C=this.calib,J=this.W.map((p,i)=>[-dot(p,C.a),dot(p,C.u),dot(p,C.f),i>=25&&this.P[i].y>.985?0:this.P[i].v]); for(const[a,b]of SWAP){const t=J[a];J[a]=J[b];J[b]=t}
    const x=this.px(),k=C.spine/Math.max(10,Math.hypot(x.s.x-x.h.x,x.s.y-x.h.y)); let dx=x.h.x-C.hip.x,dy=x.h.y-C.hip.y; const c=Math.cos(-C.roll),s=Math.sin(-C.roll);
    const mx=(dx*c-dy*s)*k,my=(dx*s+dy*c)*k;
    this.out={J,side:-mx,up:-my,nod:C.nod}; this.seq++; }
}

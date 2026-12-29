// 3D stage for the game: neon floor, tunnel rings and the dancer who mirrors the player.
import * as THREE from "three"; import { createDancer } from "./dancer3d.js?v=6";
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// recorded motion: turns of 22 bones and the travel of the hips, played on the dancer's own proportions
export const MBONES=["Hips","Spine","Spine1","Spine2","Neck","Head","LeftShoulder","LeftArm","LeftForeArm","LeftHand","RightShoulder","RightArm","RightForeArm","RightHand","LeftUpLeg","LeftLeg","LeftFoot","LeftToeBase","RightUpLeg","RightLeg","RightFoot","RightToeBase"];
const FING=[];for(const S of["Left","Right"])for(const F of["Index","Middle","Ring","Pinky"])for(let j=1;j<=3;j++)FING.push([S+"Hand"+F+j,new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,(S==="Left"?-1:1)*(j===1?.16:.26)))]);
function applyMotion(D,m){const B=D.bones,I=D.idx,R=D.R;D.root.rotation.y=0;MBONES.forEach((n,i)=>B[I[n]].quaternion.fromArray(m.q,i*4));for(const[n,q]of FING)if(I[n]!==undefined)B[I[n]].quaternion.copy(q);
 const k=(R.LeftUpLeg.y-R.LeftFoot.y)/m.leg;B[I.Hips].position.set(R.Hips.x+m.h[0]*k,R.Hips.y+(m.h[1]-m.rest)*k,R.Hips.z+m.h[2]*k);D.root.updateMatrixWorld(true);
 // the shoes stay on the floor: lift the body if a foot would sink, by ankle or toe
 let low=9;for(const S of["Left","Right"]){low=Math.min(low,B[I[S+"Foot"]].getWorldPosition(V(0,0,0)).y-R.LeftFoot.y,B[I[S+"ToeBase"]].getWorldPosition(V(0,0,0)).y-R.LeftToeBase.y)}
 if(low<0){B[I.Hips].position.y-=low;D.root.updateMatrixWorld(true)}}
export async function createStage(canvas,who,opt={}){
const r=new THREE.WebGLRenderer({canvas,antialias:!!opt.aa,powerPreference:"high-performance"});r.autoClear=false;
const cam=new THREE.PerspectiveCamera(30,1,.1,60);
const bg=new THREE.Scene();bg.background=new THREE.Color(0x07041a);
const VS=`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const U={sx:{value:0},li:{value:0},p:{value:0},t:{value:0},c:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.PlaneGeometry(90,60),new THREE.ShaderMaterial({depthWrite:false,uniforms:U,vertexShader:VS,fragmentShader:`varying vec3 w;uniform float p;uniform vec3 c;void main(){float g=exp(-pow(abs(w.y-1.)/(3.4+p),1.2))*exp(-w.x*w.x/160.);gl_FragColor=vec4(vec3(.012,.007,.045)+c*.42*g*(.8+.5*p),1.);}`}));sky.position.set(0,1,-16);bg.add(sky);
const flo=new THREE.Mesh(new THREE.PlaneGeometry(90,60),new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:`varying vec3 w;uniform float sx,p,t;uniform vec3 c;float ln(float v){float f=abs(fract(v)-.5),d=fwidth(v);return smoothstep(d*1.4,0.,.5-f);}void main(){float g=max(ln(w.x/.6),ln((w.z-t*.6)/.6));float x=w.x-sx;float s=exp(-(x*x*3.2+w.z*w.z*9.));float f=exp(-length(w.xz)*.11);vec3 k=mix(vec3(.02,.012,.05),mix(c,vec3(1.),.2)*1.1,g*(.36+.45*p))*f+c*.36*(1.-smoothstep(-26.,-3.,w.z))*exp(-w.x*w.x/160.);gl_FragColor=vec4(k*(1.-.75*s),1.);}`}));flo.rotation.x=-Math.PI/2;bg.add(flo);
const rg=new THREE.BufferGeometry().setFromPoints([V(-1.45,.02,0),V(1.45,.02,0),V(1.45,2.75,0),V(-1.45,2.75,0)]),rings=Array.from({length:5},()=>{const m=new THREE.LineLoop(rg,new THREE.LineBasicMaterial({transparent:true,depthWrite:false}));m.visible=false;bg.add(m);return m});
const RT=(o)=>new THREE.WebGLRenderTarget(4,4,Object.assign({type:THREE.HalfFloatType},o)),rm=RT({samples:4}),ra=RT({depthBuffer:false}),rb=RT({depthBuffer:false}),rx=RT({samples:4});
const FV=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,quad=(f,un,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial(Object.assign({depthTest:false,depthWrite:false,uniforms:un,vertexShader:FV,fragmentShader:f},o)));m.frustumCulled=false;const s=new THREE.Scene();s.add(m);s.u=m.material.uniforms;return s};
const blur=quad(`varying vec2 u;uniform sampler2D m;uniform vec2 d;void main(){float a=texture2D(m,u).r*.2;for(int i=1;i<5;i++){float f=float(i)*1.7,w=i==1?.18:i==2?.12:i==3?.07:.03;a+=(texture2D(m,u+d*f).r+texture2D(m,u-d*f).r)*w;}gl_FragColor=vec4(a);}`,{m:{value:null},d:{value:new THREE.Vector2()}});
const comp=quad(`varying vec2 u;uniform sampler2D m,g,xr;uniform vec2 px;uniform float cx,sc,go,fl,ar;void main(){vec4 c=texture2D(m,u);float o=0.,n_=0.,dc=c.g/max(c.r,.001);for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 d=vec2(cos(a),sin(a))*px;o=max(o,texture2D(m,u+d*1.5).r);vec4 n=texture2D(m,u+d*1.2);if(n.r>.98&&c.r>.98)n_=max(n_,smoothstep(.05,.11,n.g-dc));}
float x=(u.x-cx)*sc;vec3 cy=vec3(0.,.94,1.),vi=vec3(.62,.52,1.),pk=vec3(1.,.17,.84),col=x<0.?mix(vi,cy,clamp(-x,0.,1.)):mix(vi,pk,clamp(x,0.,1.));float line=o*(1.-c.r),rim=c.r*pow(1.-c.b/max(c.r,.001),2.5)*.22,gl=go*texture2D(g,u).r*(1.-c.r)*(.78+fl*.8);
vec3 body=vec3(.018,.012,.035)+col*rim+col*n_*.75;
float lm=abs(c.a)/max(c.r,.001),aw=ar*smoothstep(.28,.4,lm),hw=smoothstep(.72,.9,lm),nz=clamp(c.b/max(c.r,.001),0.,1.);vec3 ac=c.a>0.?pk:cy;vec3 al=ac*(.34+.56*nz),hl=mix(ac,vec3(1.),.72)*(.66+.34*nz);body=mix(body,mix(al,hl,hw)*(1.-mix(.6,.22,hw)*n_),aw);
// an arm behind the body still shows through it, dimmer and with a clear edge, so no arm ever vanishes
if(ar>1.5){vec4 x=texture2D(xr,u);vec3 k=x.rgb/max(x.a,.001);float s=0.;for(int i=1;i<9;i++){vec2 q=u+vec2(-.55,.83)*px*(float(i)*2.1);vec4 y=texture2D(m,q);float dd=dc-y.g/max(y.r,.001);s=max(s,y.r*smoothstep(.035,.09,dd)*(1.-float(i)*.085));}body=k*(1.-.46*s)*(1.-.45*n_);}
else if(ar>.5){vec4 x=texture2D(xr,u);float hid=x.r*(1.-aw)*c.r;if(hid>.02){vec3 xc=x.a>0.?pk:cy;float e=1.;for(int i=0;i<4;i++){float a=float(i)*1.5708;e=min(e,texture2D(xr,u+vec2(cos(a),sin(a))*px*2.6).r);}body=mix(body,xc*(.40+.26*(1.-e)),hid);}}
gl_FragColor=vec4(body*c.r+mix(col,vec3(1.),.12+fl*.5)*line+col*gl*(1.-line),max(c.r,max(line,gl)));}`,{m:{value:rm.texture},g:{value:ra.texture},xr:{value:rx.texture},px:{value:new THREE.Vector2()},cx:{value:.5},sc:{value:8},go:{value:1},fl:{value:0},ar:{value:0}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});

const cs=new THREE.Scene(),cast={};let D=null,sm=null,S=1,W=1,H=1,q=Math.min(devicePixelRatio||1,1.5),geo=[0,0,0,0],slow=0,acc=0,n=0;
async function use(k){if(!cast[k]){cast[k]=await createDancer("./models/Xbot.glb",k==="f");cs.add(cast[k].root)}D=cast[k];for(const i in cast)cast[i].root.visible=i===k;D.resetFollow()}
await use(who);
// W,H: screen; floor: where the feet stand (px); top: highest point a raised arm may use (px)
function layout(w,h,floor,top,span=1.98){if(geo[5]===span&&geo[0]===w&&geo[1]===h&&Math.abs(geo[2]-floor)<2&&Math.abs(geo[3]-top)<2&&geo[4]===q)return;geo=[w,h,floor,top,q,span];W=w;H=h;
 S=Math.min((floor-top)/2.42,w/span);const d=5.2,cy=1.1;cam.fov=2*Math.atan(h/S/2/d)*180/Math.PI;cam.aspect=w/h;cam.position.set(0,cy,d);cam.lookAt(0,cy,0);cam.setViewOffset(w,h,0,h/2+cy*S-floor,w,h);cam.updateProjectionMatrix();
 r.setPixelRatio(q);r.setSize(w,h,false);const X=Math.round(w*q),Y=Math.round(h*q);rm.setSize(X,Y);rx.setSize(X,Y);ra.setSize(X>>2,Y>>2);rb.setSize(X>>2,Y>>2);comp.u.px.value.set(q/X*1.1,q/Y*1.1);comp.u.sc.value=W/S*2.1}
const px=(v)=>{const p=v.clone().project(cam);return[(p.x*.5+.5)*W,(.5-p.y*.5)*H]};
const IDLE={hip:[0,-.03,0],yaw:0,roll:0,cyaw:0,croll:0,lean:.03,head:0,hroll:0,nod:.03,hl:[.33,1.08,.12],hr:[-.33,1.08,.12],fl:[.19,0],fr:[-.19,0]};
// a move that travels far takes the camera with it, so the dancer never leaves the picture
const pan=(x,c)=>{const e=c?x:Math.sign(x)*Math.max(0,Math.abs(x)-.2)*.85;if(Math.abs(cam.position.x-e)>1e-5){cam.position.x=e;cam.updateMatrixWorld()}};
const ease=(dt)=>{acc+=dt;n++;if(acc>1){slow=n/acc<26?slow+1:0;acc=n=0;if(slow>=4&&q>1){q=1;slow=0}}};
function frame(o){const dt=Math.min(.05,Math.max(.004,o.dt)),I=o.input;
 if(o.motion){sm=null;D.resetFollow();applyMotion(D,o.motion)}else if(o.pose){sm=null;D.resetFollow();D.pose(o.pose)}else if(I){if(!sm)sm={J:I.J.map(j=>j.slice()),side:I.side,up:I.up,nod:I.nod};else{const k=1-Math.exp(-dt*34);for(let i=0;i<33;i++)for(let c=0;c<4;c++)sm.J[i][c]+=(I.J[i][c]-sm.J[i][c])*k;sm.side+=(I.side-sm.side)*k;sm.up+=(I.up-sm.up)*k;sm.nod=I.nod}D.follow(sm,dt)}
 else{sm=null;D.resetFollow();const b=Math.sin(o.now/600);D.pose(Object.assign({},IDLE,{hip:[.012*b,-.03-.008*Math.abs(b),0],croll:-.02*b}))}
 D.colour(!!o.colour);D.hair(dt,o.now/1000);const hx=D.hipX();pan(hx,o.centre);U.sx.value=hx;U.p.value=o.pulse;U.t.value=o.scroll;U.c.value.setHSL(o.hue/360,.85,.55);comp.u.cx.value=px(V(hx,1.2,0))[0]/W;comp.u.fl.value=o.flash;comp.u.ar.value=o.colour?2:o.limbs?1:0;
 rings.forEach((m,i)=>{const g=o.rings[i];m.visible=!!g;if(g){m.position.z=-g.z*13;m.material.opacity=g.a;m.material.color.setHSL((o.hue-(g.bar?60:0))/360,1,.7)}});
 if(o.stageOnly){pan(o.fix?0:o.at||0,o.centre);U.sx.value=o.at||0;r.setRenderTarget(null);r.clear();r.render(bg,cam);if(o.over)o.over(r,cam);ease(o.dt);return null}
 r.setRenderTarget(rm);r.setClearColor(0,0);r.clear();r.render(cs,cam);if(o.limbs||o.colour){D.only.value=o.colour?2:1;r.setRenderTarget(rx);r.clear();r.render(cs,cam);D.only.value=0}
 const w=ra.width,h=ra.height,pass=(a,b,x,y)=>{blur.u.m.value=a.texture;blur.u.d.value.set(x/w,y/h);r.setRenderTarget(b);r.render(blur,cam)};pass(rm,rb,1,0);pass(rb,ra,0,1);pass(ra,rb,1.6,0);pass(rb,ra,0,1.6);
 r.setRenderTarget(null);r.clear();r.render(bg,cam);r.render(comp,cam);
 ease(o.dt);   // lower the resolution if the phone cannot keep up
 // screen positions: the player's left hand is the dancer's hand on the left of the screen
 const J=(n)=>px(D.bones[D.idx[n]].getWorldPosition(V(0,0,0)));return{hands:{L:px(D.hand("Right")),R:px(D.hand("Left"))},get arms(){return{L:[J("RightArm"),J("RightForeArm"),J("RightHand")],R:[J("LeftArm"),J("LeftForeArm"),J("LeftHand")]}}}}
return{use,layout,frame,point:(x,y,z)=>px(V(x,y,z)),get scale(){return S},get q(){return q},get floor(){return geo[2]},get d(){return D}}}

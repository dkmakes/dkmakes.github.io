// The dancer as a sticker on a painted background: only the character is drawn in 3D, the background is a still picture of the page. That keeps the phone cooler.
import * as THREE from "three";
// resting places of the 22 recorded bones, for the scoring
export const REST=[[0,1.1673,0.0208],[0,1.2691,0.0221],[0,1.37,0.0121],[0,1.461,-0.0017],[0,1.6276,-0.0252],[0,1.7104,-0.0107],[0.0425,1.5704,-0.0279],[0.141,1.5652,-0.0503],[0.3999,1.5652,-0.0503],[0.6634,1.5652,-0.0503],[-0.0425,1.5704,-0.0279],[-0.141,1.5652,-0.0503],[-0.3999,1.5652,-0.0503],[-0.6634,1.5652,-0.0503],[0.0821,1.0959,0.0048],[0.0821,0.5901,0.0076],[0.0821,0.0844,-0.0222],[0.0821,-0.0029,0.0849],[-0.0821,1.0959,0.0048],[-0.0821,0.5901,0.0076],[-0.0821,0.0844,-0.0222],[-0.0821,-0.0029,0.0849]];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function createStage(canvas){
  const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:"high-performance"});r.setClearColor(0,0);r.autoClear=false;
  const cam=new THREE.PerspectiveCamera(30,1,.1,60),rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  // the white sticker edge: everything within a few points of the figure
  const U={m:{value:rt.texture},px:{value:new THREE.Vector2()}},scene=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,transparent:true,blending:THREE.NoBlending,
    vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:`varying vec2 u;uniform sampler2D m;uniform vec2 px;vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(.41667))-.055,step(.0031308,c));}
      void main(){vec4 c=texture2D(m,u);float o=0.;if(c.a<.99){for(int i=0;i<16;i++){float a=float(i)*.3927;vec2 d=vec2(cos(a),sin(a))*px;o=max(o,texture2D(m,u+d).a);if(i<8)o=max(o,texture2D(m,u+d*.55).a);}}
      vec3 k=c.a>0.?s(clamp(c.rgb/c.a,0.,1.)):vec3(0.);gl_FragColor=vec4(k*c.a+vec3(1.)*o*(1.-c.a),c.a+o*(1.-c.a));}`}));quad.frustumCulled=false;scene.add(quad);
  let q=Math.min(devicePixelRatio||1,2),geo="",sz="",S=1,W=1,H=1,F=1,acc=0,n=0,slow=0;
  function layout(w,h,floor,top,span=1.98){const k=[w,h,floor.toFixed(1),top.toFixed(1),q,span].join();if(k===geo)return;const nz=[w,h,q].join(),size=nz!==sz;sz=nz;geo=k;W=w;H=h;F=floor;S=Math.min((floor-top)/2.42,w/span);const d=5.2,cy=1.1;
    cam.fov=2*Math.atan(h/S/2/d)*180/Math.PI;cam.aspect=w/h;cam.position.set(cam.position.x,cy,d);cam.rotation.set(0,0,0);cam.setViewOffset(w,h,0,h/2+cy*S-floor,w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    if(size){r.setPixelRatio(q);r.setSize(w,h,false);rt.setSize(Math.round(w*q),Math.round(h*q))}const e=Math.max(2.2,Math.min(5,S*.0165));U.px.value.set(e/w,e/h)}
  const px=(x,y,z)=>{const p=V(x,y,z).project(cam);return[(p.x*.5+.5)*W,(.5-p.y*.5)*H]};
  // a move that travels far takes the camera with it
  const pan=(x,c)=>{const e=c?x:Math.sign(x)*Math.max(0,Math.abs(x)-.2)*.85;if(Math.abs(cam.position.x-e)>1e-5){cam.position.x=e;cam.updateMatrixWorld()}};
  function frame(o){pan(o.fix?0:o.at||0,o.centre);if(!o.over){r.setRenderTarget(null);r.clear();return}r.setRenderTarget(rt);r.clear();o.over(r,cam);r.setRenderTarget(null);r.clear();r.render(scene,cam);
    // softer picture only if the phone really cannot keep up while dancing
    if(o.want){acc+=o.dt;n++;if(acc>1){slow=n/acc<o.want*.75?slow+1:0;acc=n=0;if(slow>=4&&q>1){q=q>1.5?1.5:1;slow=0}}}else acc=n=slow=0}
  return{layout,frame,point:px,get scale(){return S},get floor(){return F},get q(){return q}}}

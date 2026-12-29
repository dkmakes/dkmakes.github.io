// (menus and songs without a place of their own) The dancer as a sticker on a painted background: only the character is drawn in 3D, the background is a still picture of the page. That keeps the phone cooler.
import * as THREE from "three";
// resting places of the 22 recorded bones, for the scoring
export const REST=[[0,1.1673,0.0208],[0,1.2691,0.0221],[0,1.37,0.0121],[0,1.461,-0.0017],[0,1.6276,-0.0252],[0,1.7104,-0.0107],[0.0425,1.5704,-0.0279],[0.141,1.5652,-0.0503],[0.3999,1.5652,-0.0503],[0.6634,1.5652,-0.0503],[-0.0425,1.5704,-0.0279],[-0.141,1.5652,-0.0503],[-0.3999,1.5652,-0.0503],[-0.6634,1.5652,-0.0503],[0.0821,1.0959,0.0048],[0.0821,0.5901,0.0076],[0.0821,0.0844,-0.0222],[0.0821,-0.0029,0.0849],[-0.0821,1.0959,0.0048],[-0.0821,0.5901,0.0076],[-0.0821,0.0844,-0.0222],[-0.0821,-0.0029,0.0849]];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function createStage(canvas){
  const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:"high-performance"});r.setClearColor(0,0);r.autoClear=false;
  const cam=new THREE.PerspectiveCamera(30,1,.1,60),rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),rb=new THREE.WebGLRenderTarget(4,4,{samples:4});
  // the white sticker edge: everything within a few points of the figure
  const U={m:{value:rt.texture},px:{value:new THREE.Vector2()},b:{value:rb.texture},on:{value:0},fy:{value:0},fs:{value:1},re:{value:1}},scene=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,transparent:true,blending:THREE.NoBlending,
    vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:`varying vec2 u;uniform sampler2D m;uniform vec2 px;uniform sampler2D b;uniform float on,fy,fs,re;vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(.41667))-.055,step(.0031308,c));}
      void main(){vec4 c=texture2D(m,u);float o=0.;if(c.a<.99){for(int i=0;i<16;i++){float a=float(i)*.3927;vec2 d=vec2(cos(a),sin(a))*px;o=max(o,texture2D(m,u+d).a);if(i<8)o=max(o,texture2D(m,u+d*.55).a);}}
      vec3 k=c.a>0.?s(clamp(c.rgb/c.a,0.,1.)):vec3(0.);vec4 z=vec4(k*c.a+vec3(1.)*o*(1.-c.a),c.a+o*(1.-c.a));
      if(on>.5){vec3 g=texture2D(b,u).rgb;float dy=fy-u.y;if(re>.5&&dy>0.){vec4 m1=vec4(0.);for(int i=0;i<4;i++){float j=(float(i)-1.5);m1+=texture2D(m,vec2(u.x+j*px.x*.8,fy+dy+j*px.y*.8))*.25;}if(m1.a>.01)g=mix(g,s(clamp(m1.rgb/m1.a,0.,1.)),m1.a*.42*exp(-dy*fs*2.4));}
        g+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;z=vec4(g*(1.-z.a)+z.rgb,1.);}gl_FragColor=z;}`}));quad.frustumCulled=false;scene.add(quad);
  let q=Math.min(devicePixelRatio||1,2),geo="",sz="",S=1,W=1,H=1,F=1,acc=0,n=0,slow=0;
  let top0=0,span0=1.98,vq=1.25,low=0,D=5.2,CY=1.1,sway=0,zoom=1;
  // z = 0 (where the dancer stands) keeps its size and place on the screen, also when the camera moves sideways: only the things in front and behind shift
  function aim(){const s=S*zoom;cam.fov=2*Math.atan(H/s/2/D)*180/Math.PI;cam.aspect=W/H;cam.position.y=CY;cam.position.z=D;cam.rotation.set(0,0,0);cam.setViewOffset(W,H,-sway*s,H/2+CY*s-F,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
  function layout(w,h,floor,top,span=1.98,place=false){const d=place?5.6:5.2,cy=place?1.32:1.1,k=[w,h,floor.toFixed(1),top.toFixed(1),q,vq,span,place].join();if(k===geo)return;const nz=[w,h,q,vq].join(),size=nz!==sz;sz=nz;geo=k;W=w;H=h;F=floor;D=d;CY=cy;if(!place){sway=0;zoom=1}S=Math.min((floor-top)/2.42,w/span);aim();
    if(size){r.setPixelRatio(q);r.setSize(w,h,false);rt.setSize(Math.round(w*q),Math.round(h*q));const v=Math.min(q,vq);rb.setSize(Math.round(w*v),Math.round(h*v))}const e=Math.max(2.2,Math.min(5,S*.0165));U.px.value.set(e/w,e/h)}
  const px=(x,y,z)=>{const p=V(x,y,z).project(cam);return[(p.x*.5+.5)*W,(.5-p.y*.5)*H]};
  // a move that travels far takes the camera with it
  const pan=(x,c)=>{const e=c?x:Math.sign(x)*Math.max(0,Math.abs(x)-.2)*.85;const p=e+sway;if(Math.abs(cam.position.x-p)>1e-5){cam.position.x=p;cam.updateMatrixWorld()}};
  function frame(o){const v=o.place;U.on.value=v?1:0;if(v){sway=o.sway;zoom=o.zoom;aim()}pan(o.fix?0:o.at||0,o.centre);if(!o.over){r.setRenderTarget(null);r.clear();return}r.setRenderTarget(rt);r.clear();o.over(r,cam);
    if(v){v.extra.visible=low<2;U.re.value=low<2?1:0;U.fy.value=1-F/H;U.fs.value=H/S;v.update({...o.light,at:o.at||0,px:rb.height*cam.projectionMatrix.elements[5]});r.setRenderTarget(rb);r.clear();r.render(v.scene,cam)}
    r.setRenderTarget(null);r.clear();r.render(scene,cam);
    // softer picture only if the phone really cannot keep up while dancing
    if(o.want){acc+=o.dt;n++;if(acc>1){slow=n/acc<o.want*.75?slow+1:0;acc=n=0;if(slow>=3){slow=0;if(v&&low<2){low++;vq=.85}else if(q>1)q=q>1.5?1.5:1}}}else acc=n=slow=0}
  return{layout,frame,point:px,get scale(){return S},get floor(){return F},get q(){return q},get low(){return low},info:()=>r.info.render}}

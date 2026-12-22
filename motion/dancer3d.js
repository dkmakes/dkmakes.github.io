// Dancer silhouette in 3D: rigged body re-proportioned to ~9 heads, with cap, hair and baggy clothes built on the same skeleton.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const V=(x,y,z)=>new THREE.Vector3(x,y,z), ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export async function createDancer(url, fem){
  const gltf=await new GLTFLoader().loadAsync(url); gltf.scene.updateMatrixWorld(true);
  const src=[]; gltf.scene.traverse(o=>{if(o.isSkinnedMesh)src.push(o)});
  const HS=fem?.86:.88, LEG=fem?1.14:1.13, LEN=(y)=>y<.09?y:(y<1.0?.09+(y-.09)*LEG:.09+.91*LEG+(y-1.0));
  const warp=(p)=>{ if(p.y>1.5&&Math.abs(p.x)<.2){const c=V(0,1.5,-.015);p.sub(c).multiplyScalar(HS).add(c)}
    if(fem&&p.y>1.05){p.x*=.93} p.y=LEN(p.y); return p; };
  // own skeleton in metres
  const sk0=src[0].skeleton, idx={}, bones=sk0.bones.map((b,i)=>{const n=b.name.replace(/^mixamorig:?/,"");idx[n]=i;const q=new THREE.Bone();q.name=n;q.userData.w=warp(b.getWorldPosition(V()));return q});
  sk0.bones.forEach((b,i)=>{const pi=sk0.bones.indexOf(b.parent);const p=bones[i].userData.w.clone();if(pi>=0){p.sub(bones[pi].userData.w);bones[pi].add(bones[i])}bones[i].position.copy(p)});
  const root=new THREE.Group(); root.add(bones[idx.Hips]); root.updateMatrixWorld(true);
  const skel=new THREE.Skeleton(bones), only={value:0}, wear={value:0}, mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{only,wear,boy:{value:fem?0:1}},
    vertexShader:`attribute float limb,cid;varying float d,lb,id;varying vec3 vn,rp,vp;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\nlb=limb;id=cid;rp=position;\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 mv=modelViewMatrix*vec4(transformed,1.);d=-mv.z;vp=mv.xyz;vn=normalize(normalMatrix*objectNormal);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float only,boy,wear;varying float d,lb,id;varying vec3 vn,rp,vp;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float I=0.;bool is(float k){return abs(I-k)<.5;}
void main(){
 if(only>.5&&only<1.5&&abs(lb)<.3)discard;
 // full colour: 1 top 2 trousers 3 shoes 4 pocket 5 sleeves 6 cap 7 brim 8 hair 9 glasses 10 hood, else skin
 // y0: height on the original body (the legs were lengthened). The body under the clothes always takes the colour of the garment that covers it
 gl_FragDepth=gl_FragCoord.z;float B=boy,lg=mix(1.14,1.13,B),y0=rp.y<.09?rp.y:rp.y<.09+.91*lg?.09+(rp.y-.09)/lg:rp.y-.91*(lg-1.),ax=abs(rp.x);I=floor(id+.5);bool under=I<.5;
 if(under&&abs(lb)<.72){if(ax>.2&&y0>1.2){if(ax<mix(.66,.6,B))I=5.;}else if(y0<.1)I=3.;else if(y0<.93||(y0<1.03&&ax>.085))I=2.;else if(y0<1.475||(ax>.066&&y0<1.535))I=1.;}
 // the clothes always lie on top of the body, and the hoodie on top of the trousers
 if(wear>.5){if(under&&I>.5)gl_FragDepth+=.00030;else if(floor(id+.5)==2.&&y0>.86)gl_FragDepth+=.00022;}
 if(only<1.5){gl_FragColor=vec4(1.,d,abs(normalize(vn).z),lb);return;}
 vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;if(n.z<0.)n=-n;float h=0.,gloss=.0,cl=0.;vec3 c=mix(vec3(.96,.72,.58),vec3(.72,.47,.34),B);
 if(is(2.)||is(4.)){c=mix(vec3(.10,.74,.76),vec3(.20,.33,.95),B);cl=1.;if(is(2.)&&!under)c=mix(c,vec3(1.,.97,.9),step(.135,ax)*smoothstep(.024,.020,abs(rp.z)));if(is(4.))c*=.86;c*=1.-.3*smoothstep(.006,.0,abs(y0-.125));
  h=ns(vec3(rp.x*22.,rp.y*9.,rp.z*22.))*.010+ns(vec3(rp.x*9.,rp.y*34.,rp.z*9.))*.009*(smoothstep(.42,.12,y0)+smoothstep(.16,.0,abs(y0-.55))*.8+smoothstep(.75,.92,y0)*.5);}
 else if(is(1.)||is(5.)||is(10.)){c=mix(vec3(1.,.27,.52),vec3(1.,.50,.12),B);cl=1.;if(is(1.)){c=mix(c,vec3(1.,.96,.88),smoothstep(.003,.0,abs(y0-1.285)-.016));c=mix(c,c*.72,smoothstep(.0,.003,mix(.965,.935,B)-y0));if(B<.5)c=mix(c,vec3(1.,.82,.16),smoothstep(.003,.0,abs(y0-1.095)-.014));c=mix(c,c*.72,smoothstep(1.446,1.449,y0)*(1.-B));}
  if(is(5.)){c=mix(c,vec3(1.,.96,.88),smoothstep(.003,.0,abs(ax-.36)-.018));c=mix(c,c*.72,smoothstep(.0,.004,ax-mix(.635,.575,B)));}if(is(10.))c*=.8;
  h=ns(vec3(rp.x*16.,rp.y*20.,rp.z*16.))*.009+ns(vec3(rp.x*46.,rp.y*14.,rp.z*14.))*.007*(is(5.)?smoothstep(.13,.0,abs(ax-.43))+smoothstep(.16,.02,ax-.06)*.6:.4);h*=mix(.6,1.25,B);}
 else if(is(3.)){c=vec3(.97,.96,.98);c=mix(c,mix(vec3(1.,.27,.52),vec3(1.,.35,.15),B),smoothstep(.002,.0,abs(rp.z-.03)-.028)*step(.045,rp.y));c=mix(c,mix(vec3(1.,.82,.18),vec3(.16,.2,.35),B),smoothstep(.028,.024,rp.y));gloss=.25;}
 else if(is(6.)||is(7.)){c=mix(vec3(1.,.82,.16),vec3(.95,.95,.98),B);if(is(7.))c*=.93;cl=.4;}
 else if(is(8.)){c=vec3(.47,.20,.86);h=ns(vec3(gl_FragCoord.xy*.0,1.))*.0;gloss=.35;}
 else if(is(9.)){c=vec3(.07,.06,.12);gloss=1.;}
 else{float g=smoothstep(.72,.86,lb);c=mix(c,vec3(.74,1.,.16),g);gloss=.06+.1*g;}
 if(cl>.0){vec3 sx=dFdx(vp),sy=dFdy(vp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 m=abs(dt)*n-sign(dt)*(hx*r1+hy*r2)*1.15;float ml=length(m);if(ml>1e-9)n=m/ml;}
 vec3 L=normalize(vec3(-.45,.75,.62)),F=normalize(vec3(.8,.1,.5)),e=normalize(-vp),H=normalize(L+e);
 float k=dot(n,L),w=smoothstep(-.35,.95,k),nz=clamp(dot(n,e),0.,1.);vec3 sh=c*c*vec3(.50,.42,.72)+c*vec3(.10,.07,.17);
 vec3 o=mix(sh,c*vec3(1.05,1.02,.99),w)+c*vec3(.20,.10,.26)*max(dot(n,F),0.);
 o+=gloss*pow(max(dot(n,H),0.),40.)*vec3(1.)+gloss*.25*pow(max(dot(n,H),0.),8.);
 o+=pow(1.-nz,3.)*mix(vec3(.25,.85,1.),vec3(1.,.35,.9),smoothstep(-.4,.4,n.x))*.42;
 gl_FragColor=vec4(o,1.);}`});
  const R={}; for(const n in idx) R[n]=bones[idx[n]].userData.w.clone();
  // which part of the body a point belongs to: arms and feet .6, hands 1 (dancer's left +, right -), all else 0
  const part=bones.map(b=>{const n=b.name,s=n.startsWith("Left")?1:n.startsWith("Right")?-1:0;return /Hand/.test(n)?s:/(Left|Right)(Fore)?Arm$|Foot|Toe/.test(n)?s*.6:0});
  const limb=(g)=>{const a=g.attributes.skinIndex,w=g.attributes.skinWeight;if(!a||!w)return;const o=new Float32Array(a.count);for(let i=0;i<a.count;i++)o[i]=part[a.getX(i)]*w.getX(i)+part[a.getY(i)]*w.getY(i)+part[a.getZ(i)]*w.getZ(i)+part[a.getW(i)]*w.getW(i);g.setAttribute("limb",new THREE.BufferAttribute(o,1))};
  let cur=0; const tag=(g,k)=>{g.setAttribute("cid",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k),1));return g};
  const add=(geo)=>{limb(geo);tag(geo,cur);const m=new THREE.SkinnedMesh(geo,mat);m.frustumCulled=false;root.add(m);m.bind(skel,new THREE.Matrix4());return m};
  for(const m of src){const g=m.geometry.clone(),a=g.attributes.position,v=V();const pos=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);warp(v);pos.set([v.x,v.y,v.z],i*3)}
    g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.computeVertexNormals();add(g)}
  // ---- clothes: rings lofted along the body; w(p) -> [[bone,weight],...]
  function loft(rings,wfn,axis="y",seg=40,fold=0,seed=0){
    const P=[],SI=[],SW=[],I=[];
    rings.forEach((r,k)=>{for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,c=Math.cos(a),q=Math.sin(a),e=r.e||2.2;
      const sx=Math.sign(c)*Math.pow(Math.abs(c),2/e),sz=Math.sign(q)*Math.pow(Math.abs(q),2/e);
      const f=1+fold*(r.f??1)*(Math.sin(a*3+k*1.7+seed)*.5+Math.sin(a*2-k*2.6+seed*2)*.5);
      const p=axis==="y"?V(r.x+sx*r.a*f,r.t,r.z+sz*r.b*f):axis==="x"?V(r.t,r.y+sx*r.a*f,r.z+sz*r.b*f):V(r.x+sx*r.a*f,r.y+sz*r.b*f,r.t);
      const w=wfn(p); warp(p); P.push(p.x,p.y,p.z);
      const W=[0,0,0,0],N=[0,0,0,0];w.forEach(([b,v],i)=>{N[i]=idx[b];W[i]=v});SI.push(...N);SW.push(...W)}});
    const n=seg+1;for(let k=0;k<rings.length-1;k++)for(let s=0;s<seg;s++){const a=k*n+s;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}
    for(const k of [0,rings.length-1]) for(let s=1;s<seg-1;s++) I.push(k*n,k*n+s,k*n+s+1);
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(SI,4));g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(SW,4));g.setIndex(I);g.computeVertexNormals();add(g)}
  const dens=(k,n)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n*(k.length-1),j=Math.min(k.length-2,Math.floor(u)),f=ss(0,1,u-j),r={};for(const q in k[j])r[q]=k[j][q]+(k[j+1][q]-k[j][q])*(q==="t"?u-j:f);o.push(r)}return o};
  const chain=[["Hips",1.02],["Spine",1.13],["Spine1",1.24],["Spine2",1.33]];
  const wT=(p)=>{if(p.y<=1.02)return[["Hips",1]];for(let i=0;i<3;i++)if(p.y<chain[i+1][1]){const f=ss(chain[i][1],chain[i+1][1],p.y);return[[chain[i][0],1-f],[chain[i+1][0],f]]}return[["Spine2",1]]};
  for(const [S,g] of [["Left",1],["Right",-1]]){
    const wL=(p)=>{const inn=ss(.075,.01,p.x*g),h=ss(.86+.07*inn,1.0+.03*inn,p.y),k=ss(.45,.6,p.y);return[["Hips",h],[S+"UpLeg",(1-h)*k],[S+"Leg",(1-h)*(1-k)]]};
    const x=g*.082; cur=2;
    loft(dens(fem?[{t:1.04,x:g*.07,z:0,a:.098,b:.118,f:.2},{t:.9,x:g*.09,z:0,a:.098,b:.112,f:.4},{t:.72,x:g*.1,z:.005,a:.088,b:.1,f:1},{t:.5,x:g*.1,z:.005,a:.09,b:.098,f:1.2},{t:.3,x:g*.1,z:-.01,a:.104,b:.11,f:1.2},{t:.17,x:g*.096,z:-.015,a:.1,b:.105,f:1.4},{t:.105,x:g*.086,z:-.015,a:.07,b:.078,f:.6},{t:.075,x:g*.084,z:-.015,a:.074,b:.082,f:.6}]
      :[{t:1.04,x:g*.075,z:0,a:.1,b:.12,f:.2},{t:.9,x:g*.09,z:0,a:.11,b:.122,f:.4},{t:.7,x:g*.094,z:.005,a:.102,b:.108,f:1},{t:.5,x:g*.09,z:.008,a:.09,b:.096,f:1},{t:.32,x:g*.088,z:-.01,a:.088,b:.094,f:1.2},{t:.2,x:g*.086,z:-.015,a:.085,b:.09,f:1.8},{t:.13,x:g*.084,z:-.015,a:.078,b:.082,f:1.8},{t:.09,x:g*.083,z:-.015,a:.06,b:.068,f:.4}],34),wL,"y",40,.05,g*2);
    cur=4; if(fem) loft(dens([{t:.68,x:g*.178,z:0,a:.02,b:.05},{t:.665,x:g*.184,z:0,a:.036,b:.072},{t:.5,x:g*.184,z:0,a:.036,b:.072},{t:.48,x:g*.174,z:0,a:.02,b:.05}],8),wL,"y",20);
    // sneakers
    cur=3; loft(dens([{t:-.105,x,y:.05,a:.03,b:.045},{t:-.085,x,y:.056,a:.05,b:.06},{t:-.02,x,y:.075,a:.056,b:.082},{t:.05,x,y:.062,a:.06,b:.067},{t:.13,x:x+g*.005,y:.046,a:.062,b:.05},{t:.19,x:x+g*.004,y:.038,a:.052,b:.04},{t:.215,x,y:.034,a:.028,b:.026}],16),()=>[[S+"Foot",1]],"z",28);
    cur=5; const wA=(p)=>{const X=Math.abs(p.x),s=ss(.08,.2,X),e=ss(.38,.48,X);return[["Spine2",1-s],[S+"Arm",s*(1-e)],[S+"ForeArm",s*e]]};
    if(fem) loft(dens([{t:g*.1,y:1.415,z:-.045,a:.05,b:.055},{t:g*.17,y:1.43,z:-.05,a:.053,b:.055},{t:g*.3,y:1.436,z:-.05,a:.042,b:.044},{t:g*.43,y:1.438,z:-.05,a:.036,b:.038},{t:g*.52,y:1.438,z:-.05,a:.036,b:.038},{t:g*.7,y:1.438,z:-.05,a:.024,b:.03},{t:g*.73,y:1.438,z:-.05,a:.022,b:.03}],24),wA,"x",24);
    if(!fem) loft(dens([{t:g*.06,y:1.4,z:-.03,a:.075,b:.085,f:0},{t:g*.17,y:1.425,z:-.045,a:.08,b:.082,f:.3},{t:g*.3,y:1.43,z:-.05,a:.074,b:.076,f:1},{t:g*.42,y:1.436,z:-.05,a:.07,b:.07,f:1.4},{t:g*.53,y:1.436,z:-.05,a:.066,b:.066,f:1.4},{t:g*.6,y:1.438,z:-.05,a:.062,b:.062,f:1},{t:g*.63,y:1.438,z:-.05,a:.045,b:.045,f:0}],26),wA,"x",32,.07,g*3);
  }
  cur=2; { const n=26,X=.125,rows=[]; for(let i=0;i<=n;i++){const u=i/n*2-1;rows.push({t:u*X,y:.845+.058*(1-u*u),z:0,a:.062,b:.088-.01*(1-u*u)})}
    loft(rows,(p)=>{const f=ss(-X,X,p.x),c=.34*(1-(p.x/X)**2);return[["LeftUpLeg",f*(1-c)],["RightUpLeg",(1-f)*(1-c)],["Hips",c]]},"x",24); }
  cur=1; loft(dens(fem?[{t:.93,x:0,z:0,a:.13,b:.11},{t:1.0,x:0,z:0,a:.165,b:.122},{t:1.07,x:0,z:.005,a:.15,b:.112},{t:1.115,x:0,z:.01,a:.128,b:.098},{t:1.118,x:0,z:.01,a:.116,b:.088},{t:1.17,x:0,z:.01,a:.106,b:.082},{t:1.25,x:0,z:.012,a:.124,b:.095},{t:1.34,x:0,z:.022,a:.14,b:.118},{t:1.41,x:0,z:0,a:.142,b:.095},{t:1.46,x:0,z:-.03,a:.1,b:.05}]
    :[{t:.9,x:0,z:0,a:.18,b:.13},{t:.915,x:0,z:0,a:.196,b:.145},{t:1.05,x:0,z:0,a:.19,b:.142},{t:1.2,x:0,z:0,a:.186,b:.138},{t:1.33,x:0,z:0,a:.19,b:.14},{t:1.42,x:0,z:-.02,a:.165,b:.115},{t:1.475,x:0,z:-.03,a:.1,b:.07}],34),wT,"y",44,fem?0:.025);
  cur=0; loft(dens([{t:1.4,x:0,z:-.03,a:fem?.1:.13,b:.06},{t:1.465,x:0,z:-.03,a:fem?.062:.08,b:.055},{t:1.5,x:0,z:-.022,a:fem?.047:.058,b:.052},{t:1.56,x:0,z:-.012,a:fem?.045:.056,b:.052}],12),(p)=>{const f=ss(1.46,1.56,p.y);return[["Spine2",1-f],["Neck",f]]},"y",28);
  cur=10; if(!fem) loft(dens([{t:1.44,x:0,z:-.05,a:.1,b:.075},{t:1.49,x:0,z:-.065,a:.118,b:.085},{t:1.54,x:0,z:-.075,a:.1,b:.07},{t:1.565,x:0,z:-.08,a:.06,b:.04}],12),()=>[["Spine2",1]],"y",32);   // hood
  // cap (worn a little sideways so the brim reads from the front)
  const head=bones[idx.Head], hb=R.Head, cap=new THREE.Group(); head.add(cap);
  const top=1.5+.306*HS+LEN(1.5)-1.5; cap.position.set(0,top-hb.y-.098,.005);
  const crown=new THREE.Mesh(tag(new THREE.SphereGeometry(.1,32,16,0,Math.PI*2,0,Math.PI*.54),6),mat); crown.scale.set(.93,1.1,1.14); cap.add(crown);
  const bs=new THREE.Shape(); bs.moveTo(-.082,0); bs.bezierCurveTo(-.088,.085,-.05,.125,0,.125); bs.bezierCurveTo(.05,.125,.088,.085,.082,0); bs.quadraticCurveTo(0,.04,-.082,0);
  const bg=new THREE.ExtrudeGeometry(bs,{depth:.012,bevelEnabled:false,curveSegments:16}); bg.rotateX(Math.PI/2); {const a=bg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)-a.getX(i)**2*3.2-Math.max(0,a.getZ(i))*.14)} bg.computeVertexNormals();
  const brim=new THREE.Mesh(tag(bg,7),mat); brim.position.set(0,.008,.075); const br=new THREE.Group(); br.add(brim); br.rotation.y=fem?-.95:.95; cap.add(br);
  // sunglasses, only worn in the full-colour look
  const specs=new THREE.Mesh(tag(new THREE.SphereGeometry(.1,40,8,Math.PI*.5-1.02,2.04,Math.PI*.5-.16,.34),9),mat); specs.scale.set(.87,1,1.16); specs.position.set(0,-.040,.010); specs.visible=false; cap.add(specs);
  // hair: verlet strands
  let vol=null,colourOn=false; const strands=[]; if(fem){vol=new THREE.Mesh(tag(new THREE.SphereGeometry(.1,24,16),8),mat);vol.scale.set(.98,1.1,.95);vol.position.set(0,-.045,-.028);cap.add(vol);
    for(let i=0;i<13;i++){const a=(i/12-.5)*2.7,N=9,seg=8,g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(N*seg*3),3));g.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(N*seg*3).fill(.577),3));const I=[];for(let k=0;k<N-1;k++)for(let s=0;s<seg;s++){const p=k*seg+s,q=k*seg+(s+1)%seg;I.push(p,p+seg,q,q,p+seg,q+seg)}g.setIndex(I);
      tag(g,8);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;root.add(m);strands.push({a:V(Math.sin(a)*.082,-.05,-Math.cos(a)*.085),p:null,L:.05+.014*((i*7)%5)/4,m,N,seg,w:.034,ph:i*1.3})}}
  // light version: plain numbers, a few passes, no per-frame garbage
  const hA=V(),hC=V(),hB=V(),hS=V(),hQ=new THREE.Quaternion();
  function hair(dt,t){ if(!strands.length)return; const S=dt>.022?4:3,h2=(dt/S)*(dt/S); cap.getWorldPosition(hC);hC.y-=.05; bones[idx.Spine2].getWorldPosition(hS);hB.set(0,0,-1).applyQuaternion(bones[idx.Spine2].getWorldQuaternion(hQ));
    const damp=Math.pow(.972,dt/S*180);
    for(const s of strands){const N=s.N,L=s.L;hA.copy(s.a);cap.localToWorld(hA);
      if(!s.x||Math.hypot(hA.x-s.x[0],hA.y-s.x[1],hA.z-s.x[2])>.6){s.x=new Float32Array(N*3);for(let k=0;k<N;k++){s.x[k*3]=hA.x;s.x[k*3+1]=hA.y-k*L;s.x[k*3+2]=hA.z-.01*k}s.o=s.x.slice()}
      const x=s.x,o=s.o,wx=5.2+2.2*Math.sin(t*1.3)+.9*Math.sin(t*1.7+s.ph*.3)+1.1*Math.sin(t*3.1+s.ph),wy=1.2+.9*Math.sin(t*2.3+s.ph)-7,wz=-.8;
      const ax=(hA.x-x[0])/S,ay=(hA.y-x[1])/S,az=(hA.z-x[2])/S;
      for(let q=0;q<S;q++){x[0]+=ax;x[1]+=ay;x[2]+=az;
        for(let k=1;k<N;k++)for(let c=0;c<3;c++){const i=k*3+c,v=(x[i]-o[i])*damp;o[i]=x[i];x[i]+=Math.max(-.035,Math.min(.035,v))+(c===0?wx:c===1?wy:wz)*h2}
        for(let r=0;r<3;r++)for(let k=1;k<N;k++){const a=k*3-3,b=k*3;let dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2];const l=Math.hypot(dx,dy,dz)||1e-6,e=(l-L)/l,f=k===1?1:.5;
          x[b]-=dx*e*f;x[b+1]-=dy*e*f;x[b+2]-=dz*e*f;if(k>1){x[a]+=dx*e*.5;x[a+1]+=dy*e*.5;x[a+2]+=dz*e*.5}
          dx=x[b]-hC.x;dy=x[b+1]-hC.y;dz=x[b+2]-hC.z;let m=Math.hypot(dx,dy,dz)||1e-6;if(m<.1){const g=(.1-m)/m;x[b]+=dx*g;x[b+1]+=dy*g;x[b+2]+=dz*g}
          if(x[b+1]>hC.y+.05)x[b+1]=hC.y+.05;
          m=Math.hypot((x[b]-hS.x)*.75,(x[b+1]-hS.y)*.35,x[b+2]-hS.z);if(m<.125){const g=.125-m;x[b]+=hB.x*g;x[b+1]+=hB.y*g;x[b+2]+=hB.z*g}}}
      const at=s.m.geometry.attributes.position,A=at.array,M=s.m.geometry.attributes.normal.array;let ux=1,uy=0,uz=0;
      for(let k=0;k<N;k++){const a=Math.max(0,k-1)*3,b=Math.min(N-1,k+1)*3;let tx=x[b]-x[a],ty=x[b+1]-x[a+1],tz=x[b+2]-x[a+2],l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
        let vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux;l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l;ux=vy*tz-vz*ty;uy=vz*tx-vx*tz;uz=vx*ty-vy*tx;
        const w=s.w*Math.pow(1-k/(N-1),.55)+.001;for(let g=0;g<s.seg;g++){const c=Math.cos(g/s.seg*6.2832)*w,n=Math.sin(g/s.seg*6.2832)*w,i=(k*s.seg+g)*3;A[i]=x[k*3]+ux*c+vx*n;A[i+1]=x[k*3+1]+uy*c+vy*n;A[i+2]=x[k*3+2]+uz*c+vz*n;if(hair.lit){M[i]=(ux*c+vx*n)/w;M[i+1]=(uy*c+vy*n)/w;M[i+2]=(uz*c+vz*n)/w}}}
      at.needsUpdate=true;if(hair.lit)s.m.geometry.attributes.normal.needsUpdate=true}}
  // ---- posing: pelvis + spine turns, hands and feet by two-bone IK
  const Q=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,"YXZ")), W={};
  const parent=(n)=>bones[idx[n]].parent.name;
  const setW=(n,q)=>{bones[idx[n]].quaternion.copy(W[parent(n)]?W[parent(n)].clone().invert().multiply(q):q);W[n]=q.clone()};
  const pos=(n)=>{bones[idx[n]].updateWorldMatrix(true,false);return bones[idx[n]].getWorldPosition(V())};
  function ik(a,b,c,target,pole,endQ){const A=pos(a),l1=R[a].distanceTo(R[b]),l2=R[b].distanceTo(R[c]);const D=target.clone().sub(A);let d=Math.min(D.length(),(l1+l2)*.998);d=Math.max(d,.12);D.normalize();
    const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));const pl=pole.clone().addScaledVector(D,-pole.dot(D)).normalize();
    const E=A.clone().addScaledVector(D,x).addScaledVector(pl,h),T=A.clone().addScaledVector(D,d);
    const aim=(n,m,dir)=>{const pq=W[parent(n)],r=R[m].clone().sub(R[n]).normalize().applyQuaternion(pq);setW(n,new THREE.Quaternion().setFromUnitVectors(r,dir.normalize()).multiply(pq))};
    aim(a,b,E.clone().sub(A));aim(b,c,T.clone().sub(E))}
  function pose(k,yaw=0){root.rotation.y=0;root.updateMatrixWorld(true);
    bones[idx.Hips].position.set(k.hip[0],R.Hips.y+k.hip[1],R.Hips.z+k.hip[2]);
    const hq=Q(k.lean*.3,k.yaw,k.roll);setW("Hips",hq);
    const cq=Q(k.lean,k.cyaw,k.croll),mix=(f)=>hq.clone().slerp(cq,f);setW("Spine",mix(.33));setW("Spine1",mix(.7));setW("Spine2",cq);
    setW("Neck",cq.clone().slerp(Q(k.lean*.3,k.head,k.hroll),.5));setW("Head",Q(k.nod||0,k.head,k.hroll));
    for(const[S,g,h,f]of[["Left",1,k.hl,k.fl],["Right",-1,k.hr,k.fr]]){
      const raise=Math.max(0,h[1]-1.6)*.9;setW(S+"Shoulder",cq.clone().multiply(Q(0,0,g*raise*.8)));
      ik(S+"Arm",S+"ForeArm",S+"Hand",V(...h),V(g*.5,-1+ss(1.55,1.95,h[1])*.9,-.45));
      const fq=W[S+"ForeArm"];setW(S+"Hand",fq.clone().multiply(Q(0,0,g*.12)));
      ik(S+"UpLeg",S+"Leg",S+"Foot",V(f[0],R.LeftFoot.y+(f[2]||0),R.LeftFoot.z+f[1]),V(g*.42,0,1));
      setW(S+"Foot",Q((f[2]||0)*1.6,g*.5+k.yaw*.3,0));
      for(const F of["Index","Middle","Ring","Pinky"])for(let j=1;j<=3;j++){const n=S+"Hand"+F+j;if(idx[n]!==undefined)bones[idx[n]].quaternion.copy(Q(0,0,-g*(j===1?.12:.2)*(F==="Ring"||F==="Pinky"?1.6:.8)))}}
    root.rotation.y=yaw;root.updateMatrixWorld(true)}
  // ---- follow the player: J = 33 joints [x,y,z,visibility] in metres (screen right, up, toward viewer)
  const st={x:0,lift:0,plant:{Left:null,Right:null},dir:{},footYaw:{Left:.45,Right:-.45},legK:1,legs:true};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), UP=V(0,1,0);
  const frameQ=(x,y)=>{const Y=y.clone().normalize(),X=x.clone().addScaledVector(Y,-x.dot(Y)).normalize(),Z=V().crossVectors(X,Y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z))};
  function follow(o,dt){ const J=(i)=>V(o.J[i][0],o.J[i][1],o.J[i][2]),vis=(i)=>o.J[i][3]; root.rotation.y=0;
    const sL=J(11),sR=J(12),hL=J(23),hR=J(24),sp=sL.clone().add(sR).sub(hL).sub(hR).normalize();
    const hx=hL.clone().sub(hR),cx=sL.clone().sub(sR); hx.z*=.8;cx.z*=.9;
    const hq=frameQ(hx,UP.clone().lerp(sp,.35)),cq=frameQ(cx,sp);
    bones[idx.Hips].position.copy(R.Hips); setW("Hips",hq); setW("Spine",hq.clone().slerp(cq,.33));setW("Spine1",hq.clone().slerp(cq,.7));setW("Spine2",cq);
    // head: ears give turn and tilt, nose gives the nod (relative to how the player stood at calibration)
    let Hq=cq.clone(); if(vis(0)>.5){const e=J(7).sub(J(8)),n=J(0).sub(J(7).add(J(8)).multiplyScalar(.5)); const yaw=clamp(Math.atan2(n.x,Math.max(.01,n.z)),-1.2,1.2),roll=clamp(Math.atan2(e.y,Math.hypot(e.x,e.z)),-.6,.6),nod=clamp(o.nod-Math.atan2(n.y,Math.hypot(n.x,n.z)),-.6,.6);Hq=Q(nod*.8,yaw,roll)}
    setW("Neck",cq.clone().slerp(Hq,.45));setW("Head",Hq);
    const aim=(n,m,dir,keep)=>{ // ease back to a resting direction when the joint is out of sight
      const k=st.dir[n]||(st.dir[n]=dir.clone()); if(keep)k.lerp(dir,1-Math.exp(-dt*4)).normalize(); else k.copy(dir);
      const pq=W[parent(n)],r=R[m].clone().sub(R[n]).normalize().applyQuaternion(pq); setW(n,new THREE.Quaternion().setFromUnitVectors(r,k).multiply(pq)); };
    for(const[S,g,a,e,w,ix]of[["Left",1,11,13,15,19],["Right",-1,12,14,16,20]]){
      const A=J(a),E=J(e),X=J(w),ua=E.clone().sub(A).normalize(),fa=X.clone().sub(E).normalize(),ov=vis(e)<.35,wv=vis(w)<.35;
      const el=clamp((ua.y+.1)*.55,0,.5); setW(S+"Shoulder",cq.clone().multiply(Q(0,0,g*el)));
      aim(S+"Arm",S+"ForeArm",ov?V(g*.25,-1,.05).normalize():ua,ov); aim(S+"ForeArm",S+"Hand",wv?V(g*.12,-1,.2).normalize():fa,wv);
      const hd=fa.clone(); if(!wv){const q=J(ix).sub(X);if(q.lengthSq()>1e-5)hd.lerp(q.normalize(),.35).normalize()} else hd.copy(st.dir[S+"ForeArm"]);
      aim(S+"Hand",S+"HandMiddle1",hd,false);
      for(const F of["Index","Middle","Ring","Pinky"])for(let j=1;j<=3;j++){const n=S+"Hand"+F+j;if(idx[n]!==undefined)bones[idx[n]].quaternion.copy(Q(0,0,-g*(j===1?.12:.2)))}}
    // legs: first straight from the joints, then feet are planted so they do not slide or shake
    // if knees or ankles are out of the picture the guesses are wild: ease into a relaxed stand instead
    const seen=Math.min(vis(25),vis(26),vis(27),vis(28)); if(st.legs&&seen<.45)st.legs=false; else if(!st.legs&&seen>.6)st.legs=true;
    st.legK+=((st.legs?1:0)-st.legK)*(1-Math.exp(-dt*7)); const lk=st.legK;
    const foot={}; for(const[S,g,h,k,a]of[["Left",1,23,25,27],["Right",-1,24,26,28]]){ const th=V(g*.11,-1,.05).normalize().lerp(J(k).sub(J(h)).normalize(),lk).normalize(),sh=V(g*.05,-1,-.05).normalize().lerp(J(a).sub(J(k)).normalize(),lk).normalize();
      aim(S+"UpLeg",S+"Leg",th,false);aim(S+"Leg",S+"Foot",sh,false); foot[S]={p:pos(S+"Foot"),k:pos(S+"Leg"),h:pos(S+"UpLeg")}}
    const low=Math.min(foot.Left.p.y,foot.Right.p.y),ks=1-Math.exp(-dt*14); st.x+=(clamp(o.side*1.05,-1.3,1.3)-st.x)*ks; const lift=Math.max(0,o.up-.06)*1.1*lk; st.lift+=(lift-st.lift)*(1-Math.exp(-dt*22));
    const rest=R.LeftFoot.y,shift=rest-low+st.lift; bones[idx.Hips].position.set(R.Hips.x+st.x,R.Hips.y+shift,R.Hips.z);
    for(const[S,g,a,t]of[["Left",1,27,31],["Right",-1,28,32]]){const f=foot[S];f.p.x+=st.x;f.k.x+=st.x;f.h.x+=st.x;f.p.y+=shift;f.k.y+=shift;f.h.y+=shift;
      const hi=f.p.y-rest,L=st.plant[S]; let T=f.p.clone(); if(hi<.05&&st.lift<.02)T.y=rest;
      {const mid=R.Hips.x+st.x,o1=(T.x-mid)*g,min=.185; if(o1<min&&o1>-.12)T.x=mid+g*(min-(min-o1)*.25)}   // keep a little space between the feet so the legs read as two
      if(L&&T.y===rest&&Math.hypot(L.x-T.x,L.z-T.z)<.11){L.x+=(T.x-L.x)*Math.min(1,dt*1.2);L.z+=(T.z-L.z)*Math.min(1,dt*1.2);L.y+=(rest-L.y)*Math.min(1,dt*20);T.copy(L)}
      else if(L){L.lerp(T,1-Math.exp(-dt*24));T.copy(L)} else st.plant[S]=T.clone();
      const axis=T.clone().sub(f.h).normalize(),pole=f.k.clone().sub(f.h);pole.addScaledVector(axis,-pole.dot(axis));const pl=pole.length();pole.addScaledVector(V(g*.3,0,1).normalize(),Math.max(.02,.12-pl));
      ik(S+"UpLeg",S+"Leg",S+"Foot",T,pole);
      const td=J(t).sub(J(a)); let y=g*.45; if(vis(t)>.5&&Math.hypot(td.x,td.z)>.05)y=clamp(Math.atan2(td.x,Math.max(.02,td.z)),g>0?-.2:-1.2,g>0?1.2:.2); st.footYaw[S]+=(y-st.footYaw[S])*(1-Math.exp(-dt*3));
      setW(S+"Foot",Q(clamp((T.y-rest)*1.8,0,.9),st.footYaw[S],0))}
    root.updateMatrixWorld(true)}
  const resetFollow=()=>{st.plant={Left:null,Right:null};st.dir={};st.x=st.lift=0};
  const hand=(S)=>{const a=pos(S+"Hand"),b=pos(S+"HandMiddle1");return b.lerp(a,.25)};
  const chin=1.5+.075*HS+LEN(1.5)-1.5;
  return{only,colour:(on)=>{specs.visible=on;hair.lit=on;wear.value=on?1:0;if(on===colourOn)return;colourOn=on;crown.scale.set(.93,1.1,1.14).multiplyScalar(on?1.05:1);if(vol){vol.position.set(0,-.045,on?-.052:-.028);vol.scale.set(on?1.04:.98,1.1,on?.86:.95)}},root,pose,follow,resetFollow,hair,hand,hipX:()=>bones[idx.Hips].position.x,bones,idx,mat,height:top+.006,heads:(top+.006)/(top+.006-chin),R}
}

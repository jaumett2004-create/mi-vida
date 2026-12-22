import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const W=1080,H=1920,$=i=>document.getElementById(i);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const back=(t,a,d)=>{const x=cl((t-a)/d);return x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const amp=await(await fetch('amp8.json')).json();
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;$('w').append(R.domElement);
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const M=(c,r=.5,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o});
const add=(g,m,x,y,z,p)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;p.add(e);return e};
const box=(w,h,d,m,x,y,z,r,p)=>add(new RB(w,h,d,5,Math.min(r,w/2.01,h/2.01,d/2.01)),m,x,y,z,p);
const glow=(c,i)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)});
const pl=(c,i,x,y,z,d,p)=>{const l=new T.PointLight(c,i,d,1.8);l.position.set(x,y,z);p.add(l);return l};

// ---------- fondo: habitación de noche, desenfocada como con una cámara
function room(){const S=new T.Scene();S.background=new T.Color('#0b0b1c');S.environment=env;S.environmentIntensity=.12;
 const wall=M('#2b2c66',.95),wh=M('#efeaff',.7);box(14,14,.2,wall,0,5,-3,.02,S);
 const c=document.createElement('canvas');c.width=300;c.height=420;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,420);g.addColorStop(0,'#0f1450');g.addColorStop(.55,'#6a45c4');g.addColorStop(1,'#ff9466');x.fillStyle=g;x.fillRect(0,0,300,420);
 let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9;i++){const h=60+rn()*120;x.fillStyle='#17153a';x.fillRect(i*36-4,420-h,34,h);x.fillStyle='#ffd48a';for(let j=0;j<14;j++)if(rn()>.45)x.fillRect(i*36+2+(j%3)*9,420-h+10+Math.floor(j/3)*15,5,7)}x.fillStyle='#fff4d6';x.beginPath();x.arc(215,95,30,0,7);x.fill();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const w=new T.Mesh(new T.PlaneGeometry(3,4.2),new T.MeshBasicMaterial({map:t}));w.position.set(1.55,5.2,-2.85);S.add(w);
 for(const X of[0,1.55,3.1])box(.14,4.4,.14,wh,X,5.2,-2.8,.03,S);for(const Y of[3.05,5.2,7.35])box(3.24,.14,.14,wh,1.55,Y,-2.8,.03,S);
 for(const Y of[4.2,6.1]){box(2.3,.1,.5,M('#a86d43',.6),-2.35,Y,-2.7,.02,S);['#ff6b4a','#8b8cff','#5fd0a0','#ffc45c','#f1ecff','#ff7aa8','#48cfff'].forEach((q,i)=>box(.2,.75+.12*((i*3)%4),.36,M(q,.7),-3.2+i*.24+(Y>5?.35:0),Y+.45+.06*((i*3)%4),-2.68,.02,S))}
 for(let i=0;i<14;i++){const e=new T.Mesh(new T.SphereGeometry(.085,16,12),glow(['#ffb45c','#ffd48a','#ff8a5c'][i%3],3));e.position.set(-4+i*.62,8.5-.5*Math.sin((i%7)/6*Math.PI),-2.5);S.add(e)}
 const lamp=add(new T.CylinderGeometry(.45,.75,.8,40,1,true),glow('#ffb878',1.5),-2.7,2.2,-2.3,S);pl('#ffa860',26,-2.6,2.4,-1.7,8,S);pl('#7a68ff',34,1.6,5,-1.2,9,S);pl('#ff9a5c',12,-1,8,-1.5,8,S);S.add(new T.HemisphereLight('#7f86ff','#40202c',.5));return S}
const cam=new T.PerspectiveCamera(33,W/H,.1,90);cam.position.set(0,4.4,13);cam.lookAt(0,4.4,0);R.render(room(),cam);
const bc=document.createElement('canvas');bc.width=W/2;bc.height=H/2;{const x=bc.getContext('2d');x.filter='blur(9px) saturate(1.15)';x.drawImage(R.domElement,-24,-42,W/2+48,H/2+84)}
const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;

const S=new T.Scene();S.environment=env;S.environmentIntensity=.3;S.background=new T.Color('#04040a');
const bg=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:bt,depthWrite:false,toneMapped:false}));bg.renderOrder=-10;S.add(bg);
// mesa de madera barnizada con reflejo
const wd=document.createElement('canvas');wd.width=1024;wd.height=1024;{const x=wd.getContext('2d');x.fillStyle='#5a3424';x.fillRect(0,0,1024,1024);let s=3;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<520;i++){const y=rn()*1024;x.strokeStyle=`rgba(${rn()>.5?'25,10,6':'150,88,54'},${.05+rn()*.16})`;x.lineWidth=.6+rn()*3;x.beginPath();x.moveTo(0,y);for(let q=0;q<=1024;q+=64)x.lineTo(q,y+Math.sin(q/190+i*.02)*7);x.stroke()}x.fillStyle='rgba(12,4,2,.8)';for(const y of[0,340,682])x.fillRect(0,y,1024,3)}
const wt=new T.CanvasTexture(wd);wt.colorSpace=T.SRGBColorSpace;wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(2.4,2.2);wt.anisotropy=8;
const desk=add(new RB(20,.5,14,4,.12),M('#fff',.38,{map:wt,specularIntensity:.25,transparent:true,opacity:.9}),0,-.25,2,S);desk.castShadow=false;
const under=new T.Mesh(new T.PlaneGeometry(40,14),new T.MeshBasicMaterial({color:'#0a0508'}));under.position.set(0,-7.4,-4.95);S.add(under);
const key=new T.SpotLight('#ffe2c8',210,30,.55,.8,1.7);key.position.set(-4.5,8.5,6.5);key.target.position.set(0,.6,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=9;key.shadow.bias=-.0004;S.add(key,key.target);
pl('#7468ff',40,4,4.6,-2,12,S);pl('#ff8f5c',16,-4.5,2.2,-1.5,9,S);

// ---------- cara de puntos
const DG={2:['01110','10001','00001','00110','01000','10000','11111'],9:['01110','10001','10001','01111','00001','00001','01110'],8:['01110','10001','10001','01110','10001','10001','01110'],0:['01110','10001','10001','10001','10001','10001','01110'],'?':['01110','10001','00001','00110','00100','00000','00100']};
const N=34;
function face(cv,f){const x=cv.getContext('2d'),c=cv.width/N;x.fillStyle='#000';x.fillRect(0,0,cv.width,cv.width);const o=f.open??1;
 const lit=(X,Y)=>{ // coordenadas centradas
  if(f.num){const p=2,w=5*p,g=2;for(let d=0;d<2;d++){const cx=X+.5+(d?-g/2:w+g/2),cy=(Y+3.5)/Math.max(.12,o)+7;const q=Math.floor(cx/p),r=Math.floor(cy/p);if(cx>=0&&cy>=0&&q<5&&r<7&&DG[f.num[d]][r][q]=='1')return 1}}
  else for(const s of[-1,1]){let ex=X-s*5.6-(f.lx||0),ey=Y+2.6-(f.ly||0);const e=(s==1&&f.wink)?.08:o;
   if(f.m=='happy'||e<.1&&f.m!='sad'&&f.m!='sleep'){const y0=ey+2.6-Math.abs(ex*ex)*.28*(f.m=='happy'?1:-.2);if(f.m=='happy'?Math.abs(ey+2.4-ex*ex*.34)<1&&Math.abs(ex)<3.4:Math.abs(ey)<.9&&Math.abs(ex)<3)return 1;continue}
   if(f.m=='sleep'){if(Math.abs(ey-1.2+ex*ex*.2)<.85&&Math.abs(ex)<3.5)return 1;continue}const h=4.3*e;if((ex/2.7)**2+(ey/Math.max(.9,h))**2<1){if(f.m=='angry'&&ey<-1.6-ex*s*-.75-1.1)continue;if(f.m=='sad'&&ey<-h*.25+ex*s*.55)continue;return 1}}
  const a=f.talk||0,my=f.num?8.8:6.2,mx=X-(f.lx||0)*.7,yy=Y-my-(f.ly||0)*.6,sm=f.smile??1,cu=yy+sm*(mx*mx*.085-1);
  if(a>.12){const w=3.1+1.6*a*(f.wide||1),h=.7+3.6*a;return(mx/w)**2+((yy)/h)**2<1?(((mx/w)**2+((yy)/h)**2)<.32&&a>.55?.18:1):0}
  return Math.abs(cu)<.75&&Math.abs(mx)<4.4?1:0};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=i-N/2+.5,Y=j-N/2+.5;if(X*X+Y*Y>N*N*.23)continue;let v=lit(X,Y);if(f.noise&&Math.abs(Math.sin(i*12.9+j*78.2+f.noise*7)*43758.5)%1<.5*f.noise)v=1-v;const q=Math.round(255*(v?v:.07));x.fillStyle=`rgb(${q},${q},${q})`;x.beginPath();x.arc((i+.5)*c,(j+.5)*c,c*(v?.43:.26),0,7);x.fill()}}
const G=new T.SphereGeometry(1,128,96);
function orb(pal){const cv=document.createElement('canvas');cv.width=cv.height=1020;const tx=new T.CanvasTexture(cv);tx.anisotropy=8;const C=c=>({value:new T.Color(c)});
 const u={n:{value:tx},a:C(pal[0]),b:C(pal[1]),c:C(pal[2]),d:C(pal[3]),l:{value:1},t:{value:0},gray:{value:0}};
 const m=new T.ShaderMaterial({uniforms:u,side:2,vertexShader:`varying vec3 N,P,O;void main(){O=normalize(position);N=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);P=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec3 N,P,O;uniform sampler2D n;uniform vec3 a,b,c,d;uniform float l,t,gray;
 float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fb(vec3 p){return ns(p)*.55+ns(p*2.03+3.1)*.28+ns(p*4.1+7.)*.17;}
 void main(){vec3 m=normalize(N),v=normalize(P);float nv=abs(dot(m,v)),f=1.-nv;
 // energía que gira por dentro: se mira a través del cristal
 vec3 q=O*1.5-v*.35;q+=.9*vec3(fb(q+t*.22),fb(q.yzx-t*.18+4.),fb(q.zxy+t*.15+9.));
 float w1=fb(q*1.15+vec3(0,-t*.25,0)),w2=fb(q*1.4+vec3(5.,t*.2,2.));
 vec3 k=mix(a,b,smoothstep(.42,.72,w1-O.y*.16));k=mix(k,c,smoothstep(.45,.74,w2-O.x*.2));k=mix(k,d,smoothstep(.3,1.1,O.x*.5+O.y*.7+w1*.35));
 k*=.62+.75*pow(nv,.8)*(.55+.8*w2);
 float g0=dot(k,vec3(.3,.5,.2));k=mix(k,vec3(g0)*vec3(.5,.58,.95)*.42,gray);k*=l;
 float ff=smoothstep(.05,.4,O.z);vec2 uv=O.xy*.53+.5;float g=texture2D(n,uv).r*ff;float sh=texture2D(n,uv+vec2(-.006,.008)).r*ff;
 k*=1.-.42*smoothstep(.15,.9,sh);k=mix(k,vec3(1.55)*mix(1.,.78,gray),smoothstep(.12,.7,g));k+=g*.05;
 // cristal: brillos de ventana y borde
 vec3 r=reflect(-v,m);float win=smoothstep(.0,.05,.20-abs(r.x+.52))*smoothstep(.0,.05,.26-abs(r.y-.62))*step(0.,r.z+.4);win*=1.-.8*smoothstep(.02,.0,abs(r.x+.52)-.006);
 k+=vec3(1.,.96,.9)*win*.42;k+=vec3(.6,.55,1.)*smoothstep(.86,1.,dot(r,normalize(vec3(.75,.1,-.1))))*.6;
 k+=mix(d,vec3(1.),.45)*pow(f,2.6)*mix(1.,.45,gray);k*=1.-.35*smoothstep(-.35,-1.,O.y);
 gl_FragColor=vec4(k,1.);}`});
 const g=new T.Group(),e=new T.Mesh(G,m);e.castShadow=true;g.add(e);const li=new T.PointLight(pal[1],9,6,1.8);li.position.set(0,-.55,1.25);S.add(g,li);const rf=new T.Mesh(G,m);S.add(rf);
 return{g,e,rf,li,u,set(p,sc,rot,f,L,gr,t){g.position.set(...p);g.scale.set(...sc);g.rotation.set(...rot);rf.position.set(p[0],-p[1],p[2]);rf.scale.set(sc[0],-sc[1],sc[2]);rf.rotation.set(-rot[0],rot[1],-rot[2]);u.l.value=L;u.gray.value=gr;u.t.value=t;li.position.set(p[0],Math.max(.25,p[1]-.7),p[2]+1.1);li.intensity=6.5*L*(1-.75*gr);face(cv,f);tx.needsUpdate=true}}}


const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']);const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};
await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));

// montaña de cristal pulido, partida por una grieta de luz
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},N3=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),f=q=>q*q*(3-2*q),u=f(x-a),v=f(y-b),w=f(z-c);const L=(i,j)=>mix(h3(a,b+i,c+j),h3(a+1,b+i,c+j),u);return mix(mix(L(0,0),L(1,0),v),mix(L(0,1),L(1,1),v),w)},FB=(x,y,z)=>N3(x,y,z)*.6+N3(x*2.1+5,y*2.1,z*2.1)*.28+N3(x*4.3,y*4.3+9,z*4.3)*.12;
const RAD=2.55,CZ=z=>((N3(z*1.7,3,0)-.5)*.9+(N3(z*5.5,8,0)-.5)*.32)*Math.max(0,1-Math.pow(Math.abs(z)/RAD,3));
const HH=(x,z)=>{const r=Math.min(1,Math.hypot(x,z)/RAD),a=Math.atan2(z,x);const pk=(cx,cz,h,w)=>h*Math.exp(-(((x-cx)**2+(z-cz)**2)/(w*w)));const e=1-Math.pow(r,3.2);const b=pk(.0,-.1,3.5,.95)+pk(-1.0,.25,1.75,.85)+pk(1.05,.1,2.15,.8)+pk(.15,1.1,.9,.9)+.75;const rid=Math.abs(N3(x*1.25+3,7,z*1.25)-.5)*2;return Math.max(0,e*(b*(.86+.3*rid)+(N3(x*2.6,4,z*2.6)-.5)*.34*(1-r)))};
const U={uR:{value:0},uH:{value:new T.Vector3(.25,1.9,1.5)},uG:{value:1},uP:{value:0}};
const vid=new T.MeshPhysicalMaterial({color:'#15114a',roughness:.17,metalness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:3,iridescence:1,iridescenceIOR:1.6,iridescenceThicknessRange:[180,480]});
vid.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
 s.fragmentShader='varying vec3 vO;uniform float uR,uG,uP;uniform vec3 uH;vec3 h33(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}\nfloat vor(vec3 x){vec3 n=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k));vec3 r=g+h33(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float d=distance(vO,uH);vec3 q=vO+.18*sin(vO.yzx*3.1);float e=vor(q*1.15),e2=vor(q*2.6+7.);float fr=smoothstep(uR,uR-.9,d);float w=.035+.05*exp(-d*.7);float l=smoothstep(w,0.,e)+.55*smoothstep(w*.8,0.,e2)*smoothstep(uR*.62,0.,d);float hal=.16*exp(-e*9.)*fr;float edge=exp(-abs(d-uR+.45)*3.);vec3 c=mix(vec3(1.,.33,.06),vec3(1.,.72,.3),l);totalEmissiveRadiance+=uG*(c*l*fr*(1.9+(1.2+5.*uP)*edge+1.4*uP)+vec3(1.,.28,.08)*hal);}`)};
const wtx=(()=>{const v=document.createElement('canvas');v.width=256;v.height=512;const x=v.getContext('2d'),g=x.createLinearGradient(0,512,0,0);g.addColorStop(0,'#fff0c4');g.addColorStop(.35,'#ffb04a');g.addColorStop(.75,'#ff6a24');g.addColorStop(1,'#d8342e');x.fillStyle=g;x.fillRect(0,0,256,512);for(let i=0;i<240;i++){x.fillStyle=`rgba(${i%2?'255,240,190':'150,30,20'},${.05+h3(i,1,2)*.12})`;const X=h3(i,3,1)*256,Y=h3(i,5,9)*512,a=20+h3(i,7,7)*70;x.beginPath();x.moveTo(X,Y);x.lineTo(X+a*.5,Y+a);x.lineTo(X-a*.4,Y+a*.7);x.fill()}const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;return t})();
const wm=new T.MeshBasicMaterial({map:wtx,side:2});wm.color.setScalar(1.9);
const MO=new T.Group();const HF=[-1,1].map(s=>{const g=new T.Group();const nu=150,nv=200,P=[],I=[];for(let j=0;j<=nv;j++){const z=mix(-RAD,RAD,j/nv)*.9995,c=CZ(z),X=s*Math.sqrt(RAD*RAD-z*z);for(let i=0;i<=nu;i++){const x=mix(c,X,i/nu);P.push(x,HH(x,z),z)}}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;s>0?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();const m=new T.Mesh(G,vid);m.castShadow=m.receiveShadow=true;g.add(m);
 const Q=[],V=[],J=[],ny=40;for(let j=0;j<=nv;j++){const z=mix(-RAD,RAD,j/nv)*.9995,c=CZ(z),h=HH(c,z);for(let i=0;i<=ny;i++){const y=h*i/ny;Q.push(c+s*Math.sin(i/ny*Math.PI)*(N3(z*1.6,y*1.6,3)-.4)*.34,y,z);V.push(j/nv*2,y/5)}}for(let j=0;j<nv;j++)for(let i=0;i<ny;i++){const a=j*(ny+1)+i,c=a+ny+1;J.push(a,a+1,c,a+1,c+1,c)}const K=new T.BufferGeometry();K.setAttribute('position',new T.Float32BufferAttribute(Q,3));K.setAttribute('uv',new T.Float32BufferAttribute(V,2));K.setIndex(J);g.add(new T.Mesh(K,wm));MO.add(g);
 const r=g.clone();r.scale.y=-1;r.traverse(e=>{if(e.isMesh){e.castShadow=false}});r.children[0].material=vid.clone();r.children[0].material.onBeforeCompile=vid.onBeforeCompile;r.children[0].material.side=2;MO.add(r);g.r=r;return g});MO.position.set(.25,0,-.6);S.add(MO);
const LI=pl('#ff8a3c',0,.25,1.4,-.6,9,S),LF=pl('#ffb060',0,.4,2.0,2.2,6,S),RIM=pl('#6a7dff',46,3.6,5.2,-3.4,14,S),RI2=pl('#ff4fa8',34,-3.6,4.2,-3.0,12,S);
// martillo de metal
const HM=new T.Group();{const me=M('#dfe4f2',.12,{metalness:1,envMapIntensity:2.6}),w=M('#2a1a2e',.3,{clearcoat:1}),go=M('#ffb347',.18,{metalness:1,envMapIntensity:3.5});add(new T.CylinderGeometry(.065,.085,1.9,32),w,0,.95,0,HM);add(new T.TorusGeometry(.085,.025,14,32),go,0,1.62,0,HM).rotation.x=Math.PI/2;const c=add(new T.CylinderGeometry(.24,.24,.62,48),me,0,1.86,0,HM);c.rotation.z=Math.PI/2;for(const k of[-1,1]){const a=add(new T.CylinderGeometry(.31,.27,.22,48),me,k*.4,1.86,0,HM);a.rotation.z=k*Math.PI/2*-1;const b=add(new T.TorusGeometry(.28,.03,14,48),go,k*.3,1.86,0,HM);b.rotation.y=Math.PI/2}S.add(HM)}
// esquirlas de cristal
const ES=Array.from({length:70},(_,i)=>{const m=new T.Mesh(new T.OctahedronGeometry(.05+h3(i,1,1)*.09,0),i%3?glow('#ff8a30',2.4):M('#6a5cff',.05,{clearcoat:1,envMapIntensity:6}));m.scale.set(.5,1.7,.35).multiplyScalar(.8);S.add(m);return m});

bg.material.color.setScalar(.5);key.intensity=70;
const cabra=(c,c2)=>{const g=new T.Group(),m=M(c,.9,{sheen:1}),d=M(c2,.8);const b=add(new T.CapsuleGeometry(.3,.5,10,24),m,0,.72,0,g);b.rotation.z=Math.PI/2;b.scale.z=.9;const hd=new T.Group();hd.position.set(.62,1.08,0);const h=add(new T.CapsuleGeometry(.155,.2,10,20),m,.06,0,0,hd);h.rotation.z=1.15;add(new T.CapsuleGeometry(.13,.3,8,16),m,-.16,-.2,0,hd).rotation.z=-.6;add(new T.SphereGeometry(.09,16,12),d,.24,-.07,0,hd);for(const s of[-1,1]){const k=add(new T.TorusGeometry(.17,.035,10,20,2.1),M('#5a4636',.5),-.12,.14,s*.09,hd);k.rotation.z=.9;const e=add(new T.SphereGeometry(.09,14,10),d,-.06,.04,s*.19,hd);e.scale.set(.6,.35,1.5);add(new T.SphereGeometry(.032,12,10),M('#120c10',.1),.1,.07,s*.135,hd)}const bd=add(new T.ConeGeometry(.05,.22,10),d,.16,-.25,0,hd);bd.rotation.z=Math.PI;g.add(hd);g.legs=[];for(const x of[-.3,.3])for(const s of[-1,1]){const l=new T.Group();l.position.set(x,.5,s*.15);add(new T.CylinderGeometry(.05,.045,.5,12),m,0,-.22,0,l);add(new T.CylinderGeometry(.052,.055,.08,12),d,0,-.46,0,l);g.add(l);g.legs.push(l)}add(new T.SphereGeometry(.09,14,10),m,-.62,.9,0,g);g.hd=hd;S.add(g);return g};
const GO=[0,1,2].map(i=>cabra('#ffc35c','#c97a22'));GO.forEach(g=>g.traverse(e=>{if(e.isMesh){e.material=e.material.clone();e.material.metalness=.85;e.material.roughness=.22;e.material.clearcoat=1;e.material.sheen=0;e.material.envMapIntensity=2.6}}));
// regla
const RG=new T.Group();{const v=document.createElement('canvas');v.width=2048;v.height=340;const x=v.getContext('2d');x.fillStyle='#ffcf4a';x.fillRect(0,0,2048,340);x.fillStyle='#2b1d10';for(let i=0;i<=60;i++){const X=64+i*32,h=i%10==0?150:i%5==0?110:70;x.fillRect(X-3,0,6,h)}x.font='700 110px U';x.textAlign='center';for(let i=0;i<=6;i++)x.fillText(i,64+i*320,265);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;box(4.5,.75,.16,M('#e8b63a',.4,{clearcoat:.8}),0,0,-.09,.04,RG);const f=new T.Mesh(new T.PlaneGeometry(4.46,.74),M('#fff',.4,{map:t,clearcoat:.8}));f.position.z=.0;RG.add(f);S.add(RG);const u=4.46/2048,X0=-2.23+64*u;RG.X0=X0;RG.cm=320*u;RG.b=box(1,.3,.24,M('#3fd68a',.25,{clearcoat:1,emissive:new T.Color('#18a35c'),emissiveIntensity:.7}),0,.55,0,.05,RG)}

const V1=orb(['#ff4fa8','#8b5bff','#ff7ad0','#b06bff']),V2=orb(['#1fbf9a','#2f7bff','#5fe0a0','#ffd24a']);
// el pueblo al otro lado: una casita de cristal con luz
const CA=new T.Group();{const w=M('#fff1dc',.35,{emissive:new T.Color('#ffb667'),emissiveIntensity:.5}),r=M('#5a2a6a',.25,{clearcoat:1});box(1.1,.95,.8,w,0,.48,0,.07,CA);const f=add(new T.CylinderGeometry(.06,.86,.55,4),r,0,1.2,0,CA);f.rotation.y=Math.PI/4;const c=glow('#ff5a4a',2.2);box(.1,.32,.05,c,0,.62,.42,.02,CA);box(.32,.1,.05,c,0,.62,.42,.02,CA);CA.w=w;CA.c=c;CA.c0=c.color.clone();CA.L=pl('#ffb45c',0,0,.7,.9,9,CA);CA.position.set(.25,0,-3.9);S.add(CA)}
const SEN=new T.Mesh(new T.PlaneGeometry(.95,1),glow('#ffb04a',1.5));SEN.material.transparent=true;SEN.rotation.x=-Math.PI/2;S.add(SEN);{const v=document.createElement('canvas');v.width=64;v.height=8;const x=v.getContext('2d'),g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#000');g.addColorStop(.5,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,8);SEN.material.alphaMap=new T.CanvasTexture(v)}
const FL=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:(()=>{const v=document.createElement('canvas');v.width=v.height=256;const x=v.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,126);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.18,'rgba(255,180,90,.6)');g.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(v)})()}));S.add(FL);

// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('hoy2.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}

const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());
const SUB=[[0,1.95,'Este hombre rompió una montaña'],[1.95,2.85,'¡a martillazos!',1],[2.9,4.5,'Y no te esperas el porqué.'],[4.7,5.8,'Vendió sus cabras'],[5.8,7.0,'para comprar el martillo.'],[7.2,9.0,'Todos decían que estaba loco.'],[9.4,10.7,'Un año.',1],[11.25,12.7,'Diez años.',1],[13.15,15.0,'¡Veintidós años!',1],[17.65,19.5,'Su mujer había muerto.'],[19.75,21.4,'Y el médico estaba…'],[21.65,23.0,'al otro lado.'],[23.65,25.9,'Abrió el camino para los demás.'],[26.35,28.3,'¿Sabes cuánto avanzaba al día?'],[28.6,29.95,'Un centímetro.',1]];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.9;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const HA=[.1,1.0,2.15],HE=[9.35,10.05,10.7,11.3,11.85,12.35,12.8,13.2,13.55,13.85,14.12,14.36,14.57,14.75,14.9,15.03],SP=15.62,HT=[...HA,...HE];
const RA=[1.0,1.9,2.9],RE=HE.map((_,i)=>.75+i/(HE.length-1)*4.6);
const HP=[.45,1.5,1.05],MS=.76;MO.scale.setScalar(MS);
const put=(o,x,y,z,sc,s,rot,f,L,g,tt,rf=true)=>{vis(o,true);o.set([x,y+sc*s,z],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],rot,f,L,g,tt+20);o.rf.visible=rf};
const DV=ES.map((_,k)=>{const a=h3(k,2,3)*6.283,e=.25+h3(k,4,1)*.75;return[Math.cos(a)*e*1.9,Math.sin(a)*e*1.7+1.0,.5+h3(k,6,2)*1.7]});
const kI=key.intensity,bgc=.5;
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<2.87?'A':t<4.6?'B':t<7.05?'C':t<9.1?'D':t<17.35?'E':t<23.1?'F':t<26.15?'G':'H';
 // golpes
 const past=HT.filter(h=>h<=t),Th=past.length?past.at(-1):-9,nx=HT.find(h=>h>t),q=t-Th,gp=nx?nx-Math.max(Th,nx-1.0):1,ho=nx?nx-t:9;
 let sw=-1.12;const st=Math.min(.17,gp*.38);if(nx&&ho<1.0){const lift=mix(.25,.75,cl(gp));if(ho<st){const u=1-ho/st;sw=mix(-1.12+lift,-1.12,u*u*u)}else sw=-1.12+lift*sm(1-(ho-st)/(gp-st+.001),.12,1)}
 // grietas
 let r=0,g=1,gap=0;if(t<4.6){const i=HA.filter(h=>h<=t).length;const a=i>1?RA[i-2]:0;r=i?mix(a,RA[i-1],1-Math.exp(-(t-HA[i-1])*7)):0;if(Q=='B')g=1-sm(t,2.9,3.6)*.75}else{const i=HE.filter(h=>h<=t).length;if(i){const a=i>1?RE[i-2]:0;r=mix(a,RE[i-1],1-Math.exp(-(t-HE[i-1])*8))}if(t>15.05)r=mix(RE.at(-1),6.6,sm(t,15.05,15.5))}
 const spl=t>=SP;if(spl){const u=t-SP;gap=.66*(1-Math.exp(-u*3.2))*(1+.12*Math.exp(-u*3)*Math.sin(u*14))+.09*cl(u/1.6)}else if(t>13)gap=.012*(HE.filter(h=>h<=t).length-9)/7;
 const dk=Q=='F'?sm(t,17.35,18.3):Q=='G'?1-sm(t,23.1,24.2):0;
 const pul=(Q=='A'||Q=='E')?Math.exp(-q*5):0;const hush=t>15.05&&t<SP?sm(t,15.05,15.5):0;U.uR.value=r;U.uP.value=pul+(spl?Math.exp(-(t-SP)*1.6)*1.2:0)+hush*.35;U.uG.value=g*(1-dk*.93);wm.color.setScalar(mix(1.9,.12,dk)*(spl?1:.9));
 HF.forEach((h,k)=>{const s=k?1:-1;for(const e of[h,h.r]){e.position.x=s*gap;e.rotation.z=-s*gap*.06*(e==h?1:-1)}});
 MO.visible=Q!='H';const mz=Q=='D'?-.5:0;MO.position.set(.2+(pul?Math.sin(t*80)*.012*pul:0),0,-.6+mz);
 key.intensity=(Q=='H'?210:kI)*(1-dk*.86);RIM.intensity=Q=='H'?20:46*(1-dk*.75);RI2.intensity=Q=='H'?0:34*(1-dk*.85);S.environmentIntensity=.3*(1-dk*.72);bg.material.color.setScalar(Q=='H'?1:bgc*(1-dk*.88));
 LI.intensity=Q=='H'?0:(spl?120:2+r*3.2+pul*14)*(1-dk*.97)*g;LF.intensity=Q=='H'?0:(4+pul*9)*(1-dk);LF.position.set(HP[0],HP[1],HP[2]+1.2);
 // martillo
 HM.visible='ACDE'.includes(Q)&&(Q!='C'||t>5.95);HM.scale.setScalar(1);
 if(Q=='A'||Q=='E'){const out=spl?sm(t,SP-.02,SP+.4):hush*0;const a=sw;HM.position.set(HP[0]-1.9-out*1.6,HP[1]-.42-out*.6,HP[2]+.0);HM.rotation.set(0,.12,a+out*1.1);if(Q=='E'&&t<9.35){const e=sm(t,9.1,9.2)}if(out>.98)HM.visible=false}
 else if(Q=='C'){const u=t-5.95,y=Math.max(0,5.2-u*u*17);HM.position.set(.15,y+Math.abs(hit(t,6.5,.16)),1.7);HM.rotation.set(0,mix(-2.6,.5,sm(t,5.95,6.8)),hit(t,6.5,.1))}
 else if(Q=='D'){HM.position.set(1.02,0,.75);HM.rotation.set(0,.4,-.1)}
 // destellos y esquirlas
 let O=HP,qq=q,vel=1,life=.75,n=t>14?26:36;let on=(Q=='A'||Q=='E')&&past.length>0;
 if(Q=='C'){const pops=[5.35,5.62,5.89],i=pops.filter(h=>h<=t).length;on=i>0&&t<6.6;if(on){O=[-.55+(i-1)*.95+.1,.75,1.35];qq=t-pops[i-1];n=22;vel=.8}}
 if(spl){qq=t-SP;life=9;n=70;O=[.2,2.0,.3]}
 ES.forEach((e,k)=>{if(!on||k>=n||qq>life){e.visible=false;return}e.visible=true;const d=DV[k];if(spl){const m=1-Math.exp(-qq*2.6);e.position.set(O[0]+d[0]*m*1.15,.35+h3(k,1,5)*4.0+d[1]*m*.55-qq*qq*.1+Math.sin(qq*2+k)*.03,O[2]+d[2]*m*1.15);e.scale.set(.5,1.7,.35).multiplyScalar(.95*(1-sm(qq,1.0,1.75)))}else{e.position.set(O[0]+d[0]*qq*1.7*vel,Math.max(.05,O[1]+d[1]*qq*1.9*vel-qq*qq*4.4),O[2]+.1+d[2]*qq*vel);e.scale.set(.5,1.7,.35).multiplyScalar(.85*(1-qq/life))}const w=spl?1.4:7;e.rotation.set(k+qq*w,k*2+qq*w*.8,k*3+qq*w*.6)});
 const fk=on?Math.exp(-qq*(spl?3.2:11)):0;FL.visible=fk>.02;FL.position.set(O[0],spl?1.9:O[1],O[2]+(spl?.2:.35));FL.scale.setScalar(spl?6.5:mix(1.2,2.1,fk));FL.material.opacity=fk*(spl?.85:.8);
 // cabras
 GO.forEach((o,i)=>{const p=[5.35,5.62,5.89][i];o.visible=Q=='C'&&t<p;if(o.visible){const e=back(t,4.55+i*.1,.4);o.scale.setScalar(Math.max(.001,e)*.72*(1+.18*sm(t,p-.16,p)));o.position.set(-.55+i*.95,Math.abs(Math.sin(t*6+i))*.05,1.35);o.rotation.y=-.35+Math.sin(t*2+i)*.1;o.legs.forEach((l,k)=>{l.rotation.z=Math.sin(t*9+k*1.6+i)*.3})}});
 // casita y sendero
 CA.visible=Q=='F'&&t>19.55||Q=='G';{const k=Q=='F'?.0+.18*sm(t,19.6,21.0)+.82*sm(t,21.5,22.4):Q=='G'?1:0.02;CA.w.emissiveIntensity=.75*k;CA.children.forEach(e=>{if(e.material&&e.material!==CA.c){e.material.userData.c??=e.material.color.clone();e.material.color.copy(e.material.userData.c).multiplyScalar(Math.max(.02,k))}});CA.c.color.copy(CA.c0).multiplyScalar(Math.max(.05,k));CA.L.intensity=15*k}
 {const k=Q=='G'?sm(t,23.3,24.7):0,L=6.0*k;SEN.visible=k>0;SEN.scale.y=Math.max(.001,L);SEN.position.set(.2,.012,2.7-L/2);SEN.material.opacity=.75}
 for(const o of[Pr,V1,V2])vis(o,false);let cx=0,cy=1.45,cz=14.9,dy=1.1;const ss=1+ax*.05,rz=Math.sin(t*2.1)*.035;
 if(Q=='A'){cz=mix(14.0,14.7,sm(t,0,2.8));put(Pr,-1.5,hop(t,2.15,.5,.25),1.2,.5,ss,[0,.4,rz],{m:'n',open:blink(t,1),smile:1,talk:ax,wide:1.1,lx:-1.2,ly:1},1.05,0,t)}
 if(Q=='B'){const u=(t-2.87)/1.73,e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.72,.79)*(1-sm(u,.95,1));cz=mix(13.4,12.6,sm(t,2.87,4.6));cy=.8;put(Pr,mix(-.5,0,e),0,mix(1.6,3.1,e),mix(.7,.98,e),1+ax*.05,[.1*e,-.02,mix(-.02,.13,e)+Math.sin(t*5)*.02],{m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5,open:1},1.08,0,t)}
 if(Q=='C'){cz=13.7-(t-4.6)*.15;cy=1.05;put(Pr,-1.5,hop(t,6.52,.45,.4),1.2,.48,1+hit(t,6.95,-.15)+ax*.04,[0,.35,rz],t<6.4?{m:'sad',lx:-1.4,smile:-.8,open:.9,talk:ax}:{m:'happy',talk:ax},1.05,0,t);if(t>6.98)Pr.g.visible=true}
 if(Q=='D'){cz=14.3-(t-7.05)*.2;cy=1.1;put(Pr,0,0,1.0,.55,ss,[0,0,rz],{m:t>8.35?'angry':'sad',open:.95,smile:t>8.35?.2:-.8,lx:t<8.35?Math.sin(t*3)*1.2:0},1.02,0,t);[[V1,-1.2,0],[V2,1.2,.5]].forEach(([o,x,d],i)=>{const l=Math.abs(Math.sin((t+d)*9)),e=back(t,7.08+i*.12,.4);put(o,x,l*.13-(1-e)*1.6,1.5,.5,1+l*.05,[0,x>0?-.4:.4,Math.sin((t+d)*9)*.09],{m:'happy',talk:.35+.5*l,wide:1.4,lx:x>0?-1:1},1.05,0,t+i*30)})}
 if(Q=='E'){const z=sm(t,9.1,15.1);cz=mix(14.9,14.0,z)+(spl?.9*(1-Math.exp(-(t-SP)*3)):-.5*hush);put(Pr,-1.55,spl?hop(t,15.75,.5,.3):0,1.2,.47,ss,[0,.42,rz*(1-hush)],spl?{m:'n',open:1.2,smile:.8,talk:.55*(1-sm(t,16.2,16.6)),wide:.9,lx:-1.3,ly:1.3}:{m:hush>.3?'n':'angry',open:hush>.3?1.15:1,smile:.2,talk:ax,lx:-1.2,ly:1},1.05,0,t)}
 if(Q=='F'){const z=sm(t,17.5,22.9);cx=.2*z;cz=mix(14.7,12.2,z);cy=mix(1.45,1.1,z);dy=mix(1.1,.75,z);put(Pr,mix(-1.55,-1.12,z),0,1.2,.44,1+Math.sin(t*1.5)*.012,[0,.75,-.04],{m:'sad',open:.75,smile:-.6,lx:-1.2,ly:.4},mix(1.05,.55,dk),0,t)}
 if(Q=='G'){const s=t-23.1;cx=.2;cz=13.0-s*.35;cy=1.15;dy=.95;[[V1,.2,0,.42],[Pr,-.02,.75,.46],[V2,.35,1.5,.42]].forEach(([o,x,d,sc],i)=>{const u=cl((s-.25-d*.55)/2.3),zz=mix(3.3,-2.9,u);if(s<.05)return;put(o,mix([.95,-1.0,1.15][i],x*.6+.1,sm(u,0,.42)),Math.abs(Math.sin((t+d)*7))*.32*(u>0&&u<1?1:0),zz,sc*.92,1,[0,0,Math.sin((t+d)*7)*.1],{m:'happy',talk:.2},1.05,0,t+i*30)})}
 if(Q!='H'){RG.visible=ph.visible=false}
 let end=false;
 if(Q=='H'){const u=t-4.2,f=sm(u,25.9,26.6);cz=mix(13.4,17.6,f)-(u<25.7?(u-22)*.25:.92*(1-f));cy=mix(.95,2.45,f);dy=mix(1.1,.4,f);RG.visible=u<25.75;const a=back(u,21.95,.45);RG.scale.setScalar(.84);RG.position.set(0,mix(-1.2,.36,a),1.35);RG.rotation.x=-.12;const g1=back(u,24.42,.35)*(u>24.42?1:0);RG.b.visible=u>24.42;RG.b.scale.x=RG.cm*Math.max(.01,g1);RG.b.position.x=RG.X0+RG.cm*g1/2;
  const go=sm(u,25.95,26.7),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.82,back(u,25.75,.7)),ty=2.82+h/2-398/1385*h,tr=192/640*w;ph.visible=u>25.72;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(u,25.75,26.6));let s=ss+hit(u,22.05,-.12),sc=mix(.95,tr,go)*(1+hit(u,26.7,.12)),y=mix(.95*s+.28*(1-sm(u,25.7,25.9)),ty,go)+Math.sin(go*Math.PI)*.8,z=mix(.2,.5,go)+Math.sin(go*Math.PI)*.9;const F={m:u>24.42&&u<25.9?'happy':'n',open:blink(t,.2),smile:1.1,talk:ax,wide:1.1,lx:u>23.95&&u<24.42?-1.6:0,ly:u>23.95&&u<24.42?1:0};if(u>26.35){F.num='80';F.noise=u<26.55?1-(u-26.35)/.2:0;F.open=1}const fl=mix(1,.22,sm(u,26.45,26.85));vis(Pr,true);Pr.set([0,y,z],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[0,Math.sin(t*1.3)*.05*(1-go),rz*(1-go)],F,1.08,0,t+20);Pr.rf.visible=u<25.75;end=u>26.45}
 const sk=(Q=='A'||Q=='E'&&!spl?.05*Math.exp(-q*9)*(past.length?1:0):spl&&Q=='E'?.11*Math.exp(-(t-SP)*4):0)+(Q=='C'&&t>6.5?.05*Math.exp(-(t-6.5)*8):0);
 cam.position.set(cx+Math.sin(t*.5)*.08*(1-hush)+Math.sin(t*91)*sk,cy+dy+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 // textos
 const te=$('t');if(Q=='E'&&t>=9.35){const y=spl?1982:[1960,1961,1961,1962,1970,1971,1972,1973,1974,1975,1976,1977,1978,1979,1980,1981,1982][HE.filter(h=>h<=t).length];te.textContent=t>16.9?'':y;te.style.cssText=`font:700 150px U;letter-spacing:4px;top:250px;color:#ffe2b8;text-shadow:0 0 60px #ff7a2a,0 0 22px #ff9a4a;transform:scale(${1+.12*pul})`}else if(Q=='H'){te.textContent='Moke';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,30.6,30.85)}`}else te.textContent='';
 const kk=$('k');kk.textContent=Q=='H'?(t>28.62&&t<29.9?'De media: 110 metros en 22 años':''):Q=='B'?'':'Historia real · India, 1960–1982';kk.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95';
 const s0=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s');se.textContent=end?'Ponle nota a tu día.':s0?s0[2]:'';se.style.top=end?'1440px':'1335px';se.style.fontSize=end?'62px':s0&&s0[3]?'98px':'74px';se.style.transform=s0&&t>.3?`scale(${.88+.12*back(t,s0[0]-.03,.22)})`:'';
 comp.render()};
window.ready=1;

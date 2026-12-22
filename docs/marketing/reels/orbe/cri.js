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
const amp=await(await fetch('amp7.json')).json();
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
const U={uR:{value:0},uH:{value:new T.Vector3(.25,1.9,1.5)},uG:{value:1}};
const vid=new T.MeshPhysicalMaterial({color:'#15114a',roughness:.17,metalness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:3,iridescence:1,iridescenceIOR:1.6,iridescenceThicknessRange:[180,480]});
vid.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
 s.fragmentShader='varying vec3 vO;uniform float uR,uG;uniform vec3 uH;vec3 h33(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}\nfloat vor(vec3 x){vec3 n=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k));vec3 r=g+h33(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float d=distance(vO,uH);vec3 q=vO+.18*sin(vO.yzx*3.1);float e=vor(q*1.15),e2=vor(q*2.6+7.);float fr=smoothstep(uR,uR-.9,d);float w=.035+.05*exp(-d*.7);float l=smoothstep(w,0.,e)+.55*smoothstep(w*.8,0.,e2)*smoothstep(uR*.62,0.,d);float hal=.16*exp(-e*9.)*fr;float edge=exp(-abs(d-uR+.45)*3.);vec3 c=mix(vec3(1.,.33,.06),vec3(1.,.72,.3),l);totalEmissiveRadiance+=uG*(c*l*fr*(2.6+4.*edge)+vec3(1.,.28,.08)*hal);}`)};
const wtx=(()=>{const v=document.createElement('canvas');v.width=256;v.height=512;const x=v.getContext('2d'),g=x.createLinearGradient(0,512,0,0);g.addColorStop(0,'#fff0c4');g.addColorStop(.35,'#ffb04a');g.addColorStop(.75,'#ff6a24');g.addColorStop(1,'#d8342e');x.fillStyle=g;x.fillRect(0,0,256,512);for(let i=0;i<240;i++){x.fillStyle=`rgba(${i%2?'255,240,190':'150,30,20'},${.05+h3(i,1,2)*.12})`;const X=h3(i,3,1)*256,Y=h3(i,5,9)*512,a=20+h3(i,7,7)*70;x.beginPath();x.moveTo(X,Y);x.lineTo(X+a*.5,Y+a);x.lineTo(X-a*.4,Y+a*.7);x.fill()}const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;return t})();
const wm=new T.MeshBasicMaterial({map:wtx,side:2});wm.color.setScalar(1.9);
const MO=new T.Group();const HF=[-1,1].map(s=>{const g=new T.Group();const nu=150,nv=200,P=[],I=[];for(let j=0;j<=nv;j++){const z=mix(-RAD,RAD,j/nv)*.9995,c=CZ(z),X=s*Math.sqrt(RAD*RAD-z*z);for(let i=0;i<=nu;i++){const x=mix(c,X,i/nu);P.push(x,HH(x,z),z)}}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;s>0?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();const m=new T.Mesh(G,vid);m.castShadow=m.receiveShadow=true;g.add(m);
 const Q=[],V=[],J=[],ny=40;for(let j=0;j<=nv;j++){const z=mix(-RAD,RAD,j/nv)*.9995,c=CZ(z),h=HH(c,z);for(let i=0;i<=ny;i++){const y=h*i/ny;Q.push(c+s*Math.sin(i/ny*Math.PI)*(N3(z*1.6,y*1.6,3)-.4)*.34,y,z);V.push(j/nv*2,y/5)}}for(let j=0;j<nv;j++)for(let i=0;i<ny;i++){const a=j*(ny+1)+i,c=a+ny+1;J.push(a,a+1,c,a+1,c+1,c)}const K=new T.BufferGeometry();K.setAttribute('position',new T.Float32BufferAttribute(Q,3));K.setAttribute('uv',new T.Float32BufferAttribute(V,2));K.setIndex(J);g.add(new T.Mesh(K,wm));MO.add(g);
 const r=g.clone();r.scale.y=-1;r.traverse(e=>{if(e.isMesh){e.castShadow=false}});r.children[0].material=vid.clone();r.children[0].material.onBeforeCompile=vid.onBeforeCompile;r.children[0].material.side=2;MO.add(r);g.r=r;return g});MO.position.set(.25,0,-.6);S.add(MO);
const LI=pl('#ff8a3c',0,.25,1.4,-.6,9,S),LF=pl('#ffb060',0,.4,2.0,2.2,6,S),RIM=pl('#6a7dff',46,3.6,5.2,-3.4,14,S),RI2=pl('#ff4fa8',34,-3.6,4.2,-3.0,12,S);
// martillo de metal
const HM=new T.Group();{const me=M('#dfe4f2',.12,{metalness:1,envMapIntensity:2.6}),w=M('#2a1a2e',.3,{clearcoat:1}),go=M('#ffb347',.18,{metalness:1,envMapIntensity:3.5});add(new T.CylinderGeometry(.065,.085,1.9,32),w,0,.95,0,HM);add(new T.TorusGeometry(.085,.025,14,32),go,0,1.62,0,HM).rotation.x=Math.PI/2;const c=add(new T.CylinderGeometry(.24,.24,.62,48),me,0,1.86,0,HM);c.rotation.z=Math.PI/2;for(const k of[-1,1]){const a=add(new T.CylinderGeometry(.31,.27,.22,48),me,k*.4,1.86,0,HM);a.rotation.z=k*Math.PI/2*-1;const b=add(new T.TorusGeometry(.28,.03,14,48),go,k*.3,1.86,0,HM);b.rotation.y=Math.PI/2}S.add(HM)}
// esquirlas de cristal
const ES=Array.from({length:60},(_,i)=>{const m=new T.Mesh(new T.OctahedronGeometry(.05+h3(i,1,1)*.09,0),i%3?glow('#ff8a30',2.6):M('#6a5cff',.05,{clearcoat:1,envMapIntensity:6}));m.scale.set(.5,1.7,.35).multiplyScalar(.8);S.add(m);return m});

bg.material.color.setScalar(.5);key.intensity=70;

// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('r_hoy3.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}

const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());

const TT=[['¡a martillazos!',1.2,0,.0],['¡Veintidós años!',3.9,.02,.0],['¡Veintidós años!',9,.62,0]];
window.render=t=>{const i=Math.round(t),[tx,r,g]=TT[i];U.uR.value=r;ph.visible=false;HF.forEach((h,k)=>{const s=k?1:-1;for(const e of[h,h.r]){e.position.x=s*g;e.rotation.z=-s*g*.055*(e==h?1:-1)}});
 LI.intensity=[6,16,90][i];LF.intensity=[5,3,8][i];
 const hx=.35,hy=2.0,hz=1.2;HM.visible=i<2;HM.scale.setScalar(1.15);HM.position.set(-1.45,1.55,2.0);HM.rotation.set(0,.25,-1.12);
 ES.forEach((e,k)=>{const a=h3(k,2,3)*6.28,b=h3(k,4,1),q=.25+h3(k,9,9)*1.5;const o=i==2?[.25+(h3(k,1,5)-.5)*.9,b*5,.6+h3(k,8,2)*1.6]:[hx+Math.cos(a)*q*.8,hy+Math.sin(a)*q*.8,hz+.5+b*1.2];e.position.set(...o);e.rotation.set(a,b*6,a*2);e.visible=i!=1&&k<(i==2?46:34)});
 cam.position.set(0,2.9,12.6);cam.lookAt(0,1.45,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 vis(Pr,true);const sc=.55;Pr.set([-1.3,sc,2.5],[sc,sc,sc],[0,.35,-.05],{m:i==2?'happy':'n',open:1,smile:1,talk:i==2?0:.5,wide:1.1,lx:-1.5,ly:1.2},1.05,0,t+20);
 $('t').textContent='';const se=$('s');se.textContent=tx;se.style.top='1400px';se.style.fontSize='98px';$('k').textContent='';comp.render()};
window.ready=1;

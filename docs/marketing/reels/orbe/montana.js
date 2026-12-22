import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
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
const amp=await(await fetch('amp6.json')).json();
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



await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));
const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']),He=orb(['#e07420','#ffd487','#a8322a','#ffe9bd']),V1=orb(['#ff5fae','#ffb07a','#b04dff','#ff9ad0']),V2=orb(['#17a673','#ffd05a','#0f7fb8','#a6f2c4']);
const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};
let sd=9;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let r=0;const u=[x-i,y-j,z-k].map(f=>f*f*(3-2*f));for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h3(i+a,j+b,k+c)*(a?u[0]:1-u[0])*(b?u[1]:1-u[1])*(c?u[2]:1-u[2]);return r},fb=(x,y,z)=>n3(x,y,z)*.6+n3(x*2.3,y*2.3,z*2.3)*.28+n3(x*5,y*5,z*5)*.12;
const OUT=new T.Group();S.add(OUT);const rock=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95});
const paint=(g,a,b)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=new Float32Array(p.count*3),A=new T.Color(a),B=new T.Color(b),C=new T.Color();for(let i=0;i<p.count;i+=3){const k=cl(fb(p.getX(i)*.9,p.getY(i)*2.2,p.getZ(i)*.9)*1.5-.3+(rn()-.5)*.16);C.copy(A).lerp(B,k);for(let j=0;j<3;j++)C.toArray(c,(i+j)*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g};
// dos mitades de montaña: verde y redonda; por dentro, tierra
const suave=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});const LP=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),cl(k));
const mitad=s=>{const w=9,h=5.7,d=7.4;let g=new T.BoxGeometry(w,h,d,70,60,60);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i)+h/2,z=p.getZ(i);const e=(x*s+w/2)/w,v=y/h,X=x+s*20;const top=.5+.5*Math.cos(Math.min(1,e*1.05)*2.3)*.95+.04;const bul=Math.sqrt(1-.93*v*v);z=z*bul;y=y*Math.max(.12,top)+(fb(X*.32,0,z*.32)-.5)*1.1*v;const q=(fb(X*.45,y*.5,z*.45)-.5);z+=q*1.3*(z>0?1:.4);if(e<.02)x+=s*(fb(y*.7+s*4,z*.6,2)-.5)*.7;p.setXYZ(i,x,y-.12,z)}
 g.computeVertexNormals();const n=g.attributes.normal,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=(x*s+w/2)/w;let C=LP('#2c7a38','#6db648',fb(x*.5+s*9,y*.6,z*.5)*1.5-.35+y*.05);if(e<.004){const l=Math.sin(y*5+fb(z*.6,y*.4,1)*5)*.5+.5;C=LP('#8a5836','#c98d58',l);if(z>d*.0+99)C=C}C.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));
 const m=new T.Mesh(g,suave);m.castShadow=m.receiveShadow=true;m.position.z=-5.6;OUT.add(m);return m};
const ML=mitad(-1),MR=mitad(1);
// árboles y flores
const arbol=(k,c)=>{const g=new T.Group(),t=M('#7a4c2e',.9),l=M(c,.85,{sheen:.6,sheenColor:new T.Color('#7fae4a')});add(new T.CylinderGeometry(.07,.1,.5,12),t,0,.2,0,g);if(k)[[0,.75,0,.42],[.26,.62,.08,.28],[-.25,.6,.06,.29],[.04,1.08,0,.3]].forEach(([x,y,z,r])=>add(new T.SphereGeometry(r,22,16),l,x,y,z,g));else[[.62,.52,.5],[.98,.42,.46],[1.3,.29,.42]].forEach(([y,r,h])=>add(new T.ConeGeometry(r,h+.12,26),l,0,y,0,g));return g};
{const rc=new T.Raycaster(),dn=new T.Vector3(0,-1,0);[ML,MR].forEach((m,j)=>{const s=j?1:-1;m.position.x=s*4.5;m.updateMatrixWorld();let n=0,k=0;while(n<20&&k++<200){const x=s*(.75+rn()*4.2),z=-6.5+rn()*4;rc.set(new T.Vector3(x,20,z),dn);const h=rc.intersectObject(m)[0];if(!h||h.point.y<.9||h.face.normal.y<.35)continue;const a=arbol(rn()>.5,['#1f6a36','#3a8f3a','#559f3e','#1c5f40'][n%4]);a.position.copy(h.point).sub(m.position);a.scale.setScalar(.55+rn()*.45);m.add(a);n++}})}
const gap=g=>{ML.position.x=-4.5-g;MR.position.x=4.5+g};
{const g=new T.PlaneGeometry(44,44,240,240);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,-.06+(fb(x*.6,0,z*.6)-.5)*.4*cl((Math.abs(x)-1.2)/2))}g.computeVertexNormals();
 const n=1200,v=document.createElement('canvas');v.width=v.height=n;const X=v.getContext('2d'),im=X.createImageData(n,n),A=[220,174,114],B=[194,144,90],C=[51,138,58],D=[111,183,72];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i/n-.5)*44,z=(j/n-.5)*44,q=(j*n+i)*4;const a=n3(x*1.2,2,z*1.2),b=cl(fb(x*.5,1,z*.5)*1.5-.3),o=(n3(1,3,z*.3)-.5)*.9,k=sm(Math.abs(x-o)+(n3(x*1.1,5,z*1.1)-.5)*.5+(n3(x*5,8,z*5)-.5)*.07,1.2,1.32);for(let c=0;c<3;c++)im.data[q+c]=mix(mix(A[c],B[c],a),mix(C[c],D[c],b),k);im.data[q+3]=255}X.putImageData(im,0,0);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:1}));m.receiveShadow=true;m.position.z=-9;OUT.add(m)}
const piedra=(r,sy)=>{let g=new T.IcosahedronGeometry(r,14);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);const p=g.attributes.position,c=new Float32Array(p.count*3),o=rn()*50;for(let j=0;j<p.count;j++){const x=p.getX(j)/r,y=p.getY(j)/r,z=p.getZ(j)/r,k=.8+.42*fb(x*1.1+o,y*1.1,z*1.1);p.setXYZ(j,x*k*r,y*k*r*sy,z*k*r);LP('#7f8798','#c3cad6',fb(x*2+o,y*2,z*2)*1.4-.2+y*.15).toArray(c,j*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,suave);m.castShadow=m.receiveShadow=true;OUT.add(m);return m};
for(let i=0;i<9;i++){const r=.14+rn()*.2,m=piedra(r,.75);const s=i%2?1:-1;m.position.set(s*(1.9+rn()*1.9),r*.35,-1.7+rn()*2.6)}
for(let i=0;i<34;i++){const g=new T.Group(),s=i%2?1:-1;add(new T.CylinderGeometry(.012,.012,.2,6),M('#2f8a3e'),0,.1,0,g);const c=['#ff5f8f','#ffd54a','#ffffff','#b07bff'][i%4];for(let k=0;k<5;k++)add(new T.SphereGeometry(.045,10,8),M(c,.6),Math.cos(k*1.257)*.055,.21,Math.sin(k*1.257)*.055,g);add(new T.SphereGeometry(.035,10,8),M('#ffb020',.5),0,.235,0,g);g.position.set(s*(1.7+rn()*2.4),0,-1.6+rn()*4.6);g.scale.setScalar(.9+rn()*.6);OUT.add(g)}
const BO=piedra(1.75,1.1);BO.position.set(2.0,1.2,-.5);
// cielo
const sk=document.createElement('canvas');sk.width=8;sk.height=512;const sx=sk.getContext('2d'),stx=new T.CanvasTexture(sk);stx.colorSpace=T.SRGBColorSpace;const sky=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:stx,depthWrite:false,toneMapped:false}));sky.renderOrder=-9;S.add(sky);
const SK={dia:['#2f7fd6','#8fd0f2','#ffe3b0'],tarde:['#3a2a86','#e0608a','#ffb05c'],noche:['#070a24','#16205a','#3a3f8c'],alba:['#4a62c8','#ff9e86','#ffe09a']};
const cc=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();function cielo(a,b,k){const g=sx.createLinearGradient(0,0,0,512);[0,.42,.72].forEach((o,i)=>g.addColorStop(o,cc(SK[a][i],SK[b][i],k)));sx.fillStyle=g;sx.fillRect(0,0,8,512);stx.needsUpdate=true}
const stars=new T.Group();for(let i=0;i<70;i++){const m=new T.Mesh(new T.CircleGeometry(.03+rn()*.05,10),new T.MeshBasicMaterial({color:'#fff',transparent:true}));m.position.set(-11+rn()*22,4+rn()*11,-24);stars.add(m)}OUT.add(stars);
const sun=new T.Mesh(new T.SphereGeometry(1,40,28),glow('#ffd070',1.7)),moon=new T.Mesh(new T.SphereGeometry(.8,40,28),glow('#dfe6ff',1.05));OUT.add(sun,moon);
const dl=new T.DirectionalLight('#fff0d8',3);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);Object.assign(dl.shadow.camera,{left:-8,right:8,top:9,bottom:-5,near:1,far:40});dl.shadow.bias=-.0006;dl.shadow.normalBias=.03;S.add(dl,dl.target);const hl=new T.HemisphereLight('#bfe0ff','#7fae5a',1);S.add(hl);
// turbante y barba
const tur=new T.Group(),bar2=new T.Group();{const m=M('#fff3dc',.9,{sheen:1,sheenColor:new T.Color('#ffd9a0')}),r=M('#e8452c',.8);[[.62,.62,.16,.1],[.52,.8,.17,-.14],[.34,.95,.17,.12]].forEach(([R,y,q,a],i)=>{const e=add(new T.TorusGeometry(R,q,20,64),i==1?r:m,0,y,-.05,tur);e.rotation.set(Math.PI/2+a,a*.7,0)});add(new T.SphereGeometry(.28,28,20),m,0,1.0,-.05,tur);He.g.add(tur);const w=M('#f4f2ff',.95,{sheen:1});[[-.36,-.5,.19],[-.2,-.66,.22],[0,-.72,.25],[.2,-.66,.22],[.36,-.5,.19],[-.1,-.88,.18],[.1,-.88,.18],[0,-1.0,.14]].forEach(([x,y,r])=>add(new T.SphereGeometry(r,20,16),w,x,y,Math.sqrt(Math.max(.1,1-x*x-Math.min(.8,y*y)))+.02,bar2));He.g.add(bar2)}
// martillo
const HM=new T.Group();{const w=M('#a8683a',.6),s=M('#aeb6c8',.28,{metalness:.9,envMapIntensity:2.5});add(new T.CylinderGeometry(.075,.095,1.9,24),w,0,.95,0,HM);const b=box(1.02,.46,.46,s,0,1.85,0,.07,HM);for(const k of[-1,1])box(.14,.56,.56,s,k*.52,1.85,0,.06,HM);S.add(HM)}
// cabras
const cabra=(c,c2)=>{const g=new T.Group(),m=M(c,.9,{sheen:1}),d=M(c2,.8);const b=add(new T.CapsuleGeometry(.3,.5,10,24),m,0,.72,0,g);b.rotation.z=Math.PI/2;b.scale.z=.9;const hd=new T.Group();hd.position.set(.62,1.08,0);const h=add(new T.CapsuleGeometry(.155,.2,10,20),m,.06,0,0,hd);h.rotation.z=1.15;add(new T.CapsuleGeometry(.13,.3,8,16),m,-.16,-.2,0,hd).rotation.z=-.6;add(new T.SphereGeometry(.09,16,12),d,.24,-.07,0,hd);for(const s of[-1,1]){const k=add(new T.TorusGeometry(.17,.035,10,20,2.1),M('#5a4636',.5),-.12,.14,s*.09,hd);k.rotation.z=.9;const e=add(new T.SphereGeometry(.09,14,10),d,-.06,.04,s*.19,hd);e.scale.set(.6,.35,1.5);add(new T.SphereGeometry(.032,12,10),M('#120c10',.1),.1,.07,s*.135,hd)}const bd=add(new T.ConeGeometry(.05,.22,10),d,.16,-.25,0,hd);bd.rotation.z=Math.PI;g.add(hd);g.legs=[];for(const x of[-.3,.3])for(const s of[-1,1]){const l=new T.Group();l.position.set(x,.5,s*.15);add(new T.CylinderGeometry(.05,.045,.5,12),m,0,-.22,0,l);add(new T.CylinderGeometry(.052,.055,.08,12),d,0,-.46,0,l);g.add(l);g.legs.push(l)}add(new T.SphereGeometry(.09,14,10),m,-.62,.9,0,g);g.hd=hd;OUT.add(g);return g};
const GO=[cabra('#fbf4ea','#8a6a52'),cabra('#c98a55','#5a3524'),cabra('#6d6272','#2c2630')];
const anda=(g,x,z,t,dir=1)=>{g.visible=true;g.position.set(x,Math.abs(Math.sin(t*9))*.07,z);g.rotation.y=dir>0?0:Math.PI;g.legs.forEach((l,i)=>l.rotation.z=Math.sin(t*9+(i%3?Math.PI:0))*.5);g.hd.rotation.z=Math.sin(t*9)*.1};
// esquirlas y polvo
const HT=[.02,1.0,2.15,7.5,8.2,8.85,9.5,10.0,10.5,11.0,11.45,11.85,12.25,12.65,13.05,13.45];
const NK=26,chips=new T.InstancedMesh(new RB(.2,.16,.18,3,.05),new T.MeshStandardMaterial({color:'#aab2c0',roughness:.85}),NK*2);chips.castShadow=true;chips.frustumCulled=false;S.add(chips);const KD=Array.from({length:NK},()=>({x:(rn()-.62)*7,y:2+rn()*5,z:rn()*4.5,s:.4+rn()*1.2,w:rn()*14}));
const pfv=document.createElement('canvas');pfv.width=pfv.height=128;{const x=pfv.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,62);g.addColorStop(0,'rgba(255,250,240,.6)');g.addColorStop(1,'rgba(255,250,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}const pft=new T.CanvasTexture(pfv);pft.colorSpace=T.SRGBColorSpace;const PF=Array.from({length:16},(_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:pft,transparent:true,depthWrite:false}));S.add(m);return{m,x:(rn()-.5)*3,y:rn()*1.8,s:.8+rn()*1.3}});
const O3=new T.Object3D();function golpe(t,P,k){let L=HT.filter(h=>h<=t).slice(-2);let n=0;for(let j=0;j<2;j++){const h=L[j],q=h==null?9:t-h;KD.forEach(c=>{let y=P[1]+c.y*q-6*q*q,x=P[0]+c.x*q,z=P[2]+c.z*q;const on=q<1.3&&P[3]!==0;if(y<.05){y=.05}O3.position.set(x*1,y,z);O3.rotation.set(c.w*q,c.w*q*.7,0);O3.scale.setScalar(on?c.s*k*cl((1.3-q)*4):0.0001);O3.updateMatrix();chips.setMatrixAt(n++,O3.matrix)})}chips.instanceMatrix.needsUpdate=true;const q=L.length?t-L[L.length-1]:9;PF.forEach(p=>{const a=cl(1-q/.9);p.m.visible=a>0&&P[3]!==0;p.m.position.set(P[0]+p.x*k*(.3+q*1.3),P[1]+(p.y-.6)*k*(.3+q),P[2]+.5);p.m.scale.setScalar(p.s*k*(.7+q*1.6));p.m.material.opacity=a*.55})}
const swing=t=>{let a=-1,b=99;for(const h of HT){if(h<=t)a=h;else{b=h;break}}const len=Math.min(b-a,1.2),q=b>90||b-t>1.2?-1:1-(b-t)/len;const up=.95,dn=-1.12;if(t-a<.07)return dn;if(q<0){return mix(dn,.25,sm(t,a+.07,a+.6))}if(q<.72)return mix(dn,up,sm(q,.05,.68));return mix(up,dn,Math.pow((q-.72)/.28,2.4))};
// consultorio al otro lado
const CS=new T.Group();{const w=M('#f7f3ea',.7);box(3,2,2,w,0,1,0,.06,CS);const rf=add(new T.ConeGeometry(2.35,1.1,4),M('#c8432f',.7),0,2.5,0,CS);rf.rotation.y=Math.PI/4;box(.75,1.3,.1,M('#6b4630',.6),0,.65,1.0,.03,CS);for(const s of[-1,1]){const v=new T.Mesh(new T.PlaneGeometry(.55,.55),glow('#ffc66a',2));v.position.set(s*.95,1.15,1.02);CS.add(v)}const cr=glow('#ff3a3a',1.6);for(const[a,b]of[[.6,.2],[.2,.6]]){const e=new T.Mesh(new T.BoxGeometry(a,b,.08),cr);e.position.set(0,1.68,1.04);CS.add(e)}CS.lit=[];CS.traverse(e=>{if(e.material&&e.material.isMeshBasicMaterial&&!CS.lit.includes(e.material)){e.material.userData.c=e.material.color.clone();CS.lit.push(e.material)}});CS.L=pl('#ffb050',30,0,1.4,2.4,10,CS);CS.position.set(0,0,-19);OUT.add(CS)}
// regla
const RG=new T.Group();{const v=document.createElement('canvas');v.width=2048;v.height=340;const x=v.getContext('2d');x.fillStyle='#ffcf4a';x.fillRect(0,0,2048,340);x.fillStyle='#2b1d10';for(let i=0;i<=60;i++){const X=64+i*32,h=i%10==0?150:i%5==0?110:70;x.fillRect(X-3,0,6,h)}x.font='700 110px U';x.textAlign='center';for(let i=0;i<=6;i++)x.fillText(i,64+i*320,265);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;box(4.5,.75,.16,M('#e8b63a',.4,{clearcoat:.8}),0,0,-.09,.04,RG);const f=new T.Mesh(new T.PlaneGeometry(4.46,.74),M('#fff',.4,{map:t,clearcoat:.8}));f.position.z=.0;RG.add(f);S.add(RG);const u=4.46/2048,X0=-2.23+64*u;RG.X0=X0;RG.cm=320*u;RG.b=box(1,.3,.24,M('#3fd68a',.25,{clearcoat:1,emissive:new T.Color('#18a35c'),emissiveIntensity:.7}),0,.55,0,.05,RG)}

// panel de puntos
const F5={8:'3649494936',9:'064949291E',7:'0171090503',S:'4649494931',M:'7F020C027F',1:'00427F4000',3:'2141454B31',5:'2745454539',A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141413E',E:'7F49494941',H:'7F0808087F',I:'00417F4100',K:'7F08142241',L:'7F40404040',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',Z:'6151494543',0:'3E4141413E',2:'4261514946',4:'1814127F10',6:'3C4A494930','É':'7C54565545','¿':'3048454020','?':'0201510906','€':'143E555541',' ':'0000000000'},NW={'.':'6060',',':'5030'};
const PW=48,PH=26,pc=document.createElement('canvas');pc.width=PW*22;pc.height=PH*22;const px=pc.getContext('2d'),pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
const cols=s=>[...s].flatMap(c=>{const h=NW[c]||F5[c];return[...h.match(/../g).map(q=>parseInt(q,16)),0]});
function panel(lines,col,o={}){const g=Array.from({length:PH},()=>Array(PW).fill(0)),sc=o.sc||1;const H1=7*sc,gap=o.gap??3,y0=Math.floor((PH-lines.length*H1-(lines.length-1)*gap)/2);lines.forEach((s,k)=>{const c=cols(s);c.pop();const x0=Math.floor((PW-c.length*sc)/2)+(o.dx||0);c.forEach((v,i)=>{for(let r=0;r<7;r++)if(v>>r&1)for(let a=0;a<sc;a++)for(let b=0;b<sc;b++){const X=x0+i*sc+a,Y=y0+k*(H1+gap)+r*sc+b;if(X>=0&&X<PW&&Y>=0&&Y<PH)g[Y][X]=1}})});
 if(o.check){const P=[[13,13],[20,20],[35,5]];for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)for(let i=0;i<2;i++){const[a,b]=P[i],[c,d]=P[i+1],t=cl(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,i?o.check:1);if(Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<2)g[y][x]=1}}
 px.fillStyle='#07070d';px.fillRect(0,0,pc.width,pc.height);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){let v=g[y][x];if(o.noise&&(Math.abs(Math.sin(x*12.9+y*78.2+o.noise*31)*43758.5)%1)<o.noise*.35)v=1-v;px.fillStyle=v?(o.inv?'#fff':col):'#191a26';px.beginPath();px.arc(x*22+11,y*22+11,v?9.4:5,0,7);px.fill()}pt.needsUpdate=true}
const pg=new T.Group();{box(4.5,2.52,.22,M('#1b1c28',.35,{metalness:.6}),0,0,-.13,.12,pg);const s=new T.Mesh(new T.PlaneGeometry(4.26,4.26*PH/PW),new T.MeshBasicMaterial({map:pt,color:new T.Color(1.25,1.25,1.25)}));pg.add(s);for(const s of[-1,1])box(.05,6,.05,M('#2a2c38',.4,{metalness:.8}),s*1.7,4.2,-.13,.01,pg);S.add(pg)}
const pgl=pl('#ffb040',12,0,3.1,.6,6,S);


// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('hoy2.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}


const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());
const SUB=[[0,1.95,'Este hombre rompió una montaña'],[1.95,2.85,'¡a martillazos!',1],[2.9,4.5,'Y no te esperas el porqué.'],[4.7,5.8,'Vendió sus cabras'],[5.8,7.0,'para comprar el martillo.'],[7.2,9.0,'Todos decían que estaba loco.'],[9.3,10.1,'Un año.',1],[10.2,11.5,'Diez años.',1],[11.6,13.7,'¡Veintidós años!',1],[14.3,16.1,'Su mujer había muerto.'],[16.3,17.85,'Y el médico estaba…'],[17.9,19.1,'al otro lado.'],[19.6,21.7,'Abrió el camino para los demás.'],[22.2,24.1,'¿Sabes cuánto avanzaba al día?'],[24.4,25.75,'Un centímetro.',1]];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const put=(o,x,y,z,sc,s,rot,f,L,gr,t)=>{vis(o,true);o.set([x,y+sc*s,z],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],rot,f,L,gr,t);if(OUT.visible){o.rf.visible=false;o.li.intensity*=.35}};
const kI=key.intensity;
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<2.87?'A':t<4.6?'B':t<7.05?'C':t<9.15?'D':t<14?'E':t<19.2?'F':t<22?'G':'H';const out=Q!='H';
 OUT.visible=sky.visible=out;bg.visible=desk.visible=under.visible=!out;key.intensity=out?0:kI;dl.visible=hl.visible=out;S.environmentIntensity=.3;
 let cx=0,cy=1.35,cz=14.5,dy=.9,g=0;
 if(Q=='A'){cx=0;cz=mix(12.6,14.2,sm(t,.1,2.2));cy=mix(1.5,1.35,sm(t,.1,2.2))}if(Q=='B'){const e=1-Math.pow(1-(t-2.87)/1.73,2.2);cx=0;cy=.62;cz=mix(8.8,7.9,e);dy=.7}if(Q=='C')cz=14.4-(t-4.6)*.3;if(Q=='D')cz=14.6-(t-7.05)*.25;
 if(Q=='E'){cz=14.6-(t-9.15)*.3;g=t<9.5?.05:mix(.05,.42,sm(t,9.5,10.1))+mix(0,.6,sm(t,10.4,11.3))+mix(0,.8,sm(t,11.8,13.5))}
 if(Q=='F'){g=1.87;const k=sm(t,15.6,18.8);cx=.45*sm(t,15.6,17);cz=mix(13.6,1.4,k)-(t-14)*.05;cy=mix(1.3,1.7,k);dy=mix(.8,.25,k)}if(Q=='G'){g=1.87;cz=14.6-(t-19.2)*.3;cy=1.5}
 if(Q=='H'){const f=sm(t,25.9,26.6);cz=mix(13.4,17.6,f)-(t<25.7?(t-22)*.25:.92*(1-f));cy=mix(.95,2.45,f);dy=mix(1.1,.4,f)}
 gap(g);
 const sk2=HT.reduce((s,h,i)=>s+(t>h?Math.exp(-(t-h)*8)*(i==0||i==2?.11:i<3?.08:.035):0),0)+(t>6.5?Math.exp(-(t-6.5)*7)*.06*(t<7.05):0);
 cam.position.set(cx+Math.sin(t*.5)*.06+Math.sin(t*91)*sk2,cy+dy+Math.cos(t*77)*sk2,cz);cam.lookAt(cx,cy,Q=='F'?cz-14:0);
 for(const b of[bg,sky]){const d=b==sky?60:30,h=2*d*Math.tan(33*Math.PI/360)*1.12;b.scale.set(h*W/H*1.12,h,1);b.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));b.quaternion.copy(cam.quaternion)}
 // luz del día y de la noche
 let night=0,wm=0;stars.visible=false;sun.visible=moon.visible=false;
 if(Q=='E'){const w=(t-9.15)*mix(.75,1.25,(t-9.15)/4.85),c=w%1;night=sm(c,.5,.62)*(1-sm(c,.9,1));night>0&&night<1?cielo('dia','noche',night):cielo('dia','noche',night);const a=c<.55?c/.55:(c-.55)/.45,o=c<.55?sun:moon;o.visible=true;o.position.set(mix(-7.5,7.5,a),3.2+Math.sin(a*Math.PI)*4.8,-16);stars.visible=night>.5}
 else if(Q=='F'){night=1;cielo('noche','noche',0);stars.visible=true;moon.visible=t<30;moon.position.set(4.4,8.6,-20)}
 else if(Q=='G'){const k=sm(t,19.2,21.4);cielo('tarde','alba',k);wm=1;sun.visible=true;sun.position.set(0,mix(.4,3.0,k),-30);sun.scale.setScalar(2.1)}else if(out)cielo('dia','dia',0);if(Q!='G')sun.scale.setScalar(1);
 dl.color.set(night>.5?'#8fa4ff':wm?'#ffc890':'#fff0d8');dl.intensity=mix(wm?2.4:2.7,.75,night);dl.position.set(-6,wm?7:10,8);dl.target.position.set(0,1,-2);hl.intensity=mix(1,.28,night);hl.color.set(night>.5?'#6a7cff':'#bfe0ff');CS.visible=Q=='F'||Q=='G';{const k=Q=='F'?sm(t,16.1,17.4):1;CS.L.intensity=Q=='F'?13*k:0;CS.lit.forEach(m=>m.color.copy(m.userData.c).multiplyScalar(Math.max(.03,k)))}
 // panel de puntos
 pg.visible=Q=='C'||Q=='E'||Q=='G';pg.position.set(0,Q=='C'?3.75:4.15,-.6);let c='#ffb22e';if(Q=='E'){const y=1960+Math.floor(22*cl((t-9.4)/4));panel([t<13.45?''+y:'1982'],t>13.4?c='#5ff0a0':c,{sc:2})}if(Q=='C')t<6.4?panel(['3 CABRAS'],c):panel(['1','MARTILLO'],c='#5ff0a0',{gap:3});if(Q=='G')t<20.4?panel(['55 KM'],c='#ff4d3a'):panel(['15 KM'],c='#5ff0a0',{noise:t<20.6?(20.6-t)*4:0});pgl.color.set(c);pgl.position.set(0,3.4,.8);pgl.intensity=pg.visible?3:0;
 // roca, martillo, esquirlas
 BO.visible=Q=='A'||Q=='D';const sw=swing(t);HM.visible=false;let P=[0,0,0,0],k=1;
 const ham=(x,y,z,s,a)=>{HM.visible=true;HM.position.set(x,y,z);HM.rotation.set(0,0,a);HM.scale.setScalar(s)};
 GO.forEach(o=>o.visible=false);for(const o of[He,V1,V2,Pr])vis(o,false);tur.visible=true;bar2.visible=t>11.7;bar2.scale.setScalar(t<12.1?back(t,11.7,.4):1);
 const old=t>11.7;
 if(Q=='A'){const u=cl((sw+1.12)/2.07);put(He,-1.02,hop(t,1.55,.6,.35),.1,.95,1+(1-u)*-.08+.04,[0,.15,mix(-.2,.16,u)],{m:'angry',open:1,smile:-.3,talk:u>.8?.5:.15,lx:.8},1.05,0,t);ham(-.22,.75,.75,1.12,sw);BO.rotation.z=hit(t,HT.filter(h=>h<=t).pop()??-9,.03);P=[1.2,1.45,.7,1];k=1.15}
 if(Q=='B'){const u=(t-2.87)/1.73,e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.72,.79)*(1-sm(u,.95,1));put(Pr,mix(.1,0,e),0,mix(.2,1.35,e),.92,1+ax*.05,[.1*e,-.02,mix(-.02,.13,e)+Math.sin(t*5)*.02],{m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5,open:1},1.08,0,t+20)}
 if(Q=='C'){const s=t-4.6;GO.forEach((o,i)=>anda(o,-.55+i*1.0+Math.max(0,s-.25)*1.75+(i==2?.1:0),.9-i*.55,t+i*.2));put(He,-1.45,t>6.5?hop(t,6.52,.4,.45):0,0,.86,1+hit(t,6.92,-.15),[0,.25,Math.sin(t*3)*.04],t<6.35?{m:'sad',lx:1.8,smile:-.8,open:.9}:{m:'n',lx:1.4,smile:.9,open:1.1},1.05,0,t);if(t>6.05){const q=t-6.05;ham(.75,Math.max(0,3.6-q*q*18)+Math.abs(hit(t,6.5,.18)),.6,1.05,-.12*sm(t,6.5,6.6))}}
 if(Q=='D'){const u=cl((sw+1.12)/2.07);put(He,-1.0,0,-1.6,.8,1,[0,.2,mix(-.2,.16,u)],{m:'angry',smile:-.3,lx:.9,talk:.15},1.05,0,t);ham(-.35,.62,-1.0,.95,sw);BO.position.set(1.65,1.0,-2.2);BO.scale.setScalar(.85);P=[.85,1.25,-1.0,1];k=.8;[[V1,-1.35,0],[V2,1.35,.5]].forEach(([o,x,d],i)=>{const l=Math.abs(Math.sin((t+d)*11));put(o,x,l*.13,2.2,.62,1+l*.06,[0,x>0?-.35:.35,Math.sin((t+d)*11)*.09],{m:'happy',talk:.35+.5*l,wide:1.4,lx:x>0?-1:1},1.05,0,t+i*30)})}else{BO.position.set(2.0,1.2,-.5);BO.scale.setScalar(1)}
 if(Q=='E'){const u=cl((sw+1.12)/2.07);put(He,-1.05,0,.4,.78,1,[0,.2,mix(-.2,.16,u)],{m:t>13.6?'n':'angry',open:old?.7:1,smile:t>13.6?.8:-.2,lx:.8,talk:0},1.05,0,t);ham(-.42,.6,.95,.95,sw);P=[.95,1.0,-1.4,1];k=.7}
 if(Q=='F'){put(He,-1.3,0,-.4,.8,1+Math.sin(t*1.6)*.015,[.08,.45,-.04],{m:'sad',open:t>15.2?.55:.7,smile:-.7,lx:1.6,ly:.6},.8,.15,t);ham(-2.15,.0,-.3,.9,.0);HM.rotation.set(-.12,0,.12)}
 if(Q=='G'){const s=t-19.2;put(He,-1.35,0,.9,.72,1,[0,.3,Math.sin(t*2)*.03],{m:t>20.6?'happy':'n',smile:1,lx:1.4,open:.8},1.05,0,t);[[V1,.95,2.6,0],[V2,.25,.4,.35]].forEach(([o,x,z,d],i)=>{const zz=z-s*2.6;put(o,mix(x,0,cl(s/2)),Math.abs(Math.sin((t+d)*6.5))*.4,zz,.5,1,[0,Math.PI*.0+.0,Math.sin((t+d)*6.5)*.1],{m:'happy',talk:.3},1.05,0,t+i*30)});GO[0].visible=true;anda(GO[0],mix(1.7,.7,cl(s/2.6)),1.5-s*1.6,t);GO[0].rotation.y=Math.PI*.42}
 golpe(t,P,k);
 // final: regla y móvil
 RG.visible=Q=='H'&&t<25.75;ph.visible=false;if(Q=='H'){const a=back(t,22.05,.45);RG.scale.setScalar(.84);RG.position.set(0,mix(-1.2,.36,a),1.35);RG.rotation.x=-.12;const g1=back(t,24.42,.35)*(t>24.42?1:0);RG.b.visible=t>24.42;RG.b.scale.x=RG.cm*Math.max(.01,g1);RG.b.position.x=RG.X0+RG.cm*g1/2;
  const go=sm(t,25.95,26.7),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.82,back(t,25.75,.7)),ty=2.82+h/2-398/1385*h,tr=192/640*w;ph.visible=t>25.72;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(t,25.75,26.6));let s=1+ax*.05+hit(t,22.05,-.12),sc=mix(.95,tr,go)*(1+hit(t,26.7,.12)),y=mix(.95*s+.28*(1-sm(t,25.7,25.9)),ty,go)+Math.sin(go*Math.PI)*.8,z=mix(.2,.5,go)+Math.sin(go*Math.PI)*.9;const f={m:t>24.42&&t<25.9?'happy':'n',open:blink(t,.2),smile:1.1,talk:ax,wide:1.1,lx:t>23.95&&t<24.42?-1.6:0,ly:t>23.95&&t<24.42?1:0};if(t>26.35){f.num='80';f.noise=t<26.55?1-(t-26.35)/.2:0;f.open=1}const fl=mix(1,.22,sm(t,26.45,26.85));vis(Pr,true);Pr.set([0,y,z],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[0,Math.sin(t*1.3)*.05*(1-go),Math.sin(t*2.3)*.035*(1-go)],f,1.08,0,t+20);Pr.rf.visible=t<25.75}
 // textos
 const te=$('t');if(t<25.72){te.textContent=Q=='B'?'':Q=='H'?(t>24.42?'De media: 110 metros en 22 años':''):'Historia real · India, 1960–1982';te.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95'}else{te.textContent='Moke';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,26.4,26.65)}`}
 const s=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>26.4;se.textContent=end?'Ponle nota a tu día.':s?s[2]:'';se.style.top=t>25.75?'1440px':'1335px';se.style.fontSize=end?'62px':s&&s[3]?'98px':'74px';se.style.transform=s&&t>.3?`scale(${.84+.16*back(t,s[0]-.03,.2)})`:'';$('k').textContent='';
 comp.render()};
window.ready=1;

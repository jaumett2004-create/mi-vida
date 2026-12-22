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
const amp=await(await fetch('amp5.json')).json();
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
function barbell(){const g=new T.Group();const ste=M('#dfe3f0',.18,{metalness:1});const b=add(new T.CylinderGeometry(.05,.05,3,24),ste,0,0,0,g);b.rotation.z=Math.PI/2;for(const s of[-1,1]){[[.98,.62,.17,'#2a2c38'],[1.18,.5,.15,'#ff5a34'],[1.34,.34,.12,'#ffc04a']].forEach(([x,r,w,c])=>{const q=[[.06,-w/2],[r*.55,-w/2],[r*.6,-w/2+.035],[r*.8,-w/2+.035],[r*.84,-w/2],[r-.04,-w/2],[r,-w/2+.04],[r,w/2-.04],[r-.04,w/2],[r*.84,w/2],[r*.8,w/2-.035],[r*.6,w/2-.035],[r*.55,w/2],[.06,w/2]].map(a=>new T.Vector2(...a));const e=add(new T.LatheGeometry(q,72),M(c,.42,{clearcoat:.6,side:2}),s*x,0,0,g);e.rotation.z=Math.PI/2});const cl=add(new T.CylinderGeometry(.1,.1,.1,24),ste,s*1.45,0,0,g);cl.rotation.z=Math.PI/2}S.add(g);return g}
const bar=barbell();

// gafas de estudiar
const gaf=new T.Group();{const m=M('#2a1a3a',.3,{clearcoat:.8});for(const s of[-1,1]){const e=add(new T.TorusGeometry(.27,.035,14,44),m,s*.33,.13,.97,gaf);e.rotation.y=s*.22}const b=add(new T.CylinderGeometry(.025,.025,.14,10),m,0,.16,1.03,gaf);b.rotation.z=Math.PI/2;Pr.g.add(gaf)}
const load=async f=>{const t=await new T.TextureLoader().loadAsync(f);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const rrs=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const scr=(tx,w,h,r,a,b)=>{const g=new T.ShapeGeometry(rrs(w,h,r),20),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,1-(a+(b-a)*(.5-p.getY(i)/h))/1385);return new T.Mesh(g,new T.MeshBasicMaterial({map:tx}))};
// habitaciones: la pared es la pantalla de verdad
async function sala(f,a,b,col,y0){const G=new T.Group(),w=4.7,h=(b-a)*w/640,t=await load(f),mats=[];
 for(const s of[1,-1]){const q=new T.Group();q.scale.y=s;box(14,9.5,.3,M(new T.Color(col).multiplyScalar(.1).getStyle(),.95),0,4.6,-3.1,.02,q);box(w+.22,h+.22,.2,M('#22242f',.3,{metalness:.7}),0,y0+h/2,-2.75,.18,q);const p=scr(t,w,h,.16,a,b);p.position.set(0,y0+h/2,-2.6);q.add(p);mats.push(p.material);
  for(const k of[-1,1]){const n=new T.Mesh(new T.CapsuleGeometry(.045,h+.1,8,16),glow(col,2.2));n.position.set(k*(w/2+.32),y0+h/2,-2.6);q.add(n);mats.push(n.material);n.material.userData.c=n.material.color.clone()}
  if(s<0)q.traverse(e=>{e.castShadow=false;if(e.material&&e.material.side!==undefined)e.material.side=2});G.add(q)}
 G.L=[pl(col,26,-2.2,2.4,-.6,8,G),pl(col,26,2.2,2.4,-.6,8,G)];G.dim=k=>{mats.forEach(m=>m.userData.c?m.color.copy(m.userData.c).multiplyScalar(k):m.color.setScalar(k));G.L.forEach(l=>l.intensity=26*k)};S.add(G);return G}
const RA=await sala('w_agenda.png',215,945,'#ff6a1a',.05),RC=await sala('w_cuerpo.png',120,850,'#3f7dff',.05),RM=await sala('w_mente.png',585,1140,'#d65bff',1.1),RD=await sala('w_dinero.png',240,960,'#22c56a',.05);
// peldaños de la agenda
const ST=[['#19b08c',-1.72,.45],['#e0a21c',-.62,.95],['#f0703c',.48,1.45],['#ea5b96',1.58,1.95]].map(([c,x,h])=>{const m=box(1.0,h,1.0,M(c,.22,{clearcoat:1,emissive:new T.Color(c),emissiveIntensity:.18}),x,h/2,.1,.2,RA);return{m,x,h}});
// reloj de estudiar
const CK=new T.Group();{const t=await load('w_mente.png');const b=add(new T.CylinderGeometry(1.32,1.32,.42,96),M('#24301f',.3,{clearcoat:.8}),0,0,-.23,CK);b.rotation.x=Math.PI/2;const g=new T.CircleGeometry(1.3,96),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(320+p.getX(i)/1.3*219)/640,1-(347-p.getY(i)/1.3*219)/1385);const f=new T.Mesh(g,new T.MeshBasicMaterial({map:t}));f.position.z=.0;CK.add(f);CK.position.set(-.55,2.0,.5);RM.add(CK);
 [['#6a5cff',2.5,.3,0],['#ff7a5c',2.2,.28,.12],['#2fc9a0',2.35,.1,-.06]].reduce((y,[c,w,h,r])=>{const k=box(w,h,1.1,M(c,.55),-.55,y+h/2,.35,.05,RM);k.rotation.y=r;const q=box(w-.12,h-.08,1.12,M('#fdf6e8',.9),-.55+.08,y+h/2,.36,.02,RM);q.rotation.y=r;return y+h},0)}
// barra del dinero
const DB=new T.Group();{let x=-2.1;for(const[p,c]of[[42,'#22b58c'],[24,'#f0703c'],[14,'#9a86f0'],[11,'#ea5b96'],[9,'#3f97f0']]){const w=p/100*4.2;box(w-.08,.72,.95,M(c,.22,{clearcoat:1,emissive:new T.Color(c),emissiveIntensity:.2}),x+w/2,.36,.2,.2,DB);x+=w}RD.add(DB)}
// puertas
const mkDoor=(c,l,w=1.45,h=2.95)=>{const g=new T.Group(),hg=new T.Group();const d=M(c,.35,{clearcoat:.8,emissive:new T.Color(c),emissiveIntensity:.12});box(w,h,.12,d,w/2,h/2,0,.08,hg);const e=M(new T.Color(c).multiplyScalar(.72).getStyle(),.4,{clearcoat:.5});box(w*.72,h*.36,.05,e,w/2,h*.74,.06,.06,hg);box(w*.72,h*.36,.05,e,w/2,h*.3,.06,.06,hg);add(new T.SphereGeometry(.085,24,18),M('#ffd27a',.15,{metalness:1,envMapIntensity:4}),w*.88,h*.48,.14,hg);hg.position.x=-w/2;g.add(hg);for(const s of[-1,1]){const n=new T.Mesh(new T.CapsuleGeometry(.04,h,8,12),glow(c,2.4));n.position.set(s*(w/2+.09),h/2,.05);g.add(n)}const n=new T.Mesh(new T.CapsuleGeometry(.04,w+.1,8,12),glow(c,2.4));n.rotation.z=Math.PI/2;n.position.set(0,h+.07,.05);g.add(n);
 const v=document.createElement('canvas');v.width=512;v.height=160;const x=v.getContext('2d');x.font=`700 ${l=='?'?150:104}px U`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(l,256,88);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(1.5,.47),new T.MeshBasicMaterial({map:t,transparent:true}));s.position.set(0,h+.42,.1);g.add(s);g.hg=hg;return g};
// pasillo
const PA=new T.Group(),PD=[['#8f6bff','Hoy'],['#ff6a1a','Agenda'],['#3f7dff','Cuerpo'],['#d65bff','Mente'],['#22c56a','?']].map(([c,l],i)=>{const d=mkDoor(c,l);d.position.set(-4.2+i*2.1,0,-1.1);PA.add(d);const q=d.clone();q.scale.y=-1;q.traverse(e=>{if(e.isMesh){e.castShadow=false;e.material=e.material.clone();e.material.side=2}});PA.add(q);pl(c,5,-4.2+i*2.1,1.4,-.1,3.5,PA);d.mir=q;return d});
{const wl=M('#3a2f6e',.95);box(20,7,.3,wl,0,3.5,-1.35,.02,PA);box(20,.28,.12,M('#efeaff',.6),0,.14,-1.15,.03,PA);for(let i=0;i<4;i++){add(new T.SphereGeometry(.13,24,18),glow('#ffc47a',2.2),-3.15+i*2.1,3.35,-.95,PA);pl('#ffb060',4,-3.15+i*2.1,3.3,-.6,3,PA)}S.add(PA)}
// la puerta que da miedo
const BD=new T.Group(),BDd=mkDoor('#1fae5e','?',2.3,3.7);{const m=M('#10241c',.95);for(const s of[-1,1])box(4,9,.3,m,s*(1.15+2.05),4.5,-.1,.02,BD);box(2.5,5,.3,m,0,3.72+2.5+.0,-.1,.02,BD);BDd.position.set(0,0,.0);BD.add(BDd);S.add(BD)}
const leak=new T.Mesh(new T.PlaneGeometry(2.2,.09),glow('#5dffa0',2.5));leak.position.set(0,.05,.12);BD.add(leak);
// móvil que se abre como una puerta
const DM=new T.Group(),DH=new T.Group();{const w=2.5,h=w*1385/640;const e=new T.Mesh(new T.ExtrudeGeometry(rrs(w+.18,h+.18,.36),{depth:.2,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.27;e.castShadow=true;DM.add(e);const v=document.createElement('canvas');v.width=128;v.height=256;const x=v.getContext('2d'),g=x.createRadialGradient(64,140,10,64,140,150);g.addColorStop(0,'#fff6dc');g.addColorStop(.5,'#ffb45c');g.addColorStop(1,'#c2407a');x.fillStyle=g;x.fillRect(0,0,128,256);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;const s=scr(t,w,h,.3,0,1385);s.position.z=.0;s.material.color.setScalar(1.15);DM.add(s);
 const d=scr(await load('hoy2.png'),w,h,.3,0,1385);d.material.side=2;d.position.set(w/2,0,0);DH.add(d);const bk=new T.Mesh(new T.ShapeGeometry(rrs(w,h,.3),20),M('#23253a',.3,{side:2,metalness:.5}));bk.position.set(w/2,0,-.03);DH.add(bk);DH.position.set(-w/2,0,.05);DM.add(DH);DM.position.set(0,2.82,0);DM.L=pl('#ffb45c',0,0,1.6,1.6,7,S);S.add(DM)}
// pesa y sudor
const DR=Array.from({length:14},(_,i)=>{const m=add(new T.SphereGeometry(.06,16,12),M('#bfe6ff',.05,{transparent:true,opacity:.8,envMapIntensity:4}),0,0,0,RC);return m});

// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('hoy2.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}

const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());
const SUB=[[0,1.6,'¿Te enseño mi casa?',1],[1.75,3.35,'Pero hay una habitación…'],[3.35,4.7,'que da miedo.',1],[5,6.95,'Aquí guardo tu semana.'],[7.4,8.95,'Este es mi gimnasio.'],[9.4,10.8,'Huele un poco.'],[11.1,12.4,'Aquí se estudia.'],[12.5,13.8,'¡Shhh!',1],[14.1,15.8,'Y esta es…',1],[15.9,18.2,'la que nadie quiere abrir.'],[18.6,19.2,'¿Ves?',1],[19.2,20.7,'¡No era para tanto!'],[20.9,22.4,'Y aquí vivo yo.'],[22.5,23.55,'¿Te vienes?',1]];
const PILL=[[4.7,7.1,'Agenda','#ff6a1a'],[7.1,10.8,'Cuerpo','#5b90ff'],[10.8,13.8,'Mente','#e07bff'],[18.3,20.7,'Dinero','#3fdc84']];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const kI=key.intensity;
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<1.75?'M':t<4.7?'P':t<7.1?'A':t<10.8?'C':t<13.8?'E':t<18.3?'X':t<20.7?'D':'H';
 DM.visible=Q=='M';PA.visible=Q=='P';RA.visible=Q=='A';RC.visible=bar.visible=Q=='C';RM.visible=Q=='E';RD.visible=Q=='X'||Q=='D';DB.visible=Q=='D';BD.visible=Q=='X';ph.visible=Q=='H';bg.visible=Q=='M'||Q=='H';gaf.visible=Q=='E';DM.L.intensity=Q=='M'?20:0;key.intensity=Q=='X'?kI*.3:kI;
 let cx=0,cy=.8,cz=14.4,dy=1.15,p=[0,0,0],sc=.8,s=1+ax*.05,rx=0,ry=0,rz=Math.sin(t*2.3)*.035,L=1.08,f={m:'n',open:blink(t,.9),smile:1.1,talk:ax,wide:1.25},fl=1,refl=true;
 if(Q=='M'){const o=back(t,-.35,1.0);DH.rotation.y=-mix(.42,2.0,sm(t,.0,.75));const e=sm(t,-.1,.75);cz=mix(15.8,15,sm(t,0,1.75))-sm(t,1.5,1.75)*4;cy=1.4;dy=.7;sc=mix(.62,.86,e);p=[mix(.35,.25,e),mix(.75,0,e)+hop(t,.05,.6,.35),mix(.7,1.5,e)];f.m=t>1?'happy':'n';ry=-.05;rz=mix(-.3,0,e)+rz}
 if(Q=='P'){const u=sm(t,1.75,3.6);cx=mix(-3.1,3.1,u);cz=mix(13.2,12.4,sm(t,3.3,4.7));cy=1.35;const x=mix(-3.4,2.55,u);p=[x,Math.abs(Math.sin(t*7))*.22*(1-sm(t,3.3,3.6)),.6];sc=.66;rz=-Math.cos(t*7)*.12*(1-sm(t,3.2,3.6));f.lx=t<3.3?.6:1.6;f.ly=t>3.4?-1.2:0;f.smile=t>3.2?-.9:1;f.wide=.9;const k=t>3.3?Math.sin(t*70)*.035:0;PD[4].rotation.z=k*.5;PD[4].position.x=4.2+k;PD[4].mir.position.x=4.2+k;if(t>3.4){p[0]+=Math.sin(t*60)*.018;f.open=1.15}}
 if(Q=='A'){cz=14.3-(t-4.7)*.35;cy=1.35;sc=.5;const T0=[4.72,5.2,5.68,6.16];let i=0;while(i<3&&t>=T0[i+1])i++;const q=cl((t-T0[i])/.34),a=i?ST[i-1]:{x:-3.4,h:0},b=ST[i];p=[mix(a.x,b.x,q),mix(a.h,b.h,q)+Math.sin(q*Math.PI)*.75,.1];s*=1+hit(t,T0[i]+.34,-.25);f.m=i>1?'happy':'n';if(t>6.6)p[1]+=Math.abs(Math.sin((t-6.6)*8))*.3;ST.forEach((o,k)=>{const d=t>T0[k]+.34?hit(t,T0[k]+.34,.1):0;o.m.scale.y=1-d;o.m.position.y=o.h/2*(1-d)});refl=false}
 if(Q=='C'){cz=14.5-(t-7.1)*.2;cy=1.25;sc=.86;const w=t<9;const r=w?Math.pow(Math.abs(Math.sin((t-7.1)*2.5)),.7):0;s=w?1-.13*(1-r)+ax*.03:1+hit(t,9.32,-.14)+ax*.05;let by=w?1.72*s+.12+r*.62:Math.max(.62,2.0-(t-9)*(t-9)*13);if(!w&&t>9.33)by=.62+Math.abs(Math.sin((t-9.33)*9))*.28*Math.exp(-(t-9.33)*4);bar.position.set(0,by,w?0:mix(0,-1.15,cl((t-9)/.25)));bar.rotation.z=w?Math.sin(t*9)*.03:0;f=w?{m:r>.5?'angry':'n',open:.6+.4*r,smile:-.4,talk:Math.max(ax,.25),wide:1.7}:{m:t>9.7?'happy':'n',lx:t<9.7?1.8:0,ly:t<9.7?1:0,smile:t<9.7?-.8:1.2,talk:ax};if(w)p[0]+=Math.sin(t*50)*.012;
  DR.forEach((d,i)=>{const T1=.75,q=((t*1.0+i*.137)%T1),g=i%2?1:-1;d.visible=t>7.5&&t<10.6;d.position.set(g*(.55+q*1.7*(1+(i%5)*.12)),1.45+q*2.2-q*q*4.6+(i%3)*.12,.55);d.scale.set(1,1.5,1).multiplyScalar(1-q*.7)})}
 if(Q=='E'){cy=1.45;cz=13.9-(t-10.8)*.3;sc=.72;const k=back(t,10.95,.5),j=sm(t,12.35,12.65);p=[mix(.1,mix(1.32,1.12,j),k),mix(.55,0,j)*0+.55*(1-j),mix(-.25,1.35,j)];p[1]+=hop(t,12.35,.3,.35);rz=mix(-.28,.08,j);f.lx=mix(-1.2,0,j);f.wide=t>12.4?.45:.8;f.talk=t>12.4?ax*.45:ax;f.smile=.8;rx=.05*j;RM.dim(.8);CK.rotation.z=Math.sin(t*1.6)*.02;refl=t>12.6}
 if(Q=='X'){cy=1.35;const o=sm(t,15.9,17.9);BDd.hg.rotation.y=(.05*sm(t,15.4,15.6)+1.45*o);const sh=t<15.8?Math.sin(t*64)*.02*(t%1.1<.45):0;BDd.position.x=sh;cz=mix(14.6,12.2,sm(t,15.6,18.3));cy=mix(1.35,1.1,sm(t,15.6,18.3));cx=.12;leak.material.color.set('#5dffa0').multiplyScalar(1.6+Math.sin(t*9)*.7);RD.dim(mix(.0,.2,o)*(1-.35*(Math.sin(t*31)>.7)));p=[mix(1.18,1.0,sm(t,15.6,17.5))+Math.sin(t*66)*.014,0,mix(2.1,1.2,sm(t,15.6,17.5))];sc=.6;ry=t<15.8?-.05:-.25;f={m:'n',open:1.15,talk:ax,smile:-1,wide:.9,lx:t<14.9?0:-1.7,ly:t<14.9?0:-1.3};L=.95}
 if(Q=='D'){cy=1.35;cz=14.6-(t-18.3)*.25;RD.dim(1);const q=cl((t-18.35)/.42);sc=.62;p=[mix(2.6,-1.1,q),mix(0,.72,q)+Math.sin(q*Math.PI)*1.3,.2];s*=1+hit(t,18.77,-.28);DB.position.y=-Math.max(0,hit(t,18.77,.08));f.m='happy';if(t>18.95)rz=Math.sin((t-18.95)*5)*.1;refl=false}
 if(Q=='H'){const go=sm(t,20.95,21.7),z=sm(t,22.3,23.4),w=ph.userData.w,h=ph.userData.h,py=2.82,ty=py+h/2-398/1385*h,tr=192/640*w;ph.position.set(0,py,-.2);ph.rotation.y=0;cz=mix(14.9,18.6,z);cy=mix(2.0,2.55,z);dy=.35;sc=mix(.6,tr,go)*(1+hit(t,21.7,.12));p=[mix(-.2,0,go),0,mix(1.5,-.05,go)+Math.sin(go*Math.PI)*.6];const y=mix(.6,ty,go)+Math.sin(go*Math.PI)*.5;p[1]=y-sc*s;fl=mix(1,.22,sm(t,21.5,21.8));if(t>21.75&&t<22.45||t>23.55){f.num='80';f.noise=t<21.95?1-(t-21.75)/.2:0;f.open=1}else f.m=t<22.4?'n':'happy';if(t>22.45&&t<23.55){f.m='n';f.wink=t>23.2}refl=t<21}
 const sk=[[9.34,.1],[18.77,.05]].reduce((q,[a,k])=>q+(t>a?Math.exp(-(t-a)*7)*k:0),0);
 cam.position.set(cx+Math.sin(t*.6)*.1+Math.sin(t*91)*sk,cy+dy+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 vis(Pr,true);Pr.set([p[0],p[1]+sc*s,p[2]],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[rx,ry,rz],f,L,0,t+20);Pr.rf.visible=refl;
 const te=$('t'),pp=PILL.find(q=>t>=q[0]&&t<q[1]);if(pp){te.innerHTML=`<span style="background:${pp[3]};color:#0b0b12;padding:10px 34px 13px;border-radius:60px;box-shadow:0 0 50px ${pp[3]}99">${pp[2]}</span>`;te.style.cssText='font:700 46px U;letter-spacing:0;top:1238px;text-shadow:none'}else{te.textContent=Q=='H'?'Moke':'';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,23.1,23.4)}`}
 const s0=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>23.6,lo=Q=='H';se.textContent=end?'Ponle nota a tu día.':s0?s0[2]:'';se.style.top=lo?'1440px':'1335px';se.style.fontSize=end?'62px':s0&&s0[3]?'98px':'74px';se.style.transform=s0&&t>.3?`scale(${.84+.16*back(t,s0[0]-.03,.2)})`:'';$('k').textContent='';
 comp.render()};
window.ready=1;

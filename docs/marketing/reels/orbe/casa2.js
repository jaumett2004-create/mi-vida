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
const load=async f=>{const t=await new T.TextureLoader().loadAsync(f);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const rrs=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const scr=(tx,w,h,r,a,b)=>{const g=new T.ShapeGeometry(rrs(w,h,r),20),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,1-(a+(b-a)*(.5-p.getY(i)/h))/1385);return new T.Mesh(g,new T.MeshBasicMaterial({map:tx}))};
// habitaciones: la pared es la pantalla de verdad
async function sala(f,a,b,col,y0){const G=new T.Group(),w=4.7,h=(b-a)*w/640,t=await load(f),mats=[];
 for(const s of[1,-1]){const q=new T.Group();q.scale.y=s;box(14,9.5,.3,M(new T.Color(col).multiplyScalar(.1).getStyle(),.95),0,4.6,-3.1,.02,q);box(w+.22,h+.22,.2,M('#22242f',.3,{metalness:.7}),0,y0+h/2,-2.75,.18,q);const p=scr(t,w,h,.16,a,b);p.position.set(0,y0+h/2,-2.6);q.add(p);mats.push(p.material);
  for(const k of[-1,1]){const n=new T.Mesh(new T.CapsuleGeometry(.045,h+.1,8,16),glow(col,2.2));n.position.set(k*(w/2+.32),y0+h/2,-2.6);q.add(n);mats.push(n.material);n.material.userData.c=n.material.color.clone()}
  if(s<0)q.traverse(e=>{e.castShadow=false;if(e.material&&e.material.side!==undefined)e.material.side=2});G.add(q)}
 G.L=[pl(col,26,-2.2,2.4,-.6,8,G),pl(col,26,2.2,2.4,-.6,8,G)];G.dim=k=>{mats.forEach(m=>m.userData.c?m.color.copy(m.userData.c).multiplyScalar(k):m.color.setScalar(k));G.L.forEach(l=>l.intensity=26*k)};S.add(G);return G}

const VR=async(G,fs)=>{const T0=await Promise.all(fs.map(load));const ms=[];G.traverse(e=>{if(e.material&&e.material.map&&!ms.includes(e.material))ms.push(e.material)});let c=-1;G.pon=i=>{if(i!==c){c=i;ms.forEach(m=>{m.map=T0[i]})}}};
const SA=[255,1065,.05],SD=[240,1000,.05],SH=[195,900,1.25];
const PXY=(s,x,y)=>[(x/640-.5)*4.7,s[2]+(s[1]-y)/640*4.7];
const RA=await sala('r_agenda0.png',SA[0],SA[1],'#ff6a1a',SA[2]),RD=await sala('r_dinero0.png',SD[0],SD[1],'#22c56a',SD[2]),RH=await sala('r_hoy0.png',SH[0],SH[1],'#8f6bff',SH[2]);
await VR(RA,[0,1,2,3,4,5,6].map(i=>`r_agenda${i}.png`));await VR(RD,[0,1].map(i=>`r_dinero${i}.png`));await VR(RH,[0,1,2,3].map(i=>`r_hoy${i}.png`));
const txt=(w,h,f)=>{const v=document.createElement('canvas');v.width=w;v.height=h;f(v.getContext('2d'));const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const rrc=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
// papelitos de tu cabeza
const PP=[['Examen','#12b394',230,295,433,534],['Gym','#f0703c',74,139,827,893],['Estudiar','#12b394',151,218,729,853],['Pádel','#f0703c',306,375,876,954],['Cena','#ea5b96',385,452,950,1052],['Cine','#ea5b96',462,531,827,953]].map(([l,c,x0,x1,y0,y1],i)=>{
 const g=new T.Group();const m=box(1.25,.8,.05,M('#e9dfca',.8),0,0,0,.03,g);const p=new T.Mesh(new T.PlaneGeometry(1.2,.75),new T.MeshBasicMaterial({map:txt(480,300,x=>{x.fillStyle='#f3ead6';x.fillRect(0,0,480,300);x.fillStyle=c;rrc(x,26,30,18,240,9);x.fillStyle='#2a2233';x.font=`700 ${l.length>6?92:104}px U`;x.textBaseline='middle';x.fillText(l,70,154)})}));p.position.z=.03;p.material.color.setScalar(.86);g.add(p);
 const k=new T.Mesh(new T.PlaneGeometry(1.2,.75),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0}));k.position.z=.034;g.add(k);g.k=k;S.add(g);const a=PXY(SA,(x0+x1)/2,(y0+y1)/2);g.to=[a[0],a[1],-2.5];g.sz=[(x1-x0-8)/640*4.7/1.25,(y1-y0-8)/640*4.7/.8];return g});
// dinero: pregunta y respuesta
const CE=new T.Group();{box(2.1,.95,.06,M('#e9dfca',.8),0,0,0,.04,CE);const p=new T.Mesh(new T.PlaneGeometry(2.04,.89),new T.MeshBasicMaterial({map:txt(816,356,x=>{x.fillStyle='#f3ead6';x.fillRect(0,0,816,356);x.fillStyle='#2a2233';x.font='700 128px U';x.textAlign='center';x.textBaseline='middle';x.fillText('¿Cena hoy?',408,184)})}));p.position.z=.035;p.material.color.setScalar(.86);CE.add(p);S.add(CE)}
const EU=new T.Group();{box(3.5,1.1,.34,M('#1fbf6a',.2,{clearcoat:1,emissive:new T.Color('#1fbf6a'),emissiveIntensity:.22}),0,0,0,.17,EU);const p=new T.Mesh(new T.PlaneGeometry(3.3,1),new T.MeshBasicMaterial({transparent:true,map:txt(1056,320,x=>{x.fillStyle='#06240f';x.font='700 190px U';x.textAlign='center';x.textBaseline='middle';x.fillText('15 € al día',528,170)})}));p.position.z=.19;EU.add(p);S.add(EU)}
const SUBR=new T.Mesh(new T.PlaneGeometry(1,.045),glow('#5dffa0',1.5));{const a=PXY(SD,30,0);SUBR.x0=a[0];SUBR.position.set(0,PXY(SD,0,506)[1],-2.55);S.add(SUBR)}
// hábitos que se marcan
const CHs=[['Repasar','#19c2a0'],['Entrenar','#ff8a3c'],['Un amigo','#ff5f9d']].map(([l,c],i)=>{const g=new T.Group();const m0=M('#1c1c26',.35,{clearcoat:.7}),m1=M(c,.25,{clearcoat:1,emissive:new T.Color(c),emissiveIntensity:.1});const b=box(1.36,.8,.4,m0,0,0,0,.2,g);const mk=(d)=>{const p=new T.Mesh(new T.PlaneGeometry(1.36,.8),new T.MeshBasicMaterial({transparent:true,map:txt(544,320,x=>{x.textAlign='center';x.textBaseline='middle';x.font='700 88px U';x.fillStyle=d?'#14060c':'#e8e8f2';x.fillText(l,272,222);x.lineWidth=d?17:8;x.lineCap=x.lineJoin='round';x.strokeStyle=d?'#14060c':'#77778c';x.beginPath();if(d){x.moveTo(236,98);x.lineTo(264,128);x.lineTo(316,68)}else x.arc(272,98,36,0,7);x.stroke()})}));p.position.z=.21;g.add(p);return p};const a=mk(0),z=mk(1);g.position.set((i-1)*1.5,.46,.3);g.on=k=>{b.material=k?m1:m0;a.visible=!k;z.visible=!!k};g.L=pl(c,0,0,.3,.9,3.5,g);RH.add(g);return g});

// móvil que se abre como una puerta
const DM=new T.Group(),DH=new T.Group();{const w=2.5,h=w*1385/640;const e=new T.Mesh(new T.ExtrudeGeometry(rrs(w+.18,h+.18,.36),{depth:.2,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.27;e.castShadow=true;DM.add(e);const v=document.createElement('canvas');v.width=128;v.height=256;const x=v.getContext('2d'),g=x.createRadialGradient(64,140,10,64,140,150);g.addColorStop(0,'#fff6dc');g.addColorStop(.5,'#ffb45c');g.addColorStop(1,'#c2407a');x.fillStyle=g;x.fillRect(0,0,128,256);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;const s=scr(t,w,h,.3,0,1385);s.position.z=.0;s.material.color.setScalar(1.15);DM.add(s);
 const d=scr(await load('r_hoy0.png'),w,h,.3,0,1385);d.material.side=2;d.position.set(w/2,0,0);DH.add(d);const bk=new T.Mesh(new T.ShapeGeometry(rrs(w,h,.3),20),M('#23253a',.3,{side:2,metalness:.5}));bk.position.set(w/2,0,-.03);DH.add(bk);DH.position.set(-w/2,0,.05);DM.add(DH);DM.position.set(0,2.82,0);DM.L=pl('#ffb45c',0,0,1.6,1.6,7,S);S.add(DM)}

// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('r_hoy3.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}

const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());
const SUB=[[0,1.7,'¿Te enseño mi casa?',1],[1.95,4.6,'Está hecha con tu vida.'],[5.2,8.5,'¿Exámenes, entrenos, planes?'],[8.75,10.55,'Aquí, cada cosa…'],[10.55,12.9,'tiene su sitio.',1],[14.4,16.9,'¿No sabes si puedes salir a cenar?'],[17.15,18.7,'Pon un límite…',1],[19.15,23.2,'y te digo cuánto te queda cada día.'],[24.5,26.5,'Y aquí vivo yo.'],[26.85,29.9,'Haces cosas…'],[30.2,32.4,'¡y tu nota sube!',1],[32.95,35,'¿Qué nota le pones a hoy?']];
const PILL=[[4.9,14,'Agenda','#ff6a1a'],[14,24.1,'Dinero','#3fdc84'],[24.1,26.2,'Hoy','#a78bff']];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.9;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
Object.assign(DG,{4:['00010','00110','01010','10010','11111','00010','00010'],6:['01110','10000','10000','11110','10001','10001','01110'],9:['01110','10001','10001','01111','00001','00001','01110'],1:['00100','01100','00100','00100','00100','00100','01110']});
const LT=[9.1,9.6,10.1,10.7,11.2,11.7],MK=[27.8,28.9,30.25],NT=['60','64','88','91'];
const Vm=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<4.9?'M':t<14?'A':t<24.1?'D':t<32.7?'H':'F';
 DM.visible=Q=='M';RA.visible=Q=='A';RD.visible=Q=='D';RH.visible=Q=='H';ph.visible=Q=='F';bg.visible=Q=='M'||Q=='F';DM.L.intensity=Q=='M'?20:0;PP.forEach(p=>p.visible=Q=='M'||Q=='A');CE.visible=Q=='D'&&t<17.6;EU.visible=Q=='D'&&t>20.4;SUBR.visible=Q=='D'&&t>19.5;
 let cx=0,cy=1.35,cz=14.4,dy=1.15,p=[0,0,0],sc=.8,s=1+ax*.045,rx=0,ry=0,rz=Math.sin(t*1.7)*.035,L=1.08,f={m:'n',open:blink(t,.9),smile:1.1,talk:ax,wide:1.25},fl=1,refl=true;
 if(Q=='M'){DH.rotation.y=-mix(.35,2.05,sm(t,.0,1.7));const e=sm(t,-.1,1.4),z=sm(t,4.1,4.9);cy=mix(1.75,1.5,z);dy=.7;cz=mix(15.9,15.2,sm(t,0,3.5))-z*9;sc=mix(.62,.84,e);const o=sm(t,2.0,2.6),g=sm(t,3.9,4.6);p=[mix(mix(.3,.2,e),1.15,o)*(1-g),mix(.7,0,e)+hop(t,.05,.9,.3)+hop(t,2,.6,.25)+g*.7,mix(mix(.7,1.5,e),.35,g)];sc*=1-g*.55;f.m=t>1.1&&t<2.3||t>3.6?'happy':'n';ry=-.05-o*.25*(1-g);if(t>2.3&&t<3.7){f.lx=-1.3;f.ly=1.2}
  PP.forEach((q,i)=>{const T0=2.25+i*.27,k=sm(t,T0,T0+.75),s1=i%2?1:-1,h=[[-1.3,4.35],[1.55,4.3],[-1.38,2.95],[1.7,2.75],[-1.28,1.6],[1.45,5.5]][i];const a=[h[0]+Math.sin(t*1.1+i*2)*.12,h[1]+Math.sin(t*1.5+i)*.16,i%2?.9:2.8],b=[0,2.3,.05];const c=Vm(a,b,k);q.position.set(c[0],c[1]+Math.sin(k*Math.PI)*.5,c[2]+Math.sin(k*Math.PI)*.6);q.scale.setScalar((1-k)*(i%2?.92:.78)+.001);q.rotation.set(Math.sin(t*1.3+i)*.15,-s1*.2,Math.sin(t*1.2+i*1.7)*.14+k*s1*2.2);q.k.material.opacity=0;q.visible=k<.99})}
 if(Q=='A'){const z=sm(t,8.7,11.8);cz=mix(14.5,13.9,sm(t,4.9,8.5));cy=mix(1.35,1.6,z);cz-=z*.55+sm(t,11.8,14)*.35;const go=sm(t,8.45,8.95);sc=mix(.72,.5,go);p=[mix(0,1.5,go),mix(0,0,go)+hop(t,8.45,.5,.6),mix(1.3,.75,go)];let n=0;LT.forEach(a=>{if(t>=a)n++});RA.pon(n);
  if(t<8.6){f.wide=.85;f.smile=-.7;f.lx=Math.sin(t*2.4)*1.7;f.ly=1.1;f.open=1.1}else if(t<11.8){f.lx=-1.7;f.ly=1.3;ry=-.3;f.smile=1}else{f.m='happy';p[1]+=Math.abs(Math.sin((t-11.8)*4.2))*.28*(1-sm(t,12.9,13.6));ry=-.15}
  PP.forEach((q,i)=>{const a=t*1.15+i*Math.PI/3,e=back(t,4.95+i*.05,.5),r=1.72*e;const A=[Math.cos(a)*r,2.75+Math.sin(a*1.0)*1.35*e+Math.sin(t*2+i)*.08,1.0+Math.sin(a+1)*.35],k=sm(t,LT[i]-.55,LT[i]);const c=Vm(A,q.to,k);q.position.set(c[0],c[1]+Math.sin(k*Math.PI)*.45,c[2]);q.scale.set(mix(.86,q.sz[0],k),mix(.86,q.sz[1],k),1);q.rotation.set(0,0,Math.sin(t*2+i*1.7)*.16*(1-k));q.k.material.opacity=sm(k,.55,1);const af=t-LT[i];q.visible=af<.3;if(af>0){q.k.material.color.set('#fff');q.k.material.opacity=1-af/.3;q.children[0].visible=q.children[1].visible=false;q.scale.multiplyScalar(1+af*1.2);q.position.z=-2.45;q.k.material.opacity*=.75}else{q.children[0].visible=q.children[1].visible=true;q.k.material.color.set(['#12b394','#f0703c','#12b394','#f0703c','#ea5b96','#ea5b96'][i])}})}
 if(Q=='D'){RD.pon(t>=17.62?1:0);const z=sm(t,18.9,20.3),y=sm(t,22.9,24.1);cz=mix(14.5,14.1,sm(t,14,17))-z*.8+y*.3;cy=mix(1.35,1.75,z);dy=mix(1.15,.8,z);sc=mix(.72,.6,sm(t,17.2,18.2));
  const u=cl((t-17.12)/.5),d=cl((t-17.68)/.55),hp=PXY(SD,200,560);const H=[-1.5,0,-.6],K=[hp[0]+.6,hp[1]-.6,-1.75];if(t<17.12)p=[-1.15,0,1.15];else if(t<17.68)p=Vm([-1.15,0,1.15],K,u*u*(3-2*u));else{p=Vm(K,H,d);p[1]=mix(K[1],0,d*d)+Math.sin(d*Math.PI)*.3;s*=1+hit(t,18.23,-.22)}
  if(t<17){f.smile=-.4;f.wide=.8;f.lx=1.5;f.ly=.8;ry=.12;CE.position.set(1.05,1.55+Math.sin(t*2)*.07,1.0);CE.scale.setScalar(back(t,14.15,.5));CE.rotation.z=Math.sin(t*1.7)*.05-.05}else if(t<17.62){CE.scale.setScalar(Math.max(.001,1-sm(t,17,17.4)))}
  if(t>18.4){f.ly=1.4;f.lx=1.3;ry=.18;f.smile=1.2}if(t>21.5){f.m='happy';ry=.05;p[1]+=Math.abs(Math.sin((t-21.5)*4))*.2*(1-sm(t,22.6,23.2))}
  SUBR.scale.x=Math.max(.001,(376/640*4.7)*sm(t,19.6,21));SUBR.position.x=SUBR.x0+SUBR.scale.x/2;const b=back(t,20.45,.55);EU.scale.setScalar(Math.max(.001,b*.7));EU.position.set(.72,1.5+Math.sin(t*1.8)*.04,.2);EU.rotation.y=-.08+Math.sin(t*1.2)*.05}
 if(Q=='H'){let n=0;MK.forEach(a=>{if(t>=a)n++});RH.pon(n);const c=PXY(SH,320,400),tr=189/640*4.7,go=sm(t,25.0,26.0);cz=mix(14.9,14.4,sm(t,24.1,30));cy=1.75;dy=1.0;sc=mix(.72,tr,go)*(1+hit(t,26,.05)+MK.reduce((q,a)=>q+hit(t,a+.12,.05),0));p=[0,0,mix(1.2,-2.5,go)+Math.sin(go*Math.PI)*.8];p[1]=mix(0,c[1]-tr,go)+Math.sin(go*Math.PI)*.4;fl=mix(1,.3,sm(t,25.7,26));refl=t<25.2;rz*=1-go*.6;
  if(t>26.3){f.num=NT[n];const l=n?MK[n-1]:26.3;f.noise=t-l<.28?1-(t-l)/.28:0;f.open=1;f.smile=n==3?1.6:1}else f.m=t>24.5&&t<25?'happy':'n';if(n==3)L=1.08+.25*Math.exp(-(t-MK[2])*2.2);
  CHs.forEach((g,i)=>{const on=t>=MK[i],q=hop(t,MK[i]-.13,.26,1),e=back(t,26.3+i*.13,.45);g.on(on);g.scale.setScalar(Math.max(.001,e)*(1-q*.12+(on?hit(t,MK[i]+.1,.12):0)));g.position.z=.3-q*.15;g.L.intensity=on?1.2+7*Math.exp(-(t-MK[i])*3):0})}
 if(Q=='F'){const z=sm(t,33.9,35.0),w=ph.userData.w,h=ph.userData.h,py=2.82,ty=py+h/2-400/1385*h,tr=189/640*w;ph.position.set(0,py,-.2);ph.rotation.y=0;cz=mix(16.9,18.6,z);cy=mix(2.75,2.55,z);dy=.35;sc=tr*(1+hit(t,34.9,.08));p=[0,ty-sc*s,-.05];fl=.22;rz*=.5;if(t>34.9){f.num='91';f.noise=t<35.1?1-(t-34.9)/.2:0;f.open=1}else{f.m='n';f.lx=Math.sin((t-32.7)*2)*.5;f.wide=1}refl=false}
 const sk=[[17.62,.07],[30.25,.03]].reduce((q,[a,k])=>q+(t>a?Math.exp(-(t-a)*7)*k:0),0);
 cam.position.set(cx+Math.sin(t*.5)*.1+Math.sin(t*91)*sk,cy+dy+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 vis(Pr,true);Pr.set([p[0],p[1]+sc*s,p[2]],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[rx,ry,rz],f,L,0,t+20);Pr.rf.visible=refl;
 const te=$('t'),pp=PILL.find(q=>t>=q[0]&&t<q[1]);if(pp){te.innerHTML=`<span style="background:${pp[3]};color:#0b0b12;padding:10px 34px 13px;border-radius:60px;box-shadow:0 0 50px ${pp[3]}99">${pp[2]}</span>`;te.style.cssText='font:700 46px U;letter-spacing:0;top:1238px;text-shadow:none'}else{te.textContent=Q=='F'?'Moke':'';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,34.7,35.1)}`}
 const s0=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>35;se.textContent=end?'Ponle nota a tu día.':s0?s0[2]:'';se.style.top=Q=='F'?'1440px':'1335px';se.style.fontSize=end?'62px':s0&&s0[3]?'98px':'74px';se.style.transform=s0&&t>.3?`scale(${.88+.12*back(t,s0[0]-.03,.25)})`:'';$('k').textContent='';
 comp.render()};
window.ready=1;

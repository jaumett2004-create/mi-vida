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
const amp=await(await fetch('amp.json')).json();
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
   if(f.m=='happy'||e<.1&&f.m!='sad'){const y0=ey+2.6-Math.abs(ex*ex)*.28*(f.m=='happy'?1:-.2);if(f.m=='happy'?Math.abs(ey+2.4-ex*ex*.34)<1&&Math.abs(ex)<3.4:Math.abs(ey)<.9&&Math.abs(ex)<3)return 1;continue}
   const h=4.3*e;if((ex/2.7)**2+(ey/Math.max(.9,h))**2<1){if(f.m=='angry'&&ey<-1.6-ex*s*-.75-1.1)continue;if(f.m=='sad'&&ey<-h*.25+ex*s*.55)continue;return 1}}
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
const Mo=orb(['#ff3a2e','#ff9a2e','#c21e6e','#ff5fa0']),Xo=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']);
function barbell(){const g=new T.Group();const ste=M('#dfe3f0',.18,{metalness:1});const b=add(new T.CylinderGeometry(.05,.05,3,24),ste,0,0,0,g);b.rotation.z=Math.PI/2;for(const s of[-1,1]){[[.98,.62,.17,'#2a2c38'],[1.18,.5,.15,'#ff5a34'],[1.34,.34,.12,'#ffc04a']].forEach(([x,r,w,c])=>{const q=[[.06,-w/2],[r*.55,-w/2],[r*.6,-w/2+.035],[r*.8,-w/2+.035],[r*.84,-w/2],[r-.04,-w/2],[r,-w/2+.04],[r,w/2-.04],[r-.04,w/2],[r*.84,w/2],[r*.8,w/2-.035],[r*.6,w/2-.035],[r*.55,w/2],[.06,w/2]].map(a=>new T.Vector2(...a));const e=add(new T.LatheGeometry(q,72),M(c,.42,{clearcoat:.6,side:2}),s*x,0,0,g);e.rotation.z=Math.PI/2});const cl=add(new T.CylinderGeometry(.1,.1,.1,24),ste,s*1.45,0,0,g);cl.rotation.z=Math.PI/2}S.add(g);return g}
const bar=barbell();
// cosas pequeñas del miércoles: pesa, libros, despertador
const db=new T.Group();{const m=M('#8b8cff',.4,{clearcoat:.6}),st=M('#dfe3f0',.2,{metalness:1});const b=add(new T.CylinderGeometry(.05,.05,.5,16),st,0,0,0,db);b.rotation.z=Math.PI/2;for(const s of[-1,1]){const e=add(new T.CylinderGeometry(.19,.19,.2,8),m,s*.24,0,0,db);e.rotation.z=Math.PI/2}S.add(db)}
const bk=new T.Group();{[['#ff6b4a',.85],['#3fbf8a',.76],['#ffc45c',.68]].forEach(([c,w],i)=>{const g=new T.Group();box(w,.15,.55,M('#fff7e6',.8),.015,0,.0,.02,g);for(const s of[-1,1])box(w+.04,.03,.6,M(c,.45),0,s*.085,0,.012,g);box(.035,.19,.6,M(c,.45),-w/2-.01,0,0,.015,g);g.position.set(0,.1+i*.2,0);g.rotation.y=[.12,-.16,.25][i];bk.add(g)});S.add(bk)}
const ck=new T.Group();{const m=M('#ffd9a8',.35,{clearcoat:.8}),k=M('#2a2c38',.4),st=M('#dfe3f0',.2,{metalness:1});const b=add(new T.CylinderGeometry(.34,.34,.24,56),m,0,.42,0,ck);b.rotation.x=Math.PI/2;const w=add(new T.CylinderGeometry(.27,.27,.02,56),M('#fff',.5),0,.42,.125,ck);w.rotation.x=Math.PI/2;for(const[a,l]of[[-.9,.15],[.9,.2]]){const h=box(.035,l,.02,k,Math.sin(a)*l/2,.42+Math.cos(a)*l/2,.145,.008,ck);h.rotation.z=-a}for(const s of[-1,1]){const e=add(new T.SphereGeometry(.12,28,16,0,7,0,Math.PI/2),st,s*.2,.72,0,ck);e.rotation.z=-s*.5;const f=add(new T.CylinderGeometry(.03,.02,.2,12),st,s*.2,.1,0,ck);f.rotation.z=s*.4}S.add(ck)}
// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('hoy2.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}

const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());
const SUB=[[.15,.7,'¡Hola!'],[.7,1.95,'Soy tu martes.'],[2,3.35,'2 horas de gym'],[3.55,4.8,'5 de sueño…'],[4.85,6.35,'y estudiar, cero.'],[6.65,7.65,'¿29?'],[8.05,9.28,'Yo soy tu miércoles.'],[9.3,10.55,'Un poco de todo…'],[10.55,11.7,'¡y un 80!'],[11.75,13.1,'¡Pero si yo sudé más!'],[13.2,14.6,'Ya. Y yo dormí.'],[14.75,16.6,'¿Y tú? ¿Qué nota sacas hoy?']];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k;
const blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1};
window.render=t=>{const i=Math.min(amp.m.length-1,Math.round(t*30)),am=amp.m[i],ax=amp.x[i];
 // cámara
 const two=sm(t,7.35,8.15),fin=sm(t,16.45,17.3);const z=mix(mix(10.4,9.6,sm(t,3.3,6.4)),14.9,two)+fin*2.4,cy=mix(.98,.8,two)+fin*1.62;const sk=(Math.exp(-Math.max(0,t-2.02)*9)*(t>2.02)+Math.exp(-Math.max(0,t-7.05)*9)*(t>7.05)*.6)*.07;
 cam.position.set(Math.sin(t*.5)*.12+Math.sin(t*90)*sk,cy+1.15-fin*.8+Math.cos(t*77)*sk,z);cam.lookAt(0,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.06;bg.scale.set(h*W/H,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 // Martes
 const off=sm(t,16.4,17.1);let mx=mix(0,-1.1,sm(t,7.4,8))-off*3.6;const fall=cl(t/.16);let my=1+(1-fall*fall)*.35;let sq=1+hit(t,.16,-.3)+hit(t,2.02,-.34)+hit(t,8.03,.06)+am*.05;
 const lift=(t>2.4&&t<6.3)?Math.abs(Math.sin((t-2.4)*6.2))*.22*(1-sm(t,3.3,3.6)):0;my+=lift;const ang=sm(t,11.7,11.85)*(1-sm(t,13.1,13.4));my+=ang*Math.abs(Math.sin((t-11.7)*13))*.16;
 const tired=sm(t,3.4,4.4),g29=sm(t,6.3,6.6);sq*=1-tired*.07*(1-g29);my*=1;const sy=sq,sx=1/Math.sqrt(sq);
 const mf=t<2?{m:'n',smile:1}:t<3.4?{m:'happy',smile:1.2}:t<6.4?{m:'sad',smile:-.5,open:.62-.25*sm(t,4.6,5.4)}:{num:'29',smile:-1};
 if(t<3.4)mf.open=mf.m=='n'?blink(t,1.2):1;if(mf.num)mf.open=blink(t,.6);if(t>6.3&&t<6.62){mf.noise=1-Math.abs((t-6.46)/.16);mf.num=t<6.46?'??':'29'}
 mf.talk=am;mf.wide=t<3.4?1.4:1;const my2=t>3.4&&t<6.3?.9:1;
 const look=t>8&&t<16.4?.42:0;Mo.set([mx,my*sy*my2-(1-my2)*0+(my2<1?.1*sy:0),0],[sx,sy,sx],[tired*.12*(1-g29)-(t>6.6&&t<7.6?.12:0),look+Math.sin(t*1.1)*.07+ang*.1,Math.sin(t*2.1)*.04+ang*Math.sin(t*38)*.05-off*3],mf,mix(1.06,.66,tired)*mix(1,.95,g29)+ang*.35,mix(0,.72,sm(t,3.6,6.5))*(1-.6*ang),t);
 // barra
 {const topY=my*sy+sy+.04;let y,x=mx,r=Math.sin(t*2.1)*.05,zz=0;if(t<2.02){const q=cl((t-1.55)/.47);y=mix(7,2.05,q*q)}else y=topY+hit(t,2.1,.25)*.4;if(t>6.35){const q=t-6.35;x=mx*0-.1*cl(q/.7);r=-sm(q,0,.4)*.32*(1-sm(q,.62,.8));y=Math.max(.62,2.1+1.2*q-9*q*q)+(q>.72?Math.abs(hit(q,.72,.25)):0);zz=mix(0,-1.35,sm(q,0,.55));x-=sm(t,7.4,8.1)*1.1+off*3}
 bar.visible=t>1.5;bar.position.set(x,y,zz);bar.rotation.set(t>6.35?(t-6.35)*1.2*(1-sm(t,7,8.2)*.2)*0:0,t>6.35?sm(t,6.35,7)*.16:0,r)}
 // Miércoles
 {const v=t>7.3;let x=mix(4.6,1.1,sm(t,7.3,8)),y=1+Math.abs(Math.cos(cl((t-7.3)/.7)*Math.PI*1.5))*.9*(1-sm(t,7.3,8));let s=1+hit(t,8,-.24)+hit(t,10.95,.2)+ax*.05;let zz=0,sc=1;y+=(t>10.9&&t<11.7?Math.abs(Math.sin((t-10.9)*7.9))*.38:0);
 const wob=(1-sm(t,7.3,8.05))*-3;const e80=sm(t,10.75,11);const f=t<10.86?{m:t>9.25?'happy':'n',smile:1.1,open:blink(t,.9)}:{num:'80',smile:1.2,open:blink(t,2)};if(t>10.72&&t<11){f.noise=1-Math.abs((t-10.86)/.14);f.num=t<10.86?'??':'80'}f.talk=ax;f.wide=1.2;if(t>13.1&&t<14.65){f.num=null;f.m=t>13.75?'happy':'n';f.lx=t<13.75?-1.4:0}
 const w=ph.userData.w,h=ph.userData.h,py=mix(-4.2,2.72,back(t,16.45,.75));ph.visible=t>16.4;ph.position.set(0,py,.35);ph.rotation.set(0,mix(-.5,0,sm(t,16.45,17.3)),0);
 const go=sm(t,16.55,17.35);const ty=2.72+h/2-398/1385*h,tr=192/640*w;x=mix(x,0,go);y=mix(y*s,ty,go)+Math.sin(go*Math.PI)*.9;sc=mix(1,tr,go)*(1+hit(t,17.35,.12));zz=mix(0,.5,go)+Math.sin(go*Math.PI)*.8;
 const fl=mix(1,.22,sm(t,17.1,17.5));const lk=t>8&&t<14.6?-.42*(1-sm(t,8.1,8.4)*(t<11.7))-.0:0;Xo.g.visible=Xo.rf.visible=v;Xo.set([x,y,zz],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[0,(t>8.1&&t<11.7||t>14.7?0:-.42*(1-go))+Math.sin(t*1.3+1)*.06*(1-go),wob+Math.sin(t*2.3+1)*.04*(1-go)],f,v?1.08+.2*e80*Math.exp(-Math.max(0,t-10.9)*2):0,0,t+20);if(!v)Xo.li.intensity=0;if(t>16.4)Xo.rf.visible=t<16.7}
 // cositas
 [[db,9.35,.92,.17,2.2,[0,.35,0]],[bk,9.68,1.62,0,2.2,[0,-.2,0]],[ck,10.02,.06,0,2.2,[0,.12,0]]].forEach(([g,a,x,y,z,r])=>{const q=back(t,a,.3);g.visible=t>a;g.scale.setScalar(Math.max(.01,q)*.74);g.position.set(x+off*3.4,y+(1-cl((t-a)/.22))**2*1.4,z);g.rotation.set(...r)});
 // textos
 const T1=t<16.6?['Si tus días hablaran…']:t>17.2?['Moke',17.25,99]:['',0,0];const te=$('t');te.innerHTML=T1[0]=='Moke'?'Moke':'Si tus días<br>hablaran…';te.style.opacity=T1[0]?(t<17?1-sm(t,16.3,16.5):sm(t,17.2,17.45)):0;te.style.fontSize=t>17?'120px':'96px';te.style.top=t>17?'192px':'232px';
 const s=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s');se.textContent=t>17.35?'Ponle nota a tu día.':s?s[2]:'';se.style.top=t>17.35?'1440px':'1335px';se.style.fontSize=t>17.35?'66px':'74px';if(s){const q=back(t,s[0]-.03,.2);se.style.transform=`scale(${.86+.14*q})`}else se.style.transform='';
 const k=t>6.6&&t<7.7?'gym 20 · sueño 9 · estudio 0 · hábitos 0':t>10.95&&t<11.72?'hábitos 40 · sueño 14 · estudio 13 · gym 13':'';$('k').textContent=k;
 comp.render()};
await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));window.ready=1;

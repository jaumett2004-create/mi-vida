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
const amp=await(await fetch('amp4.json')).json();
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


const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']),Wi=orb(['#17a673','#ffd05a','#0f7fb8','#a6f2c4']);
const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};
{ // bufanda y gorra del ganador
 const r=M('#d8323c',.9,{sheen:1,sheenColor:new T.Color('#ff9a9a')}),w=M('#fff3e6',.9);
 const sc=add(new T.TorusGeometry(.72,.135,20,72),r,0,-.7,0,Wi.g);sc.rotation.x=Math.PI/2;
 for(let i=0;i<9;i++){const a=i/9*6.283,b=add(new T.TorusGeometry(.137,.03,10,24),w,Math.cos(a)*.72,-.7,Math.sin(a)*.72,Wi.g);b.rotation.y=-a;b.scale.z=1.6}
 const tl=box(.27,.5,.1,r,.42,-.93,.72,.05,Wi.g);tl.rotation.set(-.25,.45,.12);const te=box(.28,.09,.11,w,.45,-1.06,.77,.03,Wi.g);te.rotation.copy(tl.rotation);
 const c=M('#4a3f5e',.95,{sheen:1,sheenColor:new T.Color('#a08fd0')});const cp=add(new T.SphereGeometry(.74,48,24,0,6.283,0,1.75),c,0,.72,-.04,Wi.g);cp.scale.set(1,.44,1.02);cp.rotation.x=.12;const v=add(new T.SphereGeometry(.52,40,20),c,0,.74,.5,Wi.g);v.scale.set(1,.12,.72);v.rotation.x=.3;add(new T.SphereGeometry(.07,16,12),c,0,1.06,-.06,Wi.g)}

// panel de puntos
const F5={S:'4649494931',M:'7F020C027F',1:'00427F4000',3:'2141454B31',5:'2745454539',A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141413E',E:'7F49494941',H:'7F0808087F',I:'00417F4100',K:'7F08142241',L:'7F40404040',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',Z:'6151494543',0:'3E4141413E',2:'4261514946',4:'1814127F10',6:'3C4A494930','É':'7C54565545','¿':'3048454020','?':'0201510906','€':'143E555541',' ':'0000000000'},NW={'.':'6060',',':'5030'};
const PW=48,PH=26,pc=document.createElement('canvas');pc.width=PW*22;pc.height=PH*22;const px=pc.getContext('2d'),pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
const cols=s=>[...s].flatMap(c=>{const h=NW[c]||F5[c];return[...h.match(/../g).map(q=>parseInt(q,16)),0]});
function panel(lines,col,o={}){const g=Array.from({length:PH},()=>Array(PW).fill(0)),sc=o.sc||1;const H1=7*sc,gap=o.gap??3,y0=Math.floor((PH-lines.length*H1-(lines.length-1)*gap)/2);lines.forEach((s,k)=>{const c=cols(s);c.pop();const x0=Math.floor((PW-c.length*sc)/2)+(o.dx||0);c.forEach((v,i)=>{for(let r=0;r<7;r++)if(v>>r&1)for(let a=0;a<sc;a++)for(let b=0;b<sc;b++){const X=x0+i*sc+a,Y=y0+k*(H1+gap)+r*sc+b;if(X>=0&&X<PW&&Y>=0&&Y<PH)g[Y][X]=1}})});
 if(o.check){const P=[[13,13],[20,20],[35,5]];for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)for(let i=0;i<2;i++){const[a,b]=P[i],[c,d]=P[i+1],t=cl(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,i?o.check:1);if(Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<2)g[y][x]=1}}
 px.fillStyle='#07070d';px.fillRect(0,0,pc.width,pc.height);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){let v=g[y][x];if(o.noise&&(Math.abs(Math.sin(x*12.9+y*78.2+o.noise*31)*43758.5)%1)<o.noise*.35)v=1-v;px.fillStyle=v?(o.inv?'#fff':col):'#191a26';px.beginPath();px.arc(x*22+11,y*22+11,v?9.4:5,0,7);px.fill()}pt.needsUpdate=true}
const pg=new T.Group();{box(4.5,2.52,.22,M('#1b1c28',.35,{metalness:.6}),0,0,-.13,.12,pg);const s=new T.Mesh(new T.PlaneGeometry(4.26,4.26*PH/PW),new T.MeshBasicMaterial({map:pt,color:new T.Color(1.25,1.25,1.25)}));pg.add(s);for(const s of[-1,1])box(.05,6,.05,M('#2a2c38',.4,{metalness:.8}),s*1.7,4.2,-.13,.01,pg);S.add(pg)}
const pgl=pl('#ffb040',12,0,3.1,.6,6,S);

const gl=(s,c)=>{const v=document.createElement('canvas');v.width=v.height=256;const x=v.getContext('2d');x.font=`700 ${s.length>1?130:210}px U`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,128,136);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));
// monedas
const NC=120,cg=new T.LatheGeometry([[0,-.022],[.13,-.022],[.145,-.034],[.18,-.034],[.19,-.02],[.19,.02],[.18,.034],[.145,.034],[.13,.022],[0,.022]].map(a=>new T.Vector2(...a)),40),coins=new T.InstancedMesh(cg,M('#ffc23a',.24,{metalness:1,envMapIntensity:4,emissive:new T.Color('#5a2c00')}),NC);coins.castShadow=true;coins.frustumCulled=false;S.add(coins);
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const CO=Array.from({length:NC},(_,i)=>{let x,z;do{x=-3+rn()*6;z=-1.7+rn()*4.4}while(Math.abs(x+.75)<1.15&&Math.abs(z)<1.2||Math.hypot(x-1.3,z)<.75);return{x,z,d:-.75+2.9*Math.pow(i/NC,1.15),a:rn()*7,w:5+rn()*9,h:.035+.05*(i%3)}});const O3=new T.Object3D();

const cvt=(w,h,fn)=>{const v=document.createElement('canvas');v.width=w;v.height=h;fn(v.getContext('2d'),w,h);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// bolas de lotería
const balls=[...'PREMIO'].map((c,i)=>{const col=['#ff4d5e','#ffb020','#2fc87a','#2f9bff','#9a5cff','#ff5fae'][i];const t=cvt(1024,512,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);for(const cx of[256,768]){x.fillStyle='#fff';x.beginPath();x.arc(cx,256,92,0,7);x.fill();x.fillStyle='#1b1630';x.font='700 135px U';x.textAlign='center';x.textBaseline='middle';x.fillText(c,cx,264)}});const m=add(new T.SphereGeometry(.3,64,48),M('#fff',.12,{map:t,clearcoat:1}),0,0,0,S);return m});
const rack=new T.Group();box(3.95,.16,.62,M('#26283a',.3,{clearcoat:.8,metalness:.4}),0,.08,0,.07,rack);box(3.95,.2,.08,M('#ffc23a',.25,{metalness:1,envMapIntensity:3}),0,.16,.3,.03,rack);S.add(rack);
// papeles
const pt2=cvt(256,340,(x,w,h)=>{x.fillStyle='#fdf8ee';x.fillRect(0,0,w,h);x.fillStyle='#8fa0c8';for(let i=0;i<9;i++)x.fillRect(28,50+i*30,i%3==2?110:200,9);x.fillStyle='#ff7a5c';x.fillRect(28,20,90,14)});
const NP=90,paps=new T.InstancedMesh(new T.BoxGeometry(.62,.012,.82),[0,0,1,1,0,0].map(k=>M('#a39e98',.95,k?{map:pt2}:{})),NP);paps.castShadow=true;paps.frustumCulled=false;S.add(paps);
let s2=77;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;const PP=Array.from({length:NP},(_,i)=>({x:-2.4+r2()*3.5,z:.5+r2()*1.5,a:r2()*6.28,h:.02+(i%12)*.03,tx:(r2()-.5)*.35,tz:(r2()-.5)*.35,fly:i%3==0,d:r2()*1.15,vx:(r2()-.5)*4.6,vy:4.2+r2()*2.2,w:3+r2()*6}));
function papers(u,on){paps.visible=on;if(!on)return;PP.forEach((p,i)=>{const q=u-p.d;let x=p.x,y=p.h,z=p.z,rx=p.tx,rz=p.tz;if(p.fly){if(q>0&&q<1.25){x=-.75+p.vx*q;y=.5+p.vy*q-4*q*q;z=.1-1.1*q;rx=p.w*q;rz=p.w*.6*q;if(y<p.h)y=p.h}else if(q<=0)y=-3;else{x=-.75+p.vx*1.25}}O3.position.set(x,y,z);O3.rotation.set(rx,p.a,rz);O3.scale.setScalar(1);O3.updateMatrix();paps.setMatrixAt(i,O3.matrix)});paps.instanceMatrix.needsUpdate=true}
function rain2(u,k,on){coins.visible=on;if(!on)return;CO.forEach((c,i)=>{const q=u-c.d,T0=.98;let y=9,rx=0,sc=1;if(q>0&&q<T0){y=7.4-7.67*q*q;rx=c.w*q}else if(q>=T0){const b=q-T0;y=c.h+(b<.34?Math.max(0,2.2*b-6.5*b*b):0)}const g=cl((k-(i%17)*.018)/.4);if(g>0){sc=1-g;y+=g*g*2.6;rx+=g*9}O3.position.set(c.x,y,c.z);O3.rotation.set(rx,c.a,0);O3.scale.setScalar(Math.max(.001,sc));O3.updateMatrix();coins.setMatrixAt(i,O3.matrix)});O3.scale.setScalar(1);coins.instanceMatrix.needsUpdate=true}
// ordenador antiguo
const pcG=new T.Group(),cs=document.createElement('canvas');cs.width=800;cs.height=600;const cx2=cs.getContext('2d'),ct=new T.CanvasTexture(cs);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;{const b=M('#b5a88f',.6,{clearcoat:.2}),d=M('#2a2838',.35,{clearcoat:.8});box(2.75,2.2,1.5,b,0,1.62,-.4,.2,pcG);box(2.35,1.8,.12,d,0,1.68,.37,.14,pcG);const s=new T.Mesh(new T.PlaneGeometry(2.1,1.575),new T.MeshBasicMaterial({map:ct,color:new T.Color(1.15,1.15,1.15)}));s.position.set(0,1.68,.436);pcG.add(s);box(1.5,.34,1.1,b,0,.4,-.35,.1,pcG);box(2.9,.22,1.7,b,0,.11,-.1,.08,pcG);add(new T.SphereGeometry(.05,16,12),new T.MeshBasicMaterial({color:new T.Color(.3,3,1)}),1.18,.66,.36,pcG);S.add(pcG)}
const pcl=pl('#4dffa0',0,-.8,1.6,1.6,5,S);
function crt(u){const x=cx2;x.fillStyle='#04140d';x.fillRect(0,0,800,600);x.textBaseline='middle';if(u<1.15){x.font='700 46px U';x.textAlign='left';const n=Math.floor(u*16);for(let i=0;i<9;i++){const k=n-8+i;if(k<0)continue;x.fillStyle=i==8?'#d8ffe8':'#2fbf7a';x.fillRect(60,48+i*62,30+(k*73%260),22);x.fillRect(360+(k*31%60),48+i*62,60+(k*97%250),22)}}else{const e=back(u,1.15,.3);x.save();x.translate(400,235);x.scale(e,e);x.strokeStyle='#5fffa8';x.lineWidth=58;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-125,5);x.lineTo(-35,95);x.lineTo(140,-105);x.stroke();x.restore();x.fillStyle='#d8ffe8';x.textAlign='center';x.font='700 118px U';x.fillText('COMPRADO',400,470)}x.fillStyle='rgba(0,0,0,.2)';for(let y=0;y<600;y+=6)x.fillRect(0,y,800,2);ct.needsUpdate=true}
// NO gigante
const NO=new T.Group();{const m=M('#ff2f3f',.22,{clearcoat:1,emissive:new T.Color('#5a0008')}),ex=(p,h)=>{const s=new T.Shape(p.map(a=>new T.Vector2(...a)));if(h)s.holes.push(h);const g=add(new T.ExtrudeGeometry(s,{depth:.45,bevelSize:.06,bevelThickness:.06,bevelSegments:6,curveSegments:48}),m,0,0,-.2,NO);return g};
 ex([[0,0],[.36,0],[.36,.95],[.94,0],[1.3,0],[1.3,1.65],[.94,1.65],[.94,.7],[.36,1.65],[0,1.65]]).position.x=-1.5;const el=(a,b)=>Array.from({length:64},(_,i)=>[.72*0+Math.cos(i/64*6.283)*a,.825+Math.sin(i/64*6.283)*b]);const h=new T.Path(el(.34,.47).map(a=>new T.Vector2(...a)));ex(el(.75,.86),h).position.x=.72;S.add(NO)}
// calendario
const cal=new T.Group(),PGW=2.3,PGH=2.05,pgm=n=>new T.MeshStandardMaterial({roughness:.95,side:2,color:'#a8a4a0',map:cvt(690,615,(x,w,h)=>{const r=n>30;x.fillStyle=r?'#ff3344':'#fffaf0';x.fillRect(0,0,w,h);x.fillStyle=r?'#ffd9dc':'#5a5480';x.textAlign='center';x.textBaseline='middle';x.font='700 84px U';x.fillText('DÍA',345,88);x.fillStyle=r?'#fff':'#1d1836';x.font='700 440px U';x.fillText(n,345,372)})}),PM=Array.from({length:31},(_,i)=>pgm(i+1));
{box(2.6,2.95,.55,M('#3a2f63',.35,{clearcoat:.8}),0,1.5,-.3,.14,cal);box(2.6,.55,.62,M('#ff4d5e',.3,{clearcoat:1}),0,2.72,-.28,.14,cal);for(const x of[-.75,.75]){const r=add(new T.TorusGeometry(.16,.045,14,36),M('#d8dcee',.15,{metalness:1,envMapIntensity:4}),x,2.98,-.02,cal);r.rotation.y=Math.PI/2}S.add(cal)}
const PG=new T.PlaneGeometry(PGW,PGH,16,16);const calP=new T.Mesh(PG,PM[0]);calP.position.set(0,1.33,.0);cal.add(calP);const FL=Array.from({length:14},()=>{const m=new T.Mesh(PG,PM[0]);m.castShadow=true;cal.add(m);return m});
const calT=n=>n<=1?13.35:13.62+(n-2)*.058; // instante en que aparece el día n (30 → 15.22)

// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('agenda.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}

const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());
const SUB=[[0,1.62,'Este hombre ganó tres millones'],[1.62,2.8,'¡y no cobró nada!',1],[2.8,4.5,'Y no te esperas el porqué.'],[4.6,6.2,'Había perdido el boleto.'],[6.35,8.65,'Pero un ordenador demostró que lo compró.'],[8.9,10.3,'Y aun así…',1],[10.35,11.9,'le dijeron que no.'],[12.1,13.25,'¿Por qué?',1],[13.4,15.6,'Tenía 30 días para avisar.'],[15.9,17.3,'Y no lo sabía.',1],[17.5,19.5,'¿Y a ti qué fecha se te está pasando?'],[19.6,20.65,'¡Apúntala!',1]];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const put=(o,p,sc,s,rot,f,L,gr,t)=>{vis(o,true);o.set(p,[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],rot,f,L,gr,t)};
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<2.8?'A':t<4.5?'B':t<6.25?'C':t<8.7?'D':t<11.95?'E':t<17.35?'F':'G';
 // cámara
 let cx=0,cy=.8,cz=14.7,dy=1.15;if(Q=='A'){const k=sm(t,.9,1.9);cz=mix(12.6,14.7,k);cy=mix(.95,.8,k)}if(Q=='B'){const e=1-Math.pow(1-(t-2.8)/1.7,2.2);cx=1.2;cy=.52;cz=mix(8.3,7.5,e);dy=.98}if(Q=='C')cz=14.2-(t-4.5)*.3;if(Q=='D')cz=14.6-sm(t,7.4,7.8)*.7;if(Q=='E')cz=mix(14.9,13.8,sm(t,8.7,11));if(Q=='F')cz=mix(14.7,13.2,sm(t,12,15.3));if(Q=='G'){const f=sm(t,19.4,20.1);cz=mix(11.6,20,f);cy=mix(.8,2.5,f);dy=mix(1.15,.4,f)}
 const sk=[[2.05,.07],[7.5,.05],[11.15,.17],[15.72,.13]].reduce((s,[a,k])=>s+(t>a?Math.exp(-(t-a)*7)*k:0),0);
 cam.position.set(cx+Math.sin(t*.5)*.08+Math.sin(t*91)*sk,cy+dy+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(-cx*.35,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 // panel
 pg.visible='ABCE'.includes(Q);pg.position.set(0,3.42,-1.25);let c='#ffb22e';
 if(Q=='A'){t<2.0?panel(['3.011.065','LIBRAS'],Math.floor(t*9)%2&&t<1.1?'#fff':c,{gap:4}):t<2.3?panel(['3.011.065','LIBRAS'],'#ff4d3a',{gap:4,noise:.5+(t-2)*4}):panel(['0'],c='#ff4d3a',{sc:2})}
 if(Q=='B')panel(['¿POR','QUÉ?'],c='#cfd6ff',{gap:4});if(Q=='C')panel(['¿BOLETO?'],Math.floor(t*4)%2?c:'#7a5010');if(Q=='E')t<11.15?panel(['¿COBRA?'],c='#5ff0a0'):panel(['0','LIBRAS'],c='#ff4d3a',{gap:4});
 pgl.color.set(c);pgl.position.set(.6,2.6,.2);pgl.intensity=pg.visible?6:0;
 // premio
 const A=Q=='A';rack.visible=A;rack.position.set(0,0,2.15);balls.forEach((b,i)=>{b.visible=A;const L=[-.3,-.1,.16,.36,.56,.76][i],q=t-L,x=-1.58+i*.632;let y=.46;if(q<0)y=.46+(-q)*7.5+0;else if(q<.36)y=.46+Math.max(0,2*q-5.6*q*q);b.position.set(x,y,2.15);b.rotation.set(q<0?q*9:0,0,q<0?q*3:Math.sin(q*14)*.12*Math.exp(-q*5))});
 rain2(t+.7,t-2.02,A);papers(t-4.35,Q=='C');
 pcG.visible=Q=='D';pcG.scale.setScalar(.92);pcG.position.set(-.62,0,-.5);pcG.rotation.y=.1;pcl.intensity=Q=='D'?(t>7.5?14:5):0;if(Q=='D')crt(t-6.35);
 NO.visible=Q=='E'&&t>10.8;NO.scale.setScalar(.86);NO.position.set(-.72,t<11.15?Math.max(0,(11.15-t)*20):Math.max(0,hop(t,11.15,.16,.12)),.55);NO.rotation.set(0,.12,t>11.15?-.03:0);
 // calendario
 const F=Q=='F';cal.visible=F;if(F){cal.position.set(-.62,hop(t,15.72,.25,.18),0);cal.rotation.set(0,.14,Math.sin(t*60)*.02*(t>13.7&&t<15.3||t>15.72&&t<16.1));let n=1;while(n<30&&t>=calT(n+1))n++;if(t>15.72)n=31;calP.material=PM[n-1];FL.forEach(m=>m.visible=false);for(let k=2;k<=31;k++){const a=k==31?15.72:calT(k),q=t-a;if(q<0||q>.7)continue;const m=FL[k%14],s=k%4?1:-1;m.visible=k%2==0||k>28;m.material=PM[k-2];m.position.set(s*q*3.4+Math.sin(k*2.4)*q,1.33+q*6.5-q*q*1.5,.05+q*1.6);m.rotation.set(-q*3.4,s*q*2.2,s*q*2.4);m.scale.setScalar(1-q*.9)}}
 // ganador
 const W1='ACDE'.includes(Q)||F&&t>15.55;vis(Wi,false);if(W1){const wi=(x,y,z,sc,s,rot,f,gr=0,L=1.05)=>put(Wi,[x,y+sc*s,z],sc,s,rot,f,L,gr,t+50);
  if(A){const j=t<1.95?Math.abs(Math.sin(t*6.6+.9))*.5:0,b=t>2.02;wi(-1.18,j,0,.92,1+hit(t,2.02,-.2),[0,.1,b?0:Math.sin(t*6.6)*.12],b?{m:'n',open:1.15,talk:.75,smile:-1}:{m:'happy',talk:.45+.3*Math.sin(t*13)},b?sm(t,2.1,2.7)*.75:0)}
  if(Q=='C')wi(-.75,.02+Math.abs(Math.sin(t*9))*.1,.15,1,1+Math.sin(t*18)*.03,[.14,Math.sin(t*7)*.45,Math.sin(t*9)*.09],{m:'n',lx:Math.sin(t*7)*2,ly:1.4,smile:-1.1,open:1.1});
  if(Q=='D'){const b=t>7.55;wi(1.36,b?Math.abs(Math.sin((t-7.55)*8))*.6:0,.95,.72,1,[0,b?-.05:-.45,b?Math.sin((t-7.55)*8)*.16:0],b?{m:'happy',talk:.6}:{m:'n',lx:-1.6,ly:-1,smile:-.2,open:blink(t,.3)})}
  if(Q=='E'){const b=t>11.15;wi(1.42,b?hop(t,11.15,.35,.5):hop(t,9.0,.35,.25)+hop(t,9.4,.35,.25),0,.92,1+hit(t,11.5,-.25),[b?.12:0,b?-.12:-.05,Math.sin(t*2)*.03],b?{m:'sad',smile:-1.3,open:.8,lx:-.6}:{m:t<10.35?'happy':'n',smile:t<10.35?1.2:.3,ly:-1.2,open:1.1},sm(t,11.3,11.8)*.85,b?.85:1.05)}
  if(F){const k=back(t,15.55,.4);wi(mix(-3.6,-1.18,k),hop(t,15.55,.4,.4),2.1,.56,1+hit(t,15.95,-.15),[.05,.2,Math.sin(t*2)*.04],{m:'sad',smile:-1.2,lx:1,ly:-1.2,open:.9},.7,.95)}}
 // presentador
 {let p=[1.38,0,0],sc=.88,ry=-.12,rx=0,rz=Math.sin(t*2.3)*.035,s=1+ax*.05,f={m:'n',open:blink(t,.9),smile:1.1,talk:ax,wide:1.25},on=1;
 if(A){p[1]=hop(t,.05,.5,.35);if(t>1.62)f.m=t<2.05?'happy':'n',f.wide=1.5;f.lx=t<1.5?-1.2:0}
 if(Q=='B'){const u=(t-2.8)/1.7,e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.7,.77)*(1-sm(u,.94,1));f={m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5};p=[mix(1.3,1.2,e),.1,mix(.2,1.35,e)];ry=-.05;rx=.1*e;rz=mix(-.02,.13,e)+Math.sin(t*5)*.02;sc=.92}
 if(Q=='C'){p=[1.62,0,-.3];sc=.7;f.lx=-1.4;f.smile=-.3;ry=-.3}
 if(Q=='D'){p=[-1.1,2.5,-.75];sc=.46;f.m=t>7.55?'happy':'n';p[1]+=t>7.55?Math.abs(Math.sin((t-7.55)*8))*.22:0;f.lx=t<7.5?1:0}
 if(Q=='E'){on=t<10.95;const k=sm(t,10.55,10.95);p=[-1.15-k*3.2,hop(t,10.55,.4,.5),0];sc=.86;ry=.1;f.smile=t>9.6?-.6:.9;f.lx=t>10.4?0:1;f.wide=.9}
 if(F){const k=back(t,11.95,.35);p=[mix(3.6,1.5,k),0,.75];sc=.7;ry=-.18;f.smile=-.2;f.wide=.75;f.lx=t<12.75?0:-1.7;f.ly=t<12.75?0:-.8;rz=t<13.3?.14:rz;if(t>15.6){f.lx=-.6;f.smile=-.9;f.ly=0}}
 if(Q=='G'){const go=sm(t,19.55,20.25),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.82,back(t,19.45,.7)),ty=2.82+h/2+.12;ph.visible=t>19.4;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(t,19.45,20.2));sc=mix(1.02,.5,go);p=[mix(0,.62,go),mix(0,ty-.02,go)+Math.sin(go*Math.PI)*.9,mix(0,.3,go)+Math.sin(go*Math.PI)*.9];ry=0;rz=mix(rz,-.1,go);s*=1+hit(t,20.27,-.25);if(t<18.4){rx=.06;f.lx=0}if(t>19.55)f.m='happy';if(t>20.9&&t<21.25)f={m:'n',smile:1.3,wink:1}}else ph.visible=false;
 vis(Pr,false);if(on){put(Pr,[p[0],p[1]+sc*s,p[2]],sc,s,[rx,ry,rz],f,1.08,0,t+20);if(Q=='D'||Q=='G'&&t>19.6)Pr.rf.visible=false}}
 // textos
 const te=$('t');if(Q!='G'){te.textContent=Q=='B'?'':'Historia real · Reino Unido, 2001';te.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95'}else{te.textContent='Moke';te.style.cssText=`font-size:120px;top:180px;opacity:${sm(t,20.1,20.35)}`}
 const s=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>20.65,lo=t>19.45;se.textContent=end?'Ponle nota a tu día.':s?s[2]:'';se.style.top=lo?'1440px':'1335px';se.style.fontSize=end?'62px':s&&s[3]?'98px':'74px';se.style.transform=s&&t>.3?`scale(${.84+.16*back(t,s[0]-.03,.2)})`:'';$('k').textContent='';
 comp.render()};
window.ready=1;

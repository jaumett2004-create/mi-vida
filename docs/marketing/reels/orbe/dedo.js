import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const W=1080,H=1920,$=i=>document.getElementById(i);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const back=(t,a,d)=>{const x=cl((t-a)/d);return x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const amp=await(await fetch('amp2.json')).json();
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
 void main(){vec3 m=normalize(N),v=normalize(P);float nv=min(1.,abs(dot(m,v))),f=max(0.,1.-nv);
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

const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']),Co=orb(['#ff5fae','#ffb07a','#b04dff','#ff9ad0']),Ho=orb(['#2f7a86','#8fd0c0','#24406e','#a8d8e8']);
const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};
{const m=M('#2a1a3a',.3,{clearcoat:.8});for(const s of[-1,1]){const e=add(new T.TorusGeometry(.27,.035,14,44),m,s*.33,.13,.97,Co.g);e.rotation.y=s*.22}const b=add(new T.CylinderGeometry(.025,.025,.14,10),m,0,.16,1.03,Co.g);b.rotation.z=Math.PI/2}
// panel de puntos
const F5={A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141413E',E:'7F49494941',H:'7F0808087F',I:'00417F4100',K:'7F08142241',L:'7F40404040',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',Z:'6151494543',0:'3E4141413E',2:'4261514946',4:'1814127F10',6:'3C4A494930','É':'7C54565545','¿':'3048454020','?':'0201510906','€':'143E555541',' ':'0000000000'},NW={'.':'6060',',':'5030'};
const PW=48,PH=26,pc=document.createElement('canvas');pc.width=PW*22;pc.height=PH*22;const px=pc.getContext('2d'),pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
const cols=s=>[...s].flatMap(c=>{const h=NW[c]||F5[c];return[...h.match(/../g).map(q=>parseInt(q,16)),0]});
function panel(lines,col,o={}){const g=Array.from({length:PH},()=>Array(PW).fill(0)),sc=o.sc||1;const H1=7*sc,gap=o.gap??3,y0=Math.floor((PH-lines.length*H1-(lines.length-1)*gap)/2);lines.forEach((s,k)=>{const c=cols(s);c.pop();const x0=Math.floor((PW-c.length*sc)/2)+(o.dx||0);c.forEach((v,i)=>{for(let r=0;r<7;r++)if(v>>r&1)for(let a=0;a<sc;a++)for(let b=0;b<sc;b++){const X=x0+i*sc+a,Y=y0+k*(H1+gap)+r*sc+b;if(X>=0&&X<PW&&Y>=0&&Y<PH)g[Y][X]=1}})});
 if(o.check){const P=[[13,13],[20,20],[35,5]];for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)for(let i=0;i<2;i++){const[a,b]=P[i],[c,d]=P[i+1],t=cl(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,i?o.check:1);if(Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<2)g[y][x]=1}}
 px.fillStyle='#07070d';px.fillRect(0,0,pc.width,pc.height);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){let v=g[y][x];if(o.noise&&(Math.abs(Math.sin(x*12.9+y*78.2+o.noise*31)*43758.5)%1)<o.noise*.35)v=1-v;px.fillStyle=v?(o.inv?'#fff':col):'#191a26';px.beginPath();px.arc(x*22+11,y*22+11,v?9.4:5,0,7);px.fill()}pt.needsUpdate=true}
const pg=new T.Group();{box(4.5,2.52,.22,M('#1b1c28',.35,{metalness:.6}),0,0,-.13,.12,pg);const s=new T.Mesh(new T.PlaneGeometry(4.26,4.26*PH/PW),new T.MeshBasicMaterial({map:pt,color:new T.Color(1.25,1.25,1.25)}));pg.add(s);for(const s of[-1,1])box(.05,6,.05,M('#2a2c38',.4,{metalness:.8}),s*1.7,4.2,-.13,.01,pg);S.add(pg)}
const pgl=pl('#ffb040',12,0,3.1,.6,6,S);
// teclas
const gl=(s,c)=>{const v=document.createElement('canvas');v.width=v.height=256;const x=v.getContext('2d');x.font=`700 ${s.length>1?130:210}px U`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,128,136);const t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));
function mkKey(s,c,ink){const g=new T.Group(),k=new T.Group();box(1.95,.34,1.95,M('#20212e',.45,{clearcoat:.4}),0,.17,0,.12,g);box(1.55,.95,1.55,M(c,.38,{clearcoat:.7,clearcoatRoughness:.3}),0,0,0,.2,k);const m=new T.MeshStandardMaterial({map:gl(s,ink),transparent:true,roughness:.6});const f=new T.Mesh(new T.PlaneGeometry(.95,.95),m);f.position.set(0,-.02,.782);k.add(f);g.add(k);g.rotation.x=.12;S.add(g);g.set=p=>k.position.y=.98-.3*p;g.top=p=>1.44-.3*p;return g}
const K2=mkKey('2','#f4ecdf','#2a2440');K2.position.set(-.75,0,0);const KO=mkKey('OK','#3fd68a','#083a22');KO.position.set(.3,0,0);
// mano y brazo
const hand=new T.Group(),arm=new T.Group();{const sk=M('#f2b08a',.5,{sheen:.6,sheenColor:new T.Color('#ff9a7a'),clearcoat:.12}),wh=M('#f7f5ff',.75),sl=M('#2f4fa8',.85,{sheen:.8,sheenColor:new T.Color('#8fb0ff')});
 const tb=(p,r,m,g)=>{const c=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)));add(new T.TubeGeometry(c,48,r,24),m,0,0,0,g);for(const e of[p[0],p[p.length-1]])add(new T.SphereGeometry(r,24,18),m,...e,g)};
 tb([[0,.17,.12],[-.04,.55,.12],[-.2,.95,.1],[-.55,1.25,.05]],.17,sk,hand);const nail=add(new T.SphereGeometry(.12,24,16),M('#ffe0d2',.2,{clearcoat:1}),.115,.24,.17,hand);nail.scale.set(.5,1.15,.8);
 const pa=add(new T.SphereGeometry(.46,48,32),sk,-.68,1.3,-.1,hand);pa.scale.set(1.08,.78,1);
 [[-.02,.0],[-.28,.03],[-.5,.08]].forEach(([z,d])=>tb([[-.5,1.3,z],[-.22+d,1.12,z],[-.2+d,.85,z],[-.42+d,.8,z]],.155,sk,hand));tb([[-.85,1.2,.28],[-.62,1.0,.42],[-.35,.9,.36]],.15,sk,hand);
 const cu=add(new T.CylinderGeometry(.36,.4,.3,40),wh,-1.2,1.47,-.08,hand);cu.rotation.z=1.2;S.add(hand);
 tb([[-1.3,1.51,-.08],[-1.9,1.68,-.1],[-2.55,1.45,-.15],[-3.05,.95,-.2]],.34,sl,hand)}
// monedas
const NC=120,cg=new T.LatheGeometry([[0,-.022],[.13,-.022],[.145,-.034],[.18,-.034],[.19,-.02],[.19,.02],[.18,.034],[.145,.034],[.13,.022],[0,.022]].map(a=>new T.Vector2(...a)),40),coins=new T.InstancedMesh(cg,M('#ffc23a',.24,{metalness:1,envMapIntensity:4,emissive:new T.Color('#5a2c00')}),NC);coins.castShadow=true;coins.frustumCulled=false;S.add(coins);
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const CO=Array.from({length:NC},(_,i)=>{let x,z;do{x=-3+rn()*6;z=-1.7+rn()*4.4}while(Math.abs(x+.75)<1.15&&Math.abs(z)<1.2||Math.hypot(x-1.3,z)<.75);return{x,z,d:-.75+2.9*Math.pow(i/NC,1.15),a:rn()*7,w:5+rn()*9,h:.035+.05*(i%3)}});const O3=new T.Object3D();
function rain(u,on){coins.visible=on;if(!on)return;CO.forEach((c,i)=>{const q=u-c.d,T0=.98;let y=9,rx=0;if(q>0&&q<T0){y=7.4-7.67*q*q;rx=c.w*q}else if(q>=T0){const b=q-T0;y=c.h+(b<.34?Math.max(0,2.2*b-6.5*b*b):0);rx=c.w*T0+(Math.PI*Math.round(c.w*T0/Math.PI)-c.w*T0)*cl(b/.34)}O3.position.set(c.x,y,c.z);O3.rotation.set(rx,c.a,0);O3.updateMatrix();coins.setMatrixAt(i,O3.matrix)});coins.instanceMatrix.needsUpdate=true}
// doses que se salen del panel y zetas
const fly=[],zz=[];{const mt=(s,c)=>new T.MeshBasicMaterial({map:gl(s,c),transparent:true,depthWrite:false});const a=mt('2','#ffcf5a'),b=mt('Z','#d9ccff');for(let i=0;i<22;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),a.clone());S.add(m);fly.push({m,x:-2.1+rn()*4.2,vx:(rn()-.5)*3,y:2.5+rn()*1.6,d:i*.055,r:(rn()-.5)*2})}for(let i=0;i<4;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),b.clone());S.add(m);zz.push(m)}}
const bub=add(new T.SphereGeometry(1,40,28),M('#cfe6ff',.03,{transparent:true,opacity:.42,clearcoat:1,envMapIntensity:4}),0,0,0,S);
const mug=new T.Group();{const m=M('#ff7a5c',.35,{clearcoat:.8});add(new T.CylinderGeometry(.3,.27,.62,44,1,false),m,0,.31,0,mug);const h=add(new T.TorusGeometry(.17,.05,14,30),m,-.33,.33,0,mug);add(new T.CylinderGeometry(.25,.25,.01,40),M('#3a1c10',.2),0,.622,0,mug);S.add(mug)}

// móvil con la pantalla real
const ph=new T.Group();{const im=await new T.TextureLoader().loadAsync('hoy2.png');im.colorSpace=T.SRGBColorSpace;im.anisotropy=8;const w=2.5,h=w*1385/640,rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const e=new T.Mesh(new T.ExtrudeGeometry(rr(w+.16,h+.16,.36),{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:24}),M('#3a3c4c',.25,{metalness:.9}));e.position.z=-.23;e.castShadow=true;ph.add(e);const g=new T.ShapeGeometry(rr(w,h,.3),24),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const s=new T.Mesh(g,new T.MeshBasicMaterial({map:im}));s.position.z=.02;ph.add(s);ph.userData={w,h};S.add(ph)}
const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);bvec3 m=bvec3(c.r>=0.&&c.r<60.,c.g>=0.&&c.g<60.,c.b>=0.&&c.b<60.);if(!(m.x&&m.y&&m.z)){c=vec4(0.);float n=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec4 q=texture2D(tDiffuse,v+vec2(float(i),float(j))*vec2(1./1080.,1./1920.)*2.);if(q.r>=0.&&q.r<60.&&q.g>=0.&&q.g<60.&&q.b>=0.&&q.b<60.){c+=q;n+=1.;}}c/=max(n,1.);}gl_FragColor=vec4(c.rgb,1.);}'}));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.3,.75,.92));comp.addPass(new OutputPass());

const SUB=[[0,.93,'Este dedo movió'],[.93,2.88,'¡222 millones!',1],[2.9,3.93,'Y solo tenía que enviar'],[3.93,5.2,'62 euros.',1],[5.3,6.42,'Pulsó el 2…'],[6.42,7.68,'y no lo soltó.'],[7.95,9.24,'Su compañera lo revisó.'],[9.24,10.2,'¡Aceptar!',1],[10.25,11.28,'Y la despidieron.'],[11.28,12.5,'¡A ella!',1],[12.6,15.2,'¿Pero por qué no soltó la tecla?'],[15.8,17.6,'Se había dormido.'],[18,18.75,'Duerme.',1],[18.75,20.1,'También cuenta para tu nota.']];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k;const blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1};
const D2=['2€','22€','222€','2.222€'],FULL=['222.222.','222,22€'];
const INS=await(await fetch('ins.json')).json();
window.render=(t,q=-1)=>{const I=q>=0,u=I?q/INS.n:0;if(I)t=2.86;const ax=I?INS.x[q]:amp.x[Math.min(amp.x.length-1,Math.round(t*30))];const A=t<7.7||t>=12.5&&t<17.65,B=t>=7.7&&t<12.5,E=t>=17.65;
 // cámara
 const pan=sm(t,14.0,15.75);let cx,cz,cy=.8;if(t<7.7){const k=sm(t,.25,2.3);cx=mix(-.62,0,k);cz=mix(10.2,14.9,k)-sm(t,5.3,7.7)*1.1;cy=mix(1.05,.8,k)}else if(B){cx=0;cz=14.9-(t-7.7)*.16}else if(A){cx=-3.25*pan;cz=mix(14.3,13.7,pan)}else{const f=sm(t,18.75,19.5);cx=0;cz=mix(12.4,17.3,f);cy=mix(.8,2.42,f)}
 const sk=[[.02,.11],[9.28,.1],[10.3,.06]].reduce((s,[a,k])=>s+(t>a?Math.exp(-(t-a)*7)*k:0),0)+(t>6.4&&t<7.7?.022*(t-6.4):0);
 cam.position.set(cx+Math.sin(t*.5)*.08+Math.sin(t*91)*sk,cy+1.15-(E?.8*sm(t,18.75,19.5):0)+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 if(I){const e=1-Math.pow(1-u,2.2);cam.position.set(1.2,1.5,mix(8.3,7.5,e));cam.lookAt(1.2,.52,0);cx=1.2}
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(-cx*.35,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 key.position.x=-4.5+cx;key.target.position.x=cx;desk.position.x=0;
 // panel
 pg.visible=!E;pg.position.set(cx,t<7.7?mix(3.12,3.42,sm(t,.25,2.3)):3.42,-1.25);pgl.position.set(cx+.6,2.6,.2);let pcol='#ffb22e';
 if(t<2.95){const n=Math.floor(t/.09);n<4?panel([D2[n]],pcol,{sc:2}):panel(FULL,t<1.3&&n%2?'#fff':pcol,{gap:4})}
 else if(t<5.3){pcol='#5ff0a0';panel(['62,40€'],pcol,{dx:8,noise:t<3.2?(3.2-t)*4:0})}
 else if(t<7.7){const n=Math.floor((t-5.45)/.3);pcol=n<4?'#ffb22e':'#ff4d3a';t<5.45?panel(['62,40€'],'#5ff0a0',{dx:8,noise:.6}):n<4?panel([D2[Math.max(0,n)]],pcol,{sc:2}):panel(FULL,Math.floor(t*12)%2?'#fff':pcol,{gap:4})}
 else if(t<9.27){panel(['¿TODO','OK?'],pcol,{gap:4})}
 else if(t<10.3){pcol='#5ff0a0';panel([],pcol,{check:Math.max(.02,sm(t,9.27,9.5))})}
 else if(t<12.5){pcol='#ff4d3a';panel(['A LA','CALLE'],Math.floor(t*5)%2&&t<11.3?'#7a2018':pcol,{gap:4})}
 else if(t<15.75){pcol='#cfd6ff';panel(['¿POR','QUÉ?'],pcol,{gap:4})}
 else if(!E){pcol='#b9a4ff';panel([['Z','ZZ','ZZZ'][Math.floor((t-15.75)/.4)%3]],pcol,{sc:2})}
 pgl.color.set(pcol);pgl.intensity=E?0:mix(6,1.5,pan);
 // tecla, mano y brazo
 K2.visible=hand.visible=A;let p=t<5.3?1-sm(t,3.3,3.6)+0:t<12.5?sm(t,5.62,5.7):1;if(t<.06)p=.4+t*10;K2.set(p);{const lift=t<5.65&&t>3.3?sm(t,3.3,3.6)*(1-sm(t,5.5,5.68))*.5:0;const br=t>12.5?Math.sin(t*2.6)*.012:0;hand.position.set(-.75,K2.top(p)+lift+br+.02,.02);hand.rotation.z=lift*.12+(t<.06?.06:0)}
 rain(t<2.95?t+.25:t<3.95?3.2-(t-2.95)*3.4:t-6.35,(t<3.95)||(t>6.35&&t<7.7));
 fly.forEach((f,i)=>{const q=t-6.55-f.d;f.m.visible=q>0&&q<.95&&t<7.7;if(f.m.visible){const e=q/.95;f.m.position.set(f.x+f.vx*q,f.y+1.4*q-3.2*q*q,-1+e*e*7);f.m.scale.setScalar(.35+e*.75);f.m.rotation.z=f.r*q;f.m.material.opacity=cl((1-e)*4)}});
 // presentador
 {let x=1.32,y=1,z=0,sc=.92,ry=-.12,rx=0,rz=Math.sin(t*2.3)*.035,s=1+ax*.05+hit(t,.05,-.18),f={m:'n',open:blink(t,.9),smile:1.1,talk:ax,wide:1.25},L=1.08;
 if(t<.06)y+=.0;y+=Math.max(0,Math.sin(cl((t-.1)/.55)*Math.PI))*.5*(t<.65);
 if(t<2.9){f.lx=t<.95?-1.6:0;ry=t<.95?-.35:-.1;if(t>1.7)f.m='happy'}else if(t<5.3){f.m=t>4?'happy':'n';y+=t>3.9&&t<4.4?Math.sin((t-3.9)*6.28)*.3:0}else if(t<7.7){f.lx=t>6.4?-1.8:-1;f.ly=t>6.6?-2.2:0;ry=-.35;f.smile=-.4;f.wide=1.5;x+=t>6.5?Math.sin(t*50)*.012:0}
 if(B){x=1.72;z=-1.1;sc=.78;ry=-.3;f.lx=-1.5;if(t>10.25){f.smile=-1;f.ly=0;f.m=t>11.25?'angry':'n';ry=-.05;f.lx=0}}
 if(t>=12.5&&A){ry=-.1;f.lx=t>13.6?-1.8:0;const k=sm(t,14.5,15.6);x=mix(1.32,-1.72,k);z=mix(0,1.75,k);sc=mix(.92,.62,k);y+=Math.abs(Math.sin(k*Math.PI*3))*.35;rz-=k*0-(1-sm(t,14.5,15.6))*0;if(k>.9){f.lx=-1.4;f.smile=.9;f.open=.8;ry=-.35;f.wide=.7}if(t>17)f.m='happy'}
 if(I){const e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.66,.74)*(1-sm(u,.93,1));f={m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5,open:1,lx:0};x=mix(1.3,1.2,e);z=mix(.2,1.35,e);y=1;ry=-.05;rx=.1*e;rz=mix(-.02,.13,e)+Math.sin(q*.16)*.02;s=1+ax*.05-.1*Math.sin(cl(u*5)*Math.PI)}
 y=(y-1)+sc*s;
 if(E){const go=sm(t,18.85,19.65),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.72,back(t,18.75,.75));ph.visible=t>18.7;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(t,18.75,19.6));const ty=2.72+h/2-398/1385*h,tr=192/640*w;x=0;z=0;sc=1.05;y=sc*s;ry=0;f.m=t<18.75?'happy':'n';if(t>19.3){f.num='80';f.noise=t<19.5?1-(t-19.3)/.2:0;f.open=blink(t,2)}x=0;y=mix(y,ty,go)+Math.sin(go*Math.PI)*.8;z=mix(0,.5,go)+Math.sin(go*Math.PI)*.9;sc=mix(sc,tr,go)*(1+hit(t,19.65,.12));const fl=mix(1,.22,sm(t,19.4,19.8));Pr.set([x,y,z],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[0,Math.sin(t*1.3)*.05*(1-go),rz*(1-go)],f,1.08,0,t+20);vis(Pr,true);Pr.rf.visible=t<19}
 else{ph.visible=false;vis(Pr,true);Pr.set([x,y,z],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],[rx,ry,rz],f,L,0,t+20+(I?q/30:0))}}
 // compañera
 vis(Co,B);KO.visible=B;if(B){const j=cl((t-8.75)/.52),j2=cl((t-9.45)/.45),sc=.88;let x=mix(-1.4,.3,j),y=sc+Math.sin(j*Math.PI)*1.5;const pr=t>9.27&&t<9.5?1:sm(t,9.24,9.27)*(1-sm(t,9.45,9.6));if(j>=1){y=KO.top(pr)+sc-.05}else if(j>.6)y=Math.max(y,mix(sc+Math.sin(.6*Math.PI)*1.5,KO.top(0)+sc,(j-.6)/.4));if(j2>0){x=mix(.3,-1.25,j2);y=mix(KO.top(0)+sc,sc,j2*j2)+Math.sin(j2*Math.PI)*.7}KO.set(pr);const gr=sm(t,10.3,10.9),s=1+hit(t,9.27,-.3)+hit(t,9.9,-.18)+hit(t,10.3,-.22);if(t>11.25)y+=Math.abs(Math.sin((t-11.25)*9))*.12*(1-sm(t,11.6,12));
 const f=t<8.75?{m:'n',open:blink(t,.4),lx:1.6+Math.sin(t*3),ly:-1.4,smile:.4}:t<10.3?{m:'happy',smile:1.3}:{m:'sad',open:t<10.7?1.1:.7,smile:-1.3,talk:t<10.75?.75:0};vis(Co,true);Co.set([x,y,.15],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],[gr*.1,t<8.75?.18:.1,Math.sin(t*2)*.04-j*(1-j)*.8],f,mix(1.05,.72,gr),gr*.8,t+40)}else KO.visible=false;
 // el hombre dormido
 const M1=t>13.6&&A;vis(Ho,M1);mug.visible=M1;mug.position.set(-5.1,0,1.5);bub.visible=M1;zz.forEach(z=>z.visible=M1);if(M1){const br=Math.sin(t*2.6),s=1+br*.035,sc=1.12;Ho.set([-4.1,sc*s*.97,-.1],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],[.12,.12,.3],{m:'sleep',smile:.2,talk:.3+.16*br},.9,0,t+60);const b=.17+.13*(br*.5+.5);bub.scale.setScalar(b);bub.position.set(-3.72+b*.5,.72+b*.3,1.12);zz.forEach((z,i)=>{const q=((t*.55+i/4)%1);z.position.set(-3.5+q*.9+Math.sin(q*7)*.12,1.9+q*1.7,.75);z.scale.setScalar(.45+q*.75);z.rotation.z=-.2+Math.sin(q*5)*.2;z.material.opacity=Math.sin(q*Math.PI)})}
 // textos
 const te=$('t');if(t<17.65){te.textContent=I?'':'Historia real · Alemania, 2012';te.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95'}else{te.textContent='Moke';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,19.4,19.65)}`}
 const s=I?[0,9,'Y no te esperas el porqué.']:SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>20.15;se.textContent=end?'Ponle nota a tu día.':s?s[2]:'';se.style.top=end||t>19?'1440px':'1335px';se.style.fontSize=end||t>19?'62px':s&&s[3]?'98px':'74px';se.style.transform=s&&t>.3?`scale(${.84+.16*(I?back(q/30,-.03,.2):back(t,s[0]-.03,.2))})`:'';
 const k=$('k');k.innerHTML=t>10.25&&t<12.5?'El banco lo pilló a tiempo<br>y un juez la readmitió.':'';k.style.top='1462px';k.style.fontSize='42px';k.style.color='#fff';
 comp.render()};
window.ready=1;

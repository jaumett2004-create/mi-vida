import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
await document.fonts.load('700 96px U');
const W=1080,H=1920,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const back=(t,a,d)=>{const x=cl((t-a)/d);return x>=1?1:1+2.2*(x-1)**3+1.2*(x-1)**2},hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5453;return s-Math.floor(s)},spr=(t,a,k=1)=>t<a?0:k*Math.exp(-(t-a)*7)*Math.cos((t-a)*20);
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;w.append(R.domElement);
const S=new T.Scene();S.background=new T.Color('#030308');S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.22;S.fog=new T.Fog('#030308',17,40);
const cam=new T.PerspectiveCamera(33,W/H,.1,90);
const M=(c,r=.5,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o}),glow=(c,i)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)});
const mk=(g,m,p=S)=>{const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;p.add(e);return e};
const key=new T.SpotLight('#ffe6cf',420,40,.62,.75,1.7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=8;key.shadow.bias=-.0005;S.add(key,key.target);
const pl=(c,i,d)=>{const l=new T.PointLight(c,i,d,1.7);S.add(l);return l};const rA=pl('#6a7dff',90,22),rB=pl('#ff5a8a',60,20),bL=pl('#ffb347',14,8);
const GOLD='#ffb938',GREY='#7d8496';
// --- textura de publicaciones
const post=i=>{const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d'),P=[['#3a5bff','#a05cff'],['#ff5a8a','#ff9a5c'],['#12b5a6','#3a8bff'],['#7a4bff','#ff6ac1'],['#ff7a3a','#ffd05c'],['#2a7bff','#38e0c0']][i],g=x.createLinearGradient(0,0,512,320);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);x.fillStyle=g;x.fillRect(0,0,512,320);
 x.fillStyle='#ffffff22';x.beginPath();x.arc(390,90,150,0,7);x.fill();x.fillStyle='#fff';if(i%2){x.beginPath();x.moveTo(215,95);x.lineTo(310,155);x.lineTo(215,215);x.fill()}else{x.beginPath();x.arc(225,140,38,0,7);x.arc(287,140,38,0,7);x.fill();x.beginPath();x.moveTo(190,155);x.lineTo(256,230);x.lineTo(322,155);x.fill()}
 x.fillStyle='#ffffffd0';x.beginPath();x.arc(52,272,24,0,7);x.fill();x.fillRect(92,256,190,13);x.fillRect(92,280,120,11);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const CW=2.5,CH=.2,CD=1.65,cg=new RB(CW,CH,CD,4,.09),pg=new T.PlaneGeometry(CW*.93,CD*.9);pg.rotateX(-Math.PI/2);pg.translate(0,CH/2+.004,0);
const NI=170,im=(g,m,n)=>{const e=new T.InstancedMesh(g,m,n);e.castShadow=e.receiveShadow=true;e.frustumCulled=false;S.add(e);return e};
const cards=im(cg,M('#fff',.3,{clearcoat:.6}),NI*6);const pics=[0,1,2,3,4,5].map(i=>im(pg,new T.MeshPhysicalMaterial({map:post(i),roughness:.28,clearcoat:.7,emissive:'#fff',emissiveMap:post(i),emissiveIntensity:.16}),NI));pics.forEach(p=>p.castShadow=false);
const balls=im(new T.SphereGeometry(.17,24,16),M('#fff',.22,{clearcoat:1,metalness:.25}),900);
const BA=mk(new T.SphereGeometry(.27,48,32),glow(GOLD,1.9));BA.castShadow=false;const HAL=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.3,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const trail=[...Array(14)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:HAL,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));S.add(s);return s});
// --- suelo de losetas
const NX=30,NZ=20,TS=.42,tiles=im(new RB(TS*.96,.3,TS*.96,2,.045),M('#fff',.42,{metalness:.5,clearcoat:.25}),NX*NZ);
// --- letras FIN
const LET=new T.Group();S.add(LET);const Lm=M(GOLD,.2,{metalness:.7,clearcoat:1,emissive:'#ff9a1a',emissiveIntensity:.42});
const shp=ps=>{const s=new T.Shape();ps.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new T.ExtrudeGeometry(s,{depth:.36,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4});return g};
const F3=[[[0,0],[.34,0],[.34,.62],[.95,.62],[.95,.93],[.34,.93],[.34,1.29],[1.1,1.29],[1.1,1.6],[0,1.6]],[[0,0],[.36,0],[.36,1.6],[0,1.6]],[[0,0],[.33,0],[.33,1.0],[.86,0],[1.2,0],[1.2,1.6],[.87,1.6],[.87,.6],[.34,1.6],[0,1.6]]].map((p,i)=>{const e=mk(shp(p),Lm,LET);e.userData.x=[-1.75,-.38,.3][i];return e});
// --- lápiz con goma
const PE=new T.Group();S.add(PE);{const y=M('#ffc21f',.35,{clearcoat:.8}),cy=(a,b,h,m,Y,s=6)=>{const e=mk(new T.CylinderGeometry(a,b,h,s),m,PE);e.position.y=Y;return e};cy(.5,.5,.8,M('#ff7f9a',.75),.4,40);cy(.54,.54,.6,M('#cfd6e6',.22,{metalness:1}),1.05,40);for(const q of[.9,1.05,1.2])cy(.57,.57,.05,M('#eef2ff',.2,{metalness:1}),q,40);cy(.52,.52,4.6,y,3.65);cy(.13,.52,.95,M('#eec492',.7),6.42);cy(.015,.13,.26,M('#22222c',.35),7.02,24)}
// --- móvil
const PH=new T.Group();S.add(PH);const pc=document.createElement('canvas');pc.width=540;pc.height=1130;const px=pc.getContext('2d'),pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
mk(new RB(2.6,5.3,.28,6,.13),M('#1a1b24',.22,{metalness:.8,clearcoat:1}),PH);{const e=mk(new T.PlaneGeometry(2.42,5.1),new T.MeshBasicMaterial({map:pt,toneMapped:false}),PH);e.position.z=.146;e.castShadow=false}
const PIM=[0,1,2,3,4,5].map(i=>pics[i].material.map.image);
const screen=(t,hh)=>{const x=px;x.save();x.beginPath();x.roundRect(0,0,540,1130,64);x.clip();x.fillStyle='#0b0c16';x.fillRect(0,0,540,1130);const sc=t<.75?0:Math.pow(Math.max(0,t-.75),2.6)*620;for(let k=0;k<30;k++){const y=250+k*350-sc;if(y<-340||y>1130)continue;x.save();x.beginPath();x.roundRect(28,y,484,322,34);x.clip();x.drawImage(PIM[k%6],28,y,484,322);x.restore()}
 x.fillStyle='#0b0c16f2';x.fillRect(0,0,540,228);x.fillStyle='#fff';x.font='700 150px U';x.textAlign='center';x.fillText(hh,270,178);x.restore();pt.needsUpdate=true};
// --- número gigante de fondo
const nc=document.createElement('canvas');nc.width=1024;nc.height=512;const nx=nc.getContext('2d'),nt=new T.CanvasTexture(nc);nt.colorSpace=T.SRGBColorSpace;const NUM=new T.Mesh(new T.PlaneGeometry(9.4,4.7),new T.MeshBasicMaterial({map:nt,transparent:true,depthWrite:false,fog:false,toneMapped:false}));S.add(NUM);
const num=(s,c)=>{nx.clearRect(0,0,1024,512);nx.font='700 390px U';nx.textAlign='center';nx.fillStyle=c;nx.fillText(s,512,385);nt.needsUpdate=true};
// --- rayas de velocidad y polvo
const LN=im(new T.BoxGeometry(.018,1,.018),new T.MeshBasicMaterial({color:'#8f9dff',transparent:true,opacity:.5}),160);LN.castShadow=LN.receiveShadow=false;const LNc=LN.material;
const DU=im(new RB(.13,.09,.11,1,.03),M('#ff9ab0',.8),130);
const comp=new EffectComposer(R);comp.setSize(W,H);comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.42,.55,.86));comp.addPass(new OutputPass());
// ====== recorrido
const D=new T.Object3D(),col=new T.Color(),cG=new T.Color(GOLD),cS=new T.Color(GREY),cW=new T.Color('#e9ecff');
const set=(m,i,x,y,z,rx=0,ry=0,rz=0,s=1,sy=s,sz=s)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,rz);D.scale.set(s,sy,sz);D.updateMatrix();m.setMatrixAt(i,D.matrix)};
const ST=1.55;
const AN=[[0,0],[5.6,5.6],[8.38,6.72],[8.76,7.1],[10.1,8.45],[10.45,9.04],[11.55,10.42],[11.85,10.75],[12.75,11.3],[13.75,12.36],[14.0,12.62],[18.2,15.75],[18.6,16.4],[19.7,17.3],[20.75,18.2],[21.0,18.36],[22.2,19.46],[24.13,21.5],[24.88,22.3],[25.5,22.95],[30,27.45]];
const pw=(x,a,b)=>{let i=1;while(i<AN.length-1&&x>AN[i][a])i++;const p=AN[i-1],q=AN[i];return p[b]+(q[b]-p[b])*(x-p[a])/(q[a]-p[a])},WT=t=>pw(t,0,1),RT=w=>pw(w,1,0);
// tarjeta k de la columna c
const P0=(c,k)=>c==0?[(k%2?1:-1)*(.85+.25*hs(k,1)),-k*ST,.3*(hs(k,2)-.5)]:null;
const COL=[...Array(46)].map((_,c)=>c==0?[0,0]:[(hs(c,3)-.5)*(9+c*.28),-2.6-c*.26]);
const P=(c,k)=>{if(!c)return P0(0,k);const[a,b]=COL[c];return[a+(k%2?1:-1)*.85,-k*ST-hs(c,9)*ST,b+.4*(hs(k,c)-.5)]};
const hop=(c,s,r)=>{const k=Math.floor(s),f=s-k,a=P(c,k),b=P(c,k+1),h=.95;return[mix(a[0],b[0],f),mix(a[1],b[1],f)+4*h*f*(1-f)+CH/2+r,mix(a[2],b[2],f)]};
// tramos: 1) rebotes 1.95–4.0  2) dorado 5.45–7.1  3) sin fin 12.55–16
const Y1=0,YF1=-17.2,Y2=-24,YG=Y2-8*ST-.1,Y3=YG-3.2;
const s1=t=>{const u=t-2.05;return u<0?0:u*2.0+u*u*.9};                    // paso continuo tramo 1
const s2=t=>cl((t-5.6)/1.12*6.95,0,7.9);
const S3=u=>u*2.2+u*u*.4;                                              // tramo 3
const tau=t=>t<15.75?t-12.62:3.13+.35*(1-Math.exp(-(t-15.75)/.35))*1;    // el tiempo se congela
const YE=(()=>Y3-S3(tau(19))*ST)();const YL=YE-3.1;                                   // línea dorada final
const TE1=3.85,TG=7.1;
const TK0=t=>{let m=0;[8.45,8.75,9.04,9.24,9.44,9.64,9.84,10.04].forEach((x,a)=>{const v=t-x-.08;if(v>0&&v<.19)m=Math.max(m,(.12+a*.05)*4*(v/.19)*(1-v/.19))});return m};
const ballAt=t=>{
 if(t<1.25)return[0,-9e3,0];
 if(t<2.05){const f=(t-1.25)/.8,b=P(0,0);return[mix(0,b[0],f),mix(-.3,Y1+CH/2+.27,f)+4*1.5*f*(1-f),mix(.4,b[2],f)+Math.sin(f*Math.PI)*.8]}
 if(t<TE1){const q=hop(0,s1(t),.27);return[q[0],q[1]+Y1,q[2]]}
 if(t<5.6){const a=hop(0,s1(TE1),.27),f=(t-TE1)/(5.6-TE1),b=[P(0,0)[0],Y2+CH/2+.27,P(0,0)[2]];return[mix(a[0],b[0],sm(f,.1,1)),mix(a[1],b[1],f*(.55+.45*f)),mix(a[2],b[2],f)]}
 if(t<6.72){const q=hop(0,s2(t),.27);return[q[0],q[1]+Y2,q[2]]}
 if(t<TG){const s=s2(6.7199),a=hop(0,s,.27),f=(t-6.72)/(TG-6.72);return[mix(a[0],-.2,f),mix(a[1]+Y2,YG+.42,f)+4*.75*f*(1-f),mix(a[2],1.5,f)]}
 if(t<12.62){const u=t-TG,b=u>1.35&&u<3.32?TK0(t):u<.36?.55*4*(u/.36)*(1-u/.36):u<.6?.17*4*((u-.36)/.24)*(1-(u-.36)/.24):0;const x=mix(-.2,.55,1-Math.exp(-u*1.9)),fall=t>12.36?(t-12.36)**2*9:0,wob=t>11.9&&t<12.4?Math.sin(t*60)*.03:0;return[x+wob,YG+.42+b-fall,1.5]}
 {const T3=tau(t),q=hop(0,S3(T3),.27);const k=sm(T3,0,.35),y=q[1]+Y3;return[mix(.55,q[0],k),mix(Y3+2.7-3.0*T3,y,k),mix(1.5,q[2],k)]}};
const HT=(c,k)=>0;
// caída final de todas las bolas
const land=(p,t,d,yt)=>{const g=19,u=t-19.45-d;if(u<=0)return p;const h=Math.max(.05,p[1]-yt),tf=Math.sqrt(2*h/g);if(u<tf)return[p[0],p[1]-.5*g*u*u,p[2]];const v=u-tf,h1=h*.1,t1=2*Math.sqrt(2*h1/g);if(v<t1)return[p[0],yt+4*h1*(v/t1)*(1-v/t1),p[2]];const w=v-t1,h2=h1*.2,t2=2*Math.sqrt(2*h2/g);return w<t2?[p[0],yt+4*h2*(w/t2)*(1-w/t2),p[2]]:[p[0],yt,p[2]]};
const NB=560,slot=[];for(let r=0;slot.length<NB+40;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))==r)slot.push([i*.43+(j%2?.21:0),j*.4])}
// textos
const WD=[[0,'¿Por'],[0,'qué'],[0,'abres'],[0,'el'],[0,'móvil',1],['|',1.24],[1.28,'un'],[1.44,'minuto…',1],['|',2.24],[2.28,'y'],[2.4,'se'],[2.56,'te'],[2.72,'va'],[2.92,'una'],[3.18,'hora?',1],['|',3.88],[3.92,'Porque'],[4.22,'ya'],[4.35,'no'],[4.43,'se'],[4.55,'acaba'],[4.87,'nunca.',1],['|',5.7],[5.76,'Antes,'],[6.4,'las'],[6.55,'páginas',1],[6.95,'tenían'],[7.3,'un'],[7.43,'final.',1],['|',8.1],[8.13,'Llegabas'],[8.74,'abajo…',1],['|',9.28],[9.32,'y'],[9.43,'parabas.',1],['|',10.28],[10.32,'Hasta'],[10.63,'que,'],[10.98,'en'],['|',12.1],[12.15,'Aza',1],[12.38,'Raskin',1],[12.86,'inventó',1],['|',13.22],[13.27,'que'],[13.42,'se'],[13.55,'cargaran',1],[14.07,'solas.',1],['|',14.83],[14.87,'Ahora'],[15.15,'bajas,',1],[15.88,'y'],[15.99,'bajas,',1],['|',16.78],[16.82,'y'],[17.03,'siempre'],[17.5,'hay'],[17.67,'más.',1],['|',18.35],[18.4,'¿Y'],[18.55,'qué'],[18.75,'dice'],[18.95,'hoy'],[19.15,'su'],[19.27,'inventor?',1],['|',20.78],[20.85,'Que'],[20.95,'se'],[21.07,'arrepiente.',1],['|',22.15],[22.19,'Envíaselo',1],[22.7,'a'],[22.83,'quien'],[23.07,'siempre'],[23.43,'dice:'],['|',24.08],[24.12,'«uno',1],[24.31,'más',1],[24.71,'y',1],[24.87,'ya».',1],['|',25.46]];
const PHs=[];{let a=[];for(const x of WD)if(x[0]=='|'){PHs.push([a[0][0],x[1],a]);a=[]}else a.push(x)}
const te=document.getElementById('t');const txt=t=>{const p=PHs.find(p=>t>=p[0]-.02&&t<p[1]);te.innerHTML=p?p[2].map(x=>{const k=x[0]==0?1:t<x[0]-.03?0:back(t,x[0]-.03,.2);return`<span style="opacity:${cl(k*1.6)};transform:scale(${.7+.3*k});${x[2]?'color:#ffc24a':''}">${x[1]}</span>`}).join(''):'';te.style.fontSize=p&&p[2].length<=4&&p[2].some(x=>x[1].length<9)?'118px':'100px'};
window.WDS=WD;
const mkT=(x,bg,sz)=>{const d=document.createElement('div');d.textContent=x;d.style.cssText=`position:absolute;left:0;top:0;padding:.18em .6em .26em;border-radius:9em;background:${bg};color:#08080f;font:700 ${sz}px/1 U;white-space:nowrap;box-shadow:0 6px 30px #000a;transform-origin:0 50%`;document.body.append(d);return d};
const tU=mkT('tú','#fff',62),tA=mkT('Aza Raskin','#ffd34d',54),v3=new T.Vector3();
const put=(d,x,y,z,dx,dy,k)=>{v3.set(x,y,z).project(cam);const X=cl((v3.x+1)*540+dx,30,1050-d.offsetWidth),Y=(1-v3.y)*960+dy;d.style.opacity=cl(k*1.5);d.style.transform=`translate(${X}px,${Math.max(490,Y)}px) scale(${.5+.5*k})`};
const tags=(rt,t,B)=>{const on=(a,b)=>rt<b?back(rt,a,.25)*(1-sm(rt,b-.2,b)):0;put(tU,...B,58,-36,Math.max(on(1.5,3.9),on(8.95,10.3),on(14.5,16.6)));
 PE.updateMatrixWorld();const q=v3.set(0,3.2,0).applyMatrix4(PE.matrixWorld).toArray();put(tA,...q,t<13?62:50,t<13?60:-30,Math.max(on(12.0,13.55),on(19.2,21.9)))};
window.EV=[['whoosh',.0,.8,.9],['boom',.42,1.2,.9],['madera',.42,.6,1],['pop',1.25,1,.7]];{for(let k=0;k<14;k++){let a=2.05,b=5;for(let i=0;i<30;i++){const m=(a+b)/2;s1(m)<k?a=m:b=m}if(a<TE1)EV.push(['tintin',a,1+k*.07,.55])}EV.push(['whoosh',3.95,.7,.9],['whoosh',4.7,.5,1],['boom',5.15,.8,.5]);for(let i=0;i<7;i++)EV.push(['tintin',5.6+i*1.12/6.95,.8+i*.08,.7]);[0,1,2].forEach(i=>EV.push(['madera',6.36+i*.05,.8+i*.15,.6]));EV.push(['boom',TG,1.1,.9],['madera',TG,.8,1],['acorde',TG+.05,.75,.7],['madera',TG+.36,1,.5],['madera',TG+.6,1.2,.3]);for(let i=0;i<8;i++)EV.push(['madera',[8.45,8.75,9.04,9.24,9.44,9.64,9.84,10.04][i],.7+i*.07,.35+i*.05],['tic',[8.45,8.75,9.04,9.24,9.44,9.64,9.84,10.04][i],1+i*.05,.6]);EV.push(['boom',10.42,1.3,.7],['whoosh',10.75,.7,.8],['madera',11.2,.7,.9]);[11.35,11.6,11.85,12.1,12.3].forEach((x,i)=>EV.push(['papel',x,.8+i*.08,1]));EV.push(['whoosh',12.4,.6,.9]);for(let k=1;k<16;k++){let a=0,b=3.13;for(let i=0;i<30;i++){const m=(a+b)/2;S3(m)<k?a=m:b=m}if(a<3.1)EV.push(['tintin',a+12.62,.9+k*.06,.5],['tintin',a+12.67,1.3+k*.05,.22])}EV.push(['boom',15.8,.8,.8],['whoosh',16.35,.55,.6],['whoosh',17.35,.8,.5],['clic',18.3,.7,.8]);for(let i=0;i<4;i++)EV.push(['tiza',18.36+i*.15,.8+i*.06,.9]);EV.push(['acorde',19.05,.9,.8]);for(let i=0;i<34;i++)EV.push(['tintin',19.95+i*.034+hs(i)*.05,.8+hs(i,2)*.9,.28]);EV.push(['boom',20.1,1.1,.6],['whoosh',21.0,1.1,.4],['pop',21.5,1.2,.6],['tintin',21.8,1.5,.8],['whoosh',22.3,.7,.9])}
EV.forEach(e=>e[1]=RT(e[1]));
window.render=rt=>{
 const t=WT(rt),b=ballAt(t),b2=ballAt(WT(rt-.04)),frz=sm(t,15.75,16.1)*(1-sm(t,19.4,19.6)),E=t>=15.75;let vy=Math.abs(b[1]-b2[1])/.04;if(t<1.3)vy=0;
 // cámara
 let cx=0,cy=0,cz=16,ly=0,lx=0,shake=0;
 const follow=b[1]+.2;
 if(t<2.05){cy=mix(1.1,.4,sm(t,1.3,2.05));ly=mix(-.4,-.6,sm(t,1.3,2.05));cz=mix(14.2,15.5,sm(t,.45,2));cx=mix(0,-.8,sm(t,.5,2));shake=spr(t,.42,.16)}
 else if(t<12.36){const y=mix(-.6,b[1]-1.1,sm(t,2.05,2.7));const st=sm(t,6.4,7.3),Y=mix(y,YG+.75,st);ly=Y;cy=Y+mix(1.0,mix(3.2,4.4,sm(t,7,12.3)),mix(sm(t,2.05,3),1,st));cz=mix(15.5,mix(15.4,13.2,sm(t,7.2,10.4))+1.6*sm(t,10.6,12.3),st);cx=mix(-.8,mix(3.4,-2.6,cl((t-7)/5.3)),st);if(t<7)cx=mix(-.8,3.4,sm(t,3.6,7));shake=spr(t,TG,.14)+spr(t,10.42,.08)}
 else{const k=sm(t,12.36,13.0),far=sm(t,13.6,15.9);ly=mix(YG+.75,b[1]-1.0,k);cy=ly+mix(4.4,mix(2.6,4.2,far),k);cz=mix(14.8,mix(15,21,far),k);cx=mix(-2.6,mix(.6,-2.4,sm(t,13,16)),k);shake=0}
 if(E){const o=sm(t,15.75,19.3),a=mix(-.115,.32,o),f=mix(21,16.5,sm(t,16.6,19)),yy=mix(b[1]-1.0,YL+1.55,sm(t,16.6,19.3));const z2=mix(f,15.5,sm(t,19.4,22));cx=Math.sin(a)*z2;cz=Math.cos(a)*z2;const up=mix(4.2,mix(2.4,6.2,sm(t,18.9,20.3)),sm(t,16.2,18.5));ly=yy;cy=yy+up;shake=t>20&&t<20.7?.05*Math.exp(-(t-20)*4):0;const q=sm(t,22.25,22.95);ly+=q*3.4;cy+=q*3.4}
 cam.position.set(cx+shake*Math.sin(t*95),cy+shake,cz);cam.lookAt(lx,ly,0);cam.updateMatrixWorld();
 key.position.set(cx-5,cy+9,cz-6);key.target.position.set(0,ly-.5,0);rA.position.set(5,ly+2.5,-3);rB.position.set(-5.5,ly-1.5,-2.5);
 const dark=t>16.4?mix(1,.3,sm(t,16.5,17.4)*(1-sm(t,19.0,19.7))):1;key.intensity=420*dark*(1-sm(t,22.4,22.95)*.9);rA.intensity=90*dark;rB.intensity=60*dark;S.environmentIntensity=.22*dark;
 // móvil
 {const f=cl((t+.1)/.52),y=t<.42?mix(1.9,0,f*f):spr(t,.42,-.22),tip=sm(t,1.35,2.05),o=sm(t,2.3,3.0);PH.visible=t<3.1;PH.position.set(mix(0,P(0,0)[0],tip)*1,y-tip*.2-1.0*(1-tip),mix(0,-.2,tip));PH.rotation.set(mix(t<.42?mix(-1.1,0,f):0,-Math.PI/2,tip),t<.42?mix(Math.PI*2.12,0,f):spr(t,.42,.18),mix(t<.42?mix(-.5,0,f):0,Math.PI/2,tip));PH.scale.setScalar(mix(.92,.46,tip));
  const m=t<1.3?0:t<2.2?1:Math.round(mix(1,60,cl((t-2.2)/1.45)**1.5)),hh=(20+Math.floor(m/60))+':'+String(m%60).padStart(2,'0');screen(t,hh);
  if(t<9){const a=sm(t,1.9,2.2)*(1-sm(t,3.75,4.0));num(hh,'#c9d2ff');NUM.material.opacity=a*.5;NUM.position.set(-.1,ly+.9,-5);NUM.scale.setScalar(.6+.05*sm(t,3.1,3.7));NUM.lookAt(cam.position)}
  else if(t<12.5){const y=t<10.42?2000+Math.min(5,Math.floor((t-9.04)/.2+1e-6)):2006,a=sm(t,9.0,9.15)*(1-sm(t,11.2,11.7));num(y,y==2006?'#ffc24a':'#c9d2ff');NUM.material.opacity=a*(y==2006?.95:.5);NUM.position.set(-.5+.3*sm(t,9,11),YG+2.3,-3.4);NUM.scale.setScalar(.58*(1+spr(t,10.42,.25)));NUM.lookAt(cam.position)}
  else if(t<16.6){const m=Math.round(mix(0,430,cl((t-13)/2.75)**1.6)),h=(21+Math.floor(m/60))%24;num(String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),'#c9d2ff');NUM.material.opacity=.7*sm(t,13,13.4)*(1-sm(t,16.1,16.5));NUM.position.set(-.1,ly+1.0,-4);NUM.scale.setScalar(mix(.6,.82,sm(t,13.6,15.9)));NUM.lookAt(cam.position)}
  else NUM.material.opacity=0}
 // tarjetas
 let n=0;const pn=[0,0,0,0,0,0];const card=(x,y,z,k,rx,rz,s,cc)=>{if(s<.01||n>=NI*6)return;const i=((k*7+Math.round(z*3))%6+6)%6;if(pn[i]>=NI)return;set(cards,n,x,y,z,rx,0,rz,s);cards.setColorAt(n,cc);n++;set(pics[i],pn[i]++,x,y,z,rx,0,rz,s)};
 const hit1=(s,k)=>{const d=s-k;return d<0?0:Math.exp(-d*2.2)*Math.cos(d*9)};
 if(t>1.2&&t<5.5){const s=s1(Math.min(t,TE1+3)),lim=Math.floor(s1(TE1))+1;for(let k=0;k<lim;k++){const p=P(0,k),h=hit1(s,k),e=back(t,1.3+k*.09,.4)*(1-sm(t,4.5+k*.02,4.9));if(k==0&&t<3)continue;card(p[0]+(1-e)*(k%2?5:-5),p[1]+Y1-CH/2-h*.18,p[2],k,.16+h*.1,(k%2?1:-1)*h*.16,e,cW)}}
 if(t>4.4&&t<9.5)for(let k=0;k<8;k++){const p=P(0,k),h=t<5.6?0:hit1((t-5.6)/1.12*6.95,k),e=1-sm(t,7.0+k*.08,7.5+k*.08);card(p[0],p[1]+Y2-CH/2-h*.16,p[2],k,.16+h*.1,(k%2?1:-1)*h*.14,e,cG)}
 const T3=tau(t);if(t>12.2&&t<19.8){const s=S3(Math.max(0,T3)),kc=Math.round(((Y3-ly))/ST),show=sm(t,13.4,15.4);for(let c=0;c<COL.length;c++){if(c&&c>show*COL.length+1)break;const r=c?6+Math.ceil(c*.08):6;for(let k=Math.max(c?-9:0,kc-r);k<=kc+r+1;k++){const p=P(c,k),h=c?0:hit1(s,k),q0=18.4+cl((p[0]+2.2)/4.4)*.55+hs(k,c)*.12,out=sm(t,q0,q0+.45),fd=Math.max(0,t-q0),e=(c?sm(show*COL.length-c,0,3):back(s-k+2.3+Math.max(0,t-13.0)*7,0,.8))*(1-out);card(p[0],p[1]+Y3-CH/2-h*.16-fd*fd*9,p[2],k+c,.16+h*.1+fd*2,(k%2?1:-1)*(h*.14+fd*2),e,c?cS:cW)}}}
 if(t>21.0&&t<22.6){const u=t-21.8,d=back(t,21.05,.5),y0=YL+.42+2.05+(1-d)*5;if(u<0)card(0,y0+Math.sin(t*5)*.05,1.6,2,.35,Math.sin(t*4)*.06,.95,cW);else card(u*5,y0+u*7-u*u*6,1.6-u*2,2,.35+u*9,-u*7,.95*(1-sm(u,.45,.8)),cW)}
 cards.count=n;cards.instanceMatrix.needsUpdate=true;if(cards.instanceColor)cards.instanceColor.needsUpdate=true;pics.forEach((p,i)=>{p.count=pn[i];p.instanceMatrix.needsUpdate=true});
 const pe=t>16.4&&t<19.6?.16*dark:.16;pics.forEach(p=>p.material.emissiveIntensity=pe);
 // bolas de los demás
 n=0;const eq=sm(t,22.2,22.85);if(t>13.5){const show=sm(t,13.5,15.4),kc=Math.round((Y3-ly)/ST);const sF=S3(tau(19.45)),lyF=ballAt(19.4)[1]-1.0,kF=Math.round((Y3-lyF)/ST);for(let i=0;i<NB;i++){const c=1+i%(COL.length-1),e=sm(show*COL.length-c,0,3);if(e<=0)continue;const per=Math.ceil(NB/COL.length)+1,j=Math.floor(i/(COL.length-1)),sp=1+hs(c,5)*.5;let q;const sc=S3(Math.max(0,T3))*sp;const base=kF-per/2+j+hs(i,8)-(S3(tau(19.45))*sp-sc)-hs(c,9);q=hop(c,base,.17);q=[q[0],q[1]+Y3,q[2]];let cc=0,gs=1.35;if(t>19.45){const d=hs(i,4)*.35,sl=slot[i+12],g=sm(t,19.45,20.3);q=[mix(q[0],sl[0],g),q[1],mix(q[2],sl[1],g)];q=land(q,t,d,YL+.36);cc=sm(q[1],YL+1.2,YL+.36)}
   const jm=t>21.45?Math.max(0,Math.sin((t-21.45-hs(i,3)*.12)*9))*.25*(t<21.9?1:0):0;let r=e*mix(1.35,1,sm(t,19.45,20.2));if(eq){const a=eq*5+0,x=q[0],z=q[2],m=1-eq;q=[(x*Math.cos(a)-z*Math.sin(a))*m,q[1]-eq*0,(x*Math.sin(a)+z*Math.cos(a))*m];r*=1-eq*.6}
   set(balls,n,q[0],q[1]+jm,q[2],0,0,0,r);balls.setColorAt(n,col.copy(cS).lerp(cG,cc));n++}}
 balls.count=n;balls.instanceMatrix.needsUpdate=true;if(balls.instanceColor)balls.instanceColor.needsUpdate=true;
 // bola protagonista
 let B=b;const gr=.2*sm(t,13.4,15.6)*(1-sm(t,19.9,20.3));if(t>19.45){B=land(b,t,.1,YL+.42);const g=sm(t,19.55,20.2);B=[mix(B[0],0,g),B[1]+(t>21.5&&t<22.1?Math.sin((t-21.5)/.6*Math.PI)*1.55:0),mix(B[2],1.6,g)*(1-eq)]}
 BA.visible=t>1.25;BA.position.set(...B);BA.scale.setScalar((t<1.5?back(t,1.25,.25):1)*(1+eq*3.2));BA.material.color.copy(col.set(GOLD).lerp(cS,gr)).multiplyScalar(mix(1.9,.9,gr)*mix(1,.75,1-dark)*(1+eq*1.5));bL.position.set(B[0],B[1]+.5,B[2]+.6);bL.color.set(GOLD).lerp(cS,gr);bL.intensity=t>1.25?mix(16,7,gr)*(t>TG&&t<12.3?.5:1)+eq*60:0;
 trail.forEach((s,i)=>{const q=t<19.45?ballAt(t-i*.016):null;s.visible=!!q&&t-i*.016>1.3&&t<15.9;if(!s.visible)return;s.position.set(...q);s.scale.setScalar(1.25*(1-i/16));s.material.opacity=.32*(1-i/14);s.material.color.set(GOLD).lerp(cS,gr)});
 // suelo de losetas: 1) amaga y se va (4.55–5.15) 2) dorado 3) línea y suelo final
 const TK=[8.45,8.75,9.04,9.24,9.44,9.64,9.84,10.04,10.42];const f0=t<5.3,f2=t>17,on=t>4.0&&t<13.4||t>18.3;n=0;const pen=u=>{const k=cl((u-11.2)/1.1);return[mix(-3.6,3.9,k)+Math.sin(u*17)*.35,Math.sin(u*17)*2.1]};
 if(on)for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){let x=(i-NX/2+.5)*TS,z=(j-NZ/2+.5)*TS+.2,y,s=1,rx=0,rz=0;const r=Math.hypot(x,z),h=hs(i,j);
   if(f0){const k=sm(t,4.62+h*.1,5.02+h*.1);y=YF1-1.5+0;x+=k*k*26*(1);y+=k*(h-.5)*5;rz=-k*3*h;rx=k*4*h;s=1-sm(t,5.05,5.25);s*=sm(t,4.0,4.3)}
   else if(!f2){const u=t-TG-r*.06;y=YG+(u>0?-.22*Math.exp(-u*4)*Math.cos(u*13)*Math.exp(-r*.18):0);for(let a=0;a<TK.length;a++){const v=t-TK[a]-r*.075;if(v>0&&v<.9)y+=(a==8?.5:.13+a*.025)*Math.exp(-v*5)*Math.sin(v*14)}if(r>5.4)s=0;const te_=11.22+(x+3.6)/7.5*1.1+h*.1+(Math.abs(z)>2.4?.05:0);if(t>te_&&!(false)){const q=t-te_;y-=q*q*8;rx=q*6*(h-.5);rz=q*6*(hs(j,i)-.5);s=1-sm(q,.35,.9)}}
   else{const ln=18.36+(x+1.9)/4.2*.6,wd=sm(t,18.9+Math.abs(z)*.12,19.3+Math.abs(z)*.12);y=YL;if(r>5.8)s=0;if(Math.abs(z)<TS*.6)s*=back(t,ln,.18);else{s*=wd;y-=(1-wd)*.8}const u=t-20.05-r*.05;y+=u>0?-.16*Math.exp(-u*4)*Math.cos(u*13):0;s*=1-eq;y-=eq*2*h}
   if(s<.01)continue;set(tiles,n,x,y,z,rx,0,rz,s);tiles.setColorAt(n,col.set(GOLD).multiplyScalar((.75+.3*h)*(f2?mix(3.2,1,sm(t,19.0,19.7)):1)));n++}
 tiles.count=n;tiles.instanceMatrix.needsUpdate=true;if(tiles.instanceColor)tiles.instanceColor.needsUpdate=true;
 // letras
 LET.visible=t>4.0&&t<5.3||t>6.3&&t<12.8;F3.forEach((e,i)=>{if(t<5.4){const k=sm(t,4.62+i*.04,5.02);e.position.set(e.userData.x+k*k*24,YF1-1.35+k*i,-.6);e.rotation.set(0,k*4,-k*2);e.scale.setScalar(sm(t,4.0,4.3))}else{const a=6.34+i*.05,g=11.42+(e.userData.x+2)*.17,q=t-g,k=back(t,a,.17);e.scale.set(1,Math.max(.001,k)*(q>0?1-sm(q,.0,.3):1),1);let up=0;TK.forEach((x,a)=>{const v=t-x-i*.05;if(v>0&&v<.32)up=Math.max(up,(a==8?1.1:.1+a*.035)*4*(v/.32)*(1-v/.32))});e.position.set(e.userData.x-.15,YG+.15+up,-1.0);e.rotation.set(0,0,q>0?Math.sin(q*50)*.06:spr(t,TG+.36,.03))}});
 // lápiz
 {PE.visible=t>10.6&&t<13||t>16.2&&t<20.4;if(t<13){const q=pen(t),d=back(t,10.75,.47),o=sm(t,12.3,12.8),w=sm(t,11.15,11.3);PE.position.set(mix(-2.6,q[0],w),YG+.15+(1-d)*8+o*9,mix(.6,q[1]*.6,w));PE.rotation.set(-.12,0,-.32+Math.sin(t*17+1)*.12*w);PE.scale.setScalar(.82)}
  else{const tb=YL+.2,flip=sm(t,17.3,18.2),x=mix(0,mix(-1.9,2.3,cl((t-18.36)/.6)),sm(t,17.7,18.3)),dn=sm(t,16.3,17.1),up=sm(t,19.1,19.8);const L=7.12*.82,ang=Math.PI*flip;const cyy=mix(tb+12,tb+3.9+Math.sin(t*2)*.08,dn);const cY=mix(cyy,tb+L/2,sm(t,17.8,18.32))+up*10;const lean=mix(-.12,.3,flip)+Math.sin(t*40)*.03*(t>18.36&&t<18.96?1:0);const r=ang+lean;PE.rotation.set(0,t<18?t*.4:7.2,r);PE.position.set(x+Math.sin(r)*L/2,cY-Math.cos(r)*L/2+(t>18.32?(1-Math.cos(lean))*L/2*-1:0),.9);PE.scale.setScalar(.82)}}
 // migas de goma
 n=0;if(t>11.2&&t<13)for(let i=0;i<130;i++){const a=11.22+i/130*1.05,u=t-a;if(u<0||u>.9)continue;const q=pen(a);set(DU,n++,q[0]+(hs(i)-.5)*4*u,YG+.3+hs(i,2)*3.4*u-7*u*u,q[1]*.6+(hs(i,3)-.3)*4*u,i+u*8,i*2,u*9,1-u)}DU.count=n;DU.instanceMatrix.needsUpdate=true;
 // rayas
 {const v=t<.42?14:t<1.3?0:frz>.5||t>19.4&&t<20||t>TG&&t<12.36?0:vy,L=Math.min(5,v*.16);LN.count=L>.7&&t<16?160:0;LNc.opacity=cl((L-.7)*.3)*.55;for(let i=0;i<LN.count;i++){const x=(hs(i,1)-.5)*13,z=-7+hs(i,2)*9,H2=18,y=ly+((((hs(i,3)*H2-ly)%H2)+H2)%H2)-H2/2;set(LN,i,Math.abs(x)<1.7&&z>-1?x+3.6*Math.sign(x):x,y,z,0,0,0,1,L*(.5+hs(i,4)),1)}LN.instanceMatrix.needsUpdate=true}
 txt(rt);tags(rt,t,B);comp.render()};
window.ready=1;

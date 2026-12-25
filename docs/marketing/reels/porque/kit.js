// Motor común de la serie «¿Por qué…?»: luces, texto por palabras, carteles y número de fondo
import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
await document.fonts.load('700 96px U');
export {T,RB};
export const W=1080,H=1920,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const back=(t,a,d)=>{const x=cl((t-a)/d);return x>=1?1:1+2.2*(x-1)**3+1.2*(x-1)**2},hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5453;return s-Math.floor(s)},spr=(t,a,k=1)=>t<a?0:k*Math.exp(-(t-a)*7)*Math.cos((t-a)*20);
// puntos clave [t,v…] con transición suave
export const kf=(t,K)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<K[i][0]){const k=sm(t,K[i-1][0],K[i][0]);return K[i].slice(1).map((v,j)=>mix(K[i-1][j+1],v,k))}return K[K.length-1].slice(1)};
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;document.getElementById('w').append(R.domElement);
export const S=new T.Scene();S.background=new T.Color('#030308');S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.22;
export const cam=new T.PerspectiveCamera(33,W/H,.1,160);
export const M=(c,r=.5,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o}),glow=(c,i=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)});
export const mk=(g,m,p=S,sh=true)=>{const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=sh;p.add(e);return e};
export const im=(g,m,n,sh=true)=>{const e=new T.InstancedMesh(g,m,n);e.castShadow=e.receiveShadow=sh;e.frustumCulled=false;e.setColorAt(0,new T.Color('#fff'));S.add(e);return e};
export const D=new T.Object3D();export const set=(m,i,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,rz);D.scale.set(sx,sy,sz);D.updateMatrix();m.setMatrixAt(i,D.matrix)};
export const done=(m,n)=>{m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
export const spot=(c,i,ang=.6)=>{const l=new T.SpotLight(c,i,0,ang,.75,1.6);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=8;l.shadow.bias=-.0005;S.add(l,l.target);return l};
export const pl=(c,i,d=0,k=1.7)=>{const l=new T.PointLight(c,i,d,k);S.add(l);return l};
const comp=new EffectComposer(R);comp.setSize(W,H);comp.addPass(new RenderPass(S,cam));export const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.42,.55,.86);comp.addPass(bloom);comp.addPass(new OutputPass());
export const draw=()=>comp.render();
export const HAL=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.3,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
export const halo=(c,o=.4)=>{const s=new T.Sprite(new T.SpriteMaterial({map:HAL,color:c,opacity:o,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));S.add(s);return s};
// texto en un lienzo (número gigante de fondo)
export const plane=(w=1024,h=512)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w/100,h/100),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));S.add(m);let last='';m.write=(s,col,sz=390,dy=0)=>{const k=s+col+sz;if(k==last)return;last=k;x.clearRect(0,0,w,h);x.font=`700 ${sz}px U`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;String(s).split('\n').forEach((l,i,A)=>x.fillText(l,w/2,h/2+(i-(A.length-1)/2)*sz*1.02+dy));t.needsUpdate=true};return m};
// texto de arriba: «palabra», «*clave», «2003~3» (vale por 3 palabras dichas), «|» cambia de frase
const te=document.getElementById('t');
export const caps=(str,times,end)=>{const P=[];let a=[],i=0;for(const w of str.split(' ')){if(w=='|'){P.push(a);a=[];continue}const[b,n]=w.split('~');a.push([times[i]<1.05?0:times[i],b.replace('*',''),b[0]=='*']);i+=+(n||1)}P.push(a);if(i!=times.length)throw Error('palabras '+i+' '+times.length);
 return t=>{let k=-1;P.forEach((p,j)=>{if(t>=p[0][0]-.03)k=j});const p=P[k],out=k==P.length-1?1-sm(t,end-.05,end+.12):1;te.innerHTML=p.map(x=>{const q=x[0]==0?1:t<x[0]-.03?0:back(t,x[0]-.03,.2);return`<span style="opacity:${cl(q*1.6)*out};transform:scale(${.7+.3*q});${x[2]?'color:#ffc24a':''}">${x[1]}</span>`}).join('');te.style.fontSize=p.map(x=>x[1]).join(' ').length<18?'116px':'100px'}};
export const tag=(x,bg='#fff',sz=54,fg='#08080f')=>{const d=document.createElement('div');d.textContent=x;d.style.cssText=`position:absolute;left:0;top:0;padding:.2em .65em .28em;border-radius:9em;background:${bg};color:${fg};font:700 ${sz}px/1.02 U;white-space:pre;text-align:center;letter-spacing:-.02em;box-shadow:0 6px 30px #000a;transform-origin:50% 50%`;document.body.append(d);const v=new T.Vector3();
 d.put=(x,y,z,dx,dy,k,ax=.5)=>{if(k<=.001){d.style.opacity=0;return}v.set(x,y,z).project(cam);const X=cl((v.x+1)*540+dx-d.offsetWidth*ax,24,1056-d.offsetWidth),Y=(1-v.y)*960+dy-d.offsetHeight/2;d.style.opacity=cl(k*1.5);d.style.transform=`translate(${X}px,${Math.max(500,Y)}px) scale(${.5+.5*k})`};return d};
export const on=(t,a,b)=>t<b?(t<a?0:back(t,a,.25)*(1-sm(t,b-.2,b))):0;
// cabeza con ojos: la persona
export const head=(r=1)=>{const G=new T.Group();S.add(G);const m=M('#ffd9a0',.35,{emissive:'#ff9d2e',emissiveIntensity:.75,clearcoat:.6});const b=mk(new T.SphereGeometry(r,48,32),m,G);const em=M('#14101c',.2,{clearcoat:1}),E=[-1,1].map(s=>{const e=mk(new T.SphereGeometry(r*.13,24,16),em,G,false);e.position.set(s*r*.32,r*.12,r*.92);return e});const bo=mk(new T.TorusGeometry(r*.17,r*.035,12,30,Math.PI),em,G,false);bo.position.set(0,-r*.2,r*.955);bo.rotation.z=Math.PI;
 G.mat=m;G.face=(o,smile=1)=>{E.forEach(e=>e.scale.set(1.05,Math.max(.12,o)*1.35,.5));bo.scale.set(1,smile,1)};G.face(1);return G};

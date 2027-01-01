// busca la postura: móvil fijo (mm, centro en 0, pantalla +z), mano izquierda por detrás
import*as T from'three';import fs from'fs';
const J=JSON.parse(fs.readFileSync('J.json'));const V=a=>new T.Vector3(...a),W=71.5/2,H=147/2,D=4.2;
const sdf=p=>{const q=[Math.abs(p.x)-W,Math.abs(p.y)-H,Math.abs(p.z)-D],o=q.map(v=>Math.max(v,0));return Math.hypot(...o)+Math.min(Math.max(...q),0)};
const N=V([1,0,0]);
export function build(x){ // x: a,px,py,pz,tilt,roll, 4 dedos*(c1,c2,c3,sp), pulgar(6)
 const s=Math.sin(x[0]),c=Math.cos(x[0]);const B=new T.Matrix4().makeBasis(V([0,0,1]),V([-s,-c,0]),V([c,-s,0]));
 const M=new T.Matrix4().makeTranslation(x[1],x[2],x[3]).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(x[4],x[5],0))).multiply(B).multiply(new T.Matrix4().makeTranslation(0,0,0));
 const out={M,f:{}};let i=6;
 for(const n of['index','middle','ring','pinky']){const P=J[n].map(V),d=P[2].clone().sub(P[1]).normalize(),ax=d.clone().cross(N).normalize();
  const R=[new T.Matrix4()],mk=(p,A,a)=>new T.Matrix4().makeTranslation(...p).multiply(new T.Matrix4().makeRotationAxis(A,a)).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
  const r1=mk(P[1],N,x[i+3]).multiply(mk(P[1],ax,x[i])),r2=r1.clone().multiply(mk(P[2],ax,x[i+1])),r3=r2.clone().multiply(mk(P[3],ax,x[i+2]));R.push(r1,r2,r3,r3);
  out.f[n]={R,P:P.map((p,k)=>p.clone().applyMatrix4(R[k]).applyMatrix4(M))};i+=4}
 {const P=J.thumb.map(V),d=P[2].clone().sub(P[1]).normalize(),ax=d.clone().cross(N).normalize();const mk=(p,A,a)=>new T.Matrix4().makeTranslation(...p).multiply(new T.Matrix4().makeRotationAxis(A,a)).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
  const r0=mk(P[0],N,x[i]).multiply(mk(P[0],ax,x[i+1])).multiply(mk(P[0],d,x[i+2])),r1=r0.clone().multiply(mk(P[1],ax,x[i+3])).multiply(mk(P[1],N,x[i+4])),r2=r1.clone().multiply(mk(P[2],ax,x[i+5]));
  const R=[r0,r1,r2,r2];out.f.thumb={R,P:P.map((p,k)=>p.clone().applyMatrix4(R[k]).applyMatrix4(M))}}
 return out}
const rad={index:8.4,middle:8.6,ring:8.2,pinky:7.3,thumb:9.8};
const tgt={index:[W-1,30,D+7],middle:[W-5,6,D+8.6],ring:[W-6,-16,D+8.4],pinky:[W-5,-37,D+7.6]};
const thT=[-W+5,20,D+9];
const X0=[.9,-66,-92,-32,0,0, .1,.4,.3,0,.1,.4,.3,0,.1,.4,.3,0,.1,.4,.3,0, 0,0,0,0,0,.1];
export function cost(x){const o=build(x);let e=0;
 for(const n in tgt){const P=o.f[n].P;e+=P[4].distanceToSquared(V(tgt[n]))*.25;}
 e+=o.f.thumb.P[3].distanceToSquared(V(thT))*.6;
 for(const n in o.f){const P=o.f[n].P;for(let k=0;k<P.length-1;k++)for(let u=0;u<=1;u+=.2){const p=P[k].clone().lerp(P[k+1],u);let r=rad[n]*(1-.08*k);if(k===0&&n!=='thumb')r=15;if(k===0&&n==='thumb')r=13;const g=sdf(p)-r;if(g<0)e+=g*g*3;else if(k<2&&n!=='thumb')e+=g*g*.05}}
 // entre dedos vecinos
 const F=['index','middle','ring','pinky'];for(let a=0;a<3;a++)for(let k=2;k<5;k++){const g=o.f[F[a]].P[k].distanceTo(o.f[F[a+1]].P[k])-16;if(g<0)e+=g*g*3}
 for(let i=6;i<22;i+=4){const[c1,c2,c3,sp]=x.slice(i,i+4);for(const[v,l,h]of[[c1,-.45,1.1],[c2,-.15,1.3],[c3,-.1,.8]]){if(v<l)e+=(l-v)**2*900;if(v>h)e+=(v-h)**2*900}e+=sp*sp*90+(c3-.65*c2)**2*60}
 for(let i=6;i<18;i+=4)for(let j=0;j<3;j++)e+=(x[i+j]-x[i+4+j])**2*25;
 {const P=o.f.thumb.P;for(let k=0;k<3;k++)for(let u=0;u<1;u+=.25){const p=P[k].clone().lerp(P[k+1],u),g=p.x-(-W-7+(k===2?u*9:0));if(g>0&&p.z>-4)e+=g*g*1.5}}{const q=V(J.dorso).transformDirection(o.f.thumb.R[2]).transformDirection(o.M);e+=(1-q.dot(V([-.42,0,.907])))*420}const t=x.slice(22);e+=t[0]**2*30+t[1]**2*20+t[2]**2*25+t[3]**2*15+t[4]**2*120+(t[5]-.25)**2*25;
 if(t[5]<-.2)e+=(t[5]+.2)**2*900; e+=(x[4]**2+x[5]**2)*400+(x[0]-.85)**2*120;return e}
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,g=()=>rnd()+rnd()+rnd()-1.5;
const sc=X0.map((_,i)=>i===0?.15:i<4?6:.15);let best=X0,bc=cost(X0);
for(let r=0;r<4;r++){let x=r?X0.map((v,i)=>v+g()*sc[i]*1.5):X0.slice(),c=cost(x),s=1;for(let k=0;k<14000;k++){const m=1+Math.floor(rnd()*4),y=x.slice();for(let j=0;j<m;j++){const i=Math.floor(rnd()*y.length);y[i]+=g()*sc[i]*s}const d=cost(y);if(d<c){x=y;c=d;s=Math.min(1,s*1.15)}else s=Math.max(.004,s*.9985)}if(c<bc){best=x;bc=c}console.log(r,c.toFixed(1))}
const o=build(best);console.log(best.map(v=>+v.toFixed(2)).join(' '));for(const n in o.f)console.log(n,o.f[n].P.map(p=>p.toArray().map(Math.round)+'').join(' | '));
fs.writeFileSync('pose.json',JSON.stringify({M:o.M.toArray(),f:Object.fromEntries(Object.entries(o.f).map(([n,v])=>[n,v.R.map(m=>m.toArray())]))}));

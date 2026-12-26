// iconos que salen de una papelera volcada: 30 imágenes por segundo, 4,4 s
import R from '@dimforge/rapier3d-compat';import fs from 'fs';await R.init();
const w=new R.World({x:0,y:-22,z:0});w.timestep=1/120;const N=420,FR=135;
w.createCollider(R.ColliderDesc.cuboid(60,.5,60).setTranslation(0,-.5,0).setFriction(.5).setRestitution(.2));
w.createCollider(R.ColliderDesc.cuboid(2.5,4.6,.3).setTranslation(-.6,4.75,-1.8));
const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)},B=[],F=[];
const K=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(-2.5,.95,3.2));w.createCollider(R.ColliderDesc.ball(1.15),K);
for(let f=0;f<FR;f++){const t=f/30;const e=Math.min(1,Math.max(0,(t-.1)/2.2)),s=e*e*(3-2*e);K.setNextKinematicTranslation({x:-2.5+1.0*s,y:.95+2.5*s,z:3.2+.6*s});
 while(B.length<N&&B.length/N<=Math.min(1,t/2.7)){const i=B.length,b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(1.5+(h(i,1)-.5)*1.2,1.4+(h(i,2)-.5)*1.2,2.6+(h(i,3)-.5)*.8).setLinvel(-5.5+(h(i,4)-.5)*13,5+h(i,5)*7,2+(h(i,6)-.35)*13).setAngvel({x:(h(i,7)-.5)*14,y:(h(i,8)-.5)*14,z:(h(i,9)-.5)*14}).setCcdEnabled(true));w.createCollider(R.ColliderDesc.roundCuboid(.42,.42,.07,.06).setFriction(.45).setRestitution(.18),b);B.push(b)}
 for(let i=0;i<N;i++){const b=B[i];if(!b){F.push(0,-50,0,0,0,0,1);continue}const p=b.translation(),r=b.rotation();F.push(p.x,p.y,p.z,r.x,r.y,r.z,r.w)}for(let k=0;k<4;k++)w.step()}
fs.writeFileSync('../bajas.bin',Buffer.from(new Float32Array(F).buffer));
let best=0,bv=-9;for(let i=0;i<N;i++){const k=((FR-1)*N+i)*7,v=F[k+1]-Math.abs(F[k]-.8)*.6-Math.abs(F[k+2]-4)*.4;if(v>bv){bv=v;best=i}}console.log('hero',best,F.slice(((FR-1)*N+best)*7,((FR-1)*N+best)*7+3))

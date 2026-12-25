// canicas que caen en un tarro de cristal (radio 2.2, alto 7): 30 imágenes por segundo
import R from '@dimforge/rapier3d-compat';import fs from 'fs';await R.init();
const w=new R.World({x:0,y:-20,z:0});w.timestep=1/120;const r=.36,RA=2.2,HT=7,N=330;
w.createCollider(R.ColliderDesc.cylinder(.1,RA+.2).setTranslation(0,-.1,0).setFriction(.4).setRestitution(.35));
w.createCollider(R.ColliderDesc.cuboid(40,.5,40).setTranslation(0,-.85,0).setFriction(.5).setRestitution(.4));
for(let i=0;i<28;i++){const a=i/28*Math.PI*2;w.createCollider(R.ColliderDesc.cuboid(.1,HT/2,RA*Math.PI/28+.05).setTranslation(Math.cos(a)*(RA+.1),HT/2,Math.sin(a)*(RA+.1)).setRotation({x:0,y:Math.sin(-a/2),z:0,w:Math.cos(-a/2)}).setFriction(.2).setRestitution(.3))}
const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)},B=[],F=[],hit=[];const DT=.034,FR=Math.round((N*DT+3)*30);
for(let f=0;f<FR;f++){const t=f/30;while(B.length<N&&B.length*DT<=t){const i=B.length,b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation((h(i,1)-.5)*1.3,HT+3.2+h(i,2)*.3,(h(i,3)-.5)*1.3).setLinvel((h(i,4)-.5),-7,(h(i,5)-.5)).setCcdEnabled(true).setAngularDamping(.6).setLinearDamping(.08));w.createCollider(R.ColliderDesc.ball(r).setRestitution(.35).setFriction(.25),b);B.push(b)}
 for(let i=0;i<N;i++){const b=B[i];if(!b){F.push(0,30,0);continue}const p=b.translation();F.push(p.x,p.y,p.z)}for(let k=0;k<4;k++)w.step()}
fs.writeFileSync('../canicas.bin',Buffer.from(new Float32Array(F).buffer));
for(const q of [40,80,120,160,200,240,280,330]){const f=Math.min(FR-1,Math.round((q*DT+1)*30));let m=0,o=0;for(let i=0;i<q;i++){const k=(f*N+i)*3;const d=Math.hypot(F[k],F[k+2]);if(d<RA+.1)m=Math.max(m,F[k+1]);else o++}console.log(q,m.toFixed(1),'fuera',o)}console.log(FR)

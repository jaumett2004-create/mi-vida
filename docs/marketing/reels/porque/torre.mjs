import R from '@dimforge/rapier3d-compat';import fs from 'fs';await R.init();
const w=new R.World({x:0,y:-16,z:0});w.timestep=1/120;w.createCollider(R.ColliderDesc.cuboid(60,.5,60).setTranslation(0,-.5,0).setFriction(.8));
const N=16,h=.62,B=[];const gone=new Set(JSON.parse(process.argv[2]));
for(let l=0;l<N;l++)for(let i=0;i<3;i++){const id=l*3+i;if(gone.has(id)){B.push(null);continue}const o=l%2,p=(i-1)*1.0,b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(o?p:0,h*(l+.5),o?0:p).setRotation(o?{x:0,y:Math.SQRT1_2,z:0,w:Math.SQRT1_2}:{x:0,y:0,z:0,w:1}).setCcdEnabled(true));w.createCollider(R.ColliderDesc.roundCuboid(1.46,h/2-.03,.46,.028).setFriction(.55).setRestitution(.12).setDensity(1),b);B.push(b)}
const H=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,h*N+1,0).setCcdEnabled(true).setAngularDamping(1.2).setLinearDamping(.12));w.createCollider(R.ColliderDesc.ball(1).setDensity(.35).setRestitution(.35).setFriction(.7),H);B.push(H);
B.forEach(b=>{if(b){const y=b.translation().y;b.applyImpulse({x:.045*y*b.mass(),y:0,z:.09*y*b.mass()},true)}});
const F=[];for(let f=0;f<330;f++){for(const b of B){if(!b){F.push(0,0,0,0,0,0,1);continue}const p=b.translation(),r=b.rotation();F.push(p.x,p.y,p.z,r.x,r.y,r.z,r.w)}w.step();w.step()}
fs.writeFileSync('../torre.bin',Buffer.from(new Float32Array(F).buffer));const g=f=>F.slice((f*49+48)*7,(f*49+48)*7+3).map(x=>+x.toFixed(1));console.log([0,30,60,90,150,329].map(g).join(' | '))

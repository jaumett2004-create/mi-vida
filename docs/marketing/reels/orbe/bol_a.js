const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']),Wi=orb(['#17a673','#ffd05a','#0f7fb8','#a6f2c4']);
const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};
{ // bufanda y gorra del ganador
 const r=M('#d8323c',.9,{sheen:1,sheenColor:new T.Color('#ff9a9a')}),w=M('#fff3e6',.9);
 const sc=add(new T.TorusGeometry(.72,.135,20,72),r,0,-.7,0,Wi.g);sc.rotation.x=Math.PI/2;
 for(let i=0;i<9;i++){const a=i/9*6.283,b=add(new T.TorusGeometry(.137,.03,10,24),w,Math.cos(a)*.72,-.7,Math.sin(a)*.72,Wi.g);b.rotation.y=-a;b.scale.z=1.6}
 const tl=box(.27,.5,.1,r,.42,-.93,.72,.05,Wi.g);tl.rotation.set(-.25,.45,.12);const te=box(.28,.09,.11,w,.45,-1.06,.77,.03,Wi.g);te.rotation.copy(tl.rotation);
 const c=M('#4a3f5e',.95,{sheen:1,sheenColor:new T.Color('#a08fd0')});const cp=add(new T.SphereGeometry(.74,48,24,0,6.283,0,1.75),c,0,.72,-.04,Wi.g);cp.scale.set(1,.44,1.02);cp.rotation.x=.12;const v=add(new T.SphereGeometry(.52,40,20),c,0,.74,.5,Wi.g);v.scale.set(1,.12,.72);v.rotation.x=.3;add(new T.SphereGeometry(.07,16,12),c,0,1.06,-.06,Wi.g)}

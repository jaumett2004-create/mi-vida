const SUB=[[0,2.12,'¡Este estudiante aprendió a concentrarse'],[2.12,3.25,'con un tomate!',1],[3.3,5.4,'Y no, no se lo comió.'],[5.5,7.2,'Se ponía a estudiar…'],[7.3,9.7,'y se distraía con todo.'],[10.1,12.5,'Hasta que cogió esto de la cocina.'],[12.9,14.5,'¡Era un reloj!',1],[14.7,16.15,'Se puso una regla:'],[16.2,18.7,'hasta que suene, solo estudio.'],[20.3,21.2,'¡Ring!',1],[21.3,22.7,'Y a descansar.'],[22.9,24.3,'Veinticinco minutos.'],[24.4,24.85,'¿Te atreves?']];
// ---- estudiante con sudadera
const St=orb(['#1f8f6a','#c8e04a','#1a6a9a','#a8ffb0']);
{const m=M('#ffa51f',.75,{sheen:1,sheenColor:new T.Color('#ffe0a0'),side:2}),h=add(new T.SphereGeometry(1.075,72,48,0,6.2832,1.0,Math.PI-1.0),m,0,0,0,St.g);h.rotation.x=Math.PI/2;const r=add(new T.TorusGeometry(.905,.085,18,72),m,0,0,.58,St.g);const p=add(new T.ConeGeometry(.3,.5,30),m,0,1.02,-.42,St.g);p.rotation.x=-.9;const w=M('#6a4a8a',.6);for(const s of[-1,1]){const c=add(new T.CapsuleGeometry(.03,.34,6,12),w,s*.27,-.98,.72,St.g);c.rotation.set(-.35,0,s*.12);add(new T.SphereGeometry(.05,14,10),w,s*.3,-1.12,.82,St.g)}}
// ---- tomate reloj
const TM=new T.Group(),TT=new T.Group();{const lob=(top)=>{const g=new T.SphereGeometry(1,96,48,0,6.2832,top?0:Math.PI/2,Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),r=Math.hypot(x,z),k=1+.045*Math.cos(a*5)*r*Math.abs(y)*1.6;const dip=top?.24*Math.exp(-r*r*9):0;p.setXYZ(i,x*k,y*.82-dip,z*k)}g.computeVertexNormals();return g};
 const m=M('#ff2f2a',.16,{clearcoat:1,clearcoatRoughness:.04,envMapIntensity:2,emissive:new T.Color('#6a0400'),emissiveIntensity:.5});add(lob(false),m,0,-.05,0,TM);add(lob(true),m,0,.05,0,TT);
 const bt=tex(3072,220,(x,w,h)=>{x.fillStyle='#fff6e6';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle='#2a1420';const b=i%5==0;x.fillRect(i*w/60-(b?5:2.5),0,b?10:5,b?62:36)}for(let i=0;i<12;i++)wr(x,String(i*5),i*w/12+(i?0:26),138,118,'#d81e1e')});bt.wrapS=T.RepeatWrapping;
 const band=new T.Mesh(new T.CylinderGeometry(1.012,1.012,.3,96,1,true),new T.MeshStandardMaterial({map:bt,roughness:.4}));band.position.y=.1;TT.add(band);TM.add(TT);
 const ar=add(new T.ConeGeometry(.1,.2,3),M('#fff',.3),0,-.2,1.0,TM);ar.rotation.x=.12;
 const g=M('#35b84a',.45,{clearcoat:.6,side:2});for(let i=0;i<6;i++){const a=i/6*6.283,s=new T.Shape();s.moveTo(0,-.09);s.quadraticCurveTo(.3,-.16,.62,0);s.quadraticCurveTo(.3,.16,0,.09);const e=new T.ExtrudeGeometry(s,{depth:.03,bevelSize:.015,bevelThickness:.015,bevelSegments:2,curveSegments:16}),p=e.attributes.position;for(let j=0;j<p.count;j++){const X=p.getX(j);p.setZ(j,p.getZ(j)+.1*Math.sin(X*4.2)-X*X*.5)}e.computeVertexNormals();const l=add(e,g,0,.7,0,TT);l.rotation.order='YXZ';l.rotation.set(-Math.PI/2,a,0)}const st=add(new T.CylinderGeometry(.06,.085,.36,16),g,.03,.86,0,TT);st.rotation.z=-.2;S.add(TM)}
const tom=(x,y,z,s,ry,tw,rz=0,sq=1)=>{TM.visible=s>.01;TM.position.set(x,y+s*.87*sq,z);TM.scale.set(s/Math.sqrt(sq),s*sq,s/Math.sqrt(sq));TM.rotation.set(0,ry,rz);TT.rotation.y=tw};
const tl=pl('#ff5a3a',0,0,1,2,5,S);
// ---- libros
const BC=['#ff6a45','#2fc4ff','#ffc93d','#8a6bff','#ff5ca8','#35dba0','#4a7dff'];
const NB=13,BK=Array.from({length:NB},(_,i)=>mkB(BC[i%7],1.2+h3(i,1,1)*.2));
// torre: cuándo cae cada libro y cuándo desaparece
const BI=i=>i<5?-1:[7.55,7.95,8.35,8.7,9.0,9.3,9.55,9.75][i-5],BO=i=>17.0+(NB-1-i)*.25;
// ---- libro abierto
const OB=new T.Group(),PGm=new T.MeshStandardMaterial({side:2,roughness:.9,color:'#cfc8ba',map:tex(400,520,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#8a90b8';for(let i=0;i<13;i++)x.fillRect(46,56+i*33,i%4==3?170:300,11);x.fillStyle='#ff7a5c';x.fillRect(46,24,130,16)})});{const cv=M('#4a5dff',.45,{clearcoat:.5}),pg=M('#d8d0c0',.95);for(const s of[-1,1]){const h=new T.Group();box(.98,.05,1.26,cv,s*.49,.0,0,.02,h);box(.92,.1,1.18,pg,s*.46,.075,0,.03,h);const q=new T.Mesh(new T.PlaneGeometry(.9,1.16),PGm);q.rotation.x=-Math.PI/2;q.position.set(s*.46,.128,0);q.receiveShadow=true;h.add(q);h.rotation.z=s*.12;OB.add(h)}S.add(OB)}
const FP=Array.from({length:3},()=>{const g=new T.PlaneGeometry(.9,1.16,10,1);g.translate(.45,0,0);const m=new T.Mesh(g,PGm);m.castShadow=true;const h=new T.Group();m.rotation.x=-Math.PI/2;h.add(m);OB.add(h);return h});
const book=(x,y,z,s,sp,t)=>{OB.visible=s>.01;OB.position.set(x,y,z);OB.scale.setScalar(Math.max(.001,s));OB.rotation.set(.42,.0,0);FP.forEach((h,i)=>{h.visible=sp>0;const q=(t*sp+i/3)%1;h.position.y=.15;h.rotation.z=.12+q*(Math.PI-.24)})};
// ---- mosca, avión y armario
const FY=new T.Group(),wg=[];{const b=M('#2b2440',.3,{clearcoat:1});add(new T.SphereGeometry(.11,24,18),b,0,0,0,FY).scale.set(1.25,1,1);for(const s of[-1,1])add(new T.SphereGeometry(.05,16,12),glow('#ff5a6a',1.6),.1,.05,s*.06,FY);for(const s of[-1,1]){const w=add(new T.CircleGeometry(.13,20),new T.MeshBasicMaterial({color:'#d8f0ff',transparent:true,opacity:.65,side:2}),-.03,.1,s*.09,FY);w.scale.set(.75,1.2,1);wg.push(w)}S.add(FY)}
const fly=(x,y,z,t,on)=>{FY.visible=on;FY.position.set(x,y,z);FY.scale.setScalar(1.35);wg.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.7+Math.sin(t*95)*.6));FY.rotation.y=Math.sin(t*3)*.6};
const AV=new T.Group();{const m=M('#fff',.7,{side:2,flatShading:true}),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([.6,0,0,-.45,.12,.42,-.4,0,.05, .6,0,0,-.4,0,-.05,-.45,.12,-.42, .6,0,0,-.4,0,.05,-.42,-.2,0, .6,0,0,-.42,-.2,0,-.4,0,-.05],3));g.computeVertexNormals();AV.add(new T.Mesh(g,m));S.add(AV)}
const CB=new T.Group(),DR=[];{const w=M('#5a6bd8',.4,{clearcoat:.7}),i=M('#ffb765',.8);box(2.7,.1,1.1,w,0,2.55,0,.04,CB);box(2.7,.1,1.1,w,0,.05,0,.04,CB);for(const s of[-1,1])box(.1,2.5,1.1,w,s*1.3,1.3,0,.04,CB);box(2.6,2.5,.06,M('#c9702c',.8),0,1.3,-.5,.02,CB);box(2.5,.07,.9,w,0,1.72,0,.02,CB);[['#ff7a5c',-.8],['#ffd24d',0],['#5fd6ff',.8]].forEach(([c,x])=>{const m=M(c,.3,{clearcoat:1});add(new T.CylinderGeometry(.25,.21,.4,36),m,x,1.96,0,CB);add(new T.SphereGeometry(.05,14,10),m,x,2.22,0,CB)});for(const s of[-1,1]){const h=new T.Group();h.position.set(s*1.32,1.3,.56);const d=box(1.3,2.4,.08,M('#7f8df0',.35,{clearcoat:.8}),-s*.65,0,.03,.04,h);add(new T.SphereGeometry(.07,20,14),M('#ffd98a',.2,{metalness:1}),-s*1.15,0,.12,h);CB.add(h);DR.push(h)}S.add(CB)}
const cbl=pl('#ffcf70',0,0,1.4,.6,6,S);
// ---- pizarra con la cuenta atrás
const PZ=screen(3.0,1.35,900,405,M('#20212e',.4,{clearcoat:.6}));
const Q=T0=>x=>x;const RG=20.32;
window.EV=[['whoosh',.05,1,.5],['pop',.42,.7,.9],...[1.2,1.7,2.2,2.7].map((x,i)=>['tic',x,i%2?1.2:1,.6]),['pop',3.35,1,.4],...Array.from({length:8},(_,i)=>['madera',BI(i+5),.75-i*.03,.75]),...[7.3,7.75,8.2,8.65].map(x=>['zumb',x,1+h3(x,1,1)*.2,.35]),['whoosh',8.5,1.5,.45],['whoosh',9.85,1,.5],['madera',11.0,1.4,.4],['acorde',11.35,1,.7],['pop',12.35,.8,.7],...Array.from({length:9},(_,i)=>['clic',12.95+i*.1,1.1+i*.05,.6]),['acorde',14.0,1.25,.3],...Array.from({length:11},(_,i)=>['tic',14.75+i*.5,i%2?1.2:1,.7]),...Array.from({length:NB},(_,i)=>['pop',BO(i),1.9-i*.07,.5]),...Array.from({length:14},(_,i)=>['papel',16.5+i*.26,1.3,.28]),['ring',RG,1,.9],['acorde',RG+.05,1,.8],['pop',22.75,1,.5],['whoosh',24.2,1,.5],['acorde',25.2,1.25,.7]];
window.render=t=>{E.on=false;E.key=115;E.bg=[.72,.72,.72];const ax=A(t),ss=1+ax*.05,rz=Math.sin(t*2.1)*.035;const HK=t<3.3,B=t>=3.3&&t<5.45,C=t>=5.45&&t<9.9,K=t>=9.9&&t<12.75,W=t>=12.75&&t<14.6,G=t>=14.6&&t<RG,RI=t>=RG&&t<22.7,Z=t>=22.7;
 let cz=14.2,cy=1.28,dy=1.2,sk=0,L=0;const out=sm(t,22.6,22.85);
 // tomate
 const tick=Math.sin(Math.floor(t*4)*Math.PI)*0+(Math.floor(t*4)%2?1:-1)*.035*Math.exp(-((t*4)%1)*5);
 let tx=.62,ty=0,tz=1.0,ts=.0;tl.intensity=0;
 if(HK){const q=t+.12,f=.42;let y=q<f?3.6*(1-(q/f)**2):q<f+.38?.55*4*((q-f)/.38)*(1-(q-f)/.38):0;const e=sm(t,.75,1.2);tom(mix(.75,.12,e),y,mix(1,1.25,e),.62,-.25+Math.sin(t*2)*.15,0,tick+hit(t,.3,.1),1+hit(t,.3,.3)+hit(t,.68,.15));tl.intensity=7;tl.position.set(.3,1,2.4)}
 else if(B)tom(-1.0,.15,1.1,.42,-.3,0,tick);
 else if(C)tom(0,0,0,0,0,0);
 else if(K){const o=sm(t,10.95,11.4),j=cl((t-12.2)/.45);tom(0+j*.1,mix(.12,0,j)+Math.sin(j*Math.PI)*1.0+(t<12.2?Math.max(0,Math.sin(t*6))*.05*o:0),mix(-.85,1.0,j),.5,-.2+t*.3,0,tick,1+hit(t,12.65,.25))}
 else if(W){const k=back(t,12.75,.4),w=cl((t-12.95)/.9),st=Math.floor(w*9)/9+Math.min(1,(w*9%1)*3)/9*(w<1?1:0);tom(.0,Math.sin(t*3)*.03+.0,1.5,.5+.4*k,0,-Math.min(1,st)*25/60*6.283,tick*.6,1+hit(t,13.9,.1));tl.intensity=3.5;tl.position.set(0,1.4,3.2)}
 else if(G){const w=cl((t-16.2)/(RG-16.2));tom(1.35,0,1.35,.42,-.2,-25/60*6.283*(1-w),tick*(1+w*1.6),1)}
 else if(RI){const q=t-RG,v=Math.exp(-q*1.3);tom(mix(1.35,.95,sm(q,0,.3)),Math.abs(Math.sin(q*11))*.4*v,1.35,.42+.2*back(t,RG,.3),-.2,0,Math.sin(q*75)*.13*v,1+Math.sin(q*22)*.08*v);tl.intensity=9*v;tl.position.set(1,1.2,2.8)}
 else{const q=sm(t,24.0,24.3);tom(1.12,0,1.5,.6*(1-q),-.2,-25/60*6.283*back(t,23.0,.7),tick)}
 // estudiante
 let on=true,x=-.55,z=-.1,sc=.95,y=0,s=1,r=[0,.12,Math.sin(t*1.9)*.03],f={m:'n',open:blink(t,.9),smile:1},gr=0;
 if(HK){const q=sm(t,.75,1.2);x=mix(-.85,-.5,q);r=[.08,.25,q*Math.sin(t*4)*.07];s=1+hit(t,.4,.1);f=t<.45?{m:'n',open:1.25,smile:.4,ly:-2.2,lx:1.4}:q>.8?{m:'happy',smile:1.5}:{m:'n',open:1.15,smile:1.2,lx:1.6,ly:1}}
 else if(B){x=-1.15;z=-.1;sc=.85;const w=Math.sin(t*3);r=[0,.2+w*.15,0];f={m:'angry',open:.9,smile:-.6,lx:1.6,ly:0}}
 else if(C){x=-.5;const d=t>7.25;if(!d){r=[.22,.05,0];f={m:'n',open:.8,smile:.5,lx:Math.sin(t*5)*1.6,ly:2.2}}else{const a=t-7.25;const px=t<8.45?Math.sin(a*4.2)*1.3:mix(-1.8,1.8,cl((t-8.45)/.75));f={m:t>9.35?'sad':'n',open:1.2,smile:-.4,lx:t>9.35?2:px*1.9,ly:t<8.45?-1.6+Math.cos(a*5):t<9.35?-1.8:-.6,talk:t>9.4?.3:0};r=[-.06,cl(px*.22,-.4,.4),Math.sin(a*4.2)*.07]}BI;for(let i=5;i<NB;i++)s+=hit(t,BI(i),.035)}
 else if(K){const o=sm(t,11.0,11.4),p=sm(t,9.9,10.35);x=mix(-2.4,-1.28,p);y=Math.abs(Math.sin((t-9.9)*9))*.22*(1-sm(t,10.3,10.5));z=1.0;sc=.72;r=[0,.55,-.05];f={m:'n',open:mix(.95,1.35,o),smile:mix(-.3,1,o),talk:o>.5&&t<11.9?.45:0,lx:1.8,ly:-.4};if(t>12.2)f.m='happy'}
 else if(W){x=-.55;z=-1.0;sc=1.0;y=.35+hop(t,13.85,.4,.3);r=[.12,.1,0];f={m:'n',open:1.3,smile:1,talk:t>13.4&&t<14.3?.75:.0,lx:.8,ly:1.8}}
 else if(G){const fo=t>16.1;x=-.45;r=[.2,.03,0];s=1+Math.sin(t*9)*.012;f={m:fo?'angry':'n',open:fo?.85:blink(t,.5),smile:fo?.4:1.1,lx:fo?((t*2.6)%1-.5)*4.2:1.6,ly:fo?2.3:.6};if(t<15.9)y=hop(t,15.3,.35,.25)}
 else if(RI){const q=t-RG;y=Math.abs(Math.sin(q*5.4))*.8*Math.exp(-q*1.1);const re=sm(t,21.25,21.7);r=[-.12-.22*re,.12,Math.sin(q*5.4)*.1*Math.exp(-q)-.14*re];s=1-.06*re+Math.sin(t*2.4)*.02*re;f=re>.5?{m:'sleep',smile:1.5}:{m:'happy',smile:1.6,talk:.6}}
 if(Z&&out>=1)on=false;if(on)put(St,x-out*3.2,y,z,sc,s,r,f,1.06,gr,t);else vis(St,false);
 // torre de libros y libro
 const tw=C||G||HK||B,bx=HK||B?1.5:C?1.42:-1.5,bz=HK||B?-1.0:C?-.35:-.75;let h=0;
 BK.forEach((b,i)=>{let v=tw,yy=0,k=1;if(HK||B)v=i<6;else if(C){const q=t-BI(i);v=q>0;yy=3*Math.max(0,1-(q/.2)**2)*(q<.2?1:0)}else if(G){const q=t-BO(i);if(q>0){k=1-cl(q/.22);yy=cl(q/.22)*1.1}if(k<=.01)v=false}
  b.visible=v;if(!v)return;b.position.set(bx+(h3(i,2,2)-.5)*.16+(C?Math.sin(t*3+i*.3)*.006*i:0),h+yy,bz);b.rotation.y=(h3(i,3,3)-.5)*.5+(G&&k<1?(1-k)*3:0);b.scale.set(k,k*(G?.72:1),k);h+=.24*(G?k*.72:1)});
 const ob=C?back(t,5.45,.35):G?back(t,14.6,.35):RI?1-sm(t,RG+.05,RG+.3):0;book(-.45,.16,1.5,ob*.74,C?(t<7.2?.5:0):G&&t>16.1?2.6+sm(t,17,19.5)*2:0,t);
 // distracciones
 const a=t-7.25;if(C&&a>0&&t<8.6)fly(-.45+Math.sin(a*4.2)*1.35,2.35+Math.sin(a*7.5)*.3+sm(t,8.35,8.6)*3,.9+Math.cos(a*4.2)*.5,t,true);else if(G&&t>16.5&&t<19.2){const q=t-16.5;fly(-.45+Math.sin(q*4)*1.45,2.2+Math.sin(q*7)*.3+sm(t,18.8,19.2)*3,1+Math.cos(q*4)*.5,t,true)}else fly(0,0,0,t,false);
 {const q=(t-8.45)/.85;AV.visible=C&&q>0&&q<1;AV.position.set(mix(-3.2,3.2,q),2.5+Math.sin(q*3.1)*.5,.8);AV.rotation.set(Math.sin(q*6)*.3,.15,Math.cos(q*3.1)*.25)}
 // armario
 const ck=K?back(t,9.9,.4)*(1-sm(t,12.55,12.75)):0;show(CB,ck);CB.position.set(.25,0,-1.1);const od=back(t,10.95,.55);DR[0].rotation.y=-1.95*(t>10.95?od:0);DR[1].rotation.y=1.95*(t>10.95?od:0);cbl.intensity=K&&t>10.95?8*sm(t,10.95,11.2):0;cbl.position.set(.2,1.2,-.3);if(K){CB.position.y=0;TM.position.x+=.25*(1-cl((t-12.2)/.45));if(t<10.95)TM.visible=false;E.key=mix(60,90,sm(t,11,11.4));E.bg=[.45,.45,.5]}
 // cuenta atrás
 const pk=G||RI&&t<22.5?back(t,14.62,.35)*(1-sm(t,22.3,22.5)):0;show(PZ.g,pk);PZ.g.position.set(.32,3.75,-1.4);if(pk>.01){const x=PZ.x,w=cl((t-16.2)/(RG-16.2)),sec=Math.max(0,Math.ceil(1500*(1-w))),mm=String(Math.floor(sec/60)).padStart(2,'0'),se=String(sec%60).padStart(2,'0');x.fillStyle='#0b0a18';x.fillRect(0,0,900,405);const c=RI?(Math.floor(t*8)%2&&t<21.2?'#ffd24d':'#5fffa8'):'#ff6a4d';wr(x,mm+':'+se,450,185,250,c);x.fillStyle='#2a2844';x.beginPath();x.roundRect(80,330,740,26,13);x.fill();x.fillStyle=c;x.beginPath();x.roundRect(80,330,Math.max(26,740*w),26,13);x.fill();PZ.up();PZ.g.rotation.z=RI?hit(t,RG,.05):0}
 FX.visible=(C||HK||B)&&out<1;FX.scale.setScalar(.92);FX.position.set(HK||B?-2.05:-2.05,0,-1.5);
 // narrador
 if(B){const e=back(t,3.31,.4),w=sm(t,4.35,4.45)*(1-sm(t,4.75,4.85));cz=mix(13.4,12.8,sm(t,3.3,5.4));cy=1.0;put(Pr,mix(1.5,.62,e),0,3.0,mix(.55,.86,cl(e)),ss,[.1,-.12,.08+Math.sin(t*5)*.02],{m:'n',smile:1.4,talk:ax,wide:1.25,open:1,wink:w>.5,lx:-.4},1.08,0,t)}
 else if(t<24.18){const m=sm(t,22.6,22.95),hid=W?1:0,x0=G||RI?-1.5:K?1.5:1.42,z0=G||RI?-.6:1.9;const jp=RI?Math.abs(Math.sin((t-RG)*6))*.4*Math.exp(-(t-RG)*.9):G?h:K?hop(t,11.1,.4,.25):0;const sc0=G||RI?.4:.36;put(Pr,mix(W?1.45:x0,-.35,m),jp+Math.sin(m*Math.PI)*.4,mix(W?1.9:z0,.8,m),mix(sc0,.88,m),ss,[0,mix(G||RI?.4:-.4,.12,m),rz],{m:RI&&t<21.6?'happy':'n',open:HK||W?1.15:blink(t,1),smile:1,talk:ax,wide:1.1,lx:mix(G||RI?1.4:-1.4,1,m),ly:-.3*(1-m)},1.05,0,t)}
 if(t>=24.18){L=fin(t,24.2,Pr,.88,.88,{},-.35,.8);if(!ph.visible)put(Pr,-.35,0,.8,.88,ss,[0,.12,0],{m:'n',talk:ax,smile:1.2,wide:1.1},1.08,0,t);cz=mix(13.6,17.6,L);cy=mix(1.28,2.45,L);dy=mix(1.2,.4,L)}else ph.visible=false;
 if(HK)cz=mix(12.9,14.0,sm(t,.1,1.4));if(K)cz=mix(13.6,12.9,sm(t,10.9,12));if(W)cz=mix(13.2,12.5,sm(t,12.75,14.4));if(G)cz=mix(14.2,13.6,sm(t,14.6,20.2));if(RI){cz=14.1;sk=.06*Math.exp(-(t-RG)*3.5)}if(Z&&L==0)cz=mix(14.1,13.6,out);sk+=C?[...Array(8)].reduce((s,_,i)=>s+(t>BI(i+5)?.02*Math.exp(-(t-BI(i+5))*9):0),0):0;
 flash(RI?Math.exp(-(t-RG)*4)*.45:K?sm(t,10.95,11.3)*.14*(1-sm(t,12.2,12.5)):0,K?.25:1.1,K?1.0:1,K?-.2:-.2,K?3.6:5);burst(t,RI?RG:-9,.9,1.2,.9,1.1);
 TX(t,SUB,'','',B||Z||C||G||W?'':'Historia real · Francesco Cirillo');view(t,0,cy,dy,cz,sk,L)};

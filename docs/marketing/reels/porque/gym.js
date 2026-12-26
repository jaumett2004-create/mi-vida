// «¿Por qué quieres entrenar… y nunca vas?» : zapatillas con cabeza, un disco que se da la vuelta y un gimnasio al fondo
import {T,RB,S,cam,M,mk,im,D,set,done,spot,pl,draw,halo,plane,caps,tag,on,cl,sm,mix,back,hs,spr,kf,glow,head} from './kit.js';
S.fog=new T.Fog('#050414',30,80);
const V3=T.Vector3,key=spot('#fff0dc',1500,.55),rA=pl('#5a78ff',420),rB=pl('#ff5a8a',260),fr=pl('#ffffff',60,0,1.6),col=new T.Color();
const base=mk(new T.CircleGeometry(90,64),M('#0b0a1c',.35,{metalness:.4}));base.rotation.x=-Math.PI/2;base.position.y=-1.2;
// ciudad de noche
const NB=70,ct=im(new T.BoxGeometry(1,1,1),M('#191a3a',.6),NB),wn=im(new T.PlaneGeometry(.32,.42),glow('#ffcf7a',.8),420,false);{let w=0;for(let i=0;i<NB;i++){const x=(hs(i)-.5)*52,z=-19-hs(i,2)*22,h=4+hs(i,3)*13,s=2+hs(i,4)*2;set(ct,i,x,h/2-1.2,z,0,0,0,s,h,s);for(let k=0;k<6&&w<420;k++)set(wn,w++,x+(hs(i,k+9)-.5)*s*.7,hs(i,k+20)*h*.85-.6,z+s/2+.02)}done(ct,NB);done(wn,w)}
// el disco: pista de atletismo
const DK=new T.Group();S.add(DK);const dm=M('#b8402f',.55,{clearcoat:.2}),disc=mk(new T.CylinderGeometry(5.3,5.3,.5,96),dm,DK);disc.position.y=-.26;const rim=mk(new T.TorusGeometry(5.3,.09,12,120),glow('#ffb45a',1.5),DK,false);rim.rotation.x=Math.PI/2;rim.position.y=-.26;for(const r of[2.1,3.0,3.9,4.8]){const l=mk(new T.TorusGeometry(r,.035,6,120),M('#fff',.6),DK,false);l.rotation.x=Math.PI/2;l.position.y=.01}
const ST=im(new T.BoxGeometry(.5,.03,.12),M('#ffd9c9',.6),24,false);DK.add(ST);
// zapatilla
const prof=new T.Shape();prof.moveTo(-1.4,.3);prof.lineTo(-1.52,1.25);prof.quadraticCurveTo(-1.5,1.55,-1.2,1.42);prof.quadraticCurveTo(-.6,1.1,-.1,1.38);prof.quadraticCurveTo(.1,1.45,.25,1.3);prof.quadraticCurveTo(.8,.85,1.3,.78);prof.quadraticCurveTo(1.75,.7,1.72,.3);prof.closePath();
const gU=new T.ExtrudeGeometry(prof,{depth:.74,bevelEnabled:true,bevelSize:.18,bevelThickness:.22,bevelSegments:5,curveSegments:16});gU.translate(0,0,-.37);
const gS=new RB(3.75,.42,1.42,5,.2),gL=new T.CapsuleGeometry(.065,.62,4,8),gB=new RB(.17,.72,.06,3,.03);
const shoe=(c,c2='#ffffff')=>{const G=new T.Group(),I=new T.Group();G.add(I);S.add(G);const m=M(c,.4,{clearcoat:.5,emissive:c,emissiveIntensity:.12});mk(gU,m,I);const s=mk(gS,M('#fff',.4),I);s.position.set(.1,.2,0);for(let i=0;i<4;i++){const l=mk(gL,M(c2,.5),I,false);l.rotation.x=Math.PI/2;l.position.set(.28+i*.24,1.36-i*.135,0)}for(const z of[.6,-.6])for(let i=0;i<2;i++){const b=mk(gB,M(c2,.5),I,false);b.position.set(-.42+i*.34,.78,z);b.rotation.z=-.45}
 const h=head(.72);I.add(h);h.position.set(-.72,1.95,0);G.h=h;G.I=I;G.m=m;
 G.run=(t,f=1,k=1)=>{const a=Math.sin(t*f*9),b=Math.abs(a);I.position.y=b*.5*k;I.rotation.z=(Math.cos(t*f*9)*.22-.04)*k;I.scale.set(1+.06*(1-b)*k,1-.09*(1-b)*k,1)};return G};
const ME=shoe('#7b5cff'),G1=[0,1,2].map(()=>shoe('#2aa8ff')),G2=[0,1,2].map(()=>shoe('#ff7a1a'));
// sofá y goma
const SO=new T.Group();S.add(SO);{const m=M('#c2405f',.75);const p=(w,h,d,x,y,z)=>{const e=mk(new RB(w,h,d,5,.2),m,SO);e.position.set(x,y,z)};p(1.7,.75,3,0,.45,0);p(.65,2.2,3,-.8,1.1,0);p(1.8,1.25,.55,.05,.65,1.5);p(1.8,1.25,.55,.05,.65,-1.5);const q=mk(new RB(1.2,.35,1.2,4,.15),M('#ff8aa3',.8),SO);q.position.set(.15,.95,.5)}
const goM=M('#ff3d5a',.35,{emissive:'#ff1a3a',emissiveIntensity:.8}),go=mk(new T.BufferGeometry(),goM);
// depósito de ganas
const TU=new T.Group();S.add(TU);const gl=mk(new T.CylinderGeometry(.62,.62,5.2,40,1,true),M('#bcd0ff',.08,{transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false}),TU,false);gl.position.y=2.6;for(const y of[.05,5.2]){const r=mk(new T.TorusGeometry(.64,.09,10,40),M('#dfe6ff',.2,{metalness:.8}),TU);r.rotation.x=Math.PI/2;r.position.y=y}const liM=glow('#ff8a1f',1.25),li=mk(new T.CylinderGeometry(.52,.52,1,32),liM,TU,false);
// gimnasio
const GY=new T.Group();S.add(GY);GY.position.set(0,-1.2,-10.5);{const b=mk(new RB(8,5.6,4,5,.25),M('#2a2c5a',.5),GY);b.position.y=2.8;const r=mk(new RB(8.6,.45,4.6,4,.15),M('#4a4e94',.4),GY);r.position.y=5.7}
const dorM=glow('#ffd27a',.25),dor=mk(new T.PlaneGeometry(2.3,3.1),dorM,GY,false);dor.position.set(0,1.6,2.03);const wiM=[...Array(4)].map((_,i)=>{const m=glow('#ffd27a',.12),w=mk(new T.PlaneGeometry(1.15,1.5),m,GY,false);w.position.set([-3,-1.75,1.75,3][i],2.2,2.03);return m});
const sg=plane(512,220);S.remove(sg);GY.add(sg);sg.write('GYM','#fff',200,10);sg.position.set(0,4.45,2.1);sg.scale.setScalar(.85);const gh=halo('#ffc46a',.5);gh.position.set(0,1.6,-8);gh.scale.setScalar(11);
// razones: corazones
const hs1=new T.Shape();hs1.moveTo(0,-.5);hs1.bezierCurveTo(-1,.15,-.55,.8,0,.35);hs1.bezierCurveTo(.55,.8,1,.15,0,-.5);const HG=new T.ExtrudeGeometry(hs1,{depth:.16,bevelEnabled:true,bevelSize:.07,bevelThickness:.08,bevelSegments:4});HG.center();const HE=im(HG,M('#ff3d6e',.25,{clearcoat:1,emissive:'#ff1a50',emissiveIntensity:.35}),40);
// lápiz y camino
const PE=new T.Group();S.add(PE);{const a=mk(new T.CylinderGeometry(.34,.34,4.2,6),M('#ffd21a',.4),PE);a.position.y=3.05;const c=mk(new T.ConeGeometry(.34,.85,6),M('#ffe2b8',.7),PE);c.rotation.x=Math.PI;c.position.y=.53;const d=mk(new T.ConeGeometry(.13,.32,6),M('#15131f',.4),PE);d.rotation.x=Math.PI;d.position.y=.16;const g=mk(new T.CylinderGeometry(.35,.35,.5,16),M('#ff8aa3',.6),PE);g.position.y=5.4}
const cur=new T.CatmullRomCurve3([[2.6,3.4],[3.6,1.2],[1.2,-.2],[-2.2,-1.2],[-2.6,-3.4],[-.4,-5],[0,-7],[0,-8.4]].map(p=>new V3(p[0],0,p[1]))),NC=150,CP=cur.getSpacedPoints(NC-1);const PT=im(new RB(.34,.07,.34,2,.03),glow('#ffd34d',1.7),NC,false);
const yAt=z=>z<-5?mix(.05,-1.1,cl((-z-5)/1.2)):.05;
// papel con la frase
const PA=new T.Group();S.add(PA);const pp=mk(new RB(6,7.6,.14,4,.06),M('#17153a',.6,{emissive:'#0d0b2a',emissiveIntensity:.6}),PA);const sc=plane(560,700);S.remove(sc);PA.add(sc);sc.position.z=.1;
const chip=(txt,c,k)=>{const cv=document.createElement('canvas');cv.width=1000;cv.height=380;const x=cv.getContext('2d');x.fillStyle=c;x.beginPath();x.roundRect(6,6,988,368,90);x.fill();x.fillStyle='#fff';x.strokeStyle='#fff';x.lineWidth=20;x.lineCap=x.lineJoin='round';
 if(k==0){x.beginPath();x.roundRect(90,100,190,185,28);x.stroke();x.fillRect(90,100,190,55);x.beginPath();x.moveTo(140,75);x.lineTo(140,115);x.moveTo(230,75);x.lineTo(230,115);x.stroke();x.fillRect(160,195,50,50)}if(k==1){x.beginPath();x.arc(185,190,100,0,7);x.stroke();x.beginPath();x.moveTo(185,125);x.lineTo(185,195);x.lineTo(232,225);x.stroke()}if(k==2){x.beginPath();x.arc(185,150,78,2.6,.55);x.quadraticCurveTo(220,250,185,310);x.quadraticCurveTo(150,250,118,190);x.fill();x.fillStyle=c;x.beginPath();x.arc(185,150,32,0,7);x.fill();x.fillStyle='#fff'}
 x.font='700 138px U';x.textBaseline='middle';x.fillText(txt,335,196);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const G=new T.Group();PA.add(G);const p=new T.Mesh(new T.PlaneGeometry(5.4,2.05),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,color:'#d8d8d8'}));p.position.z=.06;G.add(p);return G};
const CH=[chip('El martes','#7b5cff',0),chip('a las 19:00','#e8493f',1),chip('en el gym','#0fa36b',2)];
const sp=im(new T.SphereGeometry(.08,8,6),glow('#ffd27a',2),170,false);
const tU=tag('tú','#ffd34d',62),tS=tag('el sofá','#fff',50),tG=tag('ganas','#ff8a1f',52,'#fff'),tN=tag('¡a tope!','#ff8a1f',52,'#fff'),t1=tag('grupo 1','#2aa8ff',60,'#fff'),t2=tag('grupo 2','#ffa21f',60),tR=tag('razones','#ff3d6e',56,'#fff'),tV=tag('dando vueltas','#fff',54),tF=tag('su frase','#ffd34d',58),tA=tag('ese amigo','#b8c4ff',58),tY=tag('2002','#fff',88);
const CAP=caps('¿Por qué quieres *entrenar… | y *nunca *vas? | Crees que te | faltan *ganas. | Y *no es eso. | En *2002~3 | unos científicos | *lo *probaron. | A un grupo | le dieron *razones | para moverse. | Le entraron | *más *ganas… | y entrenó | *casi *lo *mismo. | A otro le dieron | las *mismas razones, | y además | le hicieron escribir | *una *frase. | *Esos *sí que fueron. | ¿Y qué ponía | en la *frase? | Qué *día, | a qué *hora, | y en qué *sitio. | *Envíaselo a quien | siempre dice: | *«mañana *empiezo».',
[.07,.32,.48,.8,1.8,2,2.52,3.28,3.56,3.68,3.84,4.2,4.88,5.04,5.2,5.44,6.08,6.24,6.4,6.64,7.04,7.28,7.92,8.08,8.96,9.12,9.2,9.56,9.68,10,10.48,10.64,11.52,11.72,12.16,12.44,13.24,13.36,13.92,14.24,14.4,15.2,15.36,15.68,15.8,16.08,16.4,16.72,17.48,17.6,18.08,18.24,18.64,19.04,19.28,20.08,20.56,20.72,20.92,21.84,22.08,22.24,22.56,22.64,22.8,24.208,24.32,24.92,25.04,25.36,25.72,25.84,26,26.16,27.04,27.64,27.72,28,28.4,29.12,29.6],30.4);
// ---- tiempos
const FL=[5.85,14.85,26.75],FD=.62,CY=2.8,END=30.8;
const flip=t=>{for(const a of FL)if(t>a&&t<a+FD){const e=cl((t-a)/FD),q=e*e*(3-2*e);return[q<.5?q*Math.PI:(q-1)*Math.PI,q]}return[0,1]};
const side=t=>t<FL[0]+FD/2?0:t<FL[1]+FD/2?1:t<FL[2]+FD/2?2:0;
const cyc=u=>{const c=((u%CY)+CY)%CY;return c<1.95?{x:mix(-1.15,1.7,1-(1-c/1.95)**1.7),c,run:1,v:c/1.95}:c<2.13?{x:mix(1.7,-1.35,((c-1.95)/.18)**1.5),c,run:0,v:.5}:{x:-1.35+.2*sm(c,2.3,2.8),c,run:0,v:0}};
const EV=window.EV=[];const ev=(...a)=>EV.push(a);
for(const o of[0,2.8]){for(let i=0;i<5;i++)ev('madera',o+.18+i*.35,.8+i*.06,.45);ev('crujido2',o+.7,1.3,.5);ev('whoosh',o+1.8,1.3,.9);ev('boom',o+2.12,1.3,.75)}
for(let i=0;i<14;i++)ev('pop',3.4+i*.14,.7+i*.06,.32);for(const a of FL){ev('whoosh',a,.6,1.1);ev('boom',a+.55,1,.7)}ev('acorde',6.6,.8,.4);for(let i=0;i<9;i++)ev('pop',9.6+i*.17,1+hs(i)*.4,.45);ev('whoosh',11.6,1,.6);for(let i=0;i<18;i++)ev('tic',11.6+i*.17,1+hs(i)*.4,.35);for(let i=0;i<10;i++)ev('madera',11.7+i*.28,.9+hs(i)*.3,.3);ev('clic',14.2,1,.6);
for(let i=0;i<8;i++)ev('pop',16+i*.16,1+hs(i)*.4,.4);ev('whoosh',17.45,.9,.8);for(let i=0;i<7;i++)ev('tiza',17.95+i*.24,.9+hs(i)*.25,1);ev('acorde',19.75,.9,.5);ev('whoosh',20.05,1.2,.9);for(let i=0;i<3;i++){ev('madera',20.3+i*.2,1,.5);ev('tintin',21+i*.18,1+i*.15,.7)}ev('whoosh',21.7,.7,1);ev('papel',22.1,1,.8);ev('papel',22.8,.8,.7);ev('zumb',23.45,.6,.5);
[24.3,25.25,26.05].forEach((a,i)=>{ev('boom',a,1.3,.8);ev('tintin',a+.03,1+i*.2,.8)});for(let i=0;i<4;i++)ev('madera',28.2+i*.36,.8+i*.06,.42);ev('crujido2',28.7,1.3,.5);ev('whoosh',29.8,1.3,.9);ev('boom',30.1,1.3,.7);ev('boom',27.33,1.3,.4);
const tP=new V3();const ringPos=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
window.render=t=>{
 const sd=side(t),[fx,fq]=flip(t),u=t>FL[2]?t-END:t;
 const C0=[1.2,5.2,20.5,.35,2.0,-1.5];
 const c=kf(t,[[0,...C0],[1.9,-1.6,5.6,20,.4,2.2,-1.5],[2.8,-.6,4.8,18.5,-.3,2.3,-1],[4.6,1.9,5.8,20.5,.5,2.6,-1.5],[5.8,.6,7,21,.2,2.2,-2],[7.4,-2.5,13.5,21,0,.9,-3],[9,2.2,12.5,20.5,0,1,-3],[11.4,-2,11,19.5,0,1.2,-3],[13.1,2.4,10.5,19.5,0,1.2,-3],[14.7,.6,12.5,20.5,0,1,-3.5],[16.4,-2.6,11.8,20,0,1.1,-3],[18.2,2,13.5,20,0,.6,-3],[19.8,-.8,12.5,20,0,.7,-4],[21.2,0,6.5,11,0,1.4,-8],[22,0,6,16,0,3.6,-3],[23.9,.9,5.4,15.6,0,4,-1.5],[24.6,-1.1,4.9,15.4,0,3.95,-1.5],[26.6,1,5.2,16.4,0,4,-1.5],[27.5,-1,6.4,20.5,.2,2.3,-1.5],[29.2,-1.4,5.7,20.2,.4,2.1,-1.5],[END,...C0]]);
 const Q=cyc(u);let sh=sd==0?spr(Q.c,2.12,.16):0;for(const a of[...FL.map(a=>a+FD),24.33,25.28,26.08])sh+=spr(t,a,.14);
 cam.position.set(c[0]+sh*.4,c[1]+sh,c[2]);cam.lookAt(c[3],c[4]+sh*.5,c[5]);cam.updateMatrixWorld();
 key.position.set(-8,22,16);key.target.position.set(0,0,-1);rA.position.set(12,10,-4);rB.position.set(-12,8,-2);fr.position.set(0,7,14);
 rA.color.set(sd==0?'#7b5cff':sd==1?'#2a8cff':'#8a5aff');dm.color.set(sd==0?'#b8402f':sd==1?'#1f4fa8':'#35206e');S.background.set(sd==0?'#070418':sd==1?'#030a1e':'#0a0420');S.fog.color.copy(S.background);
 DK.rotation.x=fx;DK.position.y=Math.sin(fq*Math.PI)*1.2;DK.updateMatrixWorld();
 const place=(o,x,y,z)=>{tP.set(x,y,z).applyMatrix4(DK.matrixWorld);o.position.copy(tP)};
 // rayas de la pista
 {const v=sd==0?(Q.run?u*3.2:0):t*1.1;for(let i=0;i<24;i++){const a=i/24*6.283-v*.16;set(ST,i,Math.cos(a)*4.35,.02,Math.sin(a)*4.35,0,-a+1.57,0)}done(ST,24)}
 // ---- lado 0: tú, el sofá y la goma
 const A=sd==0;SO.visible=go.visible=A;ME.visible=A&&Math.cos(fx)>.1;
 if(A){SO.rotation.set(fx,.25,0,'XYZ');place(SO,-3.0,Q.c>1.95?.12*spr(Q.c,2.1,1):0,-.2);place(ME,Q.x,.0,.6);ME.rotation.set(fx,-.28,0);ME.run(u,1.15,Q.run?1:.12);ME.I.rotation.z+=Q.run?-.1:Q.c<2.13?.5:.25*Math.exp(-(Q.c-2.13)*6);
  const bl=Math.abs(((t%2.6)+2.6)%2.6-1.1)<.05?.1:1.1;ME.h.face(Q.c>1.9?1.4:bl,Q.c>1.9?-1:1);ME.h.rotation.set(0,.45+Math.sin(u*2)*.25,0);
  const a=new V3(-2.75,1.05,.2),b=new V3(Q.x-1.35,.95+ME.I.position.y,.6),m=a.clone().lerp(b,.5);const te=cl((b.x-a.x)/3.4);m.y-=(1-te)*.8;m.y+=Math.sin(t*46)*.07*te;const cu=new T.QuadraticBezierCurve3(a,m,b);go.geometry.dispose();go.geometry=new T.TubeGeometry(cu,20,mix(.17,.075,te),8);go.visible=fq>.98||fq<.02;goM.emissiveIntensity=.4+1.6*te}
 // ---- depósito
 const f=t<5.9?mix(.16,1,sm(t,3.5,5.3)):sd==1?mix(.3,1,sm(t,11.7,12.8)):sd==2?mix(.3,1,sm(t,16.2,17.1)):.85+.1*Math.sin(t*3);
 const tx=A?3.35:3.7,tz=A?-2.4:-2.6;TU.visible=true;const tuk=A?(t<6?back(t,2.95,.35):0):sd==1?1:1-sm(t,17.3,17.7);TU.scale.setScalar(Math.max(.001,tuk*.86));place(TU,tx,0,tz);TU.rotation.x=fx;li.scale.y=5*f;li.position.y=2.5*f+.05;liM.color.set('#ff8a1f').multiplyScalar(1.05+.45*f+.15*Math.sin(t*14)*f);
 // ---- grupos
 G1.forEach((s,i)=>{s.visible=sd==1;if(sd!=1)return;const sp0=.95,k=sm(t,11.6,12.6),ang=-(t-6)*sp0-Math.max(0,t-11.8)*1.35*k+i*2.094;let[x,z]=ringPos(ang,3.1),ry=-ang+Math.PI/2;ry=Math.atan2(-Math.cos(ang)*-1,-Math.sin(ang)*1);const dx=Math.sin(ang),dz=-Math.cos(ang);ry=Math.atan2(-dz,dx);place(s,x,0,z);s.rotation.set(fx,ry,0);s.scale.setScalar(.66*(t<FL[0]+FD?1:1+.1*spr(t,FL[0]+FD+.1,1)));s.run(t+i*.2,1+.5*k);s.h.rotation.set(0,Math.atan2(cam.position.x-x,cam.position.z-z)-ry+0,0);s.h.face(k>.5?1.35:1,1);s.m.emissiveIntensity=.12+.35*k});
 G2.forEach((s,i)=>{s.visible=sd==2&&t<21.6;if(!s.visible)return;const ang=-(t-15)*.95+i*2.094,go2=20.0+i*.2;let x,y=0,z,ry;const dx=Math.sin(ang),dz=-Math.cos(ang);[x,z]=ringPos(ang,3.1);ry=Math.atan2(-dz,dx);
  if(t>go2-.4){const q=cl((t-go2)/1.15),e=q*q*(3-2*q),p=cur.getPointAt(e),d=cur.getTangentAt(e),w=sm(t,go2-.4,go2);x=mix(x,p.x,w);z=mix(z,p.z,w);y=yAt(z);const r2=Math.atan2(-d.z,d.x);let df=((r2-ry+Math.PI)%6.283+6.283)%6.283-Math.PI;ry+=df*w;if(q>=1)s.visible=false}
  place(s,x,y-.05,z);s.rotation.set(fx,ry,0);s.scale.setScalar(.66);s.run(t+i*.2,t>19.9?1.7:1);s.h.rotation.set(0,Math.atan2(cam.position.x-x,cam.position.z-z)-ry,0);s.h.face(1.1,1)});
 // uno del grupo 1 sí entra: «casi lo mismo», no «nada»
 // corazones
 let n=0;for(const[a0,s]of[[9.55,1],[15.95,2]])if(sd==s)for(let i=0;i<14;i++){const v=(t-a0-i*.11)/1.0;if(v<=0||v>=1)continue;const a=hs(i,s)*6.28,r=1.2+hs(i,3)*2.6;set(HE,n++,Math.cos(a)*r,mix(9,.9,v*v),Math.sin(a)*r-.3,0,t*3+i,Math.sin(t*5+i)*.3,.95*Math.min(1,(1-v)*6))}
 if(sd>0&&t<20)for(let i=0;i<3;i++){const T0=sd==1?10.6:17,S0=(sd==1?G1:G2)[i],k=back(t,T0+i*.1,.3)*(sd==2?1-sm(t,17.6,18):1);if(k>.01){set(HE,n++,S0.position.x,S0.position.y+2.75+Math.sin(t*6+i)*.15,S0.position.z,0,t*2.5,0,.62*k*(1+.12*Math.sin(t*12)))}}done(HE,n);
 // lápiz y camino
 const dr=sm(t,17.9,19.65),wr=sd==2?dr:0;n=0;for(let i=0;i<NC;i++)if(i/NC<wr){const p=CP[i],q=t-20>0?.5+.5*Math.sin(i*.25-t*16):.25;set(PT,n++,p.x,yAt(p.z)+.05,p.z,0,0,0,1+.35*q)}done(PT,n);PT.visible=sd==2&&t<22.2&&fq>.98;
 PE.visible=sd==2&&t>17.35&&t<20.6;if(PE.visible){const p=CP[Math.min(NC-1,Math.floor(dr*(NC-1)))],e=1-(1-cl((t-17.35)/.5))**3,o=sm(t,19.7,20.4);PE.position.set(p.x+o*5,mix(12,yAt(p.z)+.05,e)+Math.abs(Math.sin(t*22))*.12*(dr<1?1:0)+o*9,p.z);PE.rotation.set(.35+Math.sin(t*20)*.05,0,-.5+Math.sin(t*17)*.1);PE.scale.setScalar(1.15)}
 // gimnasio
 const en=sm(t,20.9,21.4)*(1-sm(t,26.9,27.4)),pu=t>20.9&&t<21.9?Math.max(spr(t,21.1,1),spr(t,21.3,1),spr(t,21.5,1)):0;dorM.color.set('#ffd27a').multiplyScalar(.4+.12*Math.sin(t*2)+1.3*en+.6*Math.abs(pu));wiM.forEach((m,i)=>m.color.set('#ffd27a').multiplyScalar(.12+1.1*sm(t,20.95+i*.12,21.1+i*.12)*(1-sm(t,26.9,27.4))));gh.material.opacity=.14+.5*en;sg.material.opacity=.75+.25*Math.sin(t*7);GY.scale.set(1,1+.04*pu,1);
 // papel
 PA.visible=t>21.65&&t<27.2;if(PA.visible){const e=1-(1-cl((t-21.65)/1.0))**3,o=sm(t,26.75,27.15),ab=sm(t,24.02,24.28);PA.position.set(0,mix(1,4.05,e)+Math.sin(t*2.2)*.1+o*12,mix(-9,0,e));PA.rotation.set(-.12+Math.sin(t*1.7)*.05+o*1.2,(1-e)*6.283+Math.sin(t*1.35)*.24*(1-ab*.4),Math.sin(t*1.9)*.035+o*.5);PA.scale.setScalar(mix(.15,.8,e));
  sc.material.opacity=1-ab;sc.write('?','#ffd34d',560,10);sc.scale.setScalar(1+.12*Math.sin(t*(t>23.2?16:6)));
  CH.forEach((g,i)=>{const a=[24.18,25.12,25.95][i],k=cl((t-a)/.17);g.visible=t>a;g.position.set(0,2.35-i*2.35,mix(7,.18,k*k));g.rotation.z=mix([.5,-.5,.4][i],[-.035,.03,-.02][i],k)+.05*spr(t,a+.17,1);g.scale.setScalar(1+.05*Math.sin(t*5+i)*(k>=1?1:0))})}
 // chispas
 n=0;if(sd==1&&t>11.8)G1.forEach((s,j)=>{for(let i=0;i<14;i++){const v=(t*2.2+hs(i,j))%1;set(sp,n++,s.position.x-Math.cos(s.rotation.y)*(1+v*1.6),.3+hs(i,5)*.7+v*.7,s.position.z+Math.sin(s.rotation.y)*(1+v*1.6),0,0,0,1.5*(1-v))}});
 for(const[a,x,y,z]of[[21.2,0,1,-7.5],[24.35,0,6,1.5],[25.29,0,3.9,1.5],[26.12,0,1.8,1.5]])for(let i=0;i<36;i++){const v=t-a;if(v>0&&v<.7){const g=hs(i)*6.28,r=(1-Math.exp(-v*6))*(2+hs(i,2)*3.2);set(sp,n++,x+Math.cos(g)*r,y+Math.sin(g)*r-v*v*5,z+hs(i,3),0,0,0,1.3*(1-v/.7))}}
 if(A)for(let i=0;i<10;i++){const v=(u*3+hs(i)+30)%1;if(Q.run)set(sp,n++,Q.x-1.4-v*1.3,.15+v*.5*hs(i,3),.6+(hs(i,4)-.5)*.9,0,0,0,(1-v)*.9)}done(sp,n);
 // carteles
 const m=ME.position;tU.put(m.x,m.y+3.1+ME.I.position.y,m.z,-40,-45,t<5.75?1:0);tA.put(m.x,m.y+3.1+ME.I.position.y,m.z,-20,-45,on(t,27.35,31));tS.put(-3,0,1.5,30,60,Math.max(t<5.7?back(t+.6,0,.3):0,0));
 tG.put(3.35,5.0,-2.4,-40,-50,A&&t<4.95?on(t,3.2,5.0):0);tN.put(3.35,5.0,-2.4,-60,-50,on(t,4.9,5.85));tY.put(0,.6,0,0,0,on(t,6.45,8.75));
 t1.put(0,0,5.3,0,40,on(t,6.75,14.95));t2.put(0,0,5.3,0,40,on(t,15.35,21.3));tR.put(-2.4,4.8,0,0,0,Math.max(on(t,9.95,11.45),on(t,16.3,17.5)));tG.put(sd?3.7:3.35,sd?4.6:5,-2.6,-60,-40,Math.max(A?on(t,3.2,4.95):0,on(t,11.9,14.7)));tV.put(-.3,0,0,0,0,on(t,13.4,14.95));tF.put(PE.position.x,PE.position.y+3,PE.position.z,-60,-120,on(t,18.3,20.1));
 CAP(t);draw()};
window.ready=1;

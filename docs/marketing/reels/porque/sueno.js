import {T,RB,S,cam,M,mk,im,D,set,done,spot,pl,draw,halo,plane,caps,tag,on,head,cl,sm,mix,back,hs,spr,kf,glow,bloom} from './kit.js';
S.fog=new T.Fog('#030308',38,85);
const key=spot('#ffe3c2',1150,.5),rA=pl('#5a78ff',420),rB=pl('#9a5cff',150),fr=pl('#8fa8ff',22);
const fl=mk(new T.CircleGeometry(60,64),M('#0b0d1c',.35,{metalness:.4}));fl.rotation.x=-Math.PI/2;
const N=16,h=.62,NB=48,FR=330,ST=49;const F=new Float32Array(await(await fetch('torre.bin')).arrayBuffer());
// piezas que se quitan: 2 al principio, 14 noches; la última hace caer la torre
const OUT=[7*3+1,11*3+1,...[4,9,13,2,6,10,14,1,8,12,3,5,0].map(l=>l*3+1),13*3+0],LAST=3*3+2;
const TO=[1.42,4.45,...Array.from({length:14},(_,i)=>10.42+i*.135)];
const FALL=16.22,TW=[[0,0,0,0,0],[-4.7,-3.5,.5,7.0,.45],[4.7,-3.5,-.4,7.15,.8],[-8.2,-10,1.1,7.3,1.15],[8.2,-10,-.9,7.45,1.45]];
const bm=M('#fff',.42,{clearcoat:.35});const bl=im(new RB(2.96,h-.02,.96,3,.05),bm,NB*5+10);const HD=TW.map(()=>head(1));
const NUM=plane(1700,512);const CAP=caps('¿Por qué duermes *seis *horas… | y crees que *estás *bien? | Porque tu cabeza *no *te *avisa. | En *2003,~3 | unos *científicos lo probaron. | Un grupo durmió *seis *horas, | *14 *noches *seguidas. | Cada día *fallaban *más. | ¿Y cómo *acabaron? | Como quien lleva hasta | *dos *noches *sin *dormir. | ¿Y ellos, *qué *decían? | «Solo tengo *un *poco *de *sueño». | *Envíaselo a quien | presume de *dormir *poco.',
[.07,.32,.48,.96,1.36,2.12,2.32,2.6,2.72,3,3.84,4.08,4.24,4.72,4.88,5.04,5.84,6,6.16,6.4,6.92,7.16,7.68,7.84,8.64,8.88,9.12,9.6,9.92,10.44,11.04,11.36,12.32,12.56,12.88,13.4,14.13,14.4,14.64,16.24,16.28,16.52,16.76,17.12,17.36,17.76,17.92,18.72,18.88,19.44,19.6,20.48,20.72,21,21.12,21.32,21.44,22.28,22.84,22.92,23.24,23.6,23.72,24.08],24.7);
const tB=TW.map((_,i)=>tag(i?'estoy bien':'estoy bien','#fff',i?34:58)),tS=TW.map((_,i)=>tag(i?'un poco de sueño':'solo un poco de sueño','#fff',i?34:56)),tU=tag('tú','#ffd34d',62),t6=tag('6 horas','#8fa0ff',62),tF=Array.from({length:16},()=>tag('fallo','#ff5470',44,'#fff'));
const Q=new T.Quaternion(),Q2=new T.Quaternion(),Qw=new T.Quaternion(),V=new T.Vector3(),V2=new T.Vector3(),Y=new T.Vector3(0,1,0),sc=new T.Vector3(),mt=new T.Matrix4(),col=new T.Color(),cG=new T.Color('#ff9f2e'),cK=new T.Color('#4a5478');
const samp=(b,u)=>{u=cl(u*60,0,FR-1.001);const i=Math.floor(u),f=u-i,a=(i*ST+b)*7,c=a+ST*7;V.set(F[a],F[a+1],F[a+2]).lerp(V2.set(F[c],F[c+1],F[c+2]),f);Q.set(F[a+3],F[a+4],F[a+5],F[a+6]).slerp(Q2.set(F[c+3],F[c+4],F[c+5],F[c+6]),f)};
const EV=window.EV=[];for(let l=0;l<N;l++)EV.push(['madera',.05+l*.052+.1,.8+l*.05,.55]);EV.push(['rebote',1.02,1,.8],['whoosh',1.35,1.2,.6],['madera',1.9,.6,.7],['pop',2.95,1.2,.6],['whoosh',4.4,1.1,.4],['madera',5.05,.55,.7],['boom',5.86,1,.6],['whoosh',5.9,.6,.8]);
for(let k=1;k<5;k++)for(let l=0;l<N;l+=3)EV.push(['madera',TW[k][3]+l*.045,.7+l*.04+k*.05,.28]);for(let i=0;i<14;i++)EV.push(['madera',10.42+i*.135,.9+i*.05,.7],['tic',10.42+i*.135,1+i*.04,.5]);for(let i=0;i<14;i++)EV.push(['bzz',12.4+1.6*Math.pow(i/14,.7),1+hs(i)*.5,.16]);
EV.push(['crujido2',14.2,1,.8],['crujido2',15.1,1.25,.9],['boom',FALL+.05,.8,1]);for(let i=0;i<40;i++)EV.push(['madera',FALL+.25+i*.05+hs(i)*.05,.55+hs(i,2)*.9,.75*(1-i/60)]);EV.push(['boom',17.3,1.2,.9],['pop',20.45,.9,.7],['madera',20.95,.6,.7],['madera',21.62,1,1],['rebote',21.62,.8,.7],['madera',22.05,.7,.6],['whoosh',22.25,.8,.9]);for(let i=0;i<16;i++)EV.push(['madera',22.75+i*.062,.7+i*.06,.6]);EV.push(['acorde',23.75,1,.8],['whoosh',24.25,.7,.7]);
window.render=t=>{
 // cámara: [t, x,y,z, miraX,miraY,miraZ]
 const c=kf(t,[[0,7,9.5,24,0,8.5,0],[1.1,9,9.5,24,0,9.0,0],[2.9,3.5,12,17.5,0,10.9,0],[3.8,2.0,12.4,13.5,0,11.7,0],[4.7,2.4,11.8,13.5,0,11.0,0],[5.7,8,8.5,21,0,9.4,0],[7.9,3,12.5,45,0,9.6,-4],[10.4,-9,10.5,42,0,9.6,-4],[12.3,7,10.5,41,0,9.4,-4],[14.2,12,9.5,28,0,9.2,0],[16.2,8,8,24,0,9.4,0],[17.0,6,10,33,.6,8.4,0],[18.3,3,9,34,1.5,6.6,2]]);
 samp(48,9);const hx=V.x,hz=V.z,hy=1;const z=sm(t,18.3,19.5),z2=sm(t,22.2,23.4),z3=sm(t,23.9,24.75);
 let C=c.slice();if(z>0){const o2=(t-19.5)*.55,n=[hx+1.5-o2*2.2,hy+3.0-o2*.5,hz+14-o2*1.3,hx+.6-o2*.25,hy+1.6-o2*.1,hz];C=C.map((v,i)=>mix(v,n[i],z));const m=[9,8.5,24,0,8.2,0];C=C.map((v,i)=>mix(v,m[i],z2));const e=[0,13.2,13,0,14.0,0];C=C.map((v,i)=>mix(v,e[i],z3))}
 const sh=spr(t,1.02,.12)+(t>FALL+.4&&t<FALL+2?.14*Math.exp(-(t-FALL-.4)*1.5)*Math.sin(t*70):0);
 cam.position.set(C[0],C[1]+sh,C[2]);cam.lookAt(C[3],C[4]+sh*.6,C[5]);cam.updateMatrixWorld();
 key.position.set(C[3]-9,24,C[5]+15);key.target.position.set(C[3],C[4]-2,C[5]);rA.position.set(C[3]+13,17,C[5]-17);rB.position.set(C[3]-11,12,C[5]-9);fr.position.set(C[0]*.6,C[1]+2,C[2]*.7);
 const dim=1-.45*sm(t,14.2,16)*(1-sm(t,16.3,16.8));key.intensity=1150*dim;
 let n=0;const add=(k)=>{const g=col;D.matrix.compose(V,Q,sc);bl.setMatrixAt(n,D.matrix);bl.setColorAt(n++,g)};
 const wob=(k,l)=>{const a=(.012+.02*sm(t,8,9)+.02*sm(t,10.4,14)+.05*sm(t,14.2,16.2))*sm(t,1.4,2)*(1-z2);return a*Math.sin(t*(2.2+k*.3)+k*2)*(l/N)**1.5*7*.6};
 TW.forEach(([x0,z0,ry,ta,df],k)=>{Qw.setFromAxisAngle(Y,ry);const tf=FALL+df,fall=t>=tf,u=(t-tf)*(k?1.5:1.3),tired=sm(t,k?10.4:1.4,k?13.5:4.8)*.25+sm(t,10.4,14)*.65;const reb=b=>sm(t,22.35+Math.floor(b/3)*.062+k*.05,22.85+Math.floor(b/3)*.062+k*.05);
  for(let b=0;b<NB;b++){const l=Math.floor(b/3),i=b%3,o=l%2,p=i-1,px=o?p:0,pz=o?0:p,py=h*(l+.5);const oi=OUT.indexOf(b),to=oi>=0?(k&&oi<2?10.2+oi*.12:TO[oi]+(k?hs(k,b)*.12:0)):b==LAST?(k?tf-.5:14.35):1e9,R=reb(b);sc.set(1,1,1);
   const a=ta+l*(k?.045:.052),e=cl((t-a+.02)/.18);if(!k&&t<1.2||k){if(e<=0)continue}
   const base=()=>{V.set(px+wob(k,l)*(1),py+(1-e*e)*(k?7:9),pz+wob(k,l)*.5);Q.setFromAxisAngle(Y,(o?Math.PI/2:0)+(1-e)*1.2)};
   const slow=b==LAST&&!k?1.85:.42;
   if(t>=to&&R<1){const q=t-to,s=cl(q/slow),out=s*s*3.3;const fa=Math.max(0,q-slow*.9);base();V[o?'z':'x']+=out*1+fa*4*1;V.y-=fa*fa*12;D.rotation.set(0,0,0);if(fa){Q2.setFromAxisAngle(V2.set(o?1:0,0,o?0:-1),fa*3.2);Q.premultiply(Q2)}if(V.y<-1.2)sc.setScalar(0);if(V.y<.3&&V.y>-1.2)V.y=.3,sc.setScalar(1-sm(fa,1.0,1.35))}
   else if(fall&&oi<0&&b!=LAST&&R<1)samp(b,u);else base();
   if(R>0){const v0=V.clone(),q0=Q.clone();if(sc.x<.01)v0.set(px*6,-2,pz*6);sc.setScalar(1);V.set(px,py,pz);Q.setFromAxisAngle(Y,o?Math.PI/2:0);const r=R;V.lerpVectors(v0,V.clone(),r);V.y+=Math.sin(r*Math.PI)*2.2;Q.slerpQuaternions(q0,Q.clone(),r)}
   if(sc.x<.01)continue;V.applyQuaternion(Qw);V.x+=x0;V.z+=z0;Q.premultiply(Qw);
   col.copy(cG).lerp(cK,tired*(1-R)).multiplyScalar(.72+.36*hs(b,k));if(b==LAST&&!k&&t>14.3&&t<18)col.lerp(D.c||(D.c=new T.Color('#ff5470')),sm(t,14.3,14.8));add(k)}
  // la cabeza (al final se duerme y le cae una pieza)
  const G=HD[k],a=k?ta+N*.045:.86,e=cl((t-a)/.2);G.visible=e>0;const R=sm(t,23.1+k*.04,23.75+k*.04);
  if(fall){samp(48,u);const up=sm(t,18.3+k*.1,19.2+k*.1);Q.slerp(Q2.identity(),up);if(R>0){const y1=h*N+1;V.lerp(V2.set(0,y1,0),R);V.y+=Math.sin(R*Math.PI)*2}}else{V.set(wob(k,N),h*N+1+(1-e*e)*8+Math.abs(spr(t,a+.2,.5)),wob(k,N)*.5);Q.setFromAxisAngle(V2.set(0,0,1),-wob(k,N)*.12)}
  V.applyQuaternion(Qw);G.position.set(V.x+x0,V.y,V.z+z0);const fa=Math.atan2(cam.position.x-G.position.x,cam.position.z-G.position.z);if(!fall||t>18.3)G.quaternion.setFromAxisAngle(Y,fa).multiply(Q);else G.quaternion.copy(Q);
  const bk=Math.abs(((t*1.0+k*.37)%2.1)-1)<.05?.1:1;let op=mix(1,.42,sm(t,9.5,14))*bk;if(t>FALL&&t<18.4)op=1.15;if(t>18.4)op=mix(.4,.1,sm(t,20.4,22));op=mix(op,1.1,R);if(k==0&&t<5.6)op=(t>3.95&&t<4.2)?.12:1;G.face(op,t>14.2&&t<18.3?-.7:t>18.3?mix(.45,1,R):1);
  if(k==0&&t>20.3&&t<23){const s=(sm(t,20.5,21.55)*.42-spr(t,21.62,.3)*(t>21.62?1:0)+(t>21.62?-.42+.5*sm(t,21.7,22.3):0))*(1-R);D.rotation.set(s*.6,0,s);D.updateMatrix();G.quaternion.multiply(D.quaternion);G.position.y+=.05*Math.sin(t*4)}
  G.scale.setScalar(1);if(k==0&&t>21.6&&t<22.2)G.scale.set(1+spr(t,21.62,.14),1-spr(t,21.62,.2),1+spr(t,21.62,.14));const gr=tired*(1-R);G.mat.emissiveIntensity=mix(.8,.2,gr)+3*z3*(k?0:1);G.mat.color.set('#ffd9a0').lerp(cK,gr*.55);
  const P=G.position;tB[k].put(P.x,P.y,P.z,k||t>12?0:210,k?-70:-70,k?(k<3?on(t,8.3+k*.3,10.3):0):Math.max(on(t,2.95,5.5),on(t,12.4,14.2)),k||t>12?.5:.2);tS[k].put(P.x,P.y,P.z,0,-300,(k<1?on(t,20.45,22.3):0))});
 if(t>20.2&&t<22.6)[[20.45,-2.6,1.2,0],[21.0,.05,0,1],[21.55,2.9,-.6,0]].forEach(([a,dx,dz,b],i)=>{const u=t-a;if(u<0)return;const P=HD[0].position,H0=11,g=40,y0=b?P.y+1.3:.32,tf=Math.sqrt(2*(H0-y0)/g);let y,x=dx,r=.3+i;if(u<tf){y=H0-.5*g*u*u;r+=u*3}else{const v=u-tf;if(b){y=y0+5*v-18*v*v;x+=4.2*v;r+=tf*3+v*9;if(y<.32)y=.32}else{const d=.35;y=y0+(v<d?4*.5*(v/d)*(1-v/d):0);r+=tf*3}}V.set(P.x+x,y,P.z+dz+.2);Q.setFromAxisAngle(V2.set(.3,.2,1).normalize(),r);sc.setScalar(1-sm(t,22.3,22.6));col.copy(cK).multiplyScalar(1.1);add(0)});
 tU.put(HD[0].position.x,HD[0].position.y,HD[0].position.z,-170,20,Math.max(on(t,1.3,2.9),on(t,3.7,5.6)),.5);
 t6.put(1.6,h*7.5,2.6,40,0,on(t,1.36,2.7));
 tF.forEach((g,i)=>{const a=12.35+1.7*Math.pow(i/16,.7),k=i%5,p=TW[k];g.put(p[0],3+hs(i)*6.5,p[1],(hs(i,2)-.5)*170,0,on(t,a,a+.75))});
 done(bl,n);
 // número de fondo
 let s='',cc='#c9d2ff',o=0;const L=(a,b)=>sm(t,a,a+.15)*(1-sm(t,b-.2,b));
 if(t<8.7&&t>5){s='2003';o=L(6.75,8.4);cc='#ffc24a'}else if(t<10.3){s='6 horas';o=L(9.5,10.35)}else if(t<14.2){s='noche '+Math.min(14,1+Math.max(0,Math.floor((t-10.42)/.135)));o=L(10.36,12.7);if(t>12.17)cc='#ffc24a'}
 NUM.write(s||' ',cc,s.length>5?330:390);NUM.visible=o>0;NUM.material.opacity=o*.85;const far=t>5.6&&t<14.3;const bz=t<5?-7:t<14.2?-6:-14;NUM.position.set(t<5?-1:0,t<5?10.2:t<14.2?14.9:9.6,bz);NUM.scale.setScalar((t<5?.95:t<14.2?.72:1.35)*(1+spr(t,t<9?6.75:t<16?12.2:17.12,.12)));NUM.quaternion.copy(cam.quaternion);
 CAP(t);draw()};
window.ready=1;

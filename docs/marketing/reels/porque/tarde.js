// «¿Por qué siempre calculas mal el tiempo?» : dos torres de minutos, una ciudad y algo enorme bajo una lona
import {T,RB,S,cam,M,mk,im,D,set,done,spot,pl,draw,halo,plane,caps,tag,on,cl,sm,mix,back,hs,spr,kf,glow,head} from './kit.js';
S.fog=new T.Fog('#04050f',34,105);S.background.set('#04050f');
const PI=Math.PI,col=new T.Color(),END=29.55,BK=25.5;
const key=spot('#fff0dc',1500,.6),rA=pl('#4a7bff',500),rB=pl('#ff5a7a',260),fr=pl('#ffffff',70,0,1.6),wl=pl('#ffc070',0,0,1.6);
// agua
const wa=mk(new T.PlaneGeometry(240,240),M('#071226',.16,{metalness:.55}));wa.rotation.x=-PI/2;wa.position.y=-.02;const gli=im(new T.PlaneGeometry(1,.05),glow('#7fb0ff',.7),160,false);
// ---- dos torres de minutos
const TW=new T.Group();S.add(TW);const bg=new RB(2,.86,2,4,.12);const pla=mk(new RB(6.6,.5,4,4,.15),M('#23264f',.5),TW);pla.position.y=.02;
const gm=M('#1fc77a',.35,{clearcoat:.6,emissive:'#0a7a45',emissiveIntensity:.5}),gb=mk(bg,gm,TW);gb.position.set(-1.6,.72,0);const ME=head(.8);TW.add(ME);
const NB=22,rb=im(bg,M('#fff',.35,{clearcoat:.6}),NB),rc=['#ff3d4a','#ff5a35','#ff2f6a'];for(let i=0;i<NB;i++)rb.setColorAt(i,col.set(rc[i%3]));
const L=[-3.7,-2.7,-1.75,-.85];for(let x=.12;L.length<NB;x+=.4)L.push(x);          // cuándo cae cada bloque
const cnt=u=>L.filter(a=>u>=a+.3).length;
const nm=plane(700,230);S.remove(nm);TW.add(nm);const ng=plane(700,230);S.remove(ng);TW.add(ng);
// ---- más gente igual que tú
const NP=46,cg=im(bg,gm,NP),cr=im(bg,M('#ff4a45',.4,{emissive:'#7a1010',emissiveIntensity:.35}),NP),ch=im(new T.SphereGeometry(.8,24,16),M('#ffd9a0',.4,{emissive:'#ff9d2e',emissiveIntensity:.8}),NP);
const PP=[...Array(NP)].map((_,i)=>{const r=Math.floor(i/6)+1,c=i%6-2.5;return[c*7.2+(r%2)*3.4+(hs(i)-.5)*1.4,-r*7-hs(i,2)*2,2.5+hs(i,3)*9]});
// ---- ciudad
const NC=80,cb=im(new T.BoxGeometry(1,1,1),M('#141a3d',.55),NC),cw=im(new T.PlaneGeometry(.42,.55),glow('#ffcf7a',.85),760,false),CI=[],WI=[];
for(let i=0;i<NC;i++){const x=(i/NC-.5)*74+(hs(i)-.5)*2,z=-20-hs(i,2)*16,h=5+hs(i,3)**1.6*17,s=2.2+hs(i,4)*2;CI.push([x,z,h,s]);for(let k=0;k<9;k++)WI.push([x+(hs(i,k+9)-.5)*s*.75,hs(i,k+30)*.9+.04,z+s/2+.03,h,i])}
// ---- solar, edificio, lona
const IS=new T.Group();S.add(IS);IS.scale.setScalar(.64);const po=mk(new RB(13,1.1,8.4,4,.12),M('#8d6f62',.7),IS);po.position.set(.2,.3,0);for(let i=0;i<4;i++){const e=mk(new T.BoxGeometry(11.6-i*.5,.2,1),M('#a4867a',.7),IS);e.position.set(.2,.2+i*.18,4.9-i*.28)}
const OP=new T.Group();IS.add(OP);const smt=M('#b5aea2',.42,{clearcoat:.35,side:T.DoubleSide,emissive:'#ffd9a0',emissiveIntensity:.0}),ggl=glow('#ffb24a',.01),rib=M('#e6d3bd',.5);
const shell=(x,z,h,dir,w)=>{const G=new T.Group();G.position.set(x,.85,z);G.scale.set(dir,1,1);OP.add(G);const N=22,Ri=u=>{const a=u*PI*.56;return[-h*.62+h*.98*(1-Math.cos(a))*.86,h*1.02*Math.sin(a)**.95]};
 for(const s of[1,-1]){const p=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=i/N,v=j/N,[rx,ry]=Ri(u),F=[h*.02,0,s*w],b=Math.sin(v*PI)*h*.16;p.push(mix(F[0],rx,v)-b*.25*(1-u*.4),mix(F[1],ry,v)+b*.55,mix(F[2],0,v)+s*b*.95)}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();mk(g,smt,G);
  const e=[];for(let j=0;j<=N;j++){const k=(N*(N+1)+j)*3;e.push(new T.Vector3(p[k],p[k+1],p[k+2]))}mk(new T.TubeGeometry(new T.CatmullRomCurve3(e),24,.055,6),rib,G,false);
  const gv=[],o=[h*.02,0,0];for(let j=0;j<N;j++){const a=e[j],c=e[j+1];gv.push(...o,a.x-.12,a.y*.96,a.z*.96,c.x-.12,c.y*.96,c.z*.96)}const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gv,3));const gm2=new T.Mesh(gg,ggl);ggl.side=T.DoubleSide;G.add(gm2)}G.h0=h;return G};
const SH=[shell(3.7,1.7,2.5,1,1.25),shell(1.9,1.7,3.7,1,1.6),shell(-.5,1.7,5.1,1,1.95),shell(-3.7,1.7,2.9,-1,1.4),shell(3.0,-2,2.3,1,1.1),shell(1.1,-2,3.4,1,1.5),shell(-1.4,-2,4.5,1,1.7),shell(-4.3,-2,2.5,-1,1.2)];
const LG=new T.PlaneGeometry(1,1,64,48),lm=M('#34406e',.75,{side:T.DoubleSide,sheen:1,sheenColor:new T.Color('#8fa8ff')}),LO=mk(LG,lm,IS);LO.frustumCulled=false;const nL=65*49;
const loH=(x,z)=>{const e=(a,b,s)=>Math.exp(-(((x-a)/s)**2)*1.0-((z-b)/3.1)**4);return Math.max(6.1*e(.2,0,2.6),4.4*e(2.8,0,2.3),4.3*e(-3.2,0,2.7))};
// grúas
const ym=M('#ffb21a',.4,{emissive:'#a85a00',emissiveIntensity:.35});const crane=(x,z,h)=>{const G=new T.Group();G.position.set(x,0,z);IS.add(G);const m=mk(new T.BoxGeometry(.34,1,.34),ym,G);m.scale.y=h;m.position.y=h/2;for(let i=0;i<h/1.1;i++){const b=mk(new T.BoxGeometry(.5,.07,.5),ym,G,false);b.position.y=.6+i*1.1}const J=new T.Group();J.position.y=h;G.add(J);const j=mk(new T.BoxGeometry(6.2,.26,.26),ym,J);j.position.x=2;const w=mk(new RB(.9,.7,.6,3,.06),M('#5b628f',.6),J);w.position.set(-1.1,-.2,0);const c=mk(new T.ConeGeometry(.3,1.3,4),ym,J);c.position.y=.6;const l=mk(new T.CylinderGeometry(.025,.025,1,6),M('#ccd',.5),J,false),q=mk(new RB(.95,.6,.95,3,.06),M('#ff6a3a',.5),J);const r=halo('#ff3030',.9);S.remove(r);J.add(r);r.position.y=1.35;G.r=r;G.go=(t,s)=>{J.rotation.y=s*.8+Math.sin(t*1.25+s)*.95;const d=2+Math.sin(t*1.9+s)*.8,k=3.1+1.6*Math.sin(t*2.3+s*2);l.scale.y=k;l.position.set(d+1,-k/2,0);q.position.set(d+1,-k,0);r.scale.setScalar(.9+.5*Math.sin(t*9+s))};return G};
const CR=[crane(-5.6,3.2,8.6),crane(5.9,-1.5,10.2),crane(-4.2,-3.8,11.4)];
// año
const YR=plane(1000,420);const yh=halo('#ffc24a',.3);
// monedas
const cgm=new T.CylinderGeometry(1.05,1.05,.36,48),co=im(cgm,M('#ffc21a',.25,{metalness:.55,emissive:'#a86400',emissiveIntensity:.35}),16);
const sp=im(new T.SphereGeometry(.09,8,6),glow('#ffe0a0',2),420,false);
const tU=tag('tú','#ffd34d',62),tB=tag('todo saldrá bien','#1fc77a',54,'#fff'),tP=tag('tu plan','#1fc77a',56,'#fff'),tR=tag('la realidad','#ff3d4a',56,'#fff'),tA=tag('ese amigo','#b8c4ff',58),tT=tag('todos igual','#fff',58),tO=tag('¿qué será?','#fff',58),tC=tag('la ciudad','#fff',54),tF=tag('fecha prevista','#1fc77a',56,'#fff'),t0=tag('aún tapado','#ff3d4a',58,'#fff'),t1=tag('previsto','#1fc77a',56,'#fff'),t2=tag('× 14','#ff3d4a',84,'#fff'),tD=tag('+10 años','#ff3d4a',76,'#fff'),tI=tag('inaugurada','#ffd34d',58);
const CAP=caps('¿Por qué siempre *calculas *mal | el *tiempo? | Porque imaginas que | *todo saldrá *bien. | Y no te pasa | *solo *a *ti. | Una ciudad quiso | levantar un *edificio. | Tenía que estar | en *1963.~5 | Llegó el *63…~3 | y *nada. | Pasó *un *año. | Y *otro. | Y *otro. | Abrió *diez | *años *tarde. | Y costó | *catorce *veces *más. | ¿Qué *edificio era? | La *Ópera | de *Sídney. | *Envíaselo a quien | siempre dice: | *«en *cinco *minutos | *estoy».',
[.07,.32,.56,.96,1.52,1.68,1.84,2.8,3.04,3.68,3.92,4.24,4.6,5.28,5.4,5.52,5.68,5.96,6.187,6.24,6.88,7.12,7.6,7.96,8.24,8.4,9.28,9.6,9.8,10,10.16,10.4,11.04,11.44,11.68,12.32,12.56,12.72,13.12,13.4,14.12,14.24,14.88,15.28,15.44,16.04,16.16,16.88,17.04,17.76,18.28,18.56,18.96,19.56,19.68,20.08,20.64,21.04,21.76,21.92,22.52,23.84,24.08,24.44,24.64,25.56,26.12,26.24,26.48,27,27.493,27.68,27.92,28.32],29.05);
// ---- sonidos
const EV=window.EV=[],ev=(...a)=>EV.push(a);L.forEach((a,i)=>{if(a>-.4&&a<6)ev('madera',a+.3,.6+i*.04,.75);if(a<-.1)ev('madera',a+.3+END,.6+i*.04,.7)});
ev('whoosh',5.1,.7,1.1);for(let i=0;i<16;i++)ev('pop',5.5+i*.08,.7+i*.06,.3);ev('zumb',6.9,.5,.5);for(let i=0;i<8;i++)ev('madera',7.2+i*.22,.8+hs(i)*.3,.35);ev('whoosh',6.8,.6,1);ev('boom',9.9,.9,.6);for(let i=0;i<6;i++)ev('tic',10.1+i*.24,1+i*.08,.8);ev('acorde',11.6,1,.6);ev('whoosh',12.4,.8,.9);ev('boom',13.45,.7,.9);ev('crujido2',14.25,.8,.8);
[15.4,16.2,17.05].forEach((a,i)=>{ev('boom',a,1-i*.12,1);ev('tintin',a,.8-i*.1,.6)});for(let i=0;i<7;i++)ev('tic',17.75+i*.12,1.2+i*.08,1);ev('boom',18.7,.7,1);for(let i=0;i<14;i++)ev('moneda',19.75+i*.09,.8+i*.05,.55);ev('boom',21.1,1,.7);ev('zumb',21.9,.45,.8);for(let i=0;i<5;i++)ev('tic',22.6+i*.24,.7,.45);
ev('whoosh',23.68,.5,1.3);ev('boom',23.86,.6,1.2);ev('ring',24.05,1,.6);ev('acorde',24.1,1.2,.9);for(let i=0;i<9;i++)ev('pop',24.2+i*.13,.8+hs(i)*.7,.45);ev('whoosh',25.4,1.1,1);
window.render=t=>{
 const u=t>BK?t-END:t,A=t<6.9||t>BK,n=cnt(u),topR=Math.max(2,n)*.86;
 // cámara
 const ry=u=>mix(3.4,8.2,sm(u,.3,5));const C0=[2.6,4.6,17.5,.15,3.9,0];
 const c=kf(t,[[0,...C0],[1.4,-2.6,3.6,17,.2,4.6,0],[2.8,1.8,5.6,18.6,.3,5.0,0],[4.1,-2.4,4.6,16.5,.1,4.2,0],[5.1,-.8,6.5,18,.1,4.6,0],[6.75,2.5,20,30,0,2,-12],[8,-4,8.5,27,0,4.6,-3],[9.6,3.2,7.2,25,0,5.4,-1],[11.6,-1.6,6.4,23.5,0,5.5,0],[13.4,2.2,5.6,22.5,0,5.4,0],[14.6,-2.6,5.4,23,0,5.4,0],[16,2,5,22.6,0,5.5,0],[17.6,-2,5.4,23,0,5.5,0],[19,1.4,6.4,24,0,5.5,0],[20.2,-1.6,5.2,24.5,0,5.2,1],[21.5,1.4,5.2,23.6,0,5.2,1],[22.6,-.6,3,17.5,0,3.6,0],[23.6,.4,2.6,14.5,0,3.3,0],[24.15,-3.4,2.8,23.4,.1,3.9,0],[25.4,3.8,3.8,24.4,.1,3.9,0],[26.1,-1.8,6.6,20,.1,4.2,0],[27.8,-2.4,3.8,17,.2,3.9,0],[END,...C0]]);
 let sh=0;L.forEach(a=>{if(A)sh+=spr(u,a+.3,.05)});for(const a of[13.45,15.4,16.2,17.05,18.7,23.86])sh+=spr(t,a,.22);
 cam.position.set(c[0]+sh*.3,c[1]+sh,c[2]);cam.lookAt(c[3],c[4]+sh*.4,c[5]);cam.updateMatrixWorld();
 key.position.set(-9,24,20);key.target.position.set(0,2,0);rA.position.set(14,12,-6);rB.position.set(-14,9,-3);fr.position.set(c[0],8,16);
 const dk=sm(t,21.7,22.4)*(1-sm(t,23.75,23.95)),rev=sm(t,23.8,24.3)*(1-sm(t,25.4,25.9));key.intensity=1500*(1-.75*dk)*(1-.6*rev);rA.intensity=500*(1-.6*dk)*(1-.35*rev);fr.intensity=70*(1-.7*dk);
 // agua
 for(let i=0;i<160;i++){const x=(hs(i)-.5)*60,z=(hs(i,2)-.6)*46,v=(t*.35+hs(i,3))%1;set(gli,i,x+Math.sin(t+i)*.6,.03,z+v*2,-PI/2,0,0,(.5+hs(i,5)*1.6)*Math.sin(v*PI))}gli.material.color.set(rev>.1?'#ffc27a':'#7fb0ff').multiplyScalar(.6);done(gli,160);
 // ---- torres
 const inn=t>BK?1-(1-cl((t-BK)/.7))**3:1,dwn=t<20?sm(t,6.3,7.1):0,oy=mix(-9,0,inn)-dwn*6;TW.visible=rb.visible=A;TW.position.y=oy;
 if(A){const sq=spr(u,0,0);gb.scale.set(1,1+.03*Math.sin(t*6),1);const bob=Math.abs(Math.sin(t*4.2))*.16;ME.position.set(-1.6,1.93+bob,0);ME.scale.set(1,1-.1*(1-bob/.16)*.6,1);const look=u>2.75&&t<5.2;ME.rotation.set(look?.05:-.32-.15*sm(u,0,2),look?-.1+Math.sin(t*3)*.18:.55,look?Math.sin(t*4.2)*.12:0);ME.face(Math.abs(((t+3)%2.3)-1)<.05?.1:look?.9:1.35,look?1.2:-.7);
  let k=0;for(let i=0;i<NB;i++){const v=(u-L[i])/.3;if(v<=0)continue;const y1=.72+i*.86,y=v<1?mix(y1+9,y1,v*v):y1,s=spr(u,L[i]+.3,.16),w=Math.sin(t*2.6)*.0035*i*i*.35;set(rb,k,1.6+w,y+oy,0,0,(hs(i)-.5)*.16+(v<1?(1-v)*1.2:0),0,1+s*.5,1-s,1+s*.5);k++}done(rb,k);
  nm.write(5*n+' min','#fff',150,8);nm.visible=n>0;nm.position.set(1.6,Math.min(.72+Math.max(0,n-1)*.86,t>5.1&&t<8?5.2+3*sm(t,5.1,6.4):u<2.8?5.9:mix(5.9,5.1,sm(u,2.8,3.8))),1.15);nm.scale.setScalar(.36*(1+.35*L.reduce((a,b)=>a+spr(u,b+.3,1),0)));ng.write('5 min','#fff',150,8);ng.position.set(-1.6,.72,1.12);ng.scale.setScalar(.33)}
 // ---- los demás
 const cv=t>4.9&&t<8;cg.visible=cr.visible=ch.visible=cv;if(cv){let a=0;for(let i=0;i<NP;i++){const[x,z,h]=PP[i],k=back(t,5.05+(-z)*.018,.4)*(1-sm(t,6.6+hs(i)*.4,7.3+hs(i)*.4));if(k<.01)continue;const g=h*(.35+.65*sm(t,5.2,6.9));set(cg,a,x-1.3,.43*k,z,0,0,0,k);set(ch,a,x-1.3,1.65*k+Math.abs(Math.sin(t*5+i))*.2,z,0,0,0,k);set(cr,a,x+1.3,g*.43*k,z,0,0,0,k,g*k,k);a++}done(cg,a);done(cr,a);done(ch,a)}
 // ---- ciudad
 const bk=1-sm(t,25.4,26.1);for(let i=0;i<NC;i++){const[x,z,h,s]=CI[i],k=back(t,6.7+Math.abs(x)*.022,.6)*bk;CI[i].k=k;set(cb,i,x,h*k/2-.05,z,0,0,0,s,Math.max(.001,h*k),s)}done(cb,NC);cb.visible=cw.visible=t>6.6&&t<26.2;let w=0;WI.forEach(([x,y,z,h,i],j)=>{if(hs(j,Math.floor(t*1.4+hs(j)*3))>.3)set(cw,w++,x,y*h*CI[i].k,z,0,0,0,CI[i].k>.9?1:.001)});cw.material.color.set('#ffcf7a').multiplyScalar(.75-.45*dk+.4*rev);done(cw,w);
 // ---- solar
 const isv=t>7.3&&t<26.2;IS.visible=isv;IS.position.y=mix(-3,0,back(t,7.4,.7))-sm(t,25.4,26.1)*9;
 const cd=1-sm(t,23.8,24.6);CR.forEach((g,i)=>{const k=back(t,7.9+i*.28,.6);g.scale.set(1,Math.max(.001,k),1);g.position.y=-(1-cd)*14;g.go(t*(t>14.8&&t<19?1.25:1),i*2.1+1);g.r.visible=k>.9;g.visible=k>0&&cd>.01});
 // lona: crece con los años
 const gr=kf(t,[[8.2,0],[9.6,.32],[11.6,.44],[13.4,.52],[14.9,.54],[15.4,.66],[16.2,.76],[17.05,.86],[18.7,1],[30,1]])[0]*back(t,8.2,.5),up=cl((t-23.72)/.75),uq=up*up;LO.visible=t>8.2&&up<1;
 if(LO.visible){const P=LG.attributes.position,wi=1+dk*1.6+3*up;for(let i=0;i<nL;i++){const X=(i%65)/64-.5,Z=Math.floor(i/65)/48-.5,x=X*12.6*(1+.25*up),z=Z*8.6;const h=loH(x,z)*gr,ed=1-Math.min(1,Math.min(.5-Math.abs(X),.5-Math.abs(Z))*9);const r=(Math.sin(x*2.3+t*5.2)+Math.sin(z*2.9-t*4.4+x))*.075*wi+Math.sin(x*7+z*5)*.03;P.setXYZ(i,x+.2,Math.max(.98-ed*.75,h+.95)+r*(1-ed*.4)+uq*(16+x*1.1+Math.sin(x*1.7+z)*1.4),z+uq*(-7+Math.sin(x*1.3)*2))}P.needsUpdate=true;LG.computeVertexNormals()}
 // la Ópera
 OP.visible=t>23.7;SH.forEach((g,i)=>{const k=1+spr(t,23.95+i*.05,.12);g.scale.y=k});smt.emissiveIntensity=0.0+.25*Math.exp(-Math.max(0,t-23.9)*4)*(t>23.7?1:0);ggl.color.set('#ffb24a').multiplyScalar(.15+.75*rev*(.9+.1*Math.sin(t*8)));wl.position.set(1,3,9);wl.intensity=30*rev;
 // ---- año
 const YV=t>9.75&&t<21.9;YR.visible=yh.visible=YV;if(YV){let y,cc='#ffd34d',p=0;if(t<11.68){y=t<10?1957:Math.min(1963,1957+Math.floor((t-10)/.24));cc=y==1963?'#3dff9a':'#fff';p=spr(t,10+(y-1957)*.24,.12)}else if(t<15.4){y=1963;cc=t<13.45?'#3dff9a':'#ff5a5a';p=spr(t,13.45,.3)}else if(t<17.72){y=t<16.2?1964:t<17.05?1965:1966;cc='#ff5a5a';p=spr(t,[15.4,16.2,17.05][y-1964],.4)}else{y=Math.min(1973,1966+Math.floor((t-17.72)/.13));cc='#ff5a5a';p=y==1973?spr(t,18.63,.35):spr(t,17.72+(y-1966)*.13,.15)}
  YR.write(y,cc,380,14);const k=back(t,9.75,.35)*(1-sm(t,19.45,19.75)),cs=sm(t,19.4,19.9);YR.position.set(Math.sin(t*1.3)*.15,mix(8.35,9.0,cs)+Math.sin(t*2.1)*.12,2);YR.quaternion.copy(cam.quaternion);YR.scale.setScalar(Math.max(.001,.66*k*(1+p)));yh.position.set(0,8.3,0);yh.scale.setScalar(13);yh.material.color.set(cc);yh.material.opacity=.16*k+.3*Math.abs(p)}
 // ---- monedas
 const cq=t>19.5&&t<22.2;co.visible=cq;if(cq){const dn=sm(t,21.6,22.1)*8;let k=0;const f=(a,x,y,i)=>{const v=(t-a)/.26;if(v<=0)return;set(co,k++,x+(hs(i)-.5)*.12,(v<1?mix(y+9,y,v*v):y)-dn,5,v<1?(1-v)*3:0,i,0)};f(19.6,-2,.35,0);for(let i=0;i<14;i++)f(19.8+i*.085,1.7,.35+i*.37,i+1);done(co,k)}
 // ---- chispas: polvo de bloques, destellos y fuegos
 n0=0;if(A)L.forEach((a,i)=>{const v=u-a-.3;if(v>0&&v<.45)for(let j=0;j<10;j++){const g=j/10*6.28+i;set(sp,n0++,1.6+Math.cos(g)*(1.2+v*3),.35+i*.86+oy+v*.8,Math.sin(g)*(1.2+v*3),0,0,0,1-v/.45)}});
 for(const[a,x,y,z,m]of[[15.4,0,8.3,2,1],[16.2,0,8.3,2,1],[17.05,0,8.3,2,1],[18.7,0,8.3,2,1.4],[21.1,1.7,5.6,5,1],[24.05,-3,8.6,-6,1.5],[24.35,3.4,9.6,-7,1.6],[24.75,-.5,10.5,-8,1.7],[25.05,-3.5,9.2,-6,1.5]]){const v=t-a;if(v>0&&v<1)for(let i=0;i<60;i++){const g=hs(i)*6.28,q=Math.acos(2*hs(i,2)-1),r=(1-Math.exp(-v*4.5))*2.7*m;set(sp,n0++,x+Math.cos(g)*Math.sin(q)*r,y+Math.cos(q)*r-v*v*1.6,z+Math.sin(g)*Math.sin(q)*r,0,0,0,1.5*(1-v))}}done(sp,Math.min(420,n0));
 // ---- carteles
 const hy=ME.position.y+1.3+oy;tU.put(-1.6,hy,0,-20,-46,t<6.2?1-(u>2.95&&t<5.1?0:0):0);tA.put(-1.6,hy,0,-20,-46,on(t,25.95,31));tP.put(-1.6,0,2,-20,70,t<5.2?1:t>25.9?back(t,25.9,.3):0);tR.put(1.6,0,2,20,70,t<5.2?1:t>25.9?back(t,25.9,.3):0);
 tB.put(-1.6,hy,0,30,-140,on(t,3.95,5.25));tT.put(0,0,0,0,130,on(t,5.95,6.95));tC.put(-4,8,-20,0,0,on(t,7.15,8.4));tO.put(0,.6,4,0,30,Math.max(on(t,8.6,9.9),on(t,21.95,23.7)));
 tF.put(0,6.9,2,0,10,on(t,10.3,13.35));t0.put(0,6.9,2,0,10,on(t,14.2,17.65));tD.put(0,6.9,2,0,10,on(t,18.6,19.75));t1.put(-2,.4,5,0,-90,on(t,19.75,21.75));t2.put(1.7,5.7,5,0,-50,on(t,21.0,21.8));tI.put(0,0,6,0,60,0);
 CAP(t);draw()};
let n0=0;window.ready=1;

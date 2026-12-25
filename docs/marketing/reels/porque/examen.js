import {T,RB,S,cam,M,mk,im,D,set,done,spot,pl,draw,halo,plane,caps,tag,on,head,cl,sm,mix,back,hs,spr,kf,glow} from './kit.js';
S.fog=new T.Fog('#030308',42,95);
const key=spot('#fff0dc',700,.55),rA=pl('#4f7dff',420),rB=pl('#c04dff',260),bA=pl('#5b8dff',0,16),bB=pl('#ffb347',0,16);
const fl=mk(new T.CircleGeometry(70,64),M('#0a1018',.32,{metalness:.45}));fl.rotation.x=-Math.PI/2;fl.position.y=-.02;
const CB='#4c8dff',CG='#ffae00',CX=2.72;
// --- libros
const ptx=(k)=>{const c=document.createElement('canvas');c.width=420;c.height=560;const x=c.getContext('2d');x.fillStyle='#a89f8c';x.fillRect(0,0,420,560);x.fillStyle='#2a2333';if(k%2==0){x.font='700 40px U';x.fillText('Tema '+(k/2+1),46,74)}for(let i=0;i<13;i++){const y=(k%2?56:112)+i*34;if(y>520)break;let X=46;while(X<360){const w=18+hs(k*31+i,X)*54;x.globalAlpha=.75;x.fillRect(X,y,Math.min(w,374-X),11);X+=w+11}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const PT=[0,1,2,3].map(ptx),PM=PT.map(t=>new T.MeshPhysicalMaterial({map:t,roughness:.8,side:T.DoubleSide})),PW=2.1,PH=2.8;
const book=cv=>{const G=new T.Group();S.add(G);const cm=M(cv,.4,{clearcoat:.5}),H=[0,1].map(i=>{const g=new T.Group();G.add(g);const s=i?1:-1;const c=mk(new RB(PW+.14,.09,PH+.2,2,.03),cm,g);c.position.set(s*(PW/2+.05),-.2,0);const b=mk(new RB(PW,.3,PH,2,.03),M('#9c927d',.85),g);b.position.set(s*PW/2,0,0);const p=mk(new T.PlaneGeometry(PW,PH),PM[i],g,false);p.receiveShadow=true;p.rotation.x=-Math.PI/2;p.position.set(s*PW/2,.156,0);return g});
 const P=[0,1,2,3].map(i=>{const g=new T.PlaneGeometry(PW,PH,14,1);const m=mk(g,PM[(i+1)%4],G);m.userData.o=g.attributes.position.array.slice();return m});
 G.flip=(i,k)=>{const m=P[i];m.visible=k>0&&k<1;if(!m.visible)return;const o=m.userData.o,a=m.geometry.attributes.position,th=k*Math.PI,b=Math.sin(th)*1.15*(k<.5?1:-1)*.8;let x=0,y=.17,L=[];for(let s=0;s<=14;s++){L.push([x,y]);const f=th+b*(s/14-.5)*-1.2;x+=Math.cos(f)*PW/14;y+=Math.max(-.02,Math.sin(f))*PW/14}for(let v=0;v<a.count;v++){const s=Math.round((o[v*3]/PW+.5)*14);a.setXYZ(v,L[s][0],L[s][1],-o[v*3+1])}a.needsUpdate=true;m.geometry.computeVertexNormals()};
 G.open=o=>{H[0].rotation.z=-(1-o)*Math.PI;H[0].position.y=(1-o)*.32};G.tapa=tag;return G};
const B1=book('#3558d8'),B2=book('#d8902c');
// --- examen en blanco
const ec=document.createElement('canvas');ec.width=800;ec.height=1040;{const x=ec.getContext('2d');x.fillStyle='#e4e7f2';x.fillRect(0,0,800,1040);x.fillStyle='#1a1a28';x.font='700 92px U';x.textAlign='center';x.fillText('EXAMEN',400,140);x.textAlign='left';x.font='700 50px U';for(let i=0;i<4;i++){x.fillStyle='#1a1a28';x.fillText((i+1)+'.',70,290+i*190);x.fillStyle='#a9afc6';for(let j=0;j<2;j++)x.fillRect(140,284+i*190+j*66,580,5)}}
const et=new T.CanvasTexture(ec);et.colorSpace=T.SRGBColorSpace;et.anisotropy=8;const EX=mk(new T.PlaneGeometry(6,7.8),new T.MeshPhysicalMaterial({map:et,color:'#777d96',roughness:.8,side:T.DoubleSide}));
// --- personas, cubos
const H1=head(1),H2=head(1);const cb=im(new RB(.44,.44,.44,2,.06),M('#fff',.25,{clearcoat:.7}),420);
// --- rotulador
const MK=new T.Group();S.add(MK);{const y=M('#ffe600',.3,{clearcoat:1,emissive:'#ffd000',emissiveIntensity:.25}),d=M('#23232e',.4),c=(a,b,h,m,Y,s=40)=>{const e=mk(new T.CylinderGeometry(a,b,h,s),m,MK);e.position.y=Y;return e};c(.72,.72,5.2,y,4.2);c(.72,.5,.5,d,1.35);c(.36,.36,.7,d,.85);const tp=mk(new RB(.5,.75,.26,2,.05),M('#fff04a',.5,{emissive:'#ffe600',emissiveIntensity:.7}),MK);tp.position.y=.28;tp.rotation.z=.0;c(.74,.74,.5,d,6.7)}
const ST=mk(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:new T.Color('#ffe600').multiplyScalar(.9),transparent:true,opacity:.62,depthWrite:false}),S,false),ST2=mk(ST.geometry,ST.material,S,false);
const ORB=mk(new T.SphereGeometry(1,48,32),glow('#ffd08a',1.8),S,false);
const NUM=plane(1400,512);
const CAP=caps('¿Por qué lo lees *cinco *veces… | y en el examen te quedas *en *blanco? | Porque *leer *se *parece a saber. | En *2006,~3 | lo probaron con *dos *grupos | y el *mismo *texto. | Uno lo *releía. | El otro *cerraba el libro | e intentaba *recordarlo. | A los *cinco *minutos | ganaba el que *releía. | ¿Y una *semana después? | El que releía | recordaba el *40~1 *%~2 | El que cerró el libro, | el *61~3 *%~0 | *Envíaselo a quien | subraya hasta *los *títulos.',
[.07,.32,.48,.64,.96,1.36,2.28,2.36,2.48,2.56,3,3.12,3.44,3.56,4.48,4.8,5.28,5.56,5.88,6,6.8,6.96,7.12,7.36,7.8,7.92,8.4,8.56,8.8,9.28,9.4,9.52,9.84,10.68,10.96,11.12,12,12.16,12.48,12.92,13.08,13.48,13.68,14.24,15.08,15.2,15.36,15.6,16.36,16.68,16.8,16.96,17.92,18.08,18.32,18.64,20.44,20.56,20.72,21.36,21.76,21.88,22.32,22.52,23.24,23.32,23.44,23.72,23.88,24.36,24.48,24.96,25.12,25.72,26.28,26.36,26.56,27.01,27.28,27.44],28.2);
const tV=[1,2,3,4,5].map(i=>tag('vez '+i,'#ffd34d',70)),tU=tag('tú','#ffd34d',64),tS=tag('¡me lo sé!','#fff',62),g1=tag('grupo 1',CB,54,'#fff'),g2=tag('grupo 2',CG,54),r1=tag('releer',CB,58,'#fff'),r2=tag('recordar',CG,58),tM=tag('5 minutos','#fff',62),tW=tag('gana',CB,62,'#fff'),n1=tag('0 %',CB,120,'#fff'),n2=tag('0 %',CG,120),tQ=tag('mmm…','#fff',50);
const DS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const rk=(w)=>{const a=[...Array(100).keys()].sort((p,q)=>hs(p,w)-hs(q,w)),r=[];a.forEach((i,k)=>r[i]=k);return r},R1=rk(3),R2=rk(5);
const cU=new T.Color('#1b2136'),c1=new T.Color(CB),c2=new T.Color(CG),cW=new T.Color('#ff9f1a'),cGr=new T.Color('#4d5470'),col=new T.Color();
const slot=(i,x)=>[x+(i%10-4.5)*.5,3.75+Math.floor(i/10)*.5,-.4];
const on1=r=>r<83?10.75+r/83*4.2:1e9,of1=r=>r<83&&r>=40?(r>=78?19.2+(r-78)*.2:20.45+(78-r)/38*1.35):1e9;
const on2=r=>r<71?13.62+r/71*2.0:1e9,of2=r=>r<71&&r>=61?(r>=69?19.5+(r-69)*.4:23.3+(69-r)*.13):1e9;
const FV=[-.18,.24,.66,1.06,1.46];// comienzo de cada pasada
const EV=window.EV=[];FV.forEach((a,i)=>{for(let j=0;j<4;j++)EV.push(['papel',Math.max(0,a+j*.09),.9+i*.08+j*.05,.9]);EV.push(['tic',Math.max(0,a+.06),1+i*.1,.6])});EV.push(['boom',2.32,1,.9],['madera',2.32,.6,1],['whoosh',2.6,.8,.7],['boom',3.02,1.3,.6],['papel',3.0,.6,1]);for(let i=0;i<16;i++)EV.push(['tintin',3.55+i*.045,.9-i*.025,.25]);EV.push(['whoosh',4.45,1,.7]);for(let i=0;i<18;i++)EV.push(['tic',4.75+i*.05,.8+i*.05,.45]);EV.push(['pop',5.75,1.1,.8],['whoosh',6.55,.8,.8],['boom',6.85,1,.5],['rebote',7.75,1,.7],['madera',8.0,.8,.7],['pop',8.6,1,.6],['pop',8.85,1.2,.6],['whoosh',9.35,1.2,.6],['papel',9.95,1,.8]);
for(let i=0;i<14;i++)EV.push(['papel',10.75+i*.3,.9+hs(i)*.3,.45]);for(let r=0;r<83;r+=4)EV.push(['tic',on1(r),1+r/120,.3]);EV.push(['madera',13.05,.7,1],['boom',13.05,1.3,.5]);for(let r=0;r<71;r+=3)EV.push(['tintin',on2(r),.8+r/90,.32]);EV.push(['pop',15.4,1,.6],['acorde',16.4,.7,.5],['rebote',16.45,1.2,.6]);for(let i=0;i<7;i++)EV.push(['tic',18.05+i*.2,1-i*.03,.8],['whoosh',17.95+i*.2,1+i*.05,.2]);EV.push(['zumb',19.6,.6,.4]);
for(let r=41;r<83;r+=2)EV.push(['tintin',of1(r)+.45,.6+hs(r)*.5,.45],['madera',of1(r)+.5,.9+hs(r)*.6,.25]);EV.push(['boom',21.9,.9,.9]);for(let r=61;r<69;r++)EV.push(['tintin',of2(r)+.45,.9+hs(r)*.4,.35]);EV.push(['boom',24.5,1.1,.7],['acorde',24.95,1,1],['rebote',25.2,1.2,.6],['whoosh',25.8,.8,.8],['tiza',26.5,.7,1],['tiza',26.62,.75,1],['tiza',26.75,.8,1],['tiza',27.2,.9,1],['tiza',27.35,.95,1],['tiza',27.5,1,1],['whoosh',27.6,.6,.9]);
const fallC=(p,u,i)=>{const g=20,vx=(hs(i,1)-.5)*3,vz=1+hs(i,2)*3.2;const y0=p[1]-.22,tf=Math.sqrt(2*y0/g);let x=p[0]+vx*Math.min(u,tf+.6),z=p[2]+vz*Math.min(u,tf+.5),y;if(u<tf)y=p[1]-.5*g*u*u;else{let v=u-tf,h=.9*hs(i,3)+.2;y=.22;for(let b=0;b<3;b++){const d=2*Math.sqrt(2*h/g);if(v<d){y=.22+4*h*(v/d)*(1-v/d);break}v-=d;h*=.25}}const s=Math.min(u,tf+.7);return[x,y,z,s*(hs(i,4)*9-4)*(1-0),s*(hs(i,5)*9-4)]};
window.render=t=>{
 const c=kf(t,[[0,-4,12,17,0,3.0,0],[1.6,3.5,11,17.5,0,3.0,0],[2.5,0,8,23,0,4.2,0],[3.4,1.5,5.5,24,0,5.4,2],[4.4,3,5,22,0,5.2,1],[6.2,-2,6,25,0,5.6,0],[8.2,-3,8,34,0,5.5,0],[10.4,-7,9,28,-1.2,5.9,0],[11.9,-5,9,27,-1.5,5.9,0],[13.2,5,8,27,1.5,5.7,0],[14.8,6,8,29,1.0,5.7,0],[16.6,-3,7,33,0,5.3,0],[19.4,2,6,31,0,5.4,0],[20.5,-6,6.5,27,-1.0,5.2,0],[22.3,-3,7,31,-.3,5.2,0],[23.4,4,7,31,.3,5.2,0],[25.2,3,7,32,0,5.3,0],[27.2,-2,8,33,0,5.4,0],[28.3,0,8,29,0,6.8,0]]);
 const sh=spr(t,2.32,.14)+spr(t,3.02,.1)+spr(t,21.95,.1)+(t>20.6&&t<21.9?.04*Math.sin(t*70):0);
 cam.position.set(c[0],c[1]+sh,c[2]);cam.lookAt(c[3],c[4]+sh*.6,c[5]);cam.updateMatrixWorld();
 const dim=1-.6*sm(t,18.9,19.8)*(1-sm(t,20.4,20.7));key.position.set(c[3]-9,22,c[5]+17);key.target.position.set(c[3],2.5,c[5]);key.intensity=700*dim;rA.position.set(13,14,-13);rB.position.set(-13,12,-12);rA.intensity=420*dim;rB.intensity=260*dim;S.environmentIntensity=.24*dim;
 // libro 1: gigante, luego pasa al grupo 1
 const g=sm(t,6.6,7.5),out=sm(t,2.62,3.0)*(1-sm(t,6.7,7.4)),eq=sm(t,27.45,28.15);
 B1.visible=B1.scale.x>0||1;const sc1=mix(1.62,.6,g)*(1-out)*(1-eq);B1.scale.setScalar(Math.max(.001,sc1));B1.position.set(mix(0,-CX,g),mix(.6,.35,g)+Math.abs(spr(t,2.32,.25)),mix(1,3.4,g));B1.rotation.set(.42,mix(Math.sin(t*2)*.12,0,g),0);B1.open(t<6?1-sm(t,2.2,2.33):1);
 for(let j=0;j<4;j++){let k=0;if(t<2.2)FV.forEach(a=>{const u=(t-a-j*.085)/.24;if(u>0&&u<1)k=u*u*(3-2*u)});else if(t>10.7&&t<15.2){const u=((t-10.7+j*.22)%.88)/.5;if(u<1)k=u*u*(3-2*u)}B1.flip(j,k)}
 // libro 2
 const b2=back(t,7.75,.35);B2.scale.setScalar(Math.max(.001,.6*(t>7.75?1:0)*(1-eq)));B2.position.set(CX,.35+(1-b2)*8+Math.abs(spr(t,13.05,.25)),3.4);B2.rotation.set(.42,0,0);B2.open(1-sm(t,12.9,13.05));for(let j=0;j<4;j++)B2.flip(j,0);
 // la misma página vuela a los dos libros
 // examen
 {const d=cl((t-2.62)/.4),u=sm(t,4.45,4.95);EX.visible=t>2.6&&t<5;EX.position.set(0,5.1+(1-d*d)*11+u*14,.2-u*4);EX.rotation.set(-.06+u*1.2,Math.sin(t*3)*.05,(1-d)*.7+spr(t,3.02,.05))}
 // personas
 const hop=(a,h=1.2)=>{const u=(t-a)/.42;return u>0&&u<1?4*h*u*(1-u):0};const fc=(G,l=0)=>{G.rotation.set(l,Math.atan2(cam.position.x-G.position.x,cam.position.z-G.position.z)*.8,0)};
 H1.visible=t>2.75;{const d=cl((t-2.8)/.3);H1.position.set(mix(0,-CX,g),1+.45*g+(1-d*d)*9+Math.abs(spr(t,3.1,.4))+hop(5.7)+hop(16.4,1.6)+hop(16.85,1),mix(4.4,0,sm(t,4.5,5.2)));const rd=t>10.6&&t<15.1;fc(H1,rd?.28:0);let op=t<4.4?1.35:1;if(Math.abs((t%2.3)-1.1)<.05)op=.1;if(rd)op=.7;if(t>20.5)op=t<23?1.3:.8;H1.face(op,t<4.4?-.5:t>20.6?-.7:1);H1.mat.emissiveIntensity=t>20.6?.25:.7;H1.scale.setScalar(1-eq)}
 H2.visible=t>7.4;{const d=cl((t-7.45)/.3);H2.position.set(CX,1.45+(1-d*d)*9+Math.abs(spr(t,7.75,.4))+hop(24.6,1.8)+hop(25.05,1.2)+hop(25.5,.8),0);const th=t>13.05&&t<15.6;fc(H2,th?-.18:0);let op=Math.abs((t%2.7)-.7)<.05?.1:1;if(th)op=.08;H2.face(op,th?.35:1);H2.position.x+=th?Math.sin(t*9)*.05:0;H2.mat.emissiveIntensity=t>24.4?1:.7;H2.scale.setScalar(1-eq)}
 // cubos
 let n=0;const put=(x,y,z,rx,ry,s,cc)=>{if(s<.01)return;if(eq>0){const a=eq*6+hs(n)*6,r=Math.sin(eq*Math.PI)*(2+hs(n,3)*3);x=mix(x,0,eq)+Math.cos(a)*r;z=mix(z,0,eq)+Math.sin(a)*r;y=mix(y,2.2,eq);s*=1-eq*.7}set(cb,n,x,y,z,rx,ry,0,s);cb.setColorAt(n++,cc)};
 let L1=0,L2=0;
 for(let i=0;i<100;i++){const s=slot(i,mix(0,-CX,g));
  if(t<7.5){ // nube de letras → caen → muro
   const h=hs(i,11),a=i*2.4+t*1.6,rr=1.2+2.6*hs(i,12),u=((t*.55+h)%1);const e0=cl((t+.6-h*1.4)/.5);let p=[Math.cos(a)*rr,1.2+u*6.5,1+Math.sin(a)*rr*.7];const sz=.55*e0*Math.min(1,(1-u)*5,u*6+.1);
   const ff=3.45+hs(i,13)*.5;let k=0,q=sz,cc=col.copy(cW).lerp(c2,hs(i,14));if(t>2.4){const T0=2.4,u0=((T0*.55+h)%1),v=sm(t,2.4,2.9);p=[mix(Math.cos(i*2.4+T0*1.6)*rr,Math.cos(i*2.4)*3.6,v),mix(1.2+u0*6.5,2.4+h*6,v)+Math.sin(t*3+i)*.08,mix(1,-1.2,v)];q=mix(.55*Math.min(1,(1-u0)*5,u0*6+.1),.6,v);if(t>ff){const w=t-ff;p[1]=Math.max(.15,p[1]-9*w*w);cc.lerp(cGr,sm(w,0,.3))}}
   const jn=sm(t,4.7+hs(i,15)*.7,5.2+hs(i,15)*.7);if(jn>0){p=p.map((v,j)=>mix(v,s[j],jn)+(j==2?Math.sin(jn*Math.PI)*2:0));q=mix(q,1,jn);cc=col.copy(cGr).lerp(cW,jn)}
   if(t>6.55)cc=col.copy(cW).lerp(cU,sm(t,6.55+hs(i,16)*.5,6.9+hs(i,16)*.5));
   const jp=t>5.7&&t<6.6?Math.max(0,Math.sin((t-5.7-(i%10)*.03)*9))*.16*(1-sm(t,6,6.5)):0;put(p[0],p[1]+jp,p[2],(1-jn)*(t*2+i),(1-jn)*(t*1.5+i),q,cc)}
  else{const r=R1[i],a=on1(r),b=of1(r);const lit=t>=a;if(lit&&t<b)L1++;put(s[0],s[1],s[2]-.12,0,0,lit&&t<b?.01:.86,cU);if(lit){const k=back(t,a,.25);if(t<b){const jt=t>19&&t<20.5&&b<30?Math.sin(t*50+i)*.03:0;put(s[0]+jt,s[1],s[2]+(1-k)*2.4,0,(1-k)*3,.55+.45*k,col.copy(c1).multiplyScalar(.8+.5*hs(i,6)))}else{const p=fallC(s,t-b,i);put(p[0],p[1],p[2],p[3],p[4],.92,col.copy(c1).lerp(cGr,.65*sm(t-b,0,.6)).multiplyScalar(.8))}}}
  if(t>7.2){const s2=slot(i,CX),r=R2[i],a=on2(r),b=of2(r),e=back(t,7.3+Math.floor(i/10)*.05+(i%10)*.02,.3),lit=t>=a;if(lit&&t<b)L2++;put(s2[0],s2[1],s2[2]-.12,0,0,lit&&t<b?.01:.86*e,cU);if(lit){const k=sm(t,a,a+.32);if(t<b){const hx=H2.position.x,hy=2;const y=mix(hy,s2[1],k)+Math.sin(k*Math.PI)*.9;const pu=t>24.45?Math.max(0,Math.sin((t-24.45)*7-Math.floor(i/10)*.35))*.16*(1-sm(t,25.6,26.2)):0;put(mix(hx,s2[0],k),y,mix(.8,s2[2],k)+Math.sin(k*Math.PI)*1.6+pu*2,(1-k)*4,(1-k)*3,(.5+.5*k)*(1+pu),col.copy(c2).multiplyScalar(.85+.4*hs(i,7)))}else{const p=fallC(s2,t-b,i+100);put(p[0],p[1],p[2],p[3],p[4],.92,col.copy(c2).lerp(cGr,.65*sm(t-b,0,.6)).multiplyScalar(.8))}}}}
 done(cb,n);bA.position.set(-CX,6,3);bB.position.set(CX,6,3);bA.intensity=t>10.5?L1*.16*dim:0;bB.intensity=t>13?L2*.17*dim*(t>24.5?1.5:1):0;
 // la página que se copia
 {const u=cl((t-9.3)/.75),e=u*u*(3-2*u);CP.forEach((m,i)=>{m.visible=t>9.05&&t<10.12;const s=i?1:-1;m.position.set(s*e*CX,mix(5.6,1.1,e)+Math.sin(e*Math.PI)*1.2,mix(5,3.5,e));m.rotation.set(mix(0,-1.15,e),s*Math.sin(e*Math.PI)*.8,0);m.scale.setScalar(back(t,9.05,.25)*mix(1.5,.6,e))})}
 // rotulador: subraya los dos muros
 {const vis=t>25.7&&t<28;MK.visible=vis;const a=sm(t,26.45,26.98),b=sm(t,27.05,27.5),d=back(t,25.8,.55);const x=t<27.0?mix(-5.6,5.6,a):mix(5.6,-5.6,b),y=t<27.0?7.4:5.0;MK.position.set(x,mix(20,y,d)-(t>27&&t<27.08?0:0)+sm(t,27.55,27.95)*14,1.3);MK.rotation.set(.25,0,-.5+Math.sin(t*20)*.03);
  ST.visible=a>0&&eq<.98;ST.position.set(-5.4+a*5.4,7.4,.5);ST.scale.set(Math.max(.01,10.8*a),1.15,1);ST2.visible=b>0&&eq<.98;ST2.position.set(5.4-b*5.4,5.0,.5);ST2.scale.set(Math.max(.01,10.8*b),1.15,1);ST.material.opacity=.62*(1-cl(eq*3))}
 ORB.visible=eq>.4;ORB.position.set(0,2.2,0);ORB.scale.setScalar(.2+1.9*sm(eq,.4,1));
 // número de fondo y carteles
 let s='',o=0,cc='#ffc24a';const Lm=(a,b)=>sm(t,a,a+.15)*(1-sm(t,b-.2,b));if(t<9){s='2006';o=Lm(6.85,8.5)}else if(t<20.4&&t>17.9){const i=Math.min(6,Math.max(0,Math.floor((t-18.05)/.2)));s=DS[i];cc=i==6?'#ffc24a':'#dfe4ff';o=Lm(18.0,20.0)}
 NUM.visible=o>0;if(o>0){NUM.write(s,cc,s.length>5?250:360);NUM.material.opacity=o;NUM.position.set(0,t<9?10.6:-1.1,t<9?-3:3.5);NUM.scale.setScalar(t<9?.62*(1+spr(t,6.85,.15)):.62*(1+spr(t,19.25,.12)));NUM.quaternion.copy(cam.quaternion)}
 tV.forEach((x,i)=>x.put(0,5.2,1,0,0,t<(FV[i+1]??2.25)&&t>=FV[i]?(i?back(t,FV[i],.14):1):0));
 const p1=H1.position,p2=H2.position;tU.put(p1.x,p1.y,p1.z,-190,-20,on(t,3.1,4.6));tS.put(0,-.9,1,0,0,on(t,5.72,6.7));
 g1.put(-CX,-.9,3,0,0,on(t,8.45,10.6));g2.put(CX,-.9,3,0,0,on(t,8.7,10.6));r1.put(-CX,-.9,3,0,0,on(t,11.05,18));r2.put(CX,-.9,3,0,0,on(t,13.7,18));tM.put(0,9.6,0,0,0,on(t,15.3,17.8));tW.put(-CX,3.05,1,0,0,on(t,16.4,17.9));tQ.put(p2.x,p2.y+1.4,.5,150,-10,on(t,13.2,14.3));
 const f=(x,v)=>{const q=v+' %';if(x.textContent!=q)x.textContent=q};f(n1,L1);f(n2,L2);n1.put(-CX,-1.5,3,0,0,on(t,20.45,27.7)*(1+spr(t,21.95,.15)));n2.put(CX,-1.5,3,0,0,on(t,23.25,27.7)*(1+spr(t,24.5,.15)));
 CAP(t);const hl=sm(t,27.0,27.5);const T0=document.getElementById('t');if(t>27.0&&t<28.4){T0.querySelectorAll('span').forEach((e,i)=>{const k=cl(hl*4-i);e.style.background=`linear-gradient(90deg,#ffe600 ${k*100}%,transparent ${k*100}%)`;if(k>.5){e.style.color='#0a0a14';e.style.textShadow='none'}})}
 draw()};
const CP=[0,1].map(i=>{const m=mk(new T.PlaneGeometry(PW,PH),PM[0]);return m});
window.ready=1;

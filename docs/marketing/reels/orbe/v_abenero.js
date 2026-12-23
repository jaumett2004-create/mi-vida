const SUB=[[0,2.12,'¡Los dos empiezan el uno de enero'],[2.14,4.4,'pero uno no va a llegar al día diez!'],[4.5,6.0,'Este lo quiere todo.'],[6.1,7.1,'Gimnasio.'],[7.2,8.0,'Inglés.'],[8.1,9.0,'Madrugar.'],[9.1,9.8,'Leer.'],[9.9,11.4,'Y nada de azúcar.'],[11.7,13.7,'Este solo ha elegido una cosa.'],[13.8,15.7,'Diez minutos al día.'],[16,17.25,'Día nueve.'],[17.35,18.1,'¡Uy!',1],[18.4,20.2,'Y este… sigue ahí.'],[20.3,21.6,'Con su cosita.'],[21.8,23.7,'En febrero, ya son dos.'],[23.9,25.15,'¿Con cuál empiezas tú?']];
const blq=(s,c,w=1.25)=>{const g=new T.Group();box(w,.4,.72,M(c,.3,{clearcoat:1}),0,.2,0,.09,g);const m=new T.Mesh(new T.PlaneGeometry(w*.92,.33),new T.MeshBasicMaterial({transparent:true,map:tex(Math.round(w*.92*560),200,(x,W_,H_)=>{x.clearRect(0,0,W_,H_);wr(x,s,W_/2,H_/2+6,s.length>9?86:104,'#fff')})}));m.position.set(0,.2,.366);g.add(m);S.add(g);return g};
const TA=[['GIMNASIO','#ff5a4d'],['INGLÉS','#2f8fff'],['MADRUGAR','#ffb020'],['LEER','#8a6bff'],['CERO AZÚCAR','#ff5ca8']].map(([s,c],i)=>blq(s,c,[1.5,1.25,1.45,1.15,1.6][i]));
const B1=blq('10 MINUTOS','#12a884',1.4),B2=blq('AGUA','#2fc4ff',1.0);
const DP=[6.15,7.25,8.15,9.15,9.95],FL=17.1;
const TD=t=>t<13.9?1:t<16.3?Math.min(9,1+Math.floor((t-13.9)/.27)):t<20.4?9:t<21.7?Math.min(32,9+Math.round(23*sm(t,20.4,21.7))):32;
window.EV=[['whoosh',.05,1,.5],['pop',.3,.8,.6],['pop',.45,1.1,.6],...DP.flatMap((x,i)=>[['madera',x+.22,.95-i*.08,.95],['boom',x+.22,1.5,.18+i*.05]]),['madera',11.95,1.3,.7],['acorde',12.0,1.1,.35],...Array.from({length:8},(_,i)=>['tic',14.17+i*.27,1+i*.05,.7]),['crujido2',15.4,1,.7],['crujido2',16.2,1.2,.8],['whoosh',FL-.05,.8,.6],...Array.from({length:9},(_,i)=>['madera',FL+.3+i*.1,.6+h3(i,3,3)*.5,.8]),['boom',FL+.35,1,.6],['pop',19,1,.5],...Array.from({length:12},(_,i)=>['tic',20.4+i*.1,1.1+i*.04,.5]),['madera',22.75,1.3,.7],['acorde',22.8,1.2,.55],['whoosh',24.9,1,.5],['acorde',25.9,1.25,.7]];
window.render=t=>{E.on=false;vis(Pr,false);E.key=120;E.bg=[.7,.7,.72];const T0=25.15,out=sm(t,24.9,25.15);
 let cx=0,cy=1.5,cz=16.6,dy=1.15,sk=0,L=0;const a=sm(t,4.3,4.8)*(1-sm(t,11.3,11.7)),b=sm(t,11.4,11.8)*(1-sm(t,13.6,14.1));
 cx=-1.0*a+1.05*b;cz-=2.2*a+3.6*b;cy+=.1*a-.15*b;MX=cx*1.12;MY=1.05+.15*a-.5*b;if(t<4.3)cz=mix(15.8,16.6,sm(t,.1,1.6));const alto=1-b*.0;
 const d=TD(t),fA=t>FL+.35,feb=d>31;
 mark(back(t,0,.3)*(1-out),'DÍAS SEGUIDOS',fA?0:d,d,feb?'1 feb':Math.min(31,d)+' ene',3.85*alto,1+hit(t,FL+.35,.4),1+hit(t,21.7,.25));MK.g.scale.multiplyScalar(1-.1*a-.13*b);
 // peso que lleva A encima
 const nk=DP.reduce((s,x)=>s+cl((t-x-.2)/.1),0);const wob=(t>13.8&&t<FL)?sm(t,13.8,FL)*1.0:0,W_=Math.sin(t*4.2)*wob;
 const q=t-FL;let sA=t<FL+.3?1-.055*nk:1;DP.forEach(x=>sA+=hit(t,x+.22,-.12));if(t<4.5)sA+=hit(t,.35,.12);
 let xa=-1.12+W_*.16,ya=0,ra=[0,.08,-W_*.09];const R0=.74,topY=2*R0*sA;
 TA.forEach((g,i)=>{const z0=cl((t-DP[i])/.22);let y=topY-.04+i*.4+3.2*(1-z0*z0),x=xa+W_*(.05+.085*i)+Math.sin(i*2.1)*.05,z=-.05,rz=-W_*.05,ry=Math.sin(i*1.7)*.12;g.visible=t>DP[i]&&out<1;
  if(q>0){const k=q-(4-i)*.03,vx=[-.9,.75,-1.15,.95,-.35][i],tx=[-2.15,-.5,-1.95,-.55,-1.25][i],tz=[.7,1.0,1.35,1.55,1.75][i],ty=[0,0,0,0,0][i];if(k>0){const f=cl(k/.6);x=mix(x,tx,f);z=mix(z,tz,f);const g0=y;y=f<1?mix(g0,ty,f*f)+Math.sin(f*3.14)*.5:ty+Math.max(0,Math.sin(cl((k-.6)/.25)*3.14))*.14;rz=(1-f)*rz+Math.sin(f*3.14)*(i%2?-1.4:1.4);ry+=f*vx*.4}}
  g.position.set(x,y,z);g.rotation.set(0,ry,rz);g.scale.setScalar(Math.max(.001,1-out))});
 let fa;if(t<4.4)fa={m:'happy',smile:1.6};else if(t<6.1)fa={m:'happy',smile:1.7,talk:A(t)*.7};else if(t<11.4)fa=nk<2.5?{m:'n',open:1.2,smile:.9-nk*.5,ly:-1.2}:{m:'angry',open:.9,smile:-.4-nk*.12,lx:Math.sin(t*14)*.4};else if(q<0)fa={m:t>15.6?'n':'angry',open:t>15.6?1.35:.85,smile:-1,lx:W_*2.2,ly:-1.5};else fa={m:q<1.0?'n':'sad',open:q<1?1.45:1.05,smile:-1,talk:q>.2&&q<.8?.6:0,ly:q<1?0:1};
 if(q>0){xa=mix(xa,-1.2,sm(q,0,.3));ra=[0,.05,Math.sin(q*9)*.1*Math.exp(-q*2)];sA+=hit(t,FL+.1,.15)}
 if(out<1)put(Ro,xa-out*3.4,ya,q>0?mix(-.05,-.25,sm(q,0,.3)):-.05,R0,sA,ra,fa,q>1?.9:1.05,q>1.2?.25:0,t);else vis(Ro,false);
 // B: una sola cosa
 const zb=cl((t-11.75)/.22),z2=cl((t-22.55)/.22);const sB=1+hit(t,.5,.12)+hit(t,11.97,-.08)+hit(t,22.77,-.08)+Math.sin(t*2.4)*.01,sw=Math.sin(t*2.1)*.03;
 let fb={m:'n',open:blink(t,.3),smile:1.1},yb=0;if(t<4.4)fb={m:'happy',smile:1.3};else if(t<11.4)fb={m:'n',open:1.2,smile:t>7?-.1:.7,lx:-2.1,ly:-nk*.5};else if(t<13.9)fb={m:'happy',smile:1.5};else if(q>-.1&&q<1.2)fb={m:'n',open:1.4,smile:-.3,lx:-2};else if(t>18.9&&t<22){fb={m:'happy',smile:1.5}}else if(t>22.7&&t<24)fb={m:'happy',smile:1.7,talk:.4};
 if(t<T0){put(Ve,mix(1.12,0,out)+sw,yb,-.05,R0,sB,[0,-.08,-sw],fb,1.06,0,t)}
 const tb=2*R0*sB-.04;B1.visible=t>11.75&&out<1;B1.position.set(1.12+sw*1.6,tb+3*(1-zb*zb),-.05);B1.rotation.z=-sw;B1.scale.setScalar(Math.max(.001,1-out));B2.visible=t>22.55&&out<1;B2.position.set(1.12+sw*2.4,tb+.4+3*(1-z2*z2),-.05);B2.rotation.set(0,.1,-sw);B2.scale.setScalar(Math.max(.001,1-out));
 sk+=DP.reduce((s,x)=>s+(t>x+.22?.03*Math.exp(-(t-x-.22)*9):0),0)+(q>.35?.12*Math.exp(-(q-.35)*4.5):0);flash(q>.3?Math.exp(-(q-.3)*5)*.3:0,-1.2,.6,1.4,5);burst(t,t>22&&t<24.6?22.77:-9,1.12,2.2,.6,.7,34);
 if(t>=T0){L=fin(t,T0,Ve,0,R0,{},0,-.05);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L);cx=0}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

const SUB=[[0,2.44,'¡Los dos llevaban veinte días seguidos'],[2.46,3.8,'y hoy han fallado!'],[4.0,5.3,'Este se enfada.'],[5.5,7.0,'Y lo tira todo.',1],[7.7,9.4,'Total, ya da igual.'],[9.9,11.8,'Este también está fastidiado.'],[12.0,13.4,'Pero mañana…'],[13.6,14.8,'pone otro encima.'],[15.3,16.5,'Un mes después:'],[16.6,18.4,'este va por el cincuenta.'],[18.6,20.6,'Y este… por el día uno.'],[20.8,22.0,'Otra vez.',1],[22.2,24.1,'Fallar un día no rompe nada.'],[24.2,24.95,'Tirarlo todo, sí.']];
// bloques: uno por día, en torres de 5 de ancho
const BG=new RB(.3,.27,.4,3,.05),mk=(p)=>{const g=new T.InstancedMesh(BG,M('#fff',.3,{clearcoat:1}),60);g.castShadow=g.receiveShadow=true;g.frustumCulled=false;for(let i=0;i<60;i++)g.setColorAt(i,new T.Color(p[Math.floor(i/5)%p.length]));S.add(g);return g};
const WA=mk(['#ff5a4d','#ff8a3c','#ffc93d','#ff5ca8']),WB=mk(['#12b48c','#2fc4ff','#4a7dff','#7fe08a']);
const GR=[0,1].map(()=>{const m=box(.3,.27,.4,M('#3a3750',.6,{emissive:new T.Color('#ff2f4a'),emissiveIntensity:.0}),0,0,0,.05,S);return m});
const mt=new T.Matrix4(),qq=new T.Quaternion(),eu=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3();
const slot=(i,x0)=>[x0+(i%5-2)*.315,.135+Math.floor(i/5)*.275,.95];
const HIT=5.72,NEW=13.72,ADD=j=>15.35+j*.043;
// caída pre-calculada: cada bloque sale volando y se queda en la mesa
const fall=(i,q,x0)=>{const s=slot(i,x0),vx=-(1.2+h3(i,1,1)*2.6)*(i%2?-.45:1),vy=2.2+h3(i,2,1)*3.2+s[1]*.7,vz=.3+h3(i,3,1)*2.0,G=9.5;const tf=(vy+Math.sqrt(vy*vy+2*G*(s[1]-.135)))/G,b=.32,k=Math.min(q,tf);let y=s[1]+vy*k-G/2*k*k;if(q>tf&&q<tf+b)y=.135+Math.sin((q-tf)/b*Math.PI)*.28;else if(q>=tf)y=.135;const f=Math.min(q,tf+b);return[s[0]+vx*f*.62,y,s[2]+vz*f*.55,q<tf+b?h3(i,4,1)*9*f:Math.round(h3(i,4,1)*9*(tf+b)/1.5708)*1.5708,h3(i,5,1)*5*f]};
const setI=(g,i,p,k)=>{v1.set(p[0],p[1],p[2]);eu.set(0,p[4]||0,p[3]||0);qq.setFromEuler(eu);v2.setScalar(Math.max(.0001,k));mt.compose(v1,qq,v2);g.setMatrixAt(i,mt)};
window.EV=[['whoosh',.05,1,.5],...Array.from({length:10},(_,i)=>['clic',.1+i*.09,1+i*.05,.45]),['bzz',2.75,.7,.55],['madera',2.95,.6,.7],['whoosh',5.45,.8,.6],['boom',HIT,1.2,.6],...Array.from({length:16},(_,i)=>['madera',HIT+.05+h3(i,7,1)*1.0,.7+h3(i,8,1)*.9,.6]),['whoosh',13.4,1.3,.3],['madera',NEW,1.2,.8],['acorde',NEW+.05,1.1,.4],...Array.from({length:29},(_,j)=>['pop',ADD(j)+.1,.7+j*.035,.32]),['acorde',16.75,1.2,.6],['madera',19.0,.8,.7],['pop',20.85,.6,.4],['whoosh',24.8,1,.5],['acorde',25.8,1.25,.7]];
window.render=t=>{E.on=false;vis(Pr,false);E.key=120;E.bg=[.72,.72,.72];const T0=25.0,out=sm(t,24.75,25.0);
 let cx=0,cy=1.5,cz=16.6,dy=1.15,sk=0,L=0;const a=sm(t,3.9,4.4)*(1-sm(t,9.5,10.0)),b=sm(t,9.6,10.1)*(1-sm(t,14.9,15.4)),c=sm(t,18.5,18.9)*(1-sm(t,21.9,22.4));
 cx=-.85*a+1.0*b-.9*c;cz-=2.6*a+3.4*b+3.2*c;cy-=.15*(a+b+c);MX=cx*1.12;MY=.1-(a*.12+c*.55);if(t<3.9)cz=mix(15.8,16.6,sm(t,.1,1.6));
 const nA=t<2.7?20:t<HIT?20:t<19.0?0:1,add0=Array.from({length:29},(_,j)=>t>ADD(j)+.1).filter(Boolean).length,nB=t<NEW?20:21+add0;
 mark(back(t,0,.3)*(1-out),'DÍAS',nA,nB,'',3.75,1+hit(t,HIT,.4)+hit(t,19.05,.3),1+hit(t,NEW,.25)+hit(t,16.75,.3));MK.g.scale.multiplyScalar(1-.13*(a*.8+b+c));
 const XA=-1.05,XB=1.05,up=back(t,.03,.3);
 // torre A
 for(let i=0;i<60;i++){let k=0,p=slot(i,XA);if(i<20&&t<15.0){k=cl((t+.05-i*.02)/.12);if(t>HIT)p=fall(i,t-HIT,XA),k=1-sm(t,14.6,14.95)}else if(i==0&&t>=18.75){const q=cl((t-18.75)/.25);k=1;p=[XA,.135+2.2*(1-q*q),.95]}setI(WA,i,p,k*(1-out))}WA.instanceMatrix.needsUpdate=true;
 // torre B: el día 21 es el hueco gris (fallo) y se sigue encima
 for(let i=0;i<60;i++){let k=0,p=slot(i,XB);const idx=i<20?i:i-1;if(i<20)k=cl((t+.05-i*.02)/.12);else if(i==20)k=0;else{const T1=i==21?NEW-.28:ADD(i-22),q=cl((t-T1)/(i==21?.28:.13));if(i<=50&&t>T1){k=1;p=slot(i,XB);p[1]+=(i==21?1.6:.9)*(1-q*q)}}setI(WB,i,p,k*(1-out))}WB.instanceMatrix.needsUpdate=true;
 // hueco gris del día fallado
 GR.forEach((m,i)=>{const q=cl((t-2.75)/.2);m.visible=t>2.75&&out<1&&(i||t<15);let p=slot(20,i?XB:XA);p[1]+=1.4*(1-q*q);if(!i&&t>HIT)p=fall(20,t-HIT,XA);m.position.set(p[0]*(1+out*0),p[1],p[2]);m.rotation.set(0,p[4]||0,p[3]||0);m.scale.setScalar(Math.max(.001,(i?1:1-sm(t,14.6,14.95))*(1-out)));m.material.emissiveIntensity=t<4?1.6*Math.exp(-(t-2.95)*1.2)*(t>2.75?1:0):0});
 // orbes, detrás y por encima de su torre
 const sad={m:'sad',open:1.1,smile:-1.1,ly:1.8};let fa,ya=1.15,xa=XA,za=-.35,ra=[.18,.1,0],sa=1+hit(t,.4,.1);
 if(t<2.75)fa={m:'happy',smile:1.5};else if(t<4.0)fa={m:'n',open:1.35,smile:-.7,ly:2.2};
 else if(t<HIT+.2){const w=sm(t,5.15,5.45),h=cl((t-5.5)/.22);fa={m:'angry',open:.95,smile:-1.2,talk:t<5.3&&t>4.2?.35:0,ly:1};ra=[.1,.1,Math.sin(t*38)*.04*(1-w)-.35*w+.7*h];xa+=-.35*w+.5*h;ya+=.45*w-.75*h;za+=1.1*h*.5;sa+=.12*w-.18*h}
 else if(t<9.9){const q=sm(t,HIT+.2,6.6);ya=mix(.85,0,q);xa=mix(XA+.15,XA,q);za=mix(.2,-.1,q);ra=[.05,mix(.1,-.35,sm(t,7.4,7.8)),0];fa=t<7.5?{m:'angry',open:.9,smile:-1}:{m:'n',open:.55,smile:-.6,lx:-2,talk:t>7.8&&t<9.1?A(t)*.6:0}}
 else{ya=0;za=-.1;fa=t<15.3?{m:'n',open:.5,smile:-.5,lx:-1.5}:t<18.6?{m:'n',open:1.25,smile:-.4,lx:2.2,ly:-1.8}:t<20.8?{m:'n',open:1.1,smile:-.5,lx:.2,ly:2}:sad;ra=[t>18.6?.15:-.05,t>15.3&&t<18.6?.3:.05,0]}
 if(out<1)put(Ro,xa-out*3.4,ya,za,.74,sa,ra,fa,t>7.5&&t<18.6?.85:1.05,t>7.5&&t<18.6?.35:0,t);else vis(Ro,false);
 const top=t<ADD(0)?1.15:1.15+Math.floor((nB-1-20)/5+.0)*.275;const hB=1.15+(t<ADD(0)?0:sm(t,ADD(0),ADD(28)+.1)*1.6);let fb,yb=hB,rb=[.18,-.1,0],sb=1+hit(t,.5,.1)+hit(t,NEW,.1);
 if(t<2.75)fb={m:'happy',smile:1.5};else if(t<4.0)fb={m:'n',open:1.35,smile:-.7,ly:2.2};else if(t<9.7)fb={m:'n',open:1.3,smile:-.4,lx:-2.2,ly:.4};else if(t<12.0){fb=sad;rb=[.25,-.05,Math.sin(t*2)*.04]}else if(t<13.5){fb={m:'n',open:blink(t,.3),smile:.3,ly:2};rb=[.2,0,0]}else if(t<15.3){fb={m:'happy',smile:1.3};yb+=hop(t,NEW+.1,.35,.25)}else if(t<16.8)fb={m:'happy',smile:1.6,talk:.45};else if(t<18.6){fb={m:'happy',smile:1.6};yb+=Math.abs(Math.sin((t-16.8)*6))*.3*Math.exp(-(t-16.8)*1.3)}else fb={m:'n',open:blink(t,.2),smile:1.1,lx:t<22.2?-2:0,ly:t<22.2?1.5:0};
 const z=1-0*top;if(t>ADD(0)){const q=sm(t,15.3,16.6);cy+=.18*q*(1-out);}
 if(t<T0)put(Ve,mix(XB,0,out),mix(yb,0,out),-.35,.74,sb,rb,fb,1.06,0,t);
 // marcador arriba para que quepa la torre grande
 MK.g.position.y+=mix(0,1.35,sm(t,15.2,16.4));
 sk+=(t>HIT?.11*Math.exp(-(t-HIT)*4.5):0)+(t>NEW?.03*Math.exp(-(t-NEW)*8):0);flash(t>HIT&&t<8?Math.exp(-(t-HIT)*6)*.4:t>16.72&&t<19?Math.exp(-(t-16.75)*4)*.3:0,t<9?-1.1:1.05,t<9?1:2.6,.9,5);burst(t,t>16&&t<19?16.72:-9,1.05,2.9,.9,.8,40);
 if(t>=T0){L=fin(t,T0,Ve,0,.74,{},0,-.35);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L);cx=0}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

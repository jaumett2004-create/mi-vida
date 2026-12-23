const SUB=[[0,3.25,'¡Los dos tienen diez días para estudiar diez temas'],[3.27,5.75,'pero uno lo va a hacer en una noche!'],[5.85,8.1,'Este dice: mañana empiezo.'],[8.4,9.4,'Mañana.'],[9.7,10.6,'Mañana.'],[10.9,12.8,'Este hace uno al día.'],[13,14.2,'Solo uno.'],[14.7,16.5,'Y llega la última noche.'],[16.7,18.5,'A este le queda uno.'],[18.7,19.7,'Y a este…'],[19.8,21.5,'¡le quedan los diez!',1],[21.7,22.9,'Mismo examen.'],[23,24.2,'Mismos días.'],[24.3,25.95,'¿Tú cuál de los dos eres?']];
const BC2=['#ff6a45','#2fc4ff','#ffc93d','#8a6bff','#ff5ca8','#35dba0','#4a7dff','#ff9a3c','#7fe08a','#c65cff'];
const PA=BC2.map((c,i)=>mkB(c,1.05+h3(i,1,1)*.12,.2,.8)),PB=BC2.map((c,i)=>mkB(c,1.05+h3(i,1,1)*.12,.2,.8));
const HO=Array.from({length:7},()=>{const m=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshBasicMaterial({transparent:true,side:2,map:tex(200,200,x=>{x.fillStyle='#fffaf0';x.fillRect(0,0,200,200);x.fillStyle='#ff5a6a';x.fillRect(0,0,200,52);wr(x,'mañana',100,122,46,'#2a2550')})}));S.add(m);return m});
// cambio de día: tiempo en que empieza cada día (día 1 = 0)
const DY=[0,8.3,9.6,11.2,11.65,12.1,12.55,13.0,13.55,14.75],day=t=>DY.filter(x=>t>=x).length;
const flex=mkOpen('#3a6bff'),LMP=pl('#ffb060',0,-1.3,2.6,1.6,6,S);
const TUM=19.85;
window.EV=[['whoosh',.05,1,.5],...PA.map((_,i)=>['madera',.12+i*.07,.8+i*.07,.4]),['pop',6.6,.9,.5],['whoosh',7.0,1.4,.3],...DY.slice(1).flatMap((x,i)=>[['papel',x,1.1,.55],['pop',x+.12,1+i*.09,.55]]),['whoosh',8.4,1.4,.3],['whoosh',9.7,1.5,.3],['boom',14.75,1.1,.5],['acorde',17.4,1.1,.45],...Array.from({length:10},(_,i)=>['madera',TUM+.1+i*.09,.65+h3(i,2,2)*.4,.7]),['boom',TUM,1.2,.5],['whoosh',25.7,1,.5],['acorde',26.7,1.25,.7]];
window.render=t=>{E.on=false;vis(Pr,false);const T0=25.95,out=sm(t,25.7,25.95),no=sm(t,14.6,15.2);E.key=mix(125,62,no);E.bg=[mix(.72,.38,no),mix(.72,.38,no),mix(.72,.62,no)];
 let cx=0,cy=1.5,cz=16.6,dy=1.15,sk=0,L=0;const a=sm(t,5.6,6.1)*(1-sm(t,10.6,10.95)),b=sm(t,10.6,11.0)*(1-sm(t,14.4,14.9)),c=sm(t,18.5,18.9)*(1-sm(t,21.4,21.8));
 cx=-1.1*a+1.1*b-1.05*c;cz-=3.5*(a+b)+3.2*c;cy-=.05*(a+b+c);MX=cx*1.12;MY=-.05*(a+b+c)+.15;if(t<5.6)cz=mix(15.8,16.6,sm(t,.1,1.6));
 const d=day(t),left=11-d,ls=DY[d-1];
 mark(back(t,0,.3)*(1-out),'TEMAS QUE FALTAN',10,left,'día '+d,3.85,1+hit(t,TUM,.35),1+(d>1?hit(t,ls+.1,.22):0));MK.g.scale.multiplyScalar(1-.13*(a+b+c));
 // pilas
 PA.forEach((g,i)=>{const k=back(t,.1+i*.07,.3)*(1-out);let x=-2.05+(h3(i,2,2)-.5)*.14,y=i*.2,z=-.15,rz=0,ry=(h3(i,3,3)-.5)*.4;const lean=t>18.6&&t<TUM?Math.sin((t-18.6)*7)*.02*i*sm(t,18.6,19.6):0;x+=lean;if(t>TUM&&i>0){const q=cl((t-TUM-(.02*i))/.55),tx=[0,-1.2,-.55,-1.75,-.25,-1.45,-.85,-1.95,-.4,-1.05][i],ty=[0,0,0,0,.2,.2,.2,.2,.4,.4][i];x=mix(x,tx,q);z=mix(z,1.05+(h3(i,5,5)-.5)*.3,q);y=mix(y,ty,q*q)+Math.sin(q*3.14)*.35;rz=Math.sin(q*3.14)*1.2;ry+=q*(h3(i,6,1)-.5)*1.2}show(g,k);g.position.set(x,y,z);g.rotation.set(0,ry,rz)});
 PB.forEach((g,i)=>{const n=9-i,gone=n<9?DY[n+1]:99;/* el de arriba se va primero */let k=back(t,.1+i*.07,.3)*(1-out),y=i*.2;const q=i>0&&t>gone?cl((t-gone)/.28):0;k*=1-q;show(g,k);g.position.set(2.05+(h3(i,2,3)-.5)*.14-q*.5,y+q*.8,-.15);g.rotation.set(0,(h3(i,3,4)-.5)*.4+q*4,0)});
 // libro abierto de B
 flex(.95,.16,1.45,back(t,11.0,.3)*(1-sm(t,17.2,17.5))*.6,t*2.4,true);
 // hojas «mañana» que salen volando
 const TH=[7.0,8.45,9.75];HO.forEach((m,i)=>{const s0=TH[i%3]+(i>2?.08*i:0),q=(t-s0)/1.3;m.visible=q>0&&q<1&&i<6;if(!m.visible)return;m.position.set(-.8+q*(i%2?1.3:-1.1),1.2+q*2.2-q*q*1.1,1.1+q*.4);m.rotation.set(q*2,q*(3+i),q*1.5);m.scale.setScalar(1.25*Math.sin(Math.min(1,q*4)*1.57)*(1-sm(q,.75,1)))});
 // A
 let xa=-.82,ya=0,za=.35,ra=[0,.05,0],fa={m:'n',open:blink(t,.8),smile:1},sa=1+Math.sin(t*2.2)*.012;
 if(t<5.6){if(t>1.5&&t<3)fa={m:'n',open:1.2,smile:.3,lx:-2,ly:-1.6}}else if(t<14.7){const sl=t>10.8;fa=sl?{m:'sleep',smile:1}:{m:t>8.3&&t<8.9||t>9.6&&t<10.2?'happy':'n',open:.75,smile:1.4,talk:A(t)*.8,lx:1};ra=[-.08,.1,-.1+Math.sin(t*2)*.03]}else{const q=t-TUM;fa=t<18.5?{m:'n',open:1.3,smile:-.6,lx:-2.2,ly:-1.4}:q<0?{m:'n',open:1.4,smile:-.8,lx:-2.2,ly:-1.8}:{m:q<1.6?'n':'sad',open:1.45,smile:-1,talk:q<1.3?.6:0,ly:.6};if(q>0){ya=.3*Math.exp(-q)*Math.abs(Math.sin(q*7))+.0;za=mix(.35,-.1,sm(q,0,.3));ya+=.42*sm(q,.2,.5);sk+=.09*Math.exp(-q*4);xa=mix(-.82,-1.0,sm(q,0,.4))}ra=[0,t<TUM?-.2:0,Math.sin(t*18)*.012]}
 if(out<1)put(Ro,xa-out*3.4,ya,za,.7,sa,ra,fa,mix(1.05,.95,no),0,t);else vis(Ro,false);zeta(t,t>11&&t<14.6&&b<.6,-.6,1.4);
 // B
 let yb=0,rb=[0,-.05,0],fb={m:'n',open:blink(t,.2),smile:1};if(t<5.6){if(t>1.5&&t<3)fb={m:'n',open:1.2,smile:.3,lx:2,ly:-1.6}}else if(t<10.7)fb={m:'n',open:.9,smile:.4,ly:2,lx:Math.sin(t*4)};else if(t<14.7){fb=t<ls+.28&&d>3?{m:'happy',smile:1.5}:{m:'n',open:.85,smile:.6,lx:Math.sin(t*9)*1.7,ly:2.3};rb=[.18,-.05,0];yb=d>3?hop(t,ls,.26,.16):0}else if(t<18.5){fb=t<16.7?{m:'n',open:1,smile:.9,lx:1.8}:{m:'happy',smile:1.5};yb=hop(t,17.4,.35,.3)}else fb={m:t>21.6?'n':'n',open:blink(t,.2),smile:t<21.6?.4:1.2,lx:t<24?-1.9:0};
 if(t<T0)put(Ve,mix(.82,0,out),yb,mix(.35,.1,out),.7,1+Math.sin(t*2.4)*.012,rb,fb,1.05,0,t);
 LMP.intensity=no*7*(1-out);burst(t,t>17&&t<19?17.4:-9,.95,1.2,.9,.6,26);flash(t>TUM?Math.exp(-(t-TUM)*5)*.3:0,-1.1,.9,1,4.5);
 if(t>=T0){L=fin(t,T0,Ve,0,.7,{},0,.1);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L);cx=0}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

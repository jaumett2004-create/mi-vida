const SUB=[[0,2.36,'¡Los dos tienen siete cosas que hacer'],[2.38,4.4,'pero solo uno va a dormir!'],[4.6,6.5,'Este se las guarda en la cabeza.'],[6.7,7.7,'El examen.'],[8.0,9.1,'La lavadora.'],[9.3,10.8,'El cumple de su madre.'],[11.1,13.4,'Así que, a las tres de la mañana…'],[14.0,15.3,'¡El dentista!',1],[15.9,18.3,'Este las saca, una a una.'],[19.2,22.0,'Y ojo: no ha hecho ninguna todavía.'],[22.2,23.6,'Pero ya está durmiendo.'],[23.9,24.95,'¿Cuántas llevas tú en la cabeza?']];
// tarjetas: siete tareas
const TK=[['EXAMEN','#ff6a45'],['LAVADORA','#2fc4ff'],['CUMPLE MAMÁ','#ff5ca8'],['DENTISTA','#ffc93d'],['GIMNASIO','#35dba0'],['COMPRA','#8a6bff'],['LLAMAR','#ff9a3c']];
const card=([s,c])=>{const g=new T.Group();box(1.0,.36,.07,M(c,.35,{clearcoat:1}),0,0,0,.06,g);const m=new T.Mesh(new T.PlaneGeometry(.94,.3),new T.MeshBasicMaterial({transparent:true,map:tex(564,180,(x)=>{x.clearRect(0,0,564,180);wr(x,s,282,94,s.length>9?74:92,'#fff')})}));m.position.z=.04;g.add(m);S.add(g);return g};
const CAa=TK.map(card),CBb=TK.map(card);
const CU=tex(256,256,x=>{x.fillStyle='#fff';x.beginPath();x.arc(128,128,120,0,7);x.fill()});
// almohadas y mantas
const cama=c=>{const g=new T.Group();box(1.95,.3,.9,M('#efeaff',.8,{sheen:1}),0,.16,-.35,.15,g);box(1.9,.42,.62,M(c,.75,{sheen:1,sheenColor:new T.Color('#fff')}),0,.22,1.0,.2,g);S.add(g);return g};
const C1=cama('#c4475f'),C2=cama('#2f9a8a');
// libreta donde caen las tareas
const LB=screen(1.5,1.9,600,760,M('#3a6bff',.4,{clearcoat:.7}));
const zz=[0,1,2].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(200,200,x=>{x.clearRect(0,0,200,200);wr(x,'z',100,96,190,'#dff')})}));S.add(m);return m});
const CIN=[4.75,5.05,5.35,6.7,8.0,9.35,5.65],OUT=i=>16.0+i*.36;
window.EV=[['whoosh',.05,1,.5],...[0,1,2,3,4,5,6].map(i=>['pop',.15+i*.09,.9+i*.08,.45]),...CIN.map((x,i)=>['pop',x,.7+i*.05,.6]),['tic',11.2,.8,.6],...Array.from({length:5},(_,i)=>['tic',11.7+i*.5,i%2?1.2:1,.7]),['ring',13.98,1.1,.35],['bzz',14.0,1,.5],['boom',14.0,1.4,.4],...[0,1,2,3,4,5,6].flatMap(i=>[['whoosh',OUT(i)-.02,1.5,.25],['papel',OUT(i)+.32,1+i*.06,.55],['moneda',OUT(i)+.34,.8+i*.09,.3]]),['acorde',18.65,1,.5],['pop',22.3,.7,.5],['whoosh',24.75,1,.5],['acorde',25.75,1.25,.7]];
window.render=t=>{E.on=false;vis(Pr,false);const T0=24.95,out=sm(t,24.7,24.95),noc=sm(t,10.9,11.6);E.key=mix(120,52,noc*(1-sm(t,15.6,16)*.45));E.bg=[mix(.72,.4,noc),mix(.72,.4,noc),mix(.72,.62,noc)];
 let cx=0,cy=1.5,cz=16.6,dy=1.15,sk=0,L=0;const a=sm(t,4.4,4.9)*(1-sm(t,15.4,15.9)),b=sm(t,15.6,16.1)*(1-sm(t,19.0,19.6));
 cx=-.95*a+1.0*b+.28*sm(t,19,19.6)*(1-out);cz-=3.6*a+3.4*b;cy-=.2*a+.15*b;MX=cx*1.12;MY=(a+b)*-.12+.12;if(t<4.4)cz=mix(15.8,16.6,sm(t,.1,1.6));
 const nin=CIN.filter(x=>t>x+.3).length,nout=[0,1,2,3,4,5,6].filter(i=>t>OUT(i)+.3).length;
 const hh=t<11.1?'23:00':t<15.6?'3:00':t<19.2?'23:05':'3:00';
 mark(back(t,.0,.3)*(1-out),'EN LA CABEZA',7,7-nout,hh,3.75,1+hit(t,14.0,.35),1+[0,1,2,3,4,5,6].reduce((s,i)=>s+hit(t,OUT(i)+.3,.12),0));MK.g.scale.multiplyScalar(1-.13*(a+b));
 // A: se hincha
 const des=t>14.0,inf=t<4.6?0:nin/7,sc=.78+.2*inf;let ra=[0,.1,0],fa,ya=.12,sa=1+hit(t,.4,.1)+CIN.reduce((s,x)=>s+hit(t,x+.28,.09),0);
 if(t<4.4)fa={m:'n',open:1.15,smile:.6,lx:Math.sin(t*3)*1.5,ly:-1.6};
 else if(t<11.0)fa=CIN.some(x=>t>x&&t<x+.45)?{m:'n',open:1.3,smile:-.3,ly:-2}:{m:'angry',open:.95,smile:-.8,lx:Math.sin(t*4)};
 else if(!des){const k=sm(t,11.0,11.4);fa={m:t>13.2&&t<14?'n':'sleep',open:.35,smile:-.3};ra=[-.12*k,.1,Math.sin(t*2.2)*.05]}
 else{const q=t-14.0;fa={m:t<19.2?'n':'sad',open:t<19.2?1.4:1.05,smile:-.8,talk:q<.95?.55:0,lx:t>15.4?1.2:Math.sin(t*16)*.4};ya+=hop(t,14.0,.35,.55);sa+=hit(t,14.35,.25);ra=[0,.12,q<1?Math.sin(t*50)*.05*(1-q):Math.sin(t*2)*.03];sk+=.09*Math.exp(-q*4)}
 if(out<1)put(Ro,-1.12-out*3.4,ya,-.1,sc,sa,ra,fa,des?1.06:mix(1.06,.8,noc),0,t);else vis(Ro,false);
 // tarjetas de A: orbitan y entran; en la noche giran alrededor
 CAa.forEach((g,i)=>{const w=i/7*6.283+t*(des?1.7:.55),R=1.0+.02*i,ex=-1.12+Math.cos(w)*R*1.02,ey=1.95+Math.sin(w*2+i)*.12+Math.sin(w)*.28,ez=.35+Math.sin(w)*.75;let k=back(t,.12+i*.09,.3),x=ex,y=ey,z=ez,v=1;const q=cl((t-CIN[i])/.3);if(t>CIN[i]&&t<14.0){x=mix(ex,-1.12,q);y=mix(ey,1.35,q)+Math.sin(q*3.14)*.35;z=mix(ez,.1,q);k=(1-q*.75);if(q>=1)v=0}
  if(t>=14.0){const p=back(t,14.0+i*.03,.35);k=p*(i==3?1.0+.55*(1-sm(t,15.2,15.6)):.85);if(i==3&&t<15.6){const e=1-sm(t,15.2,15.6);x=mix(ex,-1.0,e);y=mix(ey,2.55,e);z=mix(ez,1.3,e)}}
  k*=1-out;g.visible=v&&k>.01;g.position.set(x,y,z);g.scale.setScalar(Math.max(.001,k*.72));g.rotation.set(0,Math.sin(w)*.2,Math.sin(t*3+i)*.08)});
 // B: las saca a la libreta
 const lb=back(t,15.7,.35)*(1-out);show(LB.g,lb);LB.g.position.set(2.18,1.0,.2);LB.g.rotation.set(-.08,-.22,0);LB.g.scale.multiplyScalar(.74);if(lb>.01){const x=LB.x;x.fillStyle='#fffaf0';x.fillRect(0,0,600,760);x.fillStyle='#d6d2e6';for(let i=0;i<7;i++)x.fillRect(40,122+i*98,520,4);TK.forEach(([s,c],i)=>{const q=cl((t-OUT(i)-.3)/.15);if(q<=0)return;x.globalAlpha=q;x.strokeStyle=c;x.lineWidth=8;x.beginPath();x.roundRect(44,60+i*98,42,42,10);x.stroke();wr(x,s,110,82+i*98,s.length>9?54:60,'#2a2550','left');x.globalAlpha=1});LB.up()}
 CBb.forEach((g,i)=>{const w=i/7*6.283-t*.55,ex=1.12+Math.cos(w)*1.02,ey=1.95+Math.sin(w)*.28+Math.sin(w*2+i)*.12,ez=.35+Math.sin(w)*.75;const q=cl((t-OUT(i))/.32);const e=q*q*(3-2*q);let k=back(t,.12+i*.09,.3)*(1-e*.55)*(1-out);if(t>4.9&&t<15.5)k*=1;g.visible=q<1&&k>.01;g.position.set(mix(ex-.35*sm(t,15.6,16),2.15,e),mix(ey,1.5-i*.17,e)+Math.sin(q*3.14)*.7,mix(ez,.4,e));g.scale.setScalar(Math.max(.001,k*.72));g.rotation.set(0,e*6.283,Math.sin(t*3+i)*.08)});
 const du=sm(t,18.7,19.3);let fb;if(t<4.4)fb={m:'n',open:1.15,smile:.6,lx:-Math.sin(t*3)*1.5,ly:-1.6};else if(t<15.7)fb={m:'n',open:blink(t,.4),smile:.3,ly:-1.2};else if(du<.5)fb={m:'n',open:1,smile:1,lx:1.8,ly:-.4};else fb={m:'sleep',smile:1.4};
 const sb=1+hit(t,.5,.1)+[0,1,2,3,4,5,6].reduce((s,i)=>s+hit(t,OUT(i),.05),0)+du*Math.sin(t*2.2)*.03;
 if(t<T0){const w=out;put(Ve,mix(1.12-.42*sm(t,15.5,16),0,w),.12*(1-w),-.1,.8,sb,[-.1*du*(1-w),mix(-.1,0,w)+.18*sm(t,15.7,16)*(1-du),.13*du*(1-w)],w>.4?{m:'n',open:1,smile:1.2}:fb,1.05,0,t)}
 [C1,C2].forEach((g,i)=>{g.visible=out<1;g.position.set((i?1.12-.42*sm(t,15.5,16):-1.12)*(1+out*3),0,0);g.scale.setScalar(.92)});
 zz.forEach((m,i)=>{const q=((t-19.2)*.45+i/3)%1;m.visible=t>19.2&&out<=0;m.position.set(1.15+q*.45+Math.sin(q*6)*.08,1.75+q*1.1,.5);m.scale.setScalar(.35+q*.6);m.material.opacity=Math.sin(q*3.14)});
 flash(t>14?Math.exp(-(t-14)*5)*.35:0,-1.1,1.4,.9,5);burst(t,t>18&&t<20.5?18.55:-9,1.9,1.3,.2,.75,34);
 if(t>=T0){L=fin(t,T0,Ve,.8,.8,{},0,-.1);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L)}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

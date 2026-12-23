const SUB=[[0,2.36,'¡Los dos han puesto la alarma a las siete'],[2.38,4.2,'pero uno va a llegar tarde!'],[4.4,6.1,'Este la tiene en la mano.'],[6.6,8.4,'Cinco minutos más.'],[9,10.4,'Y cinco más.'],[10.7,12.1,'Y otros cinco.'],[12.5,14.8,'Este la ha dejado lejos de la cama.'],[15,17.1,'Así que le ha tocado levantarse.'],[17.4,19.8,'A las ocho, uno ya ha desayunado.'],[20,21.2,'Y el otro…'],[21.3,22.4,'¡Las ocho!',1],[22.6,24.2,'¿Tú dónde dejas la alarma?']];
const C1=mkCama('#c4475f'),C2=mkCama('#2f9a8a'),RA=mkReloj('#ff5a6a'),RB2=mkReloj('#2fb8a0');
// taburete lejos y desayuno
const TB=new T.Group();{const w=M('#5a6bd8',.4,{clearcoat:.7});add(new T.CylinderGeometry(.5,.5,.1,48),w,0,.85,0,TB);for(let i=0;i<3;i++){const a=i/3*6.283+.5;const l=add(new T.CapsuleGeometry(.04,.75,6,10),w,Math.cos(a)*.32,.42,Math.sin(a)*.32,TB);l.rotation.set(Math.sin(a)*.12,0,-Math.cos(a)*.12)}S.add(TB)}
const DS=new T.Group();{add(new T.CylinderGeometry(.62,.5,.07,56),M('#fff',.2,{clearcoat:1}),0,.05,0,DS);for(let i=0;i<2;i++){const p=box(.5,.1,.46,M('#e8a24a',.8),-.18+i*.08,.14+i*.1,0,.05,DS);p.rotation.y=.2+i*.35}add(new T.CylinderGeometry(.2,.16,.42,40),M('#ffc93d',.25,{clearcoat:1}),.62,.24,.25,DS);const h=add(new T.TorusGeometry(.12,.035,14,32),M('#ffc93d',.25,{clearcoat:1}),.84,.25,.25,DS);add(new T.CylinderGeometry(.175,.175,.02,40),M('#4a2412',.3),.62,.445,.25,DS);S.add(DS)}
const RG=[4.9,8.55,10.3,21.15],TAP=[6.5,8.95,10.65],RB_=14.55;
window.EV=[['whoosh',.05,1,.5],['ring',.1,1,.35],['ring',4.9,1.1,.5],['ring',5.7,1.1,.45],['madera',TAP[0],.8,.8],['ring',8.5,1.15,.4],['madera',TAP[1],.8,.8],['ring',10.2,1.2,.4],['madera',TAP[2],.8,.8],['whoosh',12.4,1.2,.35],['ring',13.6,.9,.45],['ring',14.5,.9,.45],...[15.2,15.7,16.2].map((x,i)=>['rebote',x,1.1+i*.15,.7]),['madera',16.55,1.2,.7],['pop',17.5,1,.6],['tintin',17.7,1,.6],['acorde',18.6,1.1,.5],['ring',21.15,1.2,.55],['boom',21.3,1.5,.35],['whoosh',23.95,1,.5],['acorde',24.95,1.25,.7]];
window.render=t=>{E.on=false;vis(Pr,false);const T0=24.2,out=sm(t,23.95,24.2),dia=sm(t,17.0,18.0);E.key=mix(75,150,dia);E.bg=[mix(.5,.95,dia),mix(.5,.85,dia),mix(.68,.78,dia)];
 let cx=0,cy=1.5,cz=16.6,dy=1.15,sk=0,L=0;const a=sm(t,4.2,4.6)*(1-sm(t,12.1,12.5)),b=sm(t,12.3,12.7)*(1-sm(t,17.0,17.4)),c=sm(t,19.8,20.2)*(1-sm(t,22.4,22.8));
 cx=-1.0*a+1.0*b-1.0*c;cz-=3.9*a+3.0*b+3.9*c;cy-=.3*a+.1*b+.3*c;MX=cx*1.12;MY=-.4*(a+c)-.05*b;if(t<4.2)cz=mix(15.8,16.6,sm(t,.1,1.6));
 const min=t<6.55?0:t<TAP[1]+.05?5:t<TAP[2]+.05?10:t<12.4?15:t<17.0?0:t<17.5?Math.round(60*sm(t,17,17.5)):60,hh=min>=60?'8:00':'7:'+String(min).padStart(2,'0');const late=t<6.55?0:t<TAP[1]+.05?5:t<TAP[2]+.05?10:t<12.45?15:t<17?0:Math.round(mix(0,60,sm(t,17,17.5)));
 mark(back(t,0,.3)*(1-out),'MINUTOS TARDE',late,0,hh,3.75,1+TAP.reduce((s,x)=>s+hit(t,x+.05,.25),0)+hit(t,21.3,.35),1);MK.g.scale.multiplyScalar(1-.15*(a+c)-.1*b);
 const ra=t<1.3||t>4.9&&t<TAP[0]||t>8.5&&t<TAP[1]||t>10.2&&t<TAP[2]||t>21.15&&t<23.6,rb=t<1.3||t>13.6&&t<16.6;
 RA(-2.05,0,1.15,(out<1?.72*(1-out):0)*(1+hit(t,TAP[0],-.2)+hit(t,TAP[1],-.2)+hit(t,TAP[2],-.2)),min,ra,t);
 [C1,C2].forEach((g,i)=>{g.visible=out<1;g.position.set((i?.62:-1.0)*(1+out*4),0,0);g.scale.setScalar(.84)});
 const TBx=2.2;TB.visible=out<1;TB.position.set(TBx+out*3,0,-.1);TB.scale.setScalar(.9);RB2(TBx+out*3,.8,-.1,.72*(1+hit(t,16.55,-.2)),min,rb,t);
 // A: duerme, da un manotazo, sigue
 let xa=-1.0,ya=.12,za=-.1,rA=[-.12,.1,.12],sa=1+Math.sin(t*2.2)*.025,fa={m:'sleep',smile:.6};
 if(t<1.3)fa={m:'n',open:.6,smile:-.4,lx:-2};else if(t<4.4)fa={m:'sleep',smile:.6};
 TAP.forEach(x=>{const q=t-x;if(q>-.35&&q<.45){const k=q<0?sm(q,-.35,0):1-sm(q,0,.45);xa-=.42*k;za+=.75*k;ya+=.25*Math.sin(cl((q+.35)/.35)*3.14)*(q<0?1:0);rA=[.1*k-.12,-.35*k+.1,.35*k+.12];fa={m:'angry',open:.8,smile:-.9}}else if(ra&&q<0&&q>-1.6&&fa.m!='angry')fa={m:'n',open:.4,smile:-.8,lx:-2}});
 if(t>20){const w=t-21.3;if(w<0)fa={m:'sleep',smile:.8};else{fa={m:'n',open:1.45,smile:-.8,talk:w<.9?.6:0,lx:t>22.5?1.6:-1.5};ya=.12+hop(t,21.3,.45,.8)+hit(t,21.75,.1);rA=[0,.05,w<1.2?Math.sin(t*45)*.05:0];sa=1+hit(t,21.75,.25);sk+=.07*Math.exp(-w*4)}}
 if(out<1)put(Ro,xa-out*3.4,ya,za,.78,sa,rA,fa,1.0,0,t);else vis(Ro,false);zeta(t,(t>1.6&&t<4.6||t>7.1&&t<8.4||t>11.3&&t<20.9)&&out<=0&&b<.5,-.75,1.6);
 // B: se levanta a por ella
 let xb=.62,yb=.12,zb=-.1,rB=[-.12,-.1,-.12],sb=1+Math.sin(t*2.2+1)*.025,fb={m:'sleep',smile:.6};
 if(t<1.3)fb={m:'n',open:.6,smile:-.2,lx:2};else if(t>13.6){const w=sm(t,14.6,15.0),m=cl((t-15.0)/1.5);fb=t<15?{m:'n',open:.7,smile:-.7,lx:2,ly:-.5}:t<16.6?{m:'angry',open:1,smile:-.4,lx:1.8}:{m:'n',open:1.1,smile:1.1,lx:.5};rB=[0,.15,-.12*(1-w)];sb=1;xb=mix(.62,1.62,m);zb=mix(-.1,.95,m);yb=mix(.12,0,m)+(m>0&&m<1?Math.abs(Math.sin(m*3*3.1416))*.45:0);if(t>16.35&&t<16.8){yb+=hop(t,16.35,.4,.55);rB=[0,.3,-.2]}}
 if(t>17.1){const q=sm(t,17.1,17.5);xb=mix(1.62,1.1,q);zb=mix(.95,.1,q);fb=t<19.9?(Math.sin(t*9)>0&&t>17.9&&t<19?{m:'happy',talk:.5}:{m:'happy',smile:1.5}):{m:'n',open:blink(t,.3),smile:1.1,lx:-1.8};rB=[.05,-.1,0];yb=hop(t,18.6,.35,.3)}
 if(t<T0)put(Ve,mix(xb,0,out),mix(yb,0,out),zb,.78,sb,rB,fb,1.05,0,t);
 if(t>17.0&&out<1){C2.position.set(.75,0,-1.5)}
 const ds=back(t,17.45,.35)*(1-out);show(DS,ds);DS.position.set(1.05,0,1.3);DS.scale.multiplyScalar(.85);
 burst(t,t>18&&t<20.5?18.6:-9,1.1,1.3,.8,.7,30);flash(t>21.3?Math.exp(-(t-21.3)*5)*.3:0,-1.0,1.2,.9,4);
 if(t>=T0){L=fin(t,T0,Ve,0,.78,{},0,.1);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L);cx=0}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

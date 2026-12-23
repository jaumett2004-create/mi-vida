const SUB=[[0,2.05,'¡Los dos estudian dos horas'],[2.05,4.1,'pero uno no se va a acordar de nada!'],[4.3,5.4,'Mismo libro.'],[5.4,6.3,'Misma mesa.'],[6.5,8.6,'Pero este tiene el móvil al lado.'],[9.3,10.8,'Solo un segundo…'],[11.3,13.5,'Y otra vez la misma línea.'],[14,16.1,'Este lo ha metido en un cajón.'],[16.6,18.4,'Dos horas después:'],[18.9,20.5,'uno ha acabado el tema.'],[20.7,23.4,'El otro… sigue en la primera página.'],[23.8,24.55,'¿Y tú?',1],[24.6,25.35,'¿Dónde tienes el móvil…']];
const bkA=mkOpen('#ff5a6a'),bkB=mkOpen('#3a6bff');
const mov=()=>screen(.5,.98,300,588,M('#15161f',.25,{metalness:.6,clearcoat:1}));const PA=mov(),PB=mov();
const pant=(p,on,t)=>{const x=p.x;x.fillStyle=on?'#1d2a6a':'#07070e';x.fillRect(0,0,300,588);if(on){wr(x,window.HH||'17:00',150,90,84,'#fff');['#5fffa8','#ff5ca8','#ffc93d','#2fc4ff'].forEach((c,i)=>{const k=cl(t*2.2-i);if(k<=0)return;x.fillStyle='#ffffffe8';x.beginPath();x.roundRect(24+(1-k)*280,165+i*102,252,86,22);x.fill();x.fillStyle=c;x.beginPath();x.arc(68+(1-k)*280,208+i*102,26,0,7);x.fill();x.fillStyle='#556';x.fillRect(108+(1-k)*280,190+i*102,140,12);x.fillRect(108+(1-k)*280,214+i*102,96,12)})}p.up()};
const pla=pl('#8fb0ff',0,0,1,2,4,S);
const CJ=new T.Group(),CD=new T.Group();{const w=M('#5a6bd8',.4,{clearcoat:.7}),d=M('#ffb765',.7);box(1.0,.1,1.1,w,0,.95,0,.04,CJ);box(1.0,.1,1.1,w,0,.05,0,.04,CJ);for(const s of[-1,1])box(.08,.9,1.1,w,s*.46,.5,0,.03,CJ);box(.9,.85,.06,w,0,.5,-.5,.02,CJ);box(.82,.7,.08,M('#8f9df5',.35,{clearcoat:.8}),0,0,.5,.04,CD);box(.78,.06,.9,d,0,-.3,.05,.02,CD);for(const s of[-1,1])box(.05,.45,.9,d,s*.38,-.1,.05,.02,CD);add(new T.SphereGeometry(.07,20,14),M('#ffd98a',.2,{metalness:1}),0,.02,.58,CD);CD.position.set(0,.5,0);CJ.add(CD);S.add(CJ)}
const ST=mkB('#3a6bff',1.0,.26,.78);const CHK=(()=>{const g=new T.Group(),m=glow('#5fffa8',1.7);const a=box(.13,.36,.1,m,-.16,-.06,0,.05,g),b=box(.13,.75,.1,m,.12,.1,0,.05,g);a.rotation.z=.8;b.rotation.z=-.65;S.add(g);return g})();
const PL=[6.9,9.0,9.25,9.5,9.75,17.3,17.8,18.2];
window.EV=[['whoosh',.05,1,.5],['pop',.35,.8,.7],['pop',.5,1.1,.7],...[4.35,5.4].map((x,i)=>['madera',x,1+i*.3,.6]),...PL.flatMap((x,i)=>[['moneda',x,1+i%3*.12,.55],['bzz',x+.03,.8,.25]]),['pop',9.3,1.3,.4],...[11.5,12.1,12.7].map(x=>['papel',x,1,.4]),['madera',14.3,1.3,.4],['pop',14.75,.9,.6],['madera',15.45,.7,1],['clic',15.47,.8,.9],...Array.from({length:22},(_,i)=>['papel',16.5+i*.11,1+i*.03,.3]),...Array.from({length:16},(_,i)=>['tic',16.6+i*.14,1+i*.03,.5]),['madera',19.0,.9,.8],['acorde',19.15,1.1,.7],['bzz',21.7,.7,.4],['whoosh',24.95,1,.5],['acorde',25.95,1.25,.7]];
window.render=t=>{E.on=false;E.key=120;E.bg=[.72,.72,.72];const T0=25.0,out=sm(t,24.75,25.0),dz=Math.exp(-0);
 const HK=t<4.2,MA=t>=6.3&&t<13.8,CJn=t>=13.8&&t<16.4,DH=t>=16.4&&t<18.8,FI=t>=18.8;
 vis(Pr,false);
 let cx=0,cy=1.5,dy=1.15,cz=16.6,sk=0,L=0;
 {const a=sm(t,6.3,6.8)*(1-sm(t,13.7,14.1)),b=sm(t,13.8,14.2)*(1-sm(t,16.2,16.6)),c=sm(t,20.6,21.0)*(1-sm(t,23.4,23.8));cx=-.95*a+1.05*b-.85*c;cz-=4.0*a+4.0*b+3.2*c;cy-=.45*a+.55*b+.3*c;dy=1.15;MX=cx*1.12;MY=-(a+b)*.85-c*.55;MK.g.scale.setScalar(1);var zk=1-.16*(a+b)}
 if(HK)cz=mix(15.8,16.6,sm(t,.1,1.6));
 // páginas
 const w=cl((t-16.5)/2.4),pb=t<4.2?1+Math.floor(t*1.2):t<14?6:t<16.4?8:Math.round(mix(8,30,w)),paW=t<7?1:t<9?2:t<11.5?2:1;
 const min=Math.round(t<16.4?mix(0,24,cl((t-1)/15)):mix(24,120,w)),hh=`${17+Math.floor(min/60)}:${String(min%60).padStart(2,'0')}`;
 window.HH=hh;mark(back(t,.0,.3)*(1-out),'PÁGINA',paW,pb,hh,3.75,1+hit(t,21.6,.2),1+(DH?.06*Math.sin(t*40):0)+hit(t,19.05,.3));
 MK.g.scale.multiplyScalar(zk);
 // A: móvil
 const lit=PL.some(x=>t>x&&t<x+.9)||t>9.25&&t<11.2||t>17.2&&t<20.6,near=sm(t,9.2,9.5)*(1-sm(t,11.1,11.35))+sm(t,17.3,17.6);
 pant(PA,lit||HK&&t>2.2,t>17?t-17.2:t>9?t-9:t>6.9?t-6.9:t-2.2);const vb=PL.reduce((s,x)=>s+(t>x&&t<x+.5?Math.sin(t*140)*.05*(1-(t-x)*2):0),0);
 PA.g.visible=out<1;PA.g.position.set(mix(-2.0,-1.55,near)+vb*.4-out*3,mix(.72,.95,near),mix(1.0,1.55,near));PA.g.rotation.set(mix(-.35,-.15,near),mix(.35,.12,near),vb);pla.position.set(PA.g.position.x+.1,1.1,PA.g.position.z+.7);pla.intensity=lit&&out<1?5:0;
 // B: móvil al cajón
 const go=sm(t,14.5,14.95),cj=back(t,13.85,.35)*(1-sm(t,24.6,24.9)),op=sm(t,14.15,14.4)*(1-sm(t,15.25,15.47));show(CJ,HK||t<6.3?0:cj);CJ.position.set(2.15,0,.35);CJ.rotation.y=-.35;CJ.scale.multiplyScalar(.92);CD.position.z=op*.75;
 PB.g.visible=(t<6.3||t>=13.8)&&t<15.42&&out<1;pant(PB,false,0);PB.g.position.set(mix(1.95,2.0,go),mix(.72,.55,go)+Math.sin(go*Math.PI)*1.1,mix(1.0,.95,go));PB.g.rotation.set(mix(-.35,-1.45,go),mix(-.35,-.35,go),go*Math.PI*2);sk+=t>15.45?.05*Math.exp(-(t-15.45)*9):0;
 // orbes
 const stu=t=>({m:'n',open:.85,smile:.4,lx:Math.sin(t*4.5)*1.7,ly:2.3});
 let fa=stu(t+.6),ra=[.2,.12,0],ya=0,sa=1+hit(t,.35,.12);
 if(MA||DH){if(near>.5){fa={m:t>10.3&&t<11?'happy':'n',open:1.2,smile:1.3,lx:-.8,ly:2.2,talk:t<10.9?A(t):.0};ra=[.15,-.12,0]}else if(t>11.3&&t<13.8){fa={m:'n',open:1.05,smile:-.6,lx:mix(-2.4,2.4,((t-11.3)*1.35)%1),ly:2.3};ra=[.25,.1,0]}else if(PL.some(x=>t>x&&t<x+1.1)){fa={m:'n',open:1.35,smile:.2,lx:-2.4,ly:1.4};ra=[.1,-.25,0];sa+=hit(t,6.9,.12)}}
 if(FI){const q=sm(t,20.7,21.0);ra=[.1,.15,0];fa=t<20.6?{m:'n',open:1.2,smile:1,lx:-.8,ly:2.2}:t<21.7?{m:'n',open:1.35,smile:-.2,lx:0,ly:1.6}:{m:'sad',open:1.2,smile:-1.2,ly:.6}}
 if(HK&&t>2.2&&t<4.1){fa={m:'n',open:1.25,smile:1,lx:-2.3,ly:1.4};ra=[.1,-.25,0]}
 if(t<.35)ya=(1-cl(t+.1,0,.4)/.4)*2;if(out<1)put(Ro,-1.05-out*3.4,ya,-.15,.8,sa,ra,fa,1.06,0,t);else vis(Ro,false);
 let fb=stu(t),rb=[.2,-.1,0],sb=1+hit(t,.5,.12);if(CJn){const k=t>14.3&&t<15.5;fb=k?{m:'n',open:1,smile:.8,lx:2.2,ly:1}:t<14.3?{m:'n',open:.9,smile:.3,lx:2.2,ly:1.4}:{m:'happy',smile:1.4};rb=[.05,.3*(k?1:.2),0]}if(DH){fb={m:'angry',open:.85,smile:.5,lx:((t*3)%1-.5)*4.4,ly:2.3}}
 let yb=0;if(FI&&t<24.8){yb=Math.abs(Math.sin((t-19)*6))*.7*Math.exp(-(t-19)*1.1)*(t>19?1:0);fb=t<21?{m:'happy',smile:1.6}:{m:'n',open:blink(t,.3),smile:1.2,lx:-1.6}}
 if(t<.5)yb=(1-cl(t-.05,0,.4)/.4)*2;
 if(t<T0)put(Ve,mix(1.05,-.0,out),yb,-.15,.8,sb,rb,fb,1.06,0,t);
 // libros
 const b0=back(t,.05,.35)*(1-out);bkA(-1.0,.16,1.5,b0*.66,t>12&&t<12.6?-(t-12)*1.6:t*.35,t>7.4&&t<9||t>12&&t<12.6);
 bkB(1.0,.16,1.5,t<18.95?b0*.66:0,DH?t*4.2:t*.7,true);
 ST.visible=t>=18.95&&out<1;ST.position.set(1.0,.02+Math.max(0,.5-(t-18.95)*4)*.6,1.5);ST.rotation.set(.12,-.12,0);show(CHK,back(t,19.1,.35)*(1-out));CHK.position.set(1.75,.75,1.75);CHK.rotation.y=Math.sin(t*2)*.2;
 burst(t,FI&&t<21?19.08:-9,1.0,1.0,1.2,.9,44);flash(FI?Math.exp(-(t-19.05)*4)*(t>19.05?.35:0):0,1,1,.6,4);
 if(t>=T0){L=fin(t,T0,Ve,.8,.8,{},0,-.15);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L);cx=0}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

// «¿Por qué no sabes en qué gastas?» · tomas reales (dinero) + cafetería de orbes
import{x,W,H,PI,GO,PU,WH,GR,RO,cl,sm,mix,back,hs,on,caps,tomas,fade,pie,cls,pill,big,halo,orb,mon,naipe}from'./noche.js';
const TM=[0, 0.2, 0.32, 0.48, 0.8, 0.92, 1.04, 2, 2.32, 2.48, 2.64, 2.8, 2.96, 3.44, 4.24, 4.52, 4.88, 5.16, 6.48, 6.64, 6.8, 7.48, 8, 8.6, 8.68, 8.8, 9.44, 9.56, 9.68, 10.64, 11.16, 11.28, 12, 12.08, 12.32, 13.2, 13.52, 13.627, 13.68, 14.64, 15, 15.12, 15.6, 16.4, 17.04, 17.76, 17.92, 18.24, 18.6, 19, 19.12, 20, 20.16, 20.52, 20.84, 23.024, 23.36, 23.52, 24.48, 24.64, 24.92, 25.52, 25.68, 26.32, 26.52, 26.64, 26.96, 27.16, 27.36, 27.72, 28.32, 28.64, 28.8, 29.04, 29.44, 29.56, 30.16, 31.12, 31.32, 31.4, 31.52, 31.64, 31.76, 32.48, 33.08, 33.2, 33.56, 34.12, 34.32, 34.48, 34.6, 34.96];
const shot=tomas({k:138,l:192,m:132});
const txt=caps('¿Por qué no sabes | en qué *gastas? | Crees que es por | los *caprichos *grandes. | Pero esos | los *recuerdas. | En una universidad | *alemana | esperaron a los | estudiantes | en la *cafetería. | Acababan | de *pagar. | Y les preguntaron: | ¿cuánto te | ha *costado? | Unos se acordaban | *mejor. | Otros, *peor. | Y habían pagado | hacía un *momento. | ¿Qué habían hecho | *distinto? | Pagar con | *tarjeta. | *1,50_€~3 | *no *duele. | Pero un café | *al *día son | *548_€~5 al año. | *Apúntalo, | antes de que | se te *olvide. | Envíaselo a | quien dice: | *«si *yo *no | *gasto *nada».'.replace('¿Por qué no sabes | en qué','¿Por qué no sabes en qué'),TM,35.5);
const EV=window.EV=[];const ev=(...a)=>EV.push(a);
// monedas que salen de un sitio y se apagan en lo negro
const fuga=(t,t0,t1,X,Y,n,sd,R=46)=>{for(let i=0;i<n;i++){const v=.9+hs(i*31.7+sd*5.3)*.8,b=t0+(t1-t0)*i/n,u=t-b;if(u<0||u>v)continue;const a=-PI/2+(hs(i*57.31+sd*9.1)-.5)*2.9,d=u/v,X1=X+Math.cos(a)*760*d,Y1=Y+Math.sin(a)*560*d+620*d*d;mon(X1,Y1,R*(.7+hs(i*17.93+sd*3.7)*.8),t*7+i,(1-sm(d,.55,1))*sm(d,0,.08))}};
const caja=(px,py,s,a,al)=>{x.save();x.globalAlpha=al;x.translate(px,py);x.rotate(a);x.scale(s,s);const g=x.createLinearGradient(-200,-200,200,220);g.addColorStop(0,'#ff8fa0');g.addColorStop(.5,'#e02848');g.addColorStop(1,'#5a0818');x.fillStyle=g;x.beginPath();x.roundRect(-200,-110,400,330,24);x.fill();x.fillStyle='#ff6f86';x.beginPath();x.roundRect(-226,-180,452,96,22);x.fill();x.fillStyle=GO;x.fillRect(-34,-180,68,400);x.strokeStyle=GO;x.lineWidth=34;for(const q of[-1,1]){x.beginPath();x.ellipse(q*74,-232,70,40,q*-.45,0,7);x.stroke()}x.restore()};
const tique=(px,py,w,a,k,cifra,borra,al=1)=>{x.save();x.globalAlpha=al;x.translate(px,py);x.rotate(a);const h=w*1.25*k;x.beginPath();x.rect(-w,-w*.62,2*w,h+8);x.clip();x.shadowColor='#fff6';x.shadowBlur=50;x.fillStyle='#f7f3e8';x.beginPath();x.moveTo(-w/2,-w*.62);x.lineTo(w/2,-w*.62);for(let i=0;i<=12;i++)x.lineTo(w/2-w*i/12,-w*.62+h-(i%2?w*.045:0));x.fill();x.shadowBlur=0;x.fillStyle='#bdb6a4';for(let i=0;i<3;i++)x.fillRect(-w*.38,-w*.42+i*w*.13,w*[.5,.62,.4][i],w*.05);x.globalAlpha=al*(1-borra);x.fillStyle='#08080f';x.font=`700 ${w*.3}px U`;x.textAlign='center';x.textBaseline='middle';x.filter=borra?`blur(${borra*22}px)`:'none';x.fillText(cifra,0,w*.22);x.restore()};
const foco=(X,al)=>{if(al<=0)return;x.save();x.globalAlpha=al;const g=x.createLinearGradient(0,560,0,1560);g.addColorStop(0,'#ffe7ad66');g.addColorStop(1,'#ffe7ad00');x.fillStyle=g;x.beginPath();x.moveTo(X-60,560);x.lineTo(X+60,560);x.lineTo(X+330,1560);x.lineTo(X-330,1560);x.fill();x.fillStyle='#ffe7ad';x.beginPath();x.ellipse(X,560,62,14,0,0,7);x.fill();x.restore()};
const taza=(px,py,s,al=1,t=0)=>{if(al<=0)return;x.save();x.globalAlpha=al;x.translate(px,py);x.scale(s,s);x.strokeStyle='#fff';x.lineWidth=24;x.beginPath();x.arc(128,0,56,-1.3,1.3);x.stroke();const g=x.createLinearGradient(-130,0,130,0);g.addColorStop(0,'#fff');g.addColorStop(1,'#a9a3b8');x.fillStyle=g;x.beginPath();x.moveTo(-130,-90);x.lineTo(130,-90);x.quadraticCurveTo(126,120,50,130);x.lineTo(-50,130);x.quadraticCurveTo(-126,120,-130,-90);x.fill();x.fillStyle='#6b3a12';x.beginPath();x.ellipse(0,-90,130,26,0,0,7);x.fill();if(s>.4){x.strokeStyle='#fff8';x.lineWidth=12;x.lineCap='round';for(let i=-1;i<2;i++){x.beginPath();for(let j=0;j<=12;j++){const y=-140-j*13,X=i*56+Math.sin(j*.55+t*4+i)*13;j?x.lineTo(X,y):x.moveTo(X,y)}x.stroke()}}x.restore()};
const COL=[WH,'#8fd3ff','#ffb3d1','#a8f0c0',WH,'#ffd9a0'];
for(let i=0;i<9;i++)ev('moneda',.05+i*.21,.9+hs(i)*.4,.3);ev('whoosh',1.75,1,.5);ev('boom',2.96,1,.8);ev('tintin',3.5,.9,.4);ev('madera',4.55,.8,.4);ev('whoosh',5.9,.8,.5);
for(let i=0;i<5;i++)ev('rebote',7+i*.42,.8+i*.08,.35);ev('clic',8.0,1,.5);for(let i=0;i<3;i++)ev('moneda',10.75+i*.34,1+i*.1,.5);ev('papel',12.1,1,.7);ev('boom',13.2,1.1,.55);
for(let i=0;i<8;i++)ev('tic',13.7+i*.1,1+hs(i)*.5,.3);ev('acorde',15.62,1.2,.35);for(let i=0;i<9;i++)ev('tic',16.5+i*.12,.6+hs(i)*.5,.35);ev('bzz',17.1,.6,.35);ev('whoosh',17.7,1.2,.5);for(let i=0;i<5;i++)ev('tic',18.1+i*.32,1.3,.4);ev('whoosh',19.8,.8,.45);ev('boom',21.1,.7,.5);
ev('boom',23.05,1.2,.7);ev('acorde',23.5,1,.6);ev('clic',23.95,1.2,.7);ev('madera',24.5,1,.6);ev('moneda',24.7,1,.6);for(let i=0;i<14;i++)ev('pop',26.7+i*.075,.8+i*.04,.28);for(let i=0;i<10;i++)ev('tic',27.75+i*.09,1+i*.06,.4);ev('boom',28.75,1,.7);ev('clic',30.55,1,.7);ev('clic',31.1,1.1,.7);ev('acorde',31.8,1.1,.4);for(let i=0;i<10;i++)ev('moneda',33.1+i*.24,.9+hs(i+4)*.4,.3);
window.render=async t=>{cls();txt(t);
 if(t<2.35){// lo que llevas gastado, y las monedas que se van
  const o=sm(t,1.95,2.35);await shot('k',t*.55,{f:[500,mix(930,860,sm(t,0,2))],at:[540,1130],z:1.75+.35*sm(t,0,2.2)+2.2*o,br:1.55,al:1-o});fade(500,660);fuga(t+1.2,0,3.2,540,1080,26,3)}
 if(t>2&&t<6.6){// el capricho: enorme e imposible de olvidar
  const c=sm(t,2,2.9),q=back(t,2.82,.3),o=sm(t,5.95,6.5),Y=mix(-300,1160,q)+10*Math.sin(t*5);halo(540,1180,700,'#e02848',q*(1-o)*.9);if(q>0)caja(540,Y,1.18*(1+.07*Math.sin(t*3))*(1-.75*o),.05*Math.sin(t*4)+o*1.2,1-o);if(t<3)fuga(t,1.9,2.6,540,1300,8,9);
  pill('300 €',800,860+12*Math.sin(t*4),on(t,3.45,6),'#fff');
  for(let i=0;i<3;i++){const k=on(t,4.55+i*.14,6.35);if(k)orb([210,540,870][i],1620-Math.abs(Math.sin(t*5+i))*26,86*k,COL[i],1,{my:-1,mx:[.8,0,-.8][i],p:t+i,boca:1})}}
 if(t>6.1&&t<13.3){// la cafetería: cola bajo el foco
  const a=sm(t,6.2,6.8),o=sm(t,12.95,13.3),paso=(t-6.6)*.95,z=1+.06*(t-6.3)*.4;x.save();x.globalAlpha=1;x.translate(540,1130);x.scale(z,z);x.translate(-540,-1130);foco(540,a*(1-o)*(.85+.15*Math.sin(t*9)));
  x.globalAlpha=a*(1-o);x.fillStyle='#2b2438';x.beginPath();x.roundRect(-100,1480,1300,26,13);x.fill();x.globalAlpha=1;
  for(let i=0;i<11;i++){const X=760+i*250-paso*250;if(X<-150||X>1250)continue;const c=1-Math.min(1,Math.abs(X-540)/420),Y=1370-Math.abs(Math.sin(paso*PI*1.3+i))*34;orb(X,Y,104,COL[i%6],(.28+.72*c)*a*(1-o),{mx:-.6,p:t+i*2,al:a*(1-o),boca:1});taza(X+20,Y-168-8*Math.sin(t*6+i),.42,a*(1-o)*(.35+.65*c),t)}
  if(t>10.6&&t<12.6){const u=(t-10.6)%.36/.36,j=Math.floor((t-10.6)/.36);mon(540+(hs(j)-.5)*160,mix(1200,1500,u*u),56,t*14,1-sm(u,.8,1))}x.restore();
  pill('Alemania',540,1700,on(t,7.45,9.4),GO);pill('acaban de pagar',540,1700,on(t,10.7,13),'#fff');fade(480,600)}
 if(t>11.95&&t<17.75){// el tique: la cifra baila
  const k=sm(t,12.05,13.1),o=sm(t,14.55,14.85),v=['2,70 €','4,10 €','3,20 €','5,60 €','3,90 €'][Math.floor(t*11)%5],z=mix(1,0,o);
  if(z>.02)tique(540,mix(1000,900,o)+8*Math.sin(t*3),640*(.75+.25*k)*z+4,-.05+.03*Math.sin(t*2.6),k,t<13.2?'':'¿'+v.slice(0,4)+'?',t<13.2?0:.25+.2*Math.sin(t*17),sm(t,12.05,12.3)*(1-o));}
 const g1=t>14.5&&t<24.1;
 if(g1){// dos grupos: mejor y peor
  const a=back(t,14.6,.35),b=back(t,16.35,.35),o=sm(t,23.55,24.05),mom=on(t,17.75,20),q=sm(t,19.9,20.5),rv=back(t,23.0,.35),s=sm(t,20,22.9)*.12;
  x.save();x.translate(540,1150);x.scale(1+s+o*.8,1+s+o*.8);x.translate(-540,-1150);
  const lado=(X,k,col,m,sd)=>{if(k<=0)return;halo(X,1230,430,col,.55*k*(1-o));for(let i=0;i<3;i++)orb(X+[0,-128,128][i],[1140,1330,1330][i]-Math.abs(Math.sin(t*4.4+i+sd))*22,98*k,col,1,{mx:q*(X<540?.8:-.8)+(1-q)*Math.sin(t*1.3+i),my:m<0&&t<20?-.6:0,p:t+i*3+sd,al:1-o,boca:m})};
  lado(290,a,GR,1,0);lado(790,b,RO,-1,5);
  const nm=(X,s,k,col)=>pill(s,X,900+10*Math.sin(t*4+X),k,col,'#08080f',62);nm(290,'3,20 €',on(t,15.55,20),'#fff');const lo=['¿2,10?','¿4,50?','¿3,00?','¿5,80?'][Math.floor(t*7)%4];nm(790,lo,on(t,16.95,20),'#fff');
  pill('mejor',290,1560,on(t,15.6,22.8),GR);pill('peor',790,1560,on(t,17.05,22.8),RO);
  if(mom>0){x.save();x.globalAlpha=cl(mom);x.translate(540,1740);x.strokeStyle='#fff3';x.lineWidth=14;x.beginPath();x.arc(0,0,72,0,7);x.stroke();x.strokeStyle=GO;x.lineCap='round';x.beginPath();x.arc(0,0,72,-PI/2,-PI/2+.9*sm(t,17.9,19.6)+.05);x.stroke();x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.moveTo(0,0);const r=-PI/2+.9*sm(t,17.9,19.6);x.lineTo(Math.cos(r)*50,Math.sin(r)*50);x.stroke();x.restore()}
  // algo tapado debajo de cada grupo
  const h=back(t,20.15,.4);if(h>0)for(const[X,c]of[[290,GR],[790,RO]]){const Y=880-14*Math.sin(t*5+X);halo(X,Y,260,c,.9*h*(1-o));if(rv>0&&!o||rv>0){x.save();x.globalAlpha=1-o;if(X<540){for(let i=0;i<4;i++)mon(X+[-70,30,-10,80][i],Y+[20,-46,64,40][i],62*rv,.3*Math.sin(t*4+i))}else{x.translate(X,Y);x.rotate(-.14+.08*Math.sin(t*5));x.scale(rv,rv);const g=x.createLinearGradient(-150,-90,150,90);g.addColorStop(0,'#8f7bff');g.addColorStop(1,'#3b1fd0');x.fillStyle=g;x.beginPath();x.roundRect(-160,-100,320,200,26);x.fill();x.fillStyle='#120a40';x.fillRect(-160,-62,320,38);x.fillStyle=GO;x.beginPath();x.roundRect(-128,6,62,46,8);x.fill()}x.restore()}
   if(rv<1){x.save();x.globalAlpha=1-rv;x.translate(X,Y);x.scale(h*(1+.05*Math.sin(t*7)),h*(1+.05*Math.sin(t*7)));x.fillStyle='#0b0914';x.strokeStyle=c;x.lineWidth=8;x.beginPath();x.arc(0,0,130,0,7);x.fill();x.stroke();x.restore();big('?',X,Y,190,h*(1-rv))}}
  pill('en efectivo',290,1560,on(t,23.1,24),GR);pill('con tarjeta',790,1560,on(t,23.1,24),RO);
  x.restore();fade(480,600)}
 if(t>23.6&&t<24.85){const a=sm(t,23.6,23.95),o=sm(t,24.5,24.85);await shot('l',mix(4.9,3.7,sm(t,23.8,24.3)),{f:[mix(480,430,a),1330],at:[540,1130],z:2.7+.3*(t-23.6),br:1.0,al:a*(1-o)});fade(500,680)}
 if(t>24.45&&t<27.9){// el café suelto y luego todos
  const a=back(t,24.5,.3),m=sm(t,26.55,27.1),o=sm(t,27.5,27.85),b=Math.abs(Math.sin(t*4.5))*16;halo(540,1180,620,GO,.55*a*(1-m)*(1-o));
  if(m<1){taza(540,1220-b+(1-a)*-700,mix(1.75,.12,m),1-m,t);pill('1,50 €',800,900-b,on(t,24.95,26.75),'#fff')}
  if(m>0)for(let i=0;i<365;i++){const c=i%19,f=i/19|0,k=back(t,26.6+i/365*.75,.18);if(k<=0)continue;taza(540+(c-9)*50*(1+o*.4),1160+(f-9.5)*50*(1+o*.4)+5*Math.sin(t*6+c*.5+f*.4),.15*k,1-o)}
  pill('365 cafés',540,1740,on(t,27.05,27.85),GO)}
 if(t>27.45&&t<30.5){// lo dice la app
  const a=sm(t,27.5,27.9),o=sm(t,30.05,30.45);await shot('m',1+(t-27.5)*.8,{f:[mix(520,500,sm(t,27.6,29)),mix(1110,1140,sm(t,27.6,30))],at:[540-700*o*o,1300],z:1.75+.12*(t-27.5),br:1.7,al:a*(1-o)*mix(1,.75,sm(t,28.6,29))});fade(700,960);pie(1400,1540);
  const k=on(t,27.75,30.3);if(k){const n=Math.round(548*sm(t,27.75,28.85));big(n+' €',540-700*o*o,800,250*(1+.02*(t-28)),k,GO,'#ffb93b')}}
 if(t>30.05&&t<32.75){// apuntarlo
  const o=1-sm(t,30.1,30.45),e=sm(t,32.4,32.75);await shot('l',.6+(t-30.1)*1.02,{f:[mix(540,520,sm(t,30.4,31.8)),mix(880,1010,sm(t,31,32.4))],at:[540+700*o*o,1130],z:1.95-.25*sm(t,31,32.4)-.6*e,br:1.8,al:(1-o)*(1-e)});fade(500,660)}
 if(t>32.35){// «yo no gasto nada»
  const a=back(t,32.45,.35),T=t-32.4;halo(540,1200,680,PU,.6*a);fuga(t,32.7,37,540,1340,75,21,62);orb(540,1210-Math.abs(Math.sin(t*5))*24,270*a*(1+.03*Math.sin(t*3)),WH,1,{mx:Math.sin(t*2.2)*.9,my:-.3,p:t,boca:1});pill('¿yo? nada',790,850+10*Math.sin(t*4),on(t,34.05,99),'#fff','#08080f',66);fade(480,600)}
};
await render(0);window.ready=true;

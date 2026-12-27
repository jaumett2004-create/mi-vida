// «Todo en una app»: el móvil con los cinco apartados → cada botón se abre → uno en medio, que pone nota al día
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,AZ,x,ico,rr,gl,cristal,tx,pil,dots,guion,oc,ev,fondo,iris,dia,w as V,pon,luna,movil,VD} from './botones.js';
const w=V.w,A=w[4]-.2,B=w[6]-.2,C=w[8]-.2,D=w[10]-.2,E=w[14]-.2,F=w[17]-.15,M=w[19]-.05,Q=w[23],N=w[28]-.05,K=[w[34],w[37],w[40]],P=w[45]-.1,O=w[51]-.05,Z=V.fin+.1;
const txt=guion('{y400}*Todo *en|*una *app./Tu *agenda./Tu *dinero./{c}Tus *hábitos./Tus horas|de *sueño./{c}Lo que|*estudias./*Cinco botones…|y uno en *medio./¿Qué hace|el *del *medio?/Le pone *nota|a tu día./*Duermes,|y sube./*Estudias,|y sube./Cumples|un *hábito, y sube./{s112}¿Qué nota tendría|hoy el *tuyo?/{s90}Envíaselo a quien tiene|*una *app *para *cada *cosa.',w);
const py=i=>-370+i*182,PX=540,PY=1235,S0=1.0;
const app=(t,mv=1,ent=()=>1)=>movil(PX,PY,S0,()=>{VD.forEach((o,i)=>{const e=ent(i);if(e<=0)return;const p=((t*1.15-i*.24)%2.4+2.4)%2.4,h=mv*io(p,.0,.35)*(1-io(p,1.2,1.55));pil((1-e)*700,py(i)+6*Math.sin(t*5+i),.66,...o,{hecho:h})});x.drawImage(oc,-105,455,210,210)});
const cosas=[[AZ,'cap','Clase','10:00'],[AZ,'user','Médico','12:30'],[AZ,'gym','Gimnasio','18:00']];
const anillo=(t,i,R,v)=>{const a=-PI/2+i*PI*2/5+v;return[540+Math.cos(a)*R,1130+Math.sin(a)*R]};
function escena(t){fondo('#000');
 if(t<A+.4)app(t);
 // agenda: las cosas caen en su hora
 iris(t,A,AZ,'#000',PX,PY+py(0));
 if(t>A+.15&&t<B+.5){const u=t-A;for(let i=0;i<8;i++){const Y=740+i*112;x.globalAlpha=sm(u,.2+i*.02,.45);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(90,Y,900,4)}x.globalAlpha=1;cosas.forEach((o,i)=>{const e=spr(t,A+.25+i*.15,10,8);if(e>0)pil(540,mix(-200,850+i*270,e),.98,...o,{ab:1})});const Y=mix(760,1500,sm(u,.5,1.6));x.globalAlpha=sm(u,.45,.6);x.fillStyle='#ff5a5f';x.fillRect(90,Y-3,900,7);x.beginPath();x.arc(90,Y,19,0,7);x.fill();x.globalAlpha=1}
 // dinero: el gasto de cada día y lo que queda
 iris(t,B,VE,'#000');
 if(t>B+.15&&t<C+.5){const u=t-B,k=out(t,B+.25,B+1.35);dots(String(Math.round(mix(900,240,k))),540,800,230,sm(u,.15,.35));tx('€ para este mes',540,985,70,'rgba(255,255,255,.7)',{al:sm(u,.3,.55)});for(let i=0;i<7;i++){const h=(120+hs(i+4)*330)*spr(t,B+.3+i*.07,10,7);if(h>10)gl(540+(i-3)*128,1570-h/2,96,h,VE,{glow:.3,core:.8})}}
 // hábitos
 iris(t,C,OR,'#efece6');
 if(t>C+.15&&t<D+.5){[[OR,'gym'],[AZ,'drop'],[MO,'book'],[TE,'cap']].forEach(([c,k],i)=>{const e=spr(t,C+.2+i*.06,11,8),X=540+(i%2?1:-1)*205,Y=1130+(i>1?1:-1)*205,h=io(t,C+.5+i*.2,C+.72+i*.2),q=1+.14*Math.sin(PI*cl((t-C-.55-i*.2)/.25));if(e<=0)return;x.save();x.translate(X,Y);x.rotate(.05*Math.sin(t*5+i));if(h<1)cristal(0,0,360*e,360*e,{cl:1});if(h>0)gl(0,0,360*e*q*h,360*e*q*h,c,{glow:.4});ico(k,0,0,170*e,h>.5?'#fff':c[1],1.7,1,1-h);ico('ok',0,0,190*e,'#fff',2.4,h);x.restore()})}
 // sueño: la luna se llena
 iris(t,D,MO,'#000');
 if(t>D+.15&&t<E+.5){for(let i=0;i<40;i++){x.fillStyle='#fff';x.globalAlpha=sm(t,D+.2,D+.5)*(.2+.6*Math.abs(Math.sin(t*3+i)));x.beginPath();x.arc(hs(i)*W,640+hs(i+40)*1050,2+3*hs(i+9),0,7);x.fill()}x.globalAlpha=1;const e=spr(t,D+.15,8,7),k=out(t,D+.3,D+1.5);luna(540,1080,330*e,.05+.95*k);dots('0'+Math.floor(k*7.5)+':'+(k*7.5%1>=.5?'30':'00'),540,1600,130,sm(t,D+.3,D+.5))}
 // estudio: cronómetro
 iris(t,E,TE,'#efece6');
 if(t>E+.15&&t<F+.5){const e=spr(t,E+.18,9,7),k=out(t,E+.3,F+.2);x.lineCap='round';x.lineWidth=58;x.strokeStyle='rgba(23,22,26,.1)';x.beginPath();x.arc(540,1130,350*e,0,7);x.stroke();const g=x.createLinearGradient(0,780,0,1480);g.addColorStop(0,TE[0]);g.addColorStop(1,TE[1]);x.strokeStyle=g;x.beginPath();x.arc(540,1130,350*e,-PI/2,-PI/2+PI*2*k+.01);x.stroke();const a=-PI/2+PI*2*k;x.fillStyle='#fff';x.beginPath();x.arc(540+Math.cos(a)*350*e,1130+Math.sin(a)*350*e,18,0,7);x.fill();dots(String(Math.floor(k*50)).padStart(2,'0')+':00',540,1130,122*e,1,INK)}
 iris(t,F,LI,'#000');
 // cinco botones… y uno en medio
 const nota=t>N;
 if(t>F+.15&&t<O+.2){const v=(t-F)*.55+2.4*inn(t,Q,N),cierra=inn(t,N-.25,N+.05);
  if(t<N+.5)VD.forEach((o,i)=>{const e=spr(t,F+.22+i*.13,10,8);if(e<=0)return;const[X,Y]=anillo(t,i,mix(355,300,sm(t,Q,N))*e,v),i2=[3,4,2].indexOf(i),s=1.15*(1+.05*Math.sin(t*6+i));if(t<N)pil(X,Y,s*e,...o,{ab:0});else{const g=out(t,N,N+.5);if(i2<0)pil(mix(X,540+(X-540)*4,g),mix(Y,1130+(Y-1130)*4,g),s,...o,{ab:0,al:1-g});else pil(mix(X,290+i2*250,g),mix(Y,1640,g),mix(s,.95,g),...o,{ab:0})}});
  if(t>M&&t<N+.3){const e=spr(t,M+.05,9,6),p=1+.1*Math.sin((t-Q)*11)*sm(t,Q,Q+.4),R=165*e*p*(1+.25*cierra);for(let i=0;i<3;i++){const f=((t-Q)/.8+i/3)%1;if(t<Q+.2)break;x.globalAlpha=(1-f)*.4;x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.arc(540,1130,170+f*420,0,7);x.stroke()}x.globalAlpha=1-sm(t,N,N+.3);if(R>2)x.drawImage(oc,540-R*1.5,1130-R*1.5,R*3,R*3);x.globalAlpha=1}
 }
 // la nota: sueño +15, estudio +25, un hábito +10 (pesos de serie de la app)
 if(nota&&t<Z){const gol=K.map(k=>k+.72),pts=[15,25,10];let n=50*io(t,N+.15,N+.95);gol.forEach((g,i)=>n+=pts[i]*out(t,g,g+.4));const ti=t>P?1:0,q=io(t,O-.05,O+.35),R0=350*spr(t,N+.02,9,7);let b=0;gol.forEach(g=>b+=.09*Math.exp(-6*Math.max(0,t-g))*(t>g?Math.cos((t-g)*20):0));const baja=sm(t,P,P+.5),niv=mix(n/100*1.0,.5+.28*Math.sin(t*7),baja),R=R0*(1+b)*(1-q);
  if(R>4){if(t>gol[2]&&t<P+.3)for(let i=0;i<16;i++){const u=(t-gol[2])/.8;if(u>1)break;const a=i*PI/8;x.globalAlpha=1-u;x.fillStyle=LI[i%2];x.beginPath();x.arc(540+Math.cos(a)*(350+420*out(u,0,1)),1130+Math.sin(a)*(350+420*out(u,0,1)),20*(1-u*.5),0,7);x.fill()}x.globalAlpha=1;dia(t,540,1130,R,Math.min(1.08,niv+(n>99&&!ti?.08:0)),LI,1,1);
   if(ti&&t>P+1.15)dots('??',540,1105,215*(R/350)*(1+.06*Math.sin(t*9)),1);else dots(ti?String(40+Math.floor(hs(Math.floor(t*14))*59)):String(Math.round(n)),540,1105,(n>99.4&&!ti?180:215)*(R/350),1)}
  [3,4,2].forEach((id,i)=>{const o=VD[id];if(t<N+.5||t>P+.4)return;const X=290+i*250,f=inn(t,K[i]+.3,K[i]+.72),l=io(t,K[i]-.05,K[i]+.25);if(f>=1){tx('+'+pts[i],X,1640,96,o[0][0],{al:out(t,gol[i],gol[i]+.25)*(1-sm(t,P,P+.3))});return}pil(mix(X,540,f),mix(1640,1130,f)-60*l*(1-f)-120*Math.sin(PI*f),.95*(1+.35*l)*(1-.75*f),...o,{ab:0})})}
 // cinco apps sueltas → vuelven a ser una
 if(t>O){const v=io(t,Z-1.0,Z-.4);if(v>.02){x.save();x.globalAlpha=sm(v,.3,.8);x.translate(0,(1-v)*500);app(t-Z,sm(v,.9,1),i=>v>.97?1:0);x.restore()}
  if(v<=.97)VD.forEach((o,i)=>{const g=spr(t,O+.1+i*.05,9,6),[X,Y]=anillo(t,i,345*g,(t-O)*.5),s=250*cl(g*1.5)*(1+.05*Math.sin(t*9+i*2));if(s<9)return;const a=mix(X,540-568/2+76,v),b=mix(Y+40,PY+py(i),v);if(v<.6){x.save();x.translate(a,b);x.rotate(.14*Math.sin(t*6+i*2)*(1-v));const z=mix(s,112,v);gl(0,0,z,z,o[0],{r:z*mix(.27,.5,v),glow:.5*(1-v)});ico(o[1],0,0,z*.48);const nb=spr(t,O+.5+i*.13,12,8)*(1-v);if(nb>0){x.fillStyle='#ff3b30';x.beginPath();x.arc(z*.44,-z*.44,38*nb,0,7);x.fill();tx(String(2+Math.floor(hs(i)*7)+Math.floor((t-O)*3)),z*.44,-z*.44,44*nb,'#fff')}x.restore()}else pil(540,b,.66,...o,{ab:sm(v,.6,.97)})})}
 txt(t)}
for(let i=0;i<5;i++)ev('pop',.05+i*.21,.9+i*.12,.35);
[A,B,C,D,E,F].forEach((a,i)=>{ev('whoosh',a-.05,1+i*.07,.6);ev('pop',a+.22,.9+i*.1,.5)});for(let i=0;i<3;i++)ev('madera',A+.42+i*.15,1+i*.1,.5);for(let i=0;i<7;i++)ev('tic',B+.35+i*.08,1+i*.08,.4);ev('moneda',B+1.1,1,.4);for(let i=0;i<4;i++)ev('tintin',C+.6+i*.2,1+i*.12,.45);ev('acorde',D+.4,.8,.45);for(let i=0;i<9;i++)ev('tic',E+.35+i*.12,1.3,.35);
for(let i=0;i<5;i++)ev('pop',F+.25+i*.13,.8+i*.12,.5);ev('boom',M+.05,1.1,.7);ev('acorde',M+.1,1,.5);for(let i=0;i<4;i++)ev('zumb',Q+.2+i*.45,.7+i*.15,.25);ev('whoosh',N-.3,1.3,.6);ev('boom',N,1,.7);for(let i=0;i<9;i++)ev('tic',N+.2+i*.08,1+i*.06,.35);
K.forEach((k,i)=>{ev('whoosh',k+.25,1.1+i*.1,.5);ev('rebote',k+.72,1+i*.15,.6);ev('tintin',k+.76,1+i*.2,.6)});ev('acorde',K[2]+.8,1.3,.6);for(let i=0;i<14;i++)ev('tic',P+.05+i*.08,1.5,.25);ev('pop',P+1.15,.7,.6);ev('whoosh',O-.05,.9,.5);for(let i=0;i<5;i++)ev('bzz',O+.5+i*.13,1+i*.1,.3);ev('whoosh',Z-1,1.2,.6);ev('madera',Z-.4,1,.6);
await pon(escena,{rap:[A,B,C,D,E,F],orb:[-1,99]});

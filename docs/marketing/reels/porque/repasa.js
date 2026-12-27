// «¿Por qué estudias tres horas y no avanzas?» · tomas reales (temporizador, asignaturas, agenda) + tarjetas
import{x,W,H,PI,GO,PU,WH,GR,RO,cl,sm,mix,back,hs,on,caps,tomas,fade,pie,cls,pill,big,halo,orb,mon,naipe}from'./noche.js';
const TM=[0, 0.2, 0.36, 0.92, 1.12, 1.48, 1.56, 1.68, 2.72, 3, 3.12, 3.28, 3.6, 4.72, 5, 5.28, 5.52, 5.68, 6.48, 6.68, 6.8, 7.48, 7.6, 7.88, 8.4, 8.84, 8.96, 9.92, 10.16, 10.48, 11.28, 11.52, 11.96, 12.08, 12.88, 13.16, 13.6, 13.92, 14.04, 14.32, 14.56, 15.2, 15.76, 16, 16.36, 16.48, 16.64, 17, 17.48, 17.68, 18.24, 18.56, 19.12, 19.76, 19.92, 20, 20.64, 21.12, 21.28, 21.92, 22.24, 22.44, 22.56, 24.4, 24.88, 25.04, 25.68, 26.48, 26.8, 26.96, 27.2, 28, 28.36, 28.48, 28.6, 28.72, 28.88, 29.6, 29.92, 30.08, 30.64, 30.8, 31.2, 31.6, 32, 32.16, 32.293, 32.48, 33.4, 33.96, 34.08, 34.293, 34.64, 34.96, 35.12, 35.32, 35.44, 35.52, 35.84];
const shot=tomas({n:252,o:90});
const txt=caps('¿Por qué estudias *3_horas~2 y no avanzas? | Crees que te falta | *concentración. | Pero puede ser | una *trampa. | En un estudio, | la gente aprendía | palabras con *tarjetas. | El *mismo *tiempo. | *Dos *maneras | de repasar. | Con una, | *9_de_cada_10~4 | aprendieron *más. | Pero después de la | primera sesión | les preguntaron | cuál funcionaba | *mejor. | Y la mayoría | señaló *la *otra. | ¿Cuál era | la *trampa? | Repetir *lo *mismo, | *seguido, | una y otra vez. | Parece que | ya te lo *sabes. | *Cambia de tema. | Y *vuelve cuando | casi se te haya | *olvidado. | Envíaselo a quien | lleva toda la tarde | en *la *misma *página.',TM,36.5);
const EV=window.EV=[];const ev=(...a)=>EV.push(a);
const PC=['sun · sol','key · llave','rain · lluvia','door · puerta','bread · pan'],P2=['moon','tree','fish','shoe','ring','lamp','road','bird','clock','snow','book','hand','wind','salt','glass','bridge','star','boat','knife','cloud'];
const VE='#ffd84a',AZ='#8fd3ff',ta=[450,783,175,60];
// A: rueda pequeña, siempre las mismas 5 (rápida) · B: rueda grande, 20 distintas (lenta)
const rueda=(X,Y,R,n,vel,t,col,w,al,ap=1)=>{const L=[];for(let i=0;i<n;i++){const a=i/n*2*PI+t*vel;L.push([Math.sin(a),i,a])}L.sort((p,q)=>p[0]-q[0]);for(const[d,i,a]of L){const s=.72+.28*d;naipe(X+Math.cos(a)*R*ap,Y+Math.sin(a)*R*.62*ap,w*s,w*.66*s,Math.cos(a)*.12,col,'',al*(.35+.65*(d+1)/2))}};
const POS=Array.from({length:10},(_,i)=>[156+(i%5)*192,i<5?1060:1290]);
for(const[i,u]of[.95,1.35,1.75].entries())ev('clic',u,.9+i*.15,.7);for(let i=0;i<5;i++)ev('tic',.1+i*.42,1,.4);ev('whoosh',2.45,1,.5);ev('rebote',2.9,1,.4);for(let i=0;i<4;i++)ev('tintin',3.1+i*.33,1.2+i*.1,.2);ev('whoosh',4.75,.7,.6);ev('boom',5.7,.8,.7);
for(let i=0;i<10;i++)ev('papel',6.5+i*.17,.9+hs(i)*.4,.32);ev('madera',8.96,1,.5);for(let i=0;i<8;i++)ev('tic',9.95+i*.17,1,.35);ev('pop',11.3,1,.6);ev('pop',11.6,1.3,.6);ev('whoosh',12.8,1,.5);for(let i=0;i<9;i++)ev('pop',13.6+i*.13,.8+i*.08,.45);ev('bzz',14.95,.6,.3);ev('whoosh',15.7,.8,.5);ev('clic',18.24,1,.5);
for(let i=0;i<7;i++)ev('rebote',20.05+i*.16,.8+i*.06,.35);ev('boom',21.3,.7,.7);ev('whoosh',21.85,.6,.5);ev('boom',22.6,.6,.5);ev('boom',24.4,1.2,.7);ev('acorde',24.45,.9,.5);for(let i=0;i<13;i++)ev('papel',24.6+i*.23,1.2,.38);for(let i=0;i<5;i++)ev('tintin',28.1+i*.14,1+i*.1,.35);for(let i=0;i<5;i++)ev('bzz',28.95+i*.1,.8,.22);ev('whoosh',29.45,1.2,.5);ev('clic',30.1,1.1,.7);ev('whoosh',30.65,1,.5);ev('acorde',31.3,1.1,.45);ev('whoosh',33.2,.8,.5);for(let i=0;i<7;i++)ev('papel',33.8+i*.38,.9,.45);
window.render=async t=>{cls();txt(t);
 if(t<2.95){// el reloj real
  const o=sm(t,2.5,2.95);await shot('n',4.2+t*1.1,{f:[400,1060],at:[540,1130],z:(2.15+.35*sm(t,0,2.4))*(1-.55*o),r:-14+3*Math.sin(t*1.1),br:1.1,al:1-o,tapa:ta});fade(540,700);pie(1470,1580);
  for(let i=0;i<3;i++)pill((i+1)+' h',270+i*270,1680,i?on(t,[0,.95,1.35][i],2.7):(1-sm(t,2.5,2.7)),i==2?GO:'#fff')}
 if(t>2.45&&t<6.3){// el orbe que se distrae… y algo se cierra alrededor
  const a=back(t,2.55,.35),tr=sm(t,4.7,5.8),o=sm(t,6,6.3),r=mix(210,150,tr);halo(540,1160,620,PU,.55*a*(1-o));
  if(tr>0){x.save();x.globalAlpha=1-o;rueda(540,1160,mix(900,360,back(t,4.7,1)),14,2.2+3*tr,t,VE,250,1);x.restore()}
  orb(540,1160-14*Math.abs(Math.sin(t*5))*(1-tr),r*a,WH,1,{mx:Math.sin(t*4.2)*1.1,my:Math.cos(t*3.1)*.8,p:t,al:1-o,boca:tr>.4?-1:0});
  for(let i=0;i<5;i++){const k=on(t,3.05+i*.3,4.9);if(k){const A=t*1.6+i*1.257;mon(-999,0,1);halo(540+Math.cos(A)*390,1160+Math.sin(A)*330,90,[GO,GR,RO,AZ,PU][i],k);x.fillStyle='#fff';x.globalAlpha=cl(k);x.beginPath();x.arc(540+Math.cos(A)*390,1160+Math.sin(A)*330,16,0,7);x.fill();x.globalAlpha=1}}
  pill('tú',540,1500,on(t,2.8,4.7),'#fff')}
 if(t>6.05&&t<10.1){// tarjetas con palabras
  const o=sm(t,9.75,10.1);halo(540,1140,640,VE,.4*sm(t,6.1,6.6)*(1-o));const n=(t-6.3)/.44;for(let i=0;i<9;i++){const u=n-i;if(u<-.1)continue;const k=back(u,-.1,.8);naipe(mix(1400,540,k)+(hs(i)-.5)*110,1140+(hs(i+9)-.5)*150-10*Math.sin(t*4+i),700*(1-.7*o),440*(1-.7*o),(hs(i*3)-.5)*.34+.03*Math.sin(t*3+i),i%2?AZ:VE,PC[i%5],1-o)}}
 const dos=t>9.75&&t<13.1;
 if(dos){// dos maneras, mismo reloj
  const a=back(t,9.85,.4),s=sm(t,11.1,11.6),o=sm(t,12.8,13.1);const Y=1180,k1=mix(540,270,s),k2=mix(540,775,s);
  halo(k1,Y,340,VE,.5*a*(1-o));halo(k2,Y,420,AZ,.5*a*s*(1-o));
  if(s>0)rueda(k2,Y,265,20,.7,t,AZ,150,(1-o)*s,s);rueda(k1,Y,150,5,3.4,t,VE,170,1-o,a);
  pill('A',k1,1530,on(t,11.3,13),VE,'#08080f',76);pill('B',k2,1530,on(t,11.6,13),AZ,'#08080f',76);
  const c=on(t,9.95,13);if(c){x.save();x.translate(540,760);x.scale(c,c);x.globalAlpha=cl(c);x.strokeStyle='#fff4';x.lineWidth=16;x.beginPath();x.arc(0,0,96,0,7);x.stroke();x.strokeStyle=GO;x.lineCap='round';x.beginPath();x.arc(0,0,96,-PI/2,-PI/2+(t-9.9)*2.1);x.stroke();x.lineWidth=12;x.strokeStyle='#fff';x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(-PI/2+(t-9.9)*2.1)*62,Math.sin(-PI/2+(t-9.9)*2.1)*62);x.stroke();x.restore()}}
 if(t>12.8&&t<22.3){// diez orbes: nueve aprenden más con una… y la mayoría señala la otra
  const a=t,o=sm(t,21.95,22.3),v=sm(t,19.9,21.2),pre=sm(t,15.6,16.2),lam=sm(t,17.5,18.1);
  // las dos opciones, tapadas
  if(pre>0)for(const[s,X,c]of[['A',300,VE],['B',780,AZ]]){const w=s=='A'?v:0,Y=790-8*Math.sin(t*4+X);halo(X,Y,260*(1+w*.8),c,(.6+w*.4)*pre*(1-o));x.save();x.globalAlpha=pre*(1-o)*(s=='B'?1-.55*v:1);x.translate(X,Y);x.scale(pre*(1+.22*w),pre*(1+.22*w));x.rotate(.05*Math.sin(t*3+X));x.fillStyle=c;x.beginPath();x.roundRect(-150,-95,300,190,28);x.fill();x.fillStyle='#08080f';x.font='700 130px U';x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,8);x.restore()}
  for(let i=0;i<10;i++){const k=back(t,12.9+i*.05,.3);if(k<=0)continue;const luz=i<9?sm(t,13.6+i*.13,13.75+i*.13):0,l=mix(luz,1,pre),y0=mix(0,210,pre),A=i<7,vv=back(t,20+i*.16,.5)*(i<7?1:0)+(i>=7?sm(t,20.4,20.9):0);
   let X=POS[i][0],Y=POS[i][1]+y0;if(vv>0){const d=A?[325+((i%4)-1.5)*140,1090+(i>>2)*170]:[815+(i-8)*140,1290];X=mix(X,d[0],vv);Y=mix(Y,d[1],vv)}
   orb(X,Y-Math.abs(Math.sin(t*4.5+i*1.3))*20*l,80*k,pre>0?hexm(GR,WH,pre):GR,l*(1-0),{mx:pre*(t<19.8?Math.sin(t*2.6+i)*.9:(A?-.4:.4)),my:pre*-.9,p:t+i*2,al:1-o,boca:l>.5?1:-1})}
  const n=Math.min(9,Math.floor((t-13.6)/.13)+1);if(t>13.6)big(n+' de 10',540,1610,190,on(t,13.6,15.7),'#fff',GR);
  pill('¿cuál funciona mejor?',540,1740,on(t,17.6,19.8),'#fff');pill('la mayoría dijo A',540,1740,on(t,20.7,22.1),VE)}
 if(t>21.95&&t<24.55){// silencio: la rueda A, de cerca
  const a=sm(t,22,22.4),o=sm(t,24.3,24.55),z=1+.35*sm(t,22,24.4);halo(540,1150,720,VE,.5*a*(1-o));rueda(540,1150,330*z,5,1.6+1.9*sm(t,22,24.4),t,VE,330*z,a*(1-o));big('?',540,1130,420*(1+.06*Math.sin(t*6)),on(t,22.55,24.45),'#fff')}
 if(t>24.3&&t<29.75){// siempre la misma tarjeta
  const a=sm(t,24.3,24.5),p=1/(3+2.4*sm(t,25.6,27.4)),j=Math.floor((t-24.4)/.23),u=((t-24.4)%.23)/.23,sb=sm(t,27.9,28.2),bo=sm(t,28.9,29.5),o=sm(t,29.45,29.75);halo(540,1140,720,VE,.5*a*(1-o));
  if(!sb||sb<1){for(let i=4;i>=1;i--)naipe(540+i*14,1150-i*20,700,440,(hs(j+i)-.5)*.16,'#c9a52c','',a*(1-sb));naipe(540,1150,700,440,(hs(j)-.5)*.1,VE,'sun · sol',a*(1-sb));if(u<.75&&t<27.9)naipe(540-1000*u*u,1150+140*u,700,440,-.5*u,VE,'sun · sol',a*(1-u*.8));pill('×'+Math.min(99,j+1),830,860,on(t,24.8,28.1),RO,'#fff',84)}
  if(sb>0)for(let i=0;i<5;i++){const X=540,Y=770+i*185,k=back(t,27.95+i*.08,.3),f=sm(t,28.95+i*.1,29.3+i*.1);naipe(X+Math.sin(t*9+i)*5*bo,Y+f*60,620*k,160,.012*Math.sin(t*4+i),VE,'',(1-o)*(1-.75*f));x.save();x.globalAlpha=k*(1-o)*(1-f);x.filter=f?`blur(${f*24}px)`:'none';x.fillStyle='#08080f';x.font='700 74px U';x.textBaseline='middle';x.textAlign='left';x.fillText(PC[i],X-270,Y+4);x.restore();const c=on(t,28.1+i*.14,29+i*.1);if(c){x.save();x.translate(X+240,Y);x.scale(c,c);x.strokeStyle='#0a8a3c';x.lineWidth=20;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(-34,0);x.lineTo(-8,28);x.lineTo(40,-34);x.stroke();x.restore()}}}
 if(t>29.45&&t<30.95){// cambia de tema: tus asignaturas
  const a=sm(t,29.5,29.8),o=sm(t,30.6,30.95);await shot('n',.3+(t-29.5)*1.5,{f:[mix(400,440,sm(t,29.7,30.7)),960],at:[540-800*o*o,1130],z:2.3+.2*(t-29.5),br:1.25,al:a*(1-o),tapa:[505,782,220,100]});fade(520,690)}
 if(t>30.55&&t<33.55){// vuelve otro día: la agenda
  const o=1-sm(t,30.6,30.95),e=sm(t,33.2,33.55),p=sm(t,31.3,33);await shot('o',.15+(t-30.6)*.72,{f:[530,mix(1040,930,p)],at:[540+800*o*o,1130],z:1.55+.35*p,br:1.45,al:(1-o)*(1-e)});fade(500,660);pill('otro día',540,1740,on(t,31.3,33.4),'#fff')}
 if(t>33.15){// la misma página
  const a=back(t,33.25,.35),u=((t-33.75)%.38)/.38,on2=t>33.75;halo(540,1230,680,AZ,.45*a);x.save();x.translate(540,1330);x.scale(a,a);x.rotate(.015*Math.sin(t*3));
  for(const s of[-1,1]){x.fillStyle=s<0?'#e9e4d6':'#f7f3e8';x.beginPath();x.roundRect(s<0?-400:0,-250,400,500,14);x.fill();x.fillStyle='#b9b2a0';for(let i=0;i<7;i++)x.fillRect(s<0?-350:50,-150+i*52,[300,270,300,220,300,280,180][i],16)}x.fillStyle='#08080f';x.font='700 56px U';x.textAlign='center';x.fillText('pág. 12',200,-185);x.fillStyle='#0003';x.fillRect(-6,-250,12,500);
  if(on2){const c=Math.cos(u*PI);x.save();x.scale(c,1+.08*Math.sin(u*PI));x.fillStyle='#fffdf4';x.beginPath();x.roundRect(0,-250,400,500,14);x.fill();x.fillStyle='#b9b2a0';for(let i=0;i<7;i++)x.fillRect(50,-150+i*52,260,16);if(c>0){x.fillStyle='#08080f';x.fillText('pág. 12',200,-185)}x.restore()}x.restore();
  orb(540,900+10*Math.sin(t*3),150*a,WH,1,{my:1.1,mx:Math.sin(t*5)*.7,p:t,boca:-1});fade(480,600)}
};
function hexm(a,b,k){return'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,'0')).join('')}
await render(0);window.ready=true;

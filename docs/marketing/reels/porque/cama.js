// «¿Por qué tu cabeza no calla de noche?» · tomas reales del usuario + 57 lunas. Fotogramas en cl/ (no están en el repositorio)
await document.fonts.load('700 96px U');
const c=document.getElementById('c'),x=c.getContext('2d'),W=1080,H=1920,PI=Math.PI;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k,back=(t,a,d)=>{const k=cl((t-a)/d);return k>=1?1:1+2.2*(k-1)**3+1.2*(k-1)**2},hs=n=>{const s=Math.sin(n*127.1+7)*43758.5453;return s-Math.floor(s)};
// texto palabra a palabra
const te=document.getElementById('t');
const TM=[0,.2,.32,.48,.88,1.12,1.44,1.64,2.4,2.72,2.88,3,3.12,3.92,4.2,4.48,4.96,5.2,5.44,6.4,6.56,7.72,8.16,8.293,8.48,9.08,9.6,9.72,9.84,10.88,11.6,11.92,12.56,12.88,13.84,14.32,14.44,14.56,14.72,15.04,15.8,16,17.08,17.32,18.24,18.4,18.96,19.08,19.6,19.92,20.4,21.2,21.36,23.68,23.84,23.92,24.16,24.56,24.853,25.6,26.04,26.16,26.32,26.96,27.12,27.92,28.52,28.6,28.8,28.88,29.24,29.36,29.52,29.64,29.76,29.84];
const caps=(str,times,end)=>{const P=[];let a=[],i=0;for(const w of str.split(' ')){if(w=='|'){P.push(a);a=[];continue}const[b,n]=w.split('~');a.push([times[i]<1.7?0:times[i],b.replace('*',''),b[0]=='*']);i+=+(n||1)}P.push(a);if(i!=times.length)throw Error('palabras '+i+' '+times.length);
 return t=>{let k=-1;P.forEach((p,j)=>{if(t>=p[0][0]-.03)k=j});const p=P[k],out=k==P.length-1?1-sm(t,end-.05,end+.12):1;te.innerHTML=p.map(q=>{const z=q[0]==0?1:t<q[0]-.03?0:back(t,q[0]-.03,.2);return`<span style="opacity:${cl(z*1.6)*out};transform:scale(${.7+.3*z});${q[2]?'color:#ffc24a':''}">${q[1]}</span>`}).join('');te.style.fontSize=p.map(q=>q[1]).join(' ').length<18?'116px':'100px'}};
const txt=caps('¿Por qué tu *cabeza no calla de noche? | Crees que es el *móvil. | Pero muchas veces | hay *algo *más. | En 2018, | *57~3 *personas durmieron | en un laboratorio. | Antes, todas | escribieron *5 *minutos. | Unas, lo que | *ya *habían *hecho. | Las otras… | *algo *distinto. | Y esas | se durmieron | *9 *minutos antes. | ¿Qué escribieron? | Lo que les | *quedaba *por *hacer. | Sácalo de | tu cabeza, | y *duerme. | Envíaselo a quien | te escribe a | *las *dos de la mañana.',TM,30.55);
// tomas
const I={};const img=(s,n)=>{n=cl(Math.round(n),1,LEN[s]);const k=s+n;return I[k]??=(async()=>{const i=new Image;i.src=`cl/${s}/${String(n).padStart(3,'0')}.jpg`;await i.decode();return i})()};
const LEN={a:222,b:195,c:120,d:168,f:150,g:180,h:150,i:210};
// f=punto de la toma que va al centro (cx,cy de pantalla)
const shot=async(s,sec,{f=[540,1000],at=[540,1130],z=1.4,r=-13,br=1,sat=1.12,blur=0,al=1}={})=>{const i=await img(s,sec*30+1);x.save();x.globalAlpha=al;x.globalCompositeOperation='lighter';x.filter=`brightness(${br}) saturate(${sat}) contrast(1.06)`+(blur?` blur(${blur}px)`:'');x.translate(...at);x.rotate(r*PI/180);x.scale(z,z);x.drawImage(i,-f[0],-f[1]);x.restore()};
const fade=(y0,y1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,W,Math.max(y0,y1))};
const pill=(s,px,py,k,bg='#fff',fg='#08080f',sz=58)=>{if(k<=.001)return;x.save();x.globalAlpha=cl(k*1.5);x.translate(px,py);x.scale(.5+.5*k,.5+.5*k);x.font=`700 ${sz}px U`;const w=x.measureText(s).width+sz*1.3,h=sz*1.5;x.shadowColor='#000c';x.shadowBlur=30;x.fillStyle=bg;x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.fill();x.shadowBlur=0;x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,sz*.04);x.restore()};
const on=(t,a,b)=>t<a?0:back(t,a,.25)*(1-sm(t,b-.18,b));
// luna pequeña: on=1 encendida, 0 dormida
const moon=(px,py,r,col,o,ph=0)=>{if(r<.5)return;x.save();x.translate(px,py);if(o>.02){const g=x.createRadialGradient(0,0,r*.6,0,0,r*2.3);g.addColorStop(0,col+'88');g.addColorStop(1,col+'00');x.globalAlpha=o;x.fillStyle=g;x.beginPath();x.arc(0,0,r*2.3,0,7);x.fill()}
 x.globalAlpha=1;x.fillStyle='#17151f';x.beginPath();x.arc(0,0,r,0,7);x.fill();x.globalAlpha=o;const g=x.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r*1.15);g.addColorStop(0,'#fff');g.addColorStop(.55,col);g.addColorStop(1,'#1a1430');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();
 x.globalAlpha=1;x.strokeStyle=o>.5?'#120d1f':'#6d6785';x.lineWidth=r*.12;x.lineCap='round';for(const s of[-1,1]){x.beginPath();if(o>.5)x.arc(s*r*.34,-r*.02,r*.05+ph*r*.04,0,7);else x.arc(s*r*.34,-r*.08,r*.15,.35,PI-.35);x.stroke()}x.restore()};
const N=57,G=Array.from({length:N},(_,i)=>{const a=i*2.39996,r=57*Math.sqrt(i);return[Math.cos(a)*r,Math.sin(a)*r]});
const GO='#ffb93b',PU='#8f7bff',WH='#cfc8ff';
const hex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,'0')).join('');
// grupo 1 arriba-izquierda, grupo 2 abajo-derecha
const g57=(t,o)=>{const sp=o.split,gA=[],gB=[];G.forEach((p,i)=>{const g2=i%2,j=i>>1,a=j*2.39996,r=54*Math.sqrt(j),X=mix(p[0]*1,(g2?250:-250)+Math.cos(a)*r*.86,sp),Y=mix(p[1]*1,(g2?70:-70)+Math.sin(a)*r*1.15,sp);const b=o.born(i);const w=Math.sin(t*2.3+i)*7;moon(540+X+w*.6,1130+Y+w,33*b*(1+.05*Math.sin(t*5+i*2)),hex(WH,g2?PU:GO,sp),o.lit(i,g2),o.write?Math.abs(Math.sin(t*14+i)):0)})};
const EV=window.EV=[];const ev=(...a)=>EV.push(a);
for(const u of[.25,.62,1,1.35,1.7,2.05,2.35,2.62,2.86,3.08,3.28])ev('tic',u,.55+u*.12,.5);
ev('boom',3.5,1,.8);ev('tintin',4.0,1.4,.3);ev('whoosh',5.9,1.1,.55);ev('tintin',6.4,1,.4);
for(let i=0;i<N;i+=3)ev('pop',7.75+.95*Math.sqrt(i/N),.8+i*.012,.28);
for(let u=11.95;u<13.6;u+=.13)ev('tiza',u,1+hs(u)*.3,.3);ev('whoosh',13.45,1,.5);ev('clic',14.75,1.1,.8);ev('acorde',15.05,1.2,.3);ev('whoosh',15.55,.8,.6);ev('bzz',17.1,.5,.3);ev('whoosh',18,1.2,.45);
for(let i=1;i<N;i+=4)ev('tic',18.5+i/N*.95,1.5-i*.012,.4);for(let i=0;i<9;i++)ev('pop',19.62+i*.07,.9+i*.09,.35);ev('boom',20.2,1.1,.55);ev('whoosh',21,.7,.5);ev('boom',22.15,.7,.45);
ev('acorde',23.7,1,.75);ev('boom',23.68,1.2,.6);ev('clic',24.55,1.3,.7);ev('pop',25.05,1.1,.5);ev('pop',25.75,.95,.45);ev('whoosh',26.75,.6,.4);ev('tintin',27.75,.7,.35);ev('zumb',28.1,1,.6);ev('pop',28.12,1.3,.4);ev('zumb',28.95,1,.6);ev('pop',28.97,1.4,.4);ev('zumb',29.55,1,.7);ev('pop',29.57,1.5,.45);
window.render=async t=>{x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,W,H);txt(t);
 if(t<3.95){// el pulgar que no para, cada vez más rápido… frenazo y apagón
  const T=Math.min(t,3.42),src=T*1.15+T*T*.24,o=sm(t,3.5,3.78),sx=mix(1,.004,sm(t,3.62,3.86)),sy=mix(1,.004,o);
  x.save();x.translate(540,1150);x.scale(sx,sy);x.translate(-540,-1150);
  await shot('a',src,{f:[470,1040],at:[540,1150],z:1.42+.16*sm(t,0,3.4)+.05*back(t,3.42,.2),r:-15+4*sm(t,0,3.4),br:1.12+o*3});x.restore();fade(470,640)}
 if(t>3.7&&t<6.75){// un punto de luz que no se sabe qué es
  const k=sm(t,3.7,3.95),X=540+Math.sin((t-3.7)*2.6)*210*sm(t,3.9,4.5)*(1-sm(t,5.5,6.1)),Y=1150-Math.sin((t-3.7)*3.9)*170*sm(t,3.9,4.5)*(1-sm(t,5.5,6.1))-mix(0,150,sm(t,5.6,6.3)),r=(18+6*Math.sin(t*9))*k+120*sm(t,5.3,6.3)+22*sm(t,4.4,5.3),al=1-sm(t,6.35,6.7);
  for(let i=7;i>=0;i--){const u=t-i*.045;if(u<3.75)continue;const xx=540+Math.sin((u-3.7)*2.6)*210*sm(u,3.9,4.5)*(1-sm(u,5.5,6.1)),yy=1150-Math.sin((u-3.7)*3.9)*170*sm(u,3.9,4.5)*(1-sm(u,5.5,6.1))-mix(0,150,sm(u,5.6,6.3));const g=x.createRadialGradient(xx,yy,0,xx,yy,r*3.2);g.addColorStop(0,i?'#8f7bff22':'#cfc8ff66');g.addColorStop(1,'#8f7bff00');x.globalAlpha=al*(i?.8:1);x.fillStyle=g;x.fillRect(0,0,W,H)}
  x.globalAlpha=al;x.save();x.beginPath();x.arc(X,Y,r,0,7);x.clip();x.fillStyle='#fffdf5';x.fillRect(0,0,W,H);const d=r*2.1*(1-.0)*sm(t,5.35,6.1);x.fillStyle='#241d55';x.globalAlpha=al*sm(t,5.3,5.6);x.beginPath();x.arc(X-r*2.1+d*.42,Y,r,0,7);x.fill();x.restore();x.globalAlpha=1}
 if(t>6.15&&t<8.2){// la luna de Konsta; nos metemos dentro
  const z=1.45+.12*(t-6.2)+3.6*sm(t,7.35,8.15)**2;await shot('b',(t-6.15)*1.7,{f:[mix(560,585,sm(t,7,7.8)),mix(1010,880,sm(t,6.9,7.8))],at:[540,mix(1160,1130,sm(t,7,7.8))],z,r:-15,br:1.15,al:sm(t,6.15,6.5)*(1-sm(t,7.75,8.15))});fade(470,620)}
 if(t>7.65&&t<13.9){const sp=sm(t,13.1,13.75),zz=1+.05*(t-7.7)+1.5*sm(t,13.45,13.9)**2;x.save();x.globalAlpha=1;x.translate(540,1130);x.scale(zz,zz);x.rotate((t-7.7)*.05*(1-sp));x.translate(mix(0,250,sm(t,13.4,13.9))-540,mix(0,70,sm(t,13.4,13.9))-1130);
  g57(t,{split:sp,born:i=>back(t,7.75+.95*Math.sqrt(i/N),.35),lit:()=>1,write:t>11.8&&t<13.5});x.restore();
  const k=on(t,11.5,13.5);if(k){const u=sm(t,11.9,13.4),R=505;x.save();x.lineCap='round';x.lineWidth=16;x.strokeStyle='#ffffff22';x.beginPath();x.arc(540,1130,R,0,7);x.stroke();x.strokeStyle=GO;x.globalAlpha=cl(k);x.beginPath();x.arc(540,1130,R,-PI/2,-PI/2+2*PI*Math.max(.001,u));x.stroke();x.restore();const q=Math.round(300*(1-u));pill(`${q/60|0}:${String(q%60).padStart(2,'0')}`,540,1690,k)}
  fade(460,560);if(t>13.7){x.globalAlpha=sm(t,13.7,13.9);x.fillStyle='#000';x.fillRect(0,0,W,H);x.globalAlpha=1}}
 if(t>=13.78&&t<15.85){// grupo 1: marcar lo hecho
  const o=sm(t,15.55,15.85);await shot('c',(t-13.78)*1.35,{f:[mix(515,505,sm(t,14.2,15)),mix(960,1070,sm(t,14.2,15))],at:[540-900*o*o,1130],z:1.75+.3*sm(t,13.8,15.5),r:-15+2*(t-13.8),br:1.5,sat:1.2,al:sm(t,13.78,13.95)});fade(480,640);pill('grupo 1',540-900*o*o,1690,on(t,14,15.9),GO)}
 if(t>=15.55&&t<18.3){// grupo 2: no se ve qué escriben
  const o=1-sm(t,15.55,15.9);await shot('d',1.2+(t-15.55)*1.5,{f:[530,1000],at:[540+900*o*o,1130],z:1.95+.12*Math.sin(t*3),r:-15+3*Math.sin(t*2),br:2.1,sat:1.4,blur:24+8*Math.sin(t*5),al:1-sm(t,18,18.3)});fade(480,640);
  const k=on(t,16,18.2);if(k){x.save();x.globalAlpha=cl(k);x.translate(540+900*o*o,1110+14*Math.sin(t*4));x.rotate(.1*Math.sin(t*3));x.scale(k,k);x.font='700 520px U';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#000';x.shadowBlur=60;x.fillStyle='#fff';x.fillText('?',0,20);x.restore()}pill('grupo 2',540+900*o*o,1690,on(t,15.9,18.2),PU,'#fff')}
 if(t>=18.05&&t<21.35){// se apagan antes
  const a=sm(t,18.05,18.35),o=sm(t,21,21.35),zz=(1.12-.12*back(t,18.05,.5))*(1+.02*(t-18));x.save();x.translate(540,1130);x.scale(zz,zz);x.translate(-540,-1130);g57(t,{split:1,born:()=>a*(1-o),lit:(i,g2)=>g2?1-sm(t,18.45+i/N*.9,18.65+i/N*.9):1-sm(t,20.45+i/N*.5,20.6+i/N*.5)});x.restore();
  pill('grupo 1',290,1690,on(t,18.2,21.2),GO);pill('grupo 2',790,1690,on(t,18.2,21.2),PU,'#fff');
  const k=on(t,19.55,21.2);if(k){const n=Math.min(9,1+Math.floor((t-19.6)/.07));x.save();x.fillStyle='#000';x.globalAlpha=.55*cl(k);x.fillRect(0,0,W,H);x.globalAlpha=cl(k);x.translate(540,1080);x.scale(k*(1+.03*(t-19.6)),k*(1+.03*(t-19.6)));x.textAlign='center';x.textBaseline='middle';x.shadowColor=PU;x.shadowBlur=90;x.fillStyle='#fff';x.font='700 760px U';x.fillText(Math.max(1,n),0,0);x.shadowBlur=20;x.font='700 110px U';x.fillStyle='#cfc8ff';x.fillText('minutos',0,390);x.restore()}}
 if(t>=21.05&&t<23.85){// silencio: respira
  const o=sm(t,23.6,23.8);await shot('f',cl(1.2+(t-21.05)*1.15,0,4.9),{f:[516,1078],at:[540,1130],z:1.9+.35*sm(t,21.1,23.5)+2.5*o,r:-15,br:1.1,al:sm(t,21.05,21.35)*(1-o)});fade(470,620);
  const k=on(t,21.9,23.72);if(k){x.save();x.globalAlpha=cl(k);x.translate(540,1130);x.scale(k*(1+.06*Math.sin(t*6)),k*(1+.06*Math.sin(t*6)));x.font='700 300px U';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1b1040';x.fillText('?',0,10);x.restore()}}
 if(t>=23.62&&t<24.75){// la respuesta: las cosas por hacer
  const o=sm(t,24.5,24.75);await shot('d',(t-23.62)*.55,{f:[532,1010],at:[540,1130-700*o*o],z:mix(2.5,1.75,back(t,23.62,.4))+.08*(t-23.6),r:-15,br:2.6,sat:1.3,al:1-o});fade(480,640)}
 if(t>=24.45&&t<27.05){// a la agenda
  const o=1-sm(t,24.45,24.75),q=sm(t,26.75,27.05);await shot('g',.75+(t-24.45)*1.75,{f:[520,930],at:[540,1130+800*o*o],z:1.5+.3*sm(t,24.6,26.7)-.5*q,r:-15+3*sm(t,24.6,26.7),br:1.45,sat:1.25,al:(1-o)*(1-q)});fade(470,620)}
 if(t>=26.8&&t<27.95){const q=sm(t,27.35,27.9);await shot('h',1+(t-26.8)*3.1,{f:[516,1078],at:[540,1130],z:1.8-1.45*q,r:-15,br:1.15,al:sm(t,26.8,27.05)*(1-sm(t,27.75,27.95))});fade(470,620)}
 if(t>=27.8){// y vuelta a empezar
  const T=t-27.8;await shot('i',T*1.2+T*T*.2,{f:[540,1105],at:[540+(T<.0?0:10*Math.sin(T*60)*Math.max(0,1-Math.abs(((t-28.1)%.75)-.1)*8)),1150],z:1.3+.14*sm(t,27.8,30.5),r:-15,br:sm(t,27.8,28.05)*1.1});fade(470,640);
  [['¿Duermes?',28.1,-150,1000],['Oye…',28.95,170,1150],['¿¿Hola??',29.55,-110,1300]].forEach(([s,a,X,Y],i)=>{const k=on(t,a,99);pill('2:0'+i+'  '+s,540+X+Math.sin(t*3+i)*6,Y-30*sm(t,a,a+1.5),k,'#fff','#08080f',62)})}
};
await render(0);window.ready=true;

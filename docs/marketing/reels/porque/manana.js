// «¿Por qué siempre empiezas mañana?»: el botón que se da la vuelta → la bandeja → diez personas → tu yo de mañana y tu yo de hoy
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,RS,AZ,AM,x,ico,rr,gl,cristal,tx,pil,dots,guion,ev,fondo,iris,w as V,pon} from './botones.js';
import {RO,CH,per,en,onda,chispas,semana,manzana,choco,patata,bandeja} from './piezas.js';
const w=V.w,A=w[5]-.15,B=w[9]-.1,X1=w[13]-.15,X2=w[17]-.1,C=w[24]-.15,D=w[31]-.15,L=w[34]-.15,Q=w[37]-.1,S=w[41]-.05,R=w[43]-.12,M=w[54]-.15,HY=w[60]-.05,P=w[65]-.15,K=w[71]-.05,N=w[73]-.15,J=w[79]-.1,O=w[83]-.15,Z=V.fin+.1;
const txt=guion('¿Por qué siempre|empiezas *mañana?/Crees que|es *pereza./{c}Pero mira|esta *bandeja./{c}En un|*experimento|preguntaron:/{c}{s108}¿qué quieres comer|dentro de *una *semana?/Más o menos|*la *mitad eligió *fruta./{c}Pasó la|*semana./Llegó|la *bandeja./Y les dejaron|*cambiar./¿Qué|*hicieron?/{y360}{s104}*Más *de *ocho *de|*cada *diez acabaron con|chocolate o patatas./{c}Tu yo de *mañana|elige *fruta./Tu yo de *hoy,|*chocolate./{c}{s112}Por eso *mañana|siempre suena bien./¿El|*truco?/No le dejes *todo|a mañana./Haz *hoy|*dos *minutos./{y360}{s118}Envíaselo a quien|te dijo: *«mañana|*empiezo».',w);
// el botón «Hoy empiezo» que se da la vuelta y dice «Mañana», y el día que pasa
const DI=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO','DOMINGO'];
const vuelta=(t,al=1)=>{const T=.82,n=Math.floor(t/T+.001),u=t/T-n,g=u<.55?0:(u-.55)/.45,k=Math.cos(g*PI),dd=((n%7)+7)%7,imp=Math.exp(-9*u)*Math.cos(u*22),sq=.12*imp;
 x.save();x.globalAlpha*=al;gl(540,1190+22*imp,900*(1+sq*.4),290*Math.max(.04,Math.abs(k))*(1-sq),g>.5?OR:AZ,{glow:.9,core:.75});en(540,1190+22*imp,1,0,()=>{x.scale(1,Math.max(.04,Math.abs(k)));tx(g>.5?'hoy no…':'Mañana',0,0,170,'#fff')});
 for(const[q,a]of[[dd,0],[(dd+1)%7,1]]){const v=sm(u,.6,1),Y=1520+(a-v)*150;tx(DI[q],540,Y,104,'#fff',{al:(a?v:1-v)*.9})}
 const s=u<.55?0:Math.sin(g*PI);per(540+250*Math.sin(t*1.9),958+44*imp*(1-g)-190*s,96,OR,{rot:g*2*PI,sx:1+sq,sy:1-sq,glow:.6});x.restore()};
const gente=i=>[540+(i%5-2)*200,1010+Math.floor(i/5)*430];
const cosa=(k,s)=>k==0?manzana(s):k==1?choco(s):patata(s);
const El=[0,1,0,2,0,0,2,0,1,2],FI=[1,1,2,2,0,1,2,1,0,2];
const diez=(t,a,f,al=1)=>{for(let i=0;i<10;i++){const[X,Y]=gente(i),e=spr(t,a+(i%5+Math.floor(i/5))*.05,11,8),b=Math.abs(Math.sin(t*5+i*.9))*14;if(e<=0)continue;per(X,Y+90-b,74*e,[AZ,MO,TE,RS,OR][i%5],{al,glow:.35});f(i,X,Y-75-b*1.6,e)}};
function escena(t){fondo('#000');
 if(t<A+.4){const k=io(t,A-.1,A+.35);x.save();x.translate(0,k*1500);vuelta(t);x.restore()}
 // pereza: dormido
 if(t>A&&t<B+.4){const e=spr(t,A+.08,9,7),r=.05*Math.sin(t*3);en(540,1180,e,0,()=>{gl(0,170,860*(1+r*.5),210,MO,{glow:.5});per(-40,-60-r*120,215*(1+r),OR,{rot:-1.35+r,glow:.7})});for(let i=0;i<5;i++){const u=((t*.7+i*.2)%1);tx('z',650+u*230+30*Math.sin(u*9+i),980-u*380,70+u*110,'#fff',{al:Math.sin(PI*u)*sm(t,A+.2,A+.5)})}}
 // la bandeja
 iris(t,B,AM,'#efece6',540,1130);
 if(t>B+.18&&t<C+.4){const e=spr(t,B+.2,9,7),ab=io(t,X1+.15,X1+.65),vib=(1-ab)*Math.max(0,Math.sin(t*7))*Math.sin(t*70)*.03,sel=t>X2?Math.floor((t-X2)/.42)%3:-1,pas=io(t,w[20]-.1,w[23]+.35);
  if(ab<1)for(let i=0;i<12;i++){x.save();x.translate(540,1330);x.rotate(i*PI/6+t*.5);x.globalAlpha=.5*e*(1-ab);const g=x.createLinearGradient(0,-380,0,-760);g.addColorStop(0,'#ffcf5a');g.addColorStop(1,'rgba(255,207,90,0)');x.fillStyle=g;x.beginPath();x.moveTo(-26,-380);x.lineTo(26,-380);x.lineTo(80,-760);x.lineTo(-80,-760);x.fill();x.restore()}
  x.save();x.translate(540,1330);x.rotate(vib);x.translate(-540,-1330);bandeja(540,1330,1.12*e*(1+.012*Math.sin(t*5)),ab,()=>{[1,0,2].forEach((k,i)=>{const u=spr(t,X1+.35+i*.09,10,7),z=sel==i?1:0;en((i-1)*245,-125+(1-u)*200-34*Math.abs(Math.sin(t*5+i))-30*z,u*(1+.16*z),.1*Math.sin(t*5+i*2),()=>cosa(k,205))})},1);x.restore();
  semana(t,1660,pas*7-.0-(pas>.99?.01:0),0,{claro:1,al:sm(t,X2+.1,X2+.4)});if(t>X2)en(540+(Math.min(6,pas*7)-3)*140,1545,sm(t,X2+.2,X2+.5),0,()=>{x.fillStyle='#c2410c';x.beginPath();x.moveTo(-26,-24);x.lineTo(26,-24);x.lineTo(0,14);x.fill()})}
 // diez personas: la mitad, fruta
 iris(t,C,VE,'#000',540,1200);
 if(t>C+.18&&t<D+.4)diez(t,C+.2,(i,X,Y,e)=>{const h=El[i]==0,c=w[28]-.1+[0,2,4,5,7].indexOf(i)*.1,b=h?1+.45*Math.sin(PI*cl((t-c)/.35)):1,ap=h?1:1-.65*sm(t,w[28],w[29]);if(h&&t>c){x.save();x.globalAlpha*=.8*sm(t,c,c+.2);x.fillStyle=VE[1];x.beginPath();x.arc(X,Y,98,0,7);x.fill();x.restore()}en(X,Y,e*b,.1*Math.sin(t*6+i),()=>cosa(El[i],145),ap)});
 // pasa la semana: hojas de calendario
 iris(t,D,AZ,'#efece6',540,1150);
 if(t>D+.18&&t<L+.4){const f=1+6*io(t,D+.2,L-.15),n=Math.floor(f),u=f-n,e=spr(t,D+.2,9,7);for(let i=3;i>=1;i--){rr(540+i*9,1180+i*14,620*e,700*e,70);x.fillStyle=['','#fff','#e8e4da','#d9d3c6'][i];x.fill()}
  const pag=(k,dy,rot,al)=>en(540,1180+dy,e,rot,()=>{rr(0,0,620,700,70);x.fillStyle='#fff';x.fill();x.save();x.clip();x.fillStyle=AZ[1];x.fillRect(-310,-350,620,150);x.restore();tx(DI[Math.min(6,k-1)],0,-272,74,'#fff');dots(String(k),0,70,330,1,INK)},al);pag(Math.min(7,n+1),0,0,1);if(n<7)pag(n,-1500*u*u,-.7*u,1);semana(t,1690,Math.min(6,f-1),Math.min(7,f-1),{claro:1,c:AZ})}
 // llega la bandeja y les dejan cambiar
 iris(t,L,OR,'#000',540,1150);
 if(t>L+.18&&t<R+.35){const e=spr(t,L+.15,8,6),ab=io(t,Q-.05,Q+.4)*(1-io(t,S-.1,S+.3)),giro=(t-Q-.35)*5,k=Math.floor(giro/PI+.5),c=cl(t-S-.3),lat=.03*Math.max(0,Math.sin((t-S)*6.5))*sm(t,S+.3,S+.6),vib=lat*Math.sin(t*75),zm=1+.28*sm(t,S+.2,R-.1);
  const g=x.createRadialGradient(540,1180,60,540,1180,760);g.addColorStop(0,`rgba(255,194,74,${.34+.1*Math.sin(t*6)})`);g.addColorStop(1,'rgba(255,194,74,0)');x.fillStyle=g;x.fillRect(0,300,W,1620);
  x.save();x.translate(540,1330);x.rotate(vib);x.translate(-540,-1330);bandeja(540+(1-e)*1300,1330,1.12*zm*(1+lat),ab,()=>{const q=k%2?1:0;en(0,-165-26*Math.abs(Math.sin(t*5)),ab*1.35,0,()=>{x.scale(t<Q+.35?1:Math.max(.05,Math.abs(Math.cos(giro))),1);if(t>Q+.35&&q)k%4==1?choco(235):patata(235);else manzana(235)})});x.restore();
  if(t>S+.25)for(let i=0;i<6;i++){const a=t*1.3+i*PI/3,s=sm(t,S+.3,S+.7);tx('?',540+Math.cos(a)*430,1110+Math.sin(a)*370,(80+20*Math.sin(t*5+i))*s,'#ffc24a',{al:s*.85})}}
 // más de ocho de cada diez
 iris(t,R,CH,'#000',540,1150);
 if(t>R+.18&&t<M+.4)diez(t,R+.16,(i,X,Y,e)=>{const m=FI[i]>0,j=[0,1,2,3,5,6,7,9].indexOf(i),c=w[45]-.05+j*.13,g=io(t,c,c+.32),b=1+.35*Math.sin(PI*g);if(m&&g>0){x.save();x.globalAlpha*=.85*g;x.fillStyle=FI[i]==1?'#7a3f1f':'#c98a16';x.beginPath();x.arc(X,Y,98,0,7);x.fill();x.restore()}en(X,Y,e*b,.1*Math.sin(t*6+i),()=>{x.scale(Math.max(.05,Math.abs(Math.cos(g*PI))),1);cosa(m&&g>.5?FI[i]:0,150)},m?1:1-.6*sm(t,w[48],w[48]+.4))});
 // tu yo de mañana · tu yo de hoy
 iris(t,M,VE,'#efece6',540,1150);
 if(t>M+.18&&t<HY+.45){const e=spr(t,M+.2,9,7),b=Math.abs(Math.sin(t*4))*22,h=spr(t,w[58]-.1,9,6);for(let i=0;i<14;i++){x.save();x.translate(540,1180);x.rotate(i*PI/7+t*.35);x.fillStyle='rgba(98,245,154,.35)';x.beginPath();x.moveTo(0,0);x.lineTo(-70*h,-900);x.lineTo(70*h,-900);x.fill();x.restore()}per(540,1400-b,190*e,AZ);en(540,1400-b-370*h-20,h,.09*Math.sin(t*5),()=>manzana(330));en(540,1720,e,0,()=>{rr(0,0,520,120,99);x.fillStyle=INK;x.fill();tx('tú, mañana',0,0,76,'#fff')})}
 iris(t,HY,RO,'#000',540,1150);
 if(t>HY+.18&&t<P+.4){const e=spr(t,HY+.2,9,7),cq=w[64]-.1,k=cl((t-cq-.15)/.95),n=Math.min(4,Math.floor(k*5)),m=.09*Math.abs(Math.sin(t*16))*(k>0&&k<1?1:0),v=spr(t,cq-.15,10,7);const g=x.createRadialGradient(540,1250,80,540,1250,760);g.addColorStop(0,'rgba(224,69,127,.4)');g.addColorStop(1,'rgba(224,69,127,0)');x.fillStyle=g;x.fillRect(0,400,W,1520);
  per(540,1400,190*e,OR,{sx:1+m,sy:1-m});en(540,1150+k*70+(1-v)*-900,v*(1-k*.22),.12*Math.sin(t*9),()=>{x.save();x.beginPath();x.rect(-260,-260,520,520);for(let i=0;i<n;i++){x.moveTo(0,0);x.arc(-70+i*52,120-(i%2)*30-i*34,74,0,7,true);x.closePath()}x.clip('evenodd');choco(k>=1?0:350);x.restore()});if(k>0)for(let i=0;i<16;i++){const u=((t*1.6+hs(i))%1);x.globalAlpha=(1-u)*(k<1?1:Math.max(0,1-(t-cq-1.1)*3));x.fillStyle=i%2?'#a8683d':'#5b2d14';x.beginPath();x.arc(540+(hs(i+3)-.5)*640*u,1240+u*u*520-120*u,13,0,7);x.fill()}x.globalAlpha=1;en(540,1720,e,0,()=>{rr(0,0,420,120,99);x.fillStyle='#fff';x.fill();tx('tú, hoy',0,0,76,INK)})}
 // mañana suena bien: ondas
 iris(t,P,AZ,'#efece6',540,1150);
 if(t>P+.18&&t<K+.45){const e=spr(t,P+.2,9,7);for(let i=0;i<5;i++){const u=((t*.8+i/5)%1);x.globalAlpha=(1-u)*.5*cl(e);x.lineWidth=16*(1-u)+3;x.strokeStyle=AZ[1];rr(540,1180,860+u*560,280+u*900,999);x.stroke()}x.globalAlpha=1;gl(540,1180,(860+24*Math.sin(t*9))*e,(280+24*Math.sin(t*9))*e,AZ,{glow:.5,core:.7});tx('Mañana',540,1180,178*e,'#fff');for(let i=0;i<6;i++){const u=((t*.55+i/6)%1);en(130+hs(i)*820,1500-u*850,(.5+.6*hs(i+4))*e,.4*Math.sin(t*3+i),()=>{x.fillStyle=[OR,RS,MO][i%3][1];x.beginPath();x.ellipse(0,0,34,26,-.3,0,7);x.fill();x.fillRect(24,-120,11,118);x.beginPath();x.moveTo(24,-120);x.quadraticCurveTo(80,-100,74,-46);x.quadraticCurveTo(62,-84,24,-86);x.fill()},Math.sin(PI*u))}}
 iris(t,K,MO,'#000',540,1180);
 // el truco: la bola de «todo» encima de mañana; hoy se queda con un trocito
 if(t>K+.18&&t<O+.4){const e=spr(t,K+.2,8,6),v=io(t,J-.1,J+.4),pes=sm(t,N,N+.5)*(1-v),tr=Math.sin(t*44)*5*pes,al=1-sm(t,O,O+.25),bx=mix(540,800,v),r=mix(300,212,v)*e*(1+.03*Math.sin(t*5));
  x.save();x.globalAlpha=al;per(bx+tr,mix(1570,1500,v),130*e,AZ,{sx:1+.18*pes,sy:1-.18*pes});const by=mix(1570,1500,v)-120*(1-.18*pes)-r;const abre=.62;x.save();x.translate(bx+tr,by);x.rotate(.05*Math.sin(t*4)*(1-pes));x.beginPath();x.moveTo(0,0);x.arc(0,0,r*2,PI+abre/2*(v>0?1:0),3*PI-abre/2*(v>0?1:0));x.closePath();x.clip();gl(0,0,2*r,2*r,RS,{glow:.7,core:.8});x.shadowBlur=0;x.restore();tx(t<N?'?':'todo',bx+tr+(v>0?14:0),by,(t<N?330:165)*(r/300),'#fff');tx('mañana',bx,1735,64,'rgba(255,255,255,.75)',{al:sm(t,N,N+.3)});
  if(v>0){const px=mix(bx-r*.7,265,v),py=mix(by,1090,v)-160*Math.sin(PI*v),tt=cl((t-J-.4)/(O-J-.45));per(290,1500-Math.abs(Math.sin(t*7))*26,130*spr(t,J,9,7),OR);tx('hoy',290,1735,64,'#ffc24a',{al:sm(v,.4,1)});x.save();x.translate(px,py);x.scale(.5+.5*v,.5+.5*v);cristal(0,0,370,370);x.lineWidth=30;x.lineCap='round';x.strokeStyle='#26262b';x.beginPath();x.arc(0,0,158,0,7);x.stroke();x.strokeStyle=VE[0];x.shadowColor=VE[1];x.shadowBlur=30;x.beginPath();x.arc(0,0,158,-PI/2,-PI/2+2*PI*(1-tt)+.02);x.stroke();x.shadowBlur=0;const s=Math.ceil(120*(1-tt));if(tt<1)dots('0'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),0,0,78);else ico('ok',0,0,210,VE[0],2.6);x.restore();chispas(t,O-.12,290,1090,190,VE,14)}x.restore()}
 if(t>O){const v=io(t,O,O+.45);x.save();x.translate(0,(1-v)*1400);vuelta(t-Z);x.restore()}
 txt(t)}
for(let i=0;i<3;i++){ev('whoosh',.4+i*.82,1.2+i*.1,.4);ev('madera',.82+i*.82,.8+i*.1,.7)}ev('whoosh',A-.1,.7,.5);for(let i=0;i<2;i++)ev('zumb',A+.3+i*.55,.35,.4);ev('whoosh',B,1.1,.6);ev('ring',B+.5,.5,.2);ev('whoosh',X1+.1,1.3,.5);for(let i=0;i<3;i++)ev('pop',X1+.4+i*.09,.9+i*.2,.5);for(let i=0;i<5;i++)ev('tic',X2+i*.42,1+i*.1,.4);for(let i=0;i<7;i++)ev('clic',w[20]+i*.13,.8+i*.06,.4);
ev('whoosh',C,1.2,.5);for(let i=0;i<5;i++){ev('pop',C+.2+i*.05,.8+i*.1,.3);ev('tintin',w[28]-.05+i*.1,1+i*.12,.5)}ev('whoosh',D,1,.5);for(let i=0;i<6;i++)ev('papel',D+.35+i*.15,.9+i*.08,.6);ev('whoosh',L,.8,.6);ev('madera',L+.4,.7,.7);ev('whoosh',Q,1.3,.4);for(let i=0;i<3;i++)ev('tic',Q+.4+i*.3,1.4,.5);ev('madera',S+.25,.6,.9);for(let i=0;i<3;i++)ev('boom',S+.55+i*.55,.7,.4+i*.12);
ev('boom',R,1.1,.8);for(let i=0;i<8;i++)ev('pop',w[45]+.05+i*.13,1-i*.05,.6);ev('acorde',w[51],.8,.35);ev('whoosh',M,1.1,.5);ev('acorde',w[58]-.05,1.2,.5);ev('whoosh',HY,.8,.6);for(let i=0;i<5;i++)ev('crujido2',w[64]+.05+i*.19,1.6,.5);ev('whoosh',P,1.1,.5);for(let i=0;i<4;i++)ev('tintin',P+.3+i*.38,1+[0,.25,.5,1][i],.5);
ev('boom',K+.1,.9,.6);ev('boom',N+.1,.6,.9);ev('zumb',N+.4,.5,.3);ev('pop',J,1.2,.8);ev('whoosh',J,1.2,.4);for(let i=0;i<9;i++)ev('tic',J+.45+i*.17,1.3,.4);ev('acorde',O-.15,1.3,.5);for(let i=0;i<3;i++)ev('madera',Z-.82*i,.9,.6);
await pon(escena,{rap:[A,B,C,D,L,R,M,HY,P,K,O]});

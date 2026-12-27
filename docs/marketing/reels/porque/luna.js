// «¿Por qué tu luna no se llena?»: cada noche se cae una hora; el domingo falta una noche entera
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,AZ,x,ico,rr,gl,cristal,tx,pil,dots,guion,ev,fondo,iris,w as V,pon,luna} from './botones.js';
const w=V.w,A=w[7]-.1,B=w[11]-.1,C=w[14]-.05,E=[w[20],w[22],w[24]],Q=w[26],DO=w[30],R7=w[31]-.05,N=w[33]-.1,L=w[36]-.1,LL=w[38],S=w[39]-.05,S6=w[45],Z=V.fin+.1;
const txt=guion('¿Por qué tu *luna|*no *se *llena?/Querías dormir|*siete *horas./Anoche fueron|*seis./Bah, una hora|*no *es *nada./*Martes, otra./*Miércoles, otra./*Jueves, otra./¿Cuánto te falta|*el *domingo?/{y450}*Siete *horas./Una noche|*entera./Esta noche,|*llénala./{y365}{s96}Envíaselo a quien dice:|«yo con *seis horas|*voy *sobrado».',w);
const F6=.76,CX=540,CY=1120;
const cielo=(t,al=1)=>{for(let i=0;i<70;i++){x.fillStyle='#fff';x.globalAlpha=al*(.12+.6*Math.abs(Math.sin(t*(1.5+hs(i))+i)));x.beginPath();x.arc((hs(i)*W+t*14)%W,620+hs(i+40)*1150,2+3*hs(i+9),0,7);x.fill()}x.globalAlpha=1};
// siete horas alrededor de la luna: lit[i]=0..1
const horas=(X,Y,R,lit,al=1,sin=-1,t=0)=>{if(al<=0)return;x.save();x.globalAlpha*=al;x.lineCap='round';x.lineWidth=R*.085;for(let i=0;i<7;i++){const a=-PI/2+(i+.14)*2*PI/7,b=-PI/2+(i+.86)*2*PI/7;x.strokeStyle=i==sin?`rgba(255,130,60,${.45+.4*Math.sin(t*12)})`:'rgba(255,255,255,.14)';x.beginPath();x.arc(X,Y,R,a,b);x.stroke();const l=lit(i);if(l>.02){x.strokeStyle='#b9a4ff';x.shadowColor='#7b4dff';x.shadowBlur=36;x.beginPath();x.arc(X,Y,R,a,mix(a,b,l));x.stroke();x.shadowBlur=0}}x.restore()};
const bola=(X,Y,s,txt2='1 h',rot=0,c=OR)=>{if(s<.02)return;x.save();x.translate(X,Y);x.rotate(rot);x.scale(s,s);gl(0,0,170,170,c,{glow:.6});tx(txt2,0,0,72,'#fff');x.restore()};
const caida=(t,t0,x0,y0,x1,y1)=>{const u=t-t0,T1=.42;if(u<T1){const k=u/T1;return[mix(x0,x1,k*.8),mix(y0,y1,k*k),k*3]}const v=u-T1,k=cl(v/.5);return[mix(x0,x1,mix(.8,1,out(k,0,1))),y1-Math.abs(Math.sin(k*PI*2))*110*(1-k),3+(k)*(2*PI-3)]};
const fila=i=>[540+(i-3)*138,1560];
function escena(t){fondo('#000');cielo(t);
 // la luna intenta llenarse y no puede
 if(t<C+.45){const n7=k=>io(t,w[8]-.1+k*.13,w[8]+.1+k*.13),s6=io(t,B,B+.4);let f=F6;if(t<A){const u=t%.95;f=F6+.2*Math.sin(PI*cl(u/.6))**2*(1)}f=mix(f,1,io(t,w[9]-.1,w[9]+.45));f=mix(f,F6,io(t,w[13]-.1,w[13]+.3));const b=1+.03*Math.sin(t*5);luna(CX,CY,mix(355,315,sm(t,A,A+.4))*b,f);horas(CX,CY,mix(560,425,out(t,A,A+.4)),i=>n7(i)*(i==6?1-io(t,w[13]-.1,w[13]+.2):1),sm(t,A,A+.35)*(1-sm(t,C+.1,C+.4)),t>w[13]?6:-1,t);
  if(t>w[9]-.1&&t<C){const g=t>w[13]-.1?'6 h':'7 h',p=t>w[13]-.1?w[13]-.1:w[9]-.1;tx(g,CX,1700,120*Math.max(.01,spr(t,p,11,9)),t>w[13]-.1?'#ff9d52':'#fff')}}
 // la hora que falta, se cae
 const a0=-PI/2+6.5*2*PI/7,hx0=CX+Math.cos(a0)*425,hy0=CY+Math.sin(a0)*425,D=[C+.12,E[0]+.42,E[1]+.62,E[2]+.55,DO-.62,DO-.38,DO-.14];
 // una luna por día, que pasa y suelta su hora
 if(t>C+.05&&t<Q+.6){const ds=[[C,E[0]-.05],[E[0]-.05,E[1]-.05],[E[1]-.05,E[2]-.05],[E[2]-.05,Q]];ds.forEach(([a,b],i)=>{const e=i?out(t,a,a+.45):1,s=inn(t,b,b+.35);if(e<=0||s>=1||t<a)return;const k=i?1:io(t,C,C+.5),X=540+(1-e)*1000-s*1000,R=mix(315,250,k),Y=mix(CY,1010,k);const hu=t>D[i]?Math.exp(-6*(t-D[i]))*Math.sin((t-D[i])*30)*16:0;luna(X,Y+hu,R,i&&t<D[i]?mix(1,F6,sm(t,D[i]-.12,D[i])):F6);horas(X,Y+hu,R*1.35,j=>j<6?1:0,i?1:sm(t,C+.3,C+.6),6,t)})}
 // rápido: viernes, sábado, domingo
 if(t>Q&&t<R7)for(let i=0;i<3;i++){const a=D[4+i]-.3,u=(t-a)/.6;if(u<0||u>1)continue;luna(mix(1400,-320,u),1010,230,F6)}
 const junta=io(t,DO+.35,R7);
 for(let i=0;i<7;i++){if(t<D[i]||t>R7+.02)continue;let[X,Y,r]=caida(t,D[i],i==0?hx0:i<4?540-190:mix(1400,-320,.5),i==0?hy0:i<4?770:1010,...fila(i));const v=t-D[0];if(i==0&&t>w[19]&&t<E[0]){const q=sm(t,w[19],w[19]+.35);X+=0;Y-=60*Math.sin(PI*q)}const an=i*2*PI/7+(t-DO)*mix(2,9,junta),R=mix(300,0,inn(t,R7-.3,R7)),j=io(t,DO+.3+i*.03,DO+.8+i*.03);X=mix(X,CX+Math.cos(an)*R,j);Y=mix(Y,CY+Math.sin(an)*R,j);bola(X,Y,mix(.74,1.05,j)*(1+.06*Math.sin(t*8+i)),'1 h',r*(1-j)%(2*PI))}
 // siete horas: una bola enorme… que es una noche entera, a oscuras
 if(t>=R7&&t<N+.6){const e=spr(t,R7,9,6),z=io(t,N-.05,N+.4);if(t<R7+.6){const u=(t-R7)/.6;x.globalAlpha=1-u;x.lineWidth=30*(1-u);x.strokeStyle=OR[0];x.beginPath();x.arc(CX,CY,300+u*560,0,7);x.stroke();x.globalAlpha=1}const R=345*e*(1+.02*Math.sin(t*9));gl(CX,CY,2*R,2*R,OR,{glow:1,al:1-z});dots('7h',CX,CY,270*e,1-z)}
 if(t>N+.05&&t<S+9){const e=sm(t,N+.05,N+.45),k=io(t,LL-.12,LL+.75),h=sm(t,N+.35,N+1.5),baja=io(t,S6-.05,S6+.4),v=io(t,Z-.65,Z-.05),R=mix(mix(345,325,k),355,v);
  if(k<1){x.save();x.globalAlpha=e*(1-k)*(.8+.2*Math.sin(t*6));x.setLineDash([24,22]);x.lineDashOffset=-t*80;x.lineWidth=6;x.strokeStyle='#ff9d52';x.beginPath();x.arc(CX,CY,R+26,0,7);x.stroke();x.restore()}
  const tie=t>=S6+.4&&t<Z-.05?0:0;luna(CX,CY,R*(1+.025*Math.sin(t*5))*(1+.1*Math.sin(PI*k)),mix(k,F6,baja)+tie,e,1+k);
  if(k<1&&t<LL)dots(String(Math.floor(h*7)).padStart(2,'0')+':'+(h>=1?'00':String(Math.floor(h*7%1*6)*10).padStart(2,'0')),CX,1650,130,e*(1-sm(t,L-.1,L+.15)));
  horas(CX,CY,425,i=>io(t,LL-.1+i*.09,LL+.12+i*.09)*(i==6?1-baja:1),sm(t,LL-.2,LL)*(1-v),baja>.5?6:-1,t);
  if(k>0&&k<1||t>LL&&t<LL+1.3)for(let i=0;i<36;i++){const u=cl((t-LL-.35-hs(i)*.2)/.9);if(u<=0||u>=1)continue;const a=hs(i+3)*2*PI,r=360+out(u,0,1)*(200+300*hs(i+8));x.globalAlpha=1-u;x.fillStyle=i%3?'#cfc0ff':'#fff';x.beginPath();x.arc(CX+Math.cos(a)*r,CY+Math.sin(a)*r,(5+12*hs(i))*(1-u*.6),0,7);x.fill()}x.globalAlpha=1;
  if(t>S6+.1){const[X,Y,r]=caida(t,S6+.1,hx0,hy0,540,1690);bola(X,Y+v*400,.9,'1 h',r%(2*PI))}}
 txt(t)}
ev('zumb',0,.8,.3);ev('whoosh',.05,.7,.4);ev('whoosh',1.0,.75,.4);for(let i=0;i<7;i++)ev('tic',w[8]-.05+i*.13,1+i*.1,.5);ev('acorde',w[9],1,.5);ev('bzz',w[13],.8,.5);ev('pop',w[13]-.1,.7,.6);
const DD=[C+.12,E[0]+.42,E[1]+.62,E[2]+.55,DO-.62,DO-.38,DO-.14];DD.forEach((d,i)=>{ev('whoosh',(i?d-.45:d),1+i*.06,.4);ev('rebote',d+.42,1-i*.05,.7);ev('madera',d+.67,1-i*.05,.45)});ev('zumb',DO+.35,1.2,.4);ev('whoosh',R7-.45,1.4,.6);ev('boom',R7,1,1);ev('boom',N,.6,.6);for(let i=0;i<9;i++)ev('tic',N+.4+i*.12,.8,.4);
ev('whoosh',LL-.2,1.1,.6);ev('acorde',LL+.1,1.2,.8);for(let i=0;i<7;i++)ev('tintin',LL-.05+i*.09,1+i*.1,.4);ev('bzz',S6,.8,.4);ev('whoosh',S6+.1,1,.4);ev('rebote',S6+.5,.8,.7);
await pon(escena,{rap:E.concat([Q-.1])});

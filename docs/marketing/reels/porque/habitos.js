// «¿Por qué en enero quieres ser otro?»: diez botones → se apagan → la torre que llevas encima → uno → dos
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,RS,AZ,AM,x,ico,rr,gl,cristal,tx,pil,guion,ev,fondo,iris,w as V,pon} from './botones.js';
import {RO,per,en,onda,chispas,semana} from './piezas.js';
const w=V.w,A=w[7]-.15,B=w[12]-.1,C=w[15]-.2,M=w[20]-.15,J=w[23]-.15,D=w[26]-.15,N=w[29]-.05,F=w[30]-.2,R=w[33]-.12,P=w[36],Q=w[38]-.1,E=w[40]-.1,G=w[43]-.2,G2=w[45]-.15,S=w[47]-.2,U=w[52]-.05,O=w[55]-.15,Z=V.fin+.1;
const txt=guion('¿Por qué en *enero|quieres ser *otro?/*Leer./*Correr./*Madrugar./*Beber *agua./*Diez botones|*nuevos./{c}El lunes, los *diez|*encendidos./El martes,|*ocho./{c}El jueves,|*tres./¿Y el|*domingo?/*Ninguno./¿Te falta|*fuerza?/Te *sobran|*botones./Apaga|*nueve./¿Cuál|*dejas?/El más|*fácil./{c}*Hoy,|ese./{c}*Mañana,|ese./Y cuando ya|salga *solo…/enciende|*el *segundo./{y360}{s112}Envíaselo|a quien ya ha|*apagado *los *diez.',w);
const HB=[[MO,'book','Leer','20 páginas'],[OR,'gym','Correr','5 km'],[AM,'sun','Madrugar','6:00'],[AZ,'drop','Beber agua','un vaso'],[TE,'cap'],[LI,'cart'],[RS,'heart'],[VE,'euro'],[['#b9a6ff','#5a3bd8'],'moon'],[RO,'cam']];
const pos=i=>i<3?[540+(i-1)*275,850]:i<7?[540+(i-4.5)*255,1120]:[540+(i-8)*275,1390];
const OFF=[N+.02,J+.55,M+.55,N+.14,J+.65,J+.75,M+.75,N+.26,J+.85,J+.95];
// el botón que no para de ser otro
const giro=(t,X,Y,s,al=1)=>{const a=t*PI/.42,k=(Math.floor(a/PI+.5)%10+10)%10;en(X,Y,s,.06*Math.sin(t*4),()=>{x.scale(Math.max(.05,Math.abs(Math.cos(a))),1);gl(0,0,640,640,HB[k][0],{glow:.8});ico(HB[k][1],0,0,340,'#fff',1.6)},al)};
const corro=(t,k)=>{for(let i=0;i<10;i++){const a=t*1.1+i*PI/5;ico(HB[i][1],540+Math.cos(a)*440*k,1130+Math.sin(a)*440*k,74,'rgba(255,255,255,.55)',1.8,1,k)}};
function escena(t){fondo('#000');
 if(t<B+.1){const k=io(t,A-.15,A+.25);if(k<1){giro(t,540,mix(1130,820,k),(1+.04*Math.sin(t*5))*mix(1,.3,k),1-sm(k,.85,1));corro(t,1-k)}}
 // cuatro que caen y, en tromba, diez
 if(t>A-.05&&t<C+.45){for(let i=0;i<10;i++){const o=HB[i],[X,Y]=pos(i);if(i<4){const a=[w[7],w[8],w[9],w[10]][i]-.08,e=spr(t,a,11,8);if(e<=0)continue;const k=io(t,B,B+.4),n=[w[8],w[9],w[10],B][i],y0=1130+i*262-131*[1,2,3].reduce((q,j)=>q+spr(t,[0,w[8],w[9],w[10]][j]-.12,9,8),0);pil(mix(540+10*Math.sin(t*5+i),X,k),mix(mix(1950,y0,e),Y,k)-26*Math.exp(-7*Math.max(0,t-n))*(t>n?Math.sin((t-n)*20):0),mix(1,225/170,k),...o.slice(0,2),o[2],o[3],{ab:1-sm(k,0,.6)});onda(t,a+.12,540,y0,200,620,o[0][0])}else{const e=spr(t,B+.3+(i-4)*.09,11,8);if(e>0)en(mix(i%2?1300:-220,X,e),Y,1,(1-e)*2,()=>pil(0,0,225/170,o[0],o[1],'','',{ab:0}))}}}
 iris(t,C,LI,'#efece6',540,1120);iris(t,M,AZ,'#000',540,1120);iris(t,J,RS,'#efece6',540,1120);iris(t,D,MO,'#000',540,1120);
 if(t>C+.2&&t<F+.3){const claro=(t<M+.2)||(t>J+.2&&t<D+.2),act=t<M?0:t<J?io(t,M+.1,M+.4):t<D?1+2*io(t,J+.1,J+.5):3+3*io(t,D+.1,D+.6);
  HB.forEach((o,i)=>{const[X,Y]=pos(i),on=io(t,C+.45+i*.07,C+.6+i*.07),of=OFF[i],u=t-of,b=1+.16*Math.sin(PI*cl((t-C-.45-i*.07)/.28));if(u>1.1)return;const nerv=of-t<.35&&u<0?Math.sin(t*90)*8:0,cae=Math.max(0,u-.12),z=250;en(X+nerv+(hs(i)-.5)*260*cae,Y+2300*cae*cae-160*cae+13*Math.sin(t*5.5+i*1.3),1+.045*Math.sin(t*6-i),(hs(i+3)-.5)*7*cae+.05*Math.sin(t*4+i),()=>{if(u>0||on<1)cristal(0,0,z,z,{cl:claro});if(u<=0&&on>0)gl(0,0,z*on*b,z*on*b,o[0],{glow:claro?.3:.55});ico(o[1],0,0,z*.52,u>0?'rgba(140,140,150,.8)':on>.5?'#fff':o[0][1],1.7)})});
  semana(t,1660,act,0,{claro,al:sm(t,C+.25,C+.45)*(1-sm(t,F,F+.2))})}
 // ¿te falta fuerza? → la torre
 if(t>F-.05&&t<G+.4){const n=out(t,F,F+.35),z=mix(mix(1.5,.68,io(t,R-.02,R+.5)),1.3,io(t,P+.45,P+1.05)),lib=P+.75,tb=t<lib?1:0,ap=t<lib?.16+.03*Math.sin(t*26):-.12*Math.exp(-5*(t-lib))*Math.cos((t-lib)*16),sube=io(t,E-.05,E+.4);
  x.save();x.translate(540,1690);x.scale(z,z);x.globalAlpha=n;const ux=tb*Math.sin(t*47)*5;x.save();x.translate(ux,0);x.scale(1+ap*.7,1-ap);per(0,-150,150,OR);x.restore();
  const base=-300*(1-ap)-58;for(let i=9;i>=0;i--){const o=HB[[3,1,0,5,8,2,6,4,7,9][i]],ve=i?out(t,R-.05+i*.01,R+.25):1;if(ve<=0)continue;const s=P+.04+(9-i)*.07,u=i?Math.max(0,t-s):0,d=i%2?1:-1,osc=Math.sin(t*5+i*.35)*i*3.4*tb+ux;if(u>.7)continue;let c=o[0],ic=o[1];if(!i&&t>Q&&t<E){const q=HB[Math.floor(t*11)%10];c=q[0];ic=q[1]}en(osc+d*2600*u*u+d*500*u,base-i*116-300*u,1,d*u*5+osc*.0012,()=>{gl(0,0,560,108,c,{r:54,glow:.35,core:.9});ico(ic,0,0,74)},ve*(i?1:1-sm(sube,.2,.5)))}
  x.restore();
  if(sube>0){const b=E+.1;pil(540,mix(1330,1110,sube)+8*Math.sin(t*5),mix(.45,1.08,sube)*(1+.05*Math.exp(-6*Math.max(0,t-b))*Math.sin((t-b)*18)),...HB[3],{ab:sm(sube,.3,1),al:sm(sube,.1,.4)});onda(t,E+.3,540,1110,300,760,AZ[0])}}
 // hoy, ese · mañana, ese
 iris(t,G,AZ,'#efece6',540,1110);
 if(t>G+.18&&t<S+.45){const k=io(t,G2,G2+.4),h1=io(t,w[44]-.05,w[44]+.3),h2=io(t,w[46]-.05,w[46]+.3);[[0,'hoy',h1,w[44]],[1,'mañana',h2,w[46]]].forEach(([i,n,h,a])=>{const X=540+(i-k)*1150,b=1+.07*Math.sin(PI*cl((t-a)/.3));if(Math.abs(X-540)>1100)return;tx(n,X,860,118,INK,{al:sm(t,G+.2,G+.4)});pil(X,1110+16*Math.sin(t*6),1.06*(1+.02*Math.sin(t*7))*b*spr(t,G+.2,10,8),...HB[3],{cl:1,hecho:h,tic:h});chispas(t,a+.25,X,1110,240,[AZ[0],AZ[1]])});semana(t,1420,k,h1+h2,{claro:1,c:AZ,al:sm(t,G+.2,G+.45)})}
 // sale solo: el botón rueda por la semana sin que nadie lo toque
 iris(t,S,AZ,'#000',540,1110);
 if(t>S+.18&&t<O+.35){const r=cl((t-S-.35)/(U-S-.55)),X=mix(120,960,io(r,0,1)*.35+r*.65),v=io(t,U-.22,U+.02),e=spr(t,S+.18,10,8),dia=mix(-.2,6.9,r),sep=t>U?spr(t,U,9,6):0,al=1-sm(t,O,O+.3);
  semana(t,1420,-9,Math.min(7,Math.max(2,dia*1.02)),{c:AZ,al:sm(t,S+.2,S+.4)*al});
  if(t<U){const Y=1130-Math.abs(Math.sin(r*PI*3))*190*(1-v);per(mix(X,540,v),mix(Y,1080,v),mix(130,200,v)*e,AZ,{ic:'drop',rot:r*9*(1-v),glow:.8});if(r>0&&r<1)for(let i=1;i<6;i++){x.globalAlpha=.25*(1-i/6);x.fillStyle=AZ[0];x.beginPath();x.arc(X-i*46,Y+i*6,110*(1-i/7),0,7);x.fill()}x.globalAlpha=1}
  else{const d=235*sep;if(sep<.8){x.save();x.globalAlpha=1-sep;gl(540,1080,400+d*1.8,360*(1-sep*.5),AZ,{core:0,glow:0});x.restore()}per(540-d,1080+10*Math.sin(t*6),205,AZ,{ic:'drop',al,sx:1+.2*(1-cl(sep))});per(540+d,1080-10*Math.sin(t*6),205*cl(sep*1.4),MO,{ic:'book',al});onda(t,U,540,1080,220,900);chispas(t,U+.05,540,1080,260,[AZ[0],MO[0]],20)}}
 // los diez otra vez… apagándose, y vuelta al que quiere ser otro
 if(t>O){const v=io(t,Z-.75,Z-.1);HB.forEach((o,i)=>{const[X,Y]=pos(i),e=spr(t,O+.1+i*.045,11,8),of=w[60]-.35+i*.09,u=io(t,of,of+.14);if(e<=0||v>=1)return;const q=v*v;en(mix(X,540,v)+Math.sin(v*PI)*(Y-1120)*.6,mix(Y,1130,v)-Math.sin(v*PI)*(X-540)*.6,e*mix(1,.5,v),.06*Math.sin(t*6+i)+v*4,()=>{cristal(0,0,240,240);if(u<1)gl(0,0,240*(1-u),240*(1-u),o[0],{glow:.5});ico(o[1],0,0,126,u>.5?'rgba(150,150,160,.75)':'#fff')},1-sm(v,.8,1))});
  if(v>.6){giro(t-Z,540,1130,out(v,.6,1),sm(v,.6,.8));corro(t-Z,sm(v,.7,1))}}
 txt(t)}
for(let i=0;i<5;i++)ev('tic',.1+i*.42,1+i*.1,.4);ev('whoosh',A-.15,1.1,.5);[7,8,9,10].forEach((k,i)=>{ev('whoosh',w[k]-.2,1+i*.1,.35);ev('madera',w[k]+.05,.9+i*.12,.7)});for(let i=0;i<6;i++)ev('pop',B+.33+i*.09,.9+i*.1,.5);
[C,M,J,D].forEach((a,i)=>ev('whoosh',a-.05,1.1-i*.12,.6));for(let i=0;i<10;i++)ev('tintin',C+.47+i*.07,.8+i*.08,.35);OFF.forEach((a,i)=>{ev('clic',a,.7,.6);ev('rebote',a+.45,.6+hs(i)*.3,.4)});ev('zumb',D+.4,.7,.35);ev('boom',N+.45,.6,.6);
for(let i=0;i<3;i++)ev('crujido2',F+.15+i*.75,.8+i*.15,.45);ev('whoosh',R-.05,.7,.7);ev('boom',R+.35,.8,.8);for(let i=0;i<9;i++)ev('pop',P+.05+i*.07,.8+i*.1,.45);ev('rebote',P+.78,1.3,.6);for(let i=0;i<11;i++)ev('tic',Q+.1+i*.1,1.2,.35);ev('acorde',E+.25,1,.5);
ev('whoosh',G,1.1,.6);ev('clic',w[44],1,.7);ev('acorde',w[44]+.2,1,.45);ev('whoosh',G2,1.2,.5);ev('clic',w[46],1.1,.7);ev('acorde',w[46]+.2,1.15,.45);ev('whoosh',S,.9,.6);for(let i=0;i<7;i++)ev('tintin',S+.4+i*(U-S-.6)/7,1+i*.12,.45);ev('boom',U,1.1,.8);ev('acorde',U+.05,1.25,.6);
for(let i=0;i<10;i++){ev('pop',O+.12+i*.045,.8+i*.06,.3);ev('clic',w[60]-.35+i*.09,.7,.45)}ev('whoosh',Z-.75,1.2,.6);
await pon(escena,{rap:[C,M,J,D,P,G]});

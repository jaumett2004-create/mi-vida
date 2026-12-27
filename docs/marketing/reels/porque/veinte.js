// «¿Por qué el examen te pilla siempre?»: persecución → calendario de 20 días que se vacía → 8 y 8 → el primero es hoy
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,RS,AZ,AM,x,ico,rr,gl,cristal,tx,pil,dots,guion,ev,fondo,iris,w as V,pon} from './botones.js';
import {RO,per,en,onda,chispas,boca} from './piezas.js';
const w=V.w,A=w[7]-.2,S=w[12]-.15,Q1=w[13],N1=w[17],Q2=w[18]-.1,N2=w[22],Q3=w[23]-.1,N3=w[30]-.1,E=w[32]-.12,T=w[33]-.05,T8=w[37]-.05,U=w[38]-.15,L=w[41]-.15,P=w[42]-.1,HO=w[48],O=w[49]-.15,Z=V.fin+.1;
const txt=guion('{s114}¿Por qué el examen|te *pilla *siempre?/{c}Faltan|*veinte *días./{c}De sobra./¿Seguro?/Quita *seis|de *finde./*Catorce./{c}Quita *cuatro|de *entreno./{c}*Diez./{y340}{s108}Quita *dos de|«hoy no, *mañana *sí»./¿Cuántos|*quedan?/{c}*Ocho./{c}¿Y cuántos|*temas tienes?/{c}*Ocho./{c}*Uno *al *día./*Llegas./Pero solo si|el primero *es *hoy./{y360}{s112}Envíaselo|a quien dice: *«bah,|*si *queda *mucho».',w);
// 20 días: de martes a domingo; findes, entrenos y los dos de «mañana sí»
const D=[];for(let r=0;r<3;r++)for(let c=0;c<7;c++)if(r||c)D.push({r,c,k:c>4?1:[3,8,10,15].includes(r*7+c)?2:[1,2].includes(r*7+c)?3:0,n:r*7+c});
for(const k of[0,1,2,3])D.filter(d=>d.k==k).forEach((d,i)=>d.i=i);
const cel=d=>[540+(d.c-3)*143,1125+d.r*165],oc8=i=>[540+(i%4-1.5)*245,i<4?930:1330];
const caza=(t,al=1)=>{const g=1+.05*Math.sin(t*9),av=70*Math.sin(t*2.1);for(let i=0;i<9;i++){const u=((t*1.9+hs(i))%1+1)%1;x.globalAlpha=al*.4*Math.sin(PI*u);x.fillStyle='#fff';rr(1200-u*1500,860+hs(i+5)*620,170+hs(i+3)*160,8,9);x.fill()}x.globalAlpha=1;en(360+av,1130,g,0,()=>{gl(0,0,600,600,RO,{glow:.9});x.rotate(t*3.4);ico('doc',0,0,310,'#fff',1.6)},al);const b=Math.abs(Math.sin(t*9.5));per(870+av*.5,1330-b*170,105,OR,{al,rot:.22*Math.sin(t*9.5),sx:1-.1*(1-b),sy:1+.1*b,glow:.7})};
function escena(t){fondo('#000');
 if(t<A+.35){const k=inn(t,A-.55,A+.1);x.save();x.translate(360,1130);x.scale(1+k*2.6,1+k*2.6);x.translate(-360,-1130);caza(t);x.restore()}
 iris(t,A,RO,'#efece6',400,1130);iris(t,S,AZ,'#000',540,800);iris(t,Q2,OR,'#efece6',540,1290);iris(t,Q3,MO,'#000',540,1290);
 // el calendario
 if(t>A+.15&&t<E+.5){const cla=(t>A&&t<S+.22)||(t>Q2+.22&&t<Q3+.22),ink=cla?INK:'#fff';let n=20*out(t,A+.2,A+.85);
  const qit=[0,Q1+.45,Q2+.5,Q3+1.15],pas=[0,.1,.13,.42];
  D.forEach((d,j)=>{const[X,Y]=cel(d),e=spr(t,A+.22+(d.r+d.c)*.05,11,8);if(e<=0)return;let a=d.k?qit[d.k]+d.i*pas[d.k]:1e9,u=t-a;if(u>0)n-=cl(u/.08);const ola=.05*Math.sin(t*5-d.c*.7-d.r),pre=d.k?sm(t,[0,Q1+.05,Q2+.12,Q3+.45][d.k]+d.i*.05,[0,Q1+.2,Q2+.3,Q3+.6][d.k]+d.i*.05):0,c=[AZ,RS,OR,MO][pre>0?d.k:0],ic=['','heart','gym','moon'][d.k];
   if(!d.k&&t>E-.02)return;let XX=X,YY=Y,rot=0,s=e*(1+ola+.16*Math.sin(PI*cl(pre)));if(u>0){if(u>.9)return;if(d.k==1){XX+=u*u*2600;YY-=700*u;rot=u*7}else if(d.k==2){YY-=2600*u*u-300*u;rot=u*5;XX+=(hs(j)-.5)*500*u}else{XX+=(d.i?1:-1)*0+900*u*u+200*u;YY+=1700*u*u;rot=u*5}}
   if(d.k==3&&pre>0&&u<=0){rot=.3*Math.sin(t*4+d.i);YY+=16*Math.sin(t*4+d.i)}if(!d.k&&t>N3)s*=1+.1*Math.sin(t*14+j*2);
   en(XX,YY+15*Math.sin(t*5.5+d.c*.9+d.r),s,rot+.07*Math.sin(t*6+j),()=>{gl(0,0,128,128,c,{glow:cla?.25:.5});if(pre<.5)tx(String(d.n),0,0,58,'#fff');else ico(ic,0,0,72)})});
  'LMXJVSD'.split('').forEach((l,c)=>tx(l,540+(c-3)*143,995,46,ink,{al:.55*sm(t,A+.4,A+.7)*(1-sm(t,E-.05,E+.1))}));
  const m=Math.round(n),g=[N1,N2].reduce((s,k)=>s+(t>k-.1?.22*Math.exp(-6*(t-k+.1))*Math.cos((t-k)*14):0),0)+.03*Math.sin(t*4);
  if(t<E+.1){if(t>N3+.05)dots('?',540,810,250*(1+.12*Math.sin(t*8)),1,'#ffc24a');else dots(String(m).padStart(2,'0'),540,810,230*(1+g),sm(t,A+.2,A+.4),ink)}}
 iris(t,E,AZ,'#efece6',540,810);
 // ocho días y ocho temas
 if(t>E-.02&&t<L+.4){const libres=D.filter(d=>!d.k),v=io(t,E+.02,E+.5);
  for(let i=0;i<8;i++){const[a,b]=cel(libres[i]),[X,Y]=oc8(i),un=U+.12+i*.12,m=io(t,un,un+.2),te=spr(t,T+.35+i*.1,10,8),bo=1+.2*Math.sin(PI*cl((t-un-.15)/.25))+.03*Math.sin(t*5+i),XX=mix(a,X,v),YY=mix(b,Y,v);
   if(te>0&&m<1)en(mix(i%2?1300:-220,X,te),Y+200-m*200,1,(1-te)*3+.05*Math.sin(t*6+i),()=>{gl(0,0,186,186,TE,{glow:.35});ico('doc',0,0,100)});
   en(XX,YY+12*Math.sin(t*5.5+i),mix(.7,1,v)*bo,.07*Math.sin(t*6+i),()=>{gl(0,0,194,194,m>.5?VE:AZ,{glow:.35});if(m<.5)tx(String(libres[i].n),0,0,84,'#fff',{al:1-m*2});else ico('ok',0,0,120,'#fff',2.4,m*2-1)});}
  dots('8',540,1770,120*(1+.06*Math.sin(t*6)),sm(t,E+.4,E+.6)*(1-sm(t,L-.1,L+.1)),INK)}
 // llegas: salta de día en día hasta la bandera
 iris(t,L,VE,'#000',540,1130);
 if(t>L+.18&&t<O+.35){const p=io(t,P,P+.45),q=cl((t-L-.25)/(P-L-.15)),al=1-sm(t,O,O+.25);
  const est=i=>[mix(130+i*106,190+(i%4)*233,p),mix(1560-i*82,i<4?1030:1330,p)];
  const pul=Math.max(0,Math.sin((t-P)*7))*sm(t,P+.4,P+.6)*(t<HO?1:0);
  for(let i=7;i>=0;i--){const[X,Y]=est(i),ap=sm(t,P+.1,P+.4),re=i?io(t,HO+.12+i*.09,HO+.3+i*.09):io(t,HO-.05,HO+.12),lit=mix(1,re,ap),pi=t<P?Math.exp(-6*Math.max(0,q*8.6-i))*(q*8.6>i?1:0):0,z=mix(118,194,p)*(1+.25*Math.sin(PI*cl(re)))*(i||t<P?1:1.18+.12*pul);
   en(X,Y+pi*22+(1-out(t,L+.15+i*.03,L+.4+i*.03))*600,1,0,()=>{cristal(0,0,z,z);if(lit>0)gl(0,0,z*lit,z*lit,VE,{glow:.5});if(p<.5)ico('ok',0,0,z*.6,'#fff',2.4,1,1-p*2);else if(i)tx('día '+(i+1),0,0,54,'#fff',{al:mix(.5,1,re)*(p*2-1)});else tx('hoy',0,0,78,'#fff',{al:p*2-1});if(!i&&t<HO&&p>.9){x.globalAlpha*=.4+.6*pul;x.lineWidth=9;x.strokeStyle='#ffc24a';x.beginPath();x.arc(0,0,z/2+14+18*pul,0,7);x.stroke()}},al)}
  onda(t,HO,...est(0),110,760,VE[0]);
  if(p<1){const f=q*8.6,i=Math.min(7,Math.floor(f)),u=f-i,[a,b]=est(i),[c,d]=i<7?est(i+1):[1000,760],X=q>=1?1000:mix(a,c,cl(u)),Y=(q>=1?760:mix(b,d,cl(u)))-120-(q>=1?70*Math.abs(Math.sin(t*9)):150*Math.sin(PI*cl(u)));en(980,770,1.1*spr(t,L+.4,9,7),.08*Math.sin(t*8),()=>ico('flag',0,0,210,'#ffc24a',2),(1-p));per(mix(X-(q>=1?150:0),540,p),mix(Y,1330,p),78,OR,{al:1-p,rot:q*12})}
  if(p>0){tx(t<HO?'¿lo enciendes?':'¡en marcha!',540,1590,86,t<HO?'rgba(255,255,255,.75)':'#ffc24a',{al:sm(t,P+.5,P+.7)*al})}}
 // «bah, si queda mucho»: y el examen, detrás
 if(t>O){const v=io(t,Z-.55,Z),k=cl((t-O)/(Z-O)),e=spr(t,O+.1,9,7);if(v<1){const g=mix(.08,1,k*k);x.save();x.globalAlpha=1-sm(v,.6,1)*0;en(mix(980,360,k),mix(900,1130,k),g*(1+.05*Math.sin(t*12)),0,()=>{gl(0,0,600,600,RO,{glow:.9});x.rotate(-(t-Z)*-3.4);ico('doc',0,0,310,'#fff',1.6)},sm(t,O+.15,O+.4));x.restore();
   const b=spr(t,w[53]-.1,10,7)*(1-v);per(mix(700,870,v),mix(1420,1330,v)+8*Math.sin(t*3)*(1-v),mix(150,105,v)*e,OR,{rot:mix(-1.25,0,v),glow:.7});if(b>0)en(850,1130,b,.03*Math.sin(t*5),()=>{boca(330,190,'#fff');tx('bah…',0,0,104,INK)});
   if(b>0)en(560,1640,b,0,()=>{for(let i=0;i<3;i++){x.globalAlpha=.35*(1+Math.sin(t*6-i));x.fillStyle='#fff';x.beginPath();x.arc((i-1)*60,0,13,0,7);x.fill()}})}else caza(t-Z)}
 txt(t)}
for(let i=0;i<8;i++)ev('madera',.05+i*.33,.7+.08*(i%2),.4);ev('whoosh',A-.5,.8,.7);ev('boom',A+.05,.8,.8);for(let i=0;i<9;i++)ev('tic',A+.25+i*.06,1+i*.07,.4);ev('acorde',w[10],1,.35);ev('whoosh',S,.9,.5);
for(let i=0;i<6;i++){ev('pop',Q1+.1+i*.05,1+i*.06,.3);ev('whoosh',Q1+.45+i*.1,1+i*.08,.3)}ev('boom',N1-.05,1,.5);ev('whoosh',Q2,1,.5);for(let i=0;i<4;i++){ev('rebote',Q2+.2+i*.05,1+i*.1,.4);ev('whoosh',Q2+.5+i*.13,1.2,.35)}ev('boom',N2-.05,.9,.5);ev('whoosh',Q3,.8,.5);for(let i=0;i<2;i++){ev('zumb',Q3+.5+i*.4,.6,.35);ev('whoosh',Q3+1.15+i*.42,.8,.5)}for(let i=0;i<8;i++)ev('tic',N3+.1+i*.22,1.3,.35);
ev('boom',E+.05,1.1,.7);ev('acorde',E+.1,1.1,.4);for(let i=0;i<8;i++){ev('pop',T+.4+i*.1,.8+i*.08,.4);ev('clic',U+.27+i*.12,1+i*.06,.6)}ev('whoosh',L-.05,1.2,.6);for(let i=0;i<8;i++)ev('tintin',L+.3+i*(P-L-.15)/8.6,1+i*.12,.45);ev('acorde',P-.2,1.3,.5);for(let i=0;i<4;i++)ev('tic',P+.6+i*.3,1,.4);ev('boom',HO,1.2,.8);for(let i=1;i<8;i++)ev('tintin',HO+.2+i*.09,.9+i*.1,.4);
ev('whoosh',O,.7,.5);ev('pop',w[53]-.05,.7,.6);for(let i=0;i<7;i++)ev('boom',O+.6+i*(Z-O-.6)/7,.6+i*.08,.2+i*.08);ev('whoosh',Z-.6,.9,.7);
await pon(escena,{rap:[A,S,Q2,Q3,E,L]});

// «¿Por qué un día malo lo tira todo?»: fichas de luz que caen → camino de doce luces → dos huecos → el hielo que tapa uno
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,RS,AZ,AM,x,ico,rr,gl,cristal,tx,dots,guion,ev,fondo,iris,w as V,pon} from './botones.js';
import {RO,per,en,onda,chispas,boca,hielo} from './piezas.js';
const w=V.w,A=w[8]-.15,L12=w[13]+.35,G13=w[14]-.05,G14=w[20]-.05,X14=w[28]-.05,K=w[29]-.1,NO=w[37]-.05,SI=w[39]-.05,J=w[40]-.17,D2=w[44]-.12,H1=w[47]-.17,S=w[54]-.17,CU=w[59]-.05,F=w[62]-.17,GA=w[67],RS1=w[68]-.05,O=w[71]-.17,Z=V.fin+.1;
const txt=guion('¿Por qué *un *día|*malo lo tira todo?/Llevas|*doce *días./*Doce *luces|encendidas./El *trece,|nada./Bueno,|*un *día./¿Y el|*catorce?/«Total, ya la|he *roto.»/*Tampoco./¿Qué día|*se *rompió|de verdad?/El trece|*no./*El *catorce./{c}Un hueco|*se *salta./{c}Dos ya|*cuestan./¿Y si el hueco|*se *tapara *solo?/{c}Una semana|*sin *fallar,/{c}y ganas|*un *comodín./Fallas un día,|*y *se *gasta./La racha|*sigue./{y360}{s112}Envíaselo a quien|lo dejó todo por|*un *día *malo.',w);
const suelo=(y,al=1)=>{const g=x.createLinearGradient(0,y,0,y+300);g.addColorStop(0,`rgba(255,190,90,${.2*al})`);g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(0,y,W,300);x.fillStyle=`rgba(255,255,255,${.25*al})`;x.fillRect(0,y-2,W,4)};
// fichas de dominó de luz; cae(i) = 0 de pie … 1 en el suelo
const YS=1480,fichas=(t,cae,al=1)=>{for(let i=0;i<8;i++){const k=cae(i),X=130+i*112,h=430,a=-k*(i?1.2:1.5);x.save();x.globalAlpha*=al;x.translate(X-30,YS);x.rotate(a+(1-k)*.035*Math.sin(t*7+i*.8));x.translate(30,-h/2);const r=1+.02*Math.sin(t*7+i*.8);x.scale(r,r);if(k<.75)gl(0,0,62,h,AM,{r:26,glow:.55*(1-k),core:.35,cw:.5,ch:.42});if(k>.25){x.globalAlpha*=cl((k-.25)*2);cristal(0,0,62,h,{r:26});}x.restore()}};
const malaF=(t,k,X0)=>{x.save();x.translate(X0+36,YS);x.rotate(k);x.translate(-36,-265);gl(0,0,78,530,RO,{r:30,glow:.9,core:.8,cw:.5,ch:.42});ico('no',0,-190,56,'#fff',3);x.restore()};
const ini=t=>{suelo(YS);const T0=.62;fichas(t,i=>{const u=t-T0-(7-i)*.12;return u<=0?0:cl(u/.36)**2+(u>.36?-.05*Math.exp(-9*(u-.36))*Math.abs(Math.sin((u-.36)*20)):0)});const u=t-T0+.3;malaF(t,t<T0-.3?-.02+.16*Math.sin(t*14):-1.28*cl(u/.48)**2,1000)};
// camino
const YP=1430,luz=(X,Y,R,on,{n,claro=0,c=AM,dash=0,t=0}={})=>{cristal(X,Y,2*R,2*R,{cl:claro});if(on>0)gl(X,Y,2*R*on,2*R*on,c,{glow:claro?.35:.75,core:.4});if(dash){x.save();x.setLineDash([22,18]);x.lineDashOffset=-t*60;x.lineWidth=8;x.strokeStyle=claro?'rgba(23,22,26,.4)':'rgba(255,90,70,.9)';x.beginPath();x.arc(X,Y,R,0,7);x.stroke();x.restore()}if(n)tx(String(n),X,Y,R*.82,on>.5?'#fff':claro?'rgba(23,22,26,.4)':'rgba(255,255,255,.4)')};
const bolaP=(X,Y,R,rot,sq=0,al=1)=>per(X,Y,R,OR,{rot,al,sx:1+sq,sy:1-sq,glow:.7});
function escena(t){fondo('#000');
 if(t<A+.4){const k=inn(t,A-.25,A+.15);x.save();x.globalAlpha=1-k;ini(t);x.restore()}
 iris(t,A,AM,'#000',540,YP);
 // doce días, doce luces… y dos sin luz
 if(t>A+.18&&t<K+.45){const q=cl((t-A-.3)/(L12-A-.3)),u=1+11*q,i0=Math.floor(u),f=u-i0;let cam=mix(u,12.6,io(t,G13-.1,G13+.35));cam=mix(cam,13.5,io(t,G14,G14+.4));const an=io(t,X14+.02,X14+.5),z=mix(1,.8,an),cc=cam,al=sm(t,A+.18,A+.35)*(1-sm(t,K+.05,K+.35)),sx=i=>540+(i-cc)*262*z,y=YP,ga=i=>-PI/2+(i-7.5)*2*PI/14.6+(t-X14)*.35*an;
  x.save();x.globalAlpha*=al;
  for(let i=1;i<=(an>0?14:15);i++){const lx=540+(i-cc)*262,X=mix(lx,540+Math.cos(ga(i))*425,an),y=mix(YP,1130+Math.sin(ga(i))*425,an);if(X<-160||X>1240)continue;const e=i<=12?cl((u-i)*5+1)*(1-sm(t,X14+.42+(12-i)*.05,X14+.52+(12-i)*.05)):0,p=i<=12?Math.exp(-5*Math.max(0,u-i))*(u>i?1:0):0;const mal=i==13&&t>G13||i==14&&t>G14;const nv=mal&&t<(i==13?G13:G14)+1.2?Math.sin(t*75)*7*Math.exp(-3*(t-(i==13?G13:G14))):0;en(X+nv,y+p*20+20*Math.sin(t*6-i*1.1),mix(1,.72,an),0,()=>luz(0,0,112,e,{n:i,dash:mal?1:0,t}));if(i==13&&t>w[16])en(X,y,mix(1,.72,an)*spr(t,w[16]-.05,12,8),0,()=>ico('no',0,0,190,'#ff5a45',2.6));if(i==14&&t>X14)en(X,y,mix(1,.72,an)*spr(t,X14,12,8),0,()=>ico('no',0,0,190,'#ff5a45',2.6))}
  const h=q<1?Math.sin(PI*f)*165:0,enc=t>w[17]&&t<G14?.1*Math.sin(PI*cl((t-w[17])/.7)):0,ca=sm(t,X14+.1,X14+.5);bolaP(mix(sx(q<1?u:12)+(q<1?0:16*Math.sin(t*4)),540,an),mix(y-194-h-(q<1?0:46*Math.abs(Math.sin(t*5.5))-20*Math.sin(t*6-13.2)),1130+16*Math.sin(t*7),an),mix(82,150,an),q<1?q*8*PI:.22*Math.sin(t*4)-an*.5,(q<1?-.08*Math.sin(PI*f):enc),1);
  if(t>w[23]-.1&&an<1){const b=spr(t,w[23]-.1,11,8);en(sx(12)+250,y-430,b*(1-an),.03*Math.sin(t*6),()=>{boca(420,190,'#fff');tx('total…',0,0,104,INK)})}
  if(t<G14)dots(String(Math.min(12,i0)),540,820,230*(1+(q<1?.1*(1-f):.03*Math.sin(t*5))),sm(t,A+.25,A+.4)*(1-sm(t,G14-.25,G14)),t>G13?'#8b8b96':'#fff');x.restore()}
 // ¿cuál se rompió? el foco va y viene
 if(t>K+.05&&t<J+.3){const e=spr(t,K+.05,9,7),q=cl((t-K)/(w[35]-K)),a=Math.sin(1.2+18*q*q+t*.6),fx=t<w[35]-.05?540+a*245:t<SI-.12?295:mix(295,785,io(t,SI-.18,SI+.05)),ti=t>SI?Math.sin(t*60)*12*Math.exp(-4*(t-SI)):0;
  x.save();const g=x.createRadialGradient(fx,1130,60,fx,1130,330);g.addColorStop(0,'rgba(255,240,190,.55)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.beginPath();x.ellipse(fx,1130,330,330,0,0,7);x.fill();const h=x.createLinearGradient(0,700,0,1130);h.addColorStop(0,'rgba(255,240,190,.02)');h.addColorStop(1,'rgba(255,240,190,.26)');x.fillStyle=h;x.beginPath();x.moveTo(fx-30,700);x.lineTo(fx+30,700);x.lineTo(fx+260,1130);x.lineTo(fx-260,1130);x.fill();x.restore();
  [[13,295],[14,785]].forEach(([n,X],i)=>{const cer=cl(1-Math.abs(fx-X)/330),R=205*(1+.1*cer)*e;let c=['#6a6a74','#26262c'],on=cer;if(!i&&t>NO)c=VE;if(i&&t>SI)c=RO;const p=!i&&t>NO?sm(t,NO,NO+.2):i&&t>SI?1:0;en(X+(i?ti:0),1130+12*Math.sin(t*4+i*2),i&&t>SI?1.08+.12*Math.exp(-5*(t-SI)):!i&&t>NO?mix(1,.86,sm(t,NO,NO+.4)):1,0,()=>{gl(0,0,2*R,2*R,c,{glow:p?.8:.2+.3*cer});tx(String(n),0,0,190*e,'#fff',{al:p?1:.45+.55*cer});if(i&&t>SI){x.lineWidth=11;x.strokeStyle='#fff';x.lineJoin='round';x.beginPath();const k=io(t,SI,SI+.25),P=[[-60,-215],[-20,-130],[-75,-60],[10,20],[-40,100],[35,215]];P.slice(0,1+Math.ceil(5*k)).forEach(([a,b],j)=>x[j?'lineTo':'moveTo'](a+90,b));x.stroke()}})});onda(t,NO,295,1130,210,520,VE[0]);onda(t,SI,785,1130,210,800,RO[0]);chispas(t,SI,785,1130,220,[RO[0],AM[0]],18)}
 iris(t,J,VE,'#efece6',540,YP);
 // un hueco se salta, dos ya cuestan
 if(t>J+.18&&t<H1+.35){const m=io(t,D2,D2+.4),pos=[[-60,1],[250,1],[540,0],[830,1],[1140,1]],e=spr(t,J+.18,9,7);x.save();x.globalAlpha*=sm(t,J+.18,J+.35);
  const s1=J+.5,s2=w[43]+.12,k=cl((t-s1)/(s2-s1)),c1=D2+.42,c2=w[46]+.2,k2=cl((t-c1)/(c2-c1));
  const XX=i=>[140,410,670,940][i];
  if(m<1)pos.forEach(([X,on],i)=>{const q=i==2?0:on;en(X-m*690,YP+18*Math.sin(t*6-i*1.1)+(i==3?22*Math.exp(-5*Math.max(0,t-s2))*(t>s2?1:0):0),e,0,()=>luz(0,0,125,q,{claro:1,c:VE,dash:!q,t}))});
  if(m>0)[1,0,0,1].forEach((on,i)=>en(XX(i)+(1-m)*830,YP+18*Math.sin(t*6-i*1.1),1,0,()=>luz(0,0,118,on,{claro:1,c:i==3?['#b9b9c0','#8b8b96']:VE,dash:!on,t})));
  if(t<D2+.1)bolaP(mix(250,830,io(k*.8+.1,.0,1)*0+k),YP-205-430*Math.sin(PI*k)-(k>=1||k<=0?50*Math.abs(Math.sin((t-s2)*8)):0),85,k*PI*2,k>0&&k<1?-.1*Math.cos(PI*k*2)*.5:.06*Math.sin(t*9),1-m);
  if(m>0){const X=mix(140,700,k2),Y=k2<1?YP-200-330*Math.sin(PI*k2*.78):0;const c=t-c2,yy=k2<1?Y:YP-200-330*Math.sin(PI*.78)+260*c+2600*c*c;bolaP(k2<1?X:700+c*120,yy,85,k2*5+cl(c)*8,0,m);if(c>0&&c<.7)tx('¡ay!',820,980-c*120,110,RO[1],{al:1-c/.7})}
  x.restore()}
 iris(t,H1,RO,'#000',540,YP-270);
 // ¿y si se tapara solo?
 if(t>H1+.18&&t<S+.35){const e=spr(t,H1+.18,9,7),q=sm(t,w[50],w[53]+.55),R=250*e*(1+.03*Math.sin(t*7));en(-20,1160,e,0,()=>luz(0,0,200,1,{}));en(1100,1160,e,0,()=>luz(0,0,200,1,{}));x.save();x.translate(540,1160);x.setLineDash([34,28]);x.lineDashOffset=-t*130;x.lineWidth=13;x.strokeStyle=q>.05?'#8fdcff':'#ff5a45';x.beginPath();x.arc(0,0,R,0,7);x.stroke();x.restore();for(let i=0;i<46;i++){const a=hs(i)*2*PI+t*(1.2+hs(i+9)),r=mix(620,30+190*hs(i+5),sm(q,hs(i+2)*.4,.6+hs(i+2)*.4));x.globalAlpha=.35+.6*q;x.fillStyle=i%3?'#8fdcff':'#fff';x.beginPath();x.arc(540+Math.cos(a)*r,1160+Math.sin(a)*r,(7+11*hs(i+7))*e,0,7);x.fill()}x.globalAlpha=1;hielo(540,1160,300*q,.5*Math.sin(t*2),.28*q)}
 iris(t,S,AZ,'#efece6',540,1160);
 // siete días seguidos → un comodín
 if(t>S+.15&&t<F+.35){const k=io(t,CU,CU+.45),paso=(w[57]+.35-S-.35)/7;for(let i=0;i<7;i++){const a=S+.35+i*paso,on=io(t,a,a+.16),X0=540+[-1,0,1,-1.5,-.5,.5,1.5][i]*258,Y0=i<3?990:1290,th=k*4;if(k>=1)continue;const dx=X0-540,dy=Y0-1140;en(540+(dx*Math.cos(th)-dy*Math.sin(th))*(1-k),1140+(dx*Math.sin(th)+dy*Math.cos(th))*(1-k),mix(1,.5,k)*(1+.14*Math.sin(PI*cl((t-a)/.3))),0,()=>{luz(0,8*Math.sin(t*5+i),116,on,{claro:1,c:VE});if(on<.5)tx('LMXJVSD'[i],0,8*Math.sin(t*5+i),92,'rgba(23,22,26,.45)');else ico('ok',0,8*Math.sin(t*5+i),124,'#fff',2.4)});onda(t,a,X0,Y0,116,240,VE[0],.4)}
  if(k>.6){const e=spr(t,CU+.32,9,6);hielo(540,1140+34*Math.sin(t*6),470*e*(1+.03*Math.sin(t*9)),.17*Math.sin(t*5)+(1-e)*2);onda(t,CU+.32,540,1140,240,900,AZ[0]);chispas(t,CU+.36,540,1140,270,['#8fdcff',AZ[1]],22)}}
 iris(t,F,AZ,'#000',540,1140);
 // fallas un día y el hielo tapa el hueco; la racha sigue
 if(t>F+.15&&t<O+.35){const dx=290,q=t<RS1?0:cl((t-RS1)/(O+.25-RS1)),p=mix(-1.2,0,io(t,F+.2,F+.75)),v=t<RS1?0:q*5.2,u=t<RS1?p:v,cam=Math.max(0,v-.6)*1,sx=i=>400+(i-cam)*dx,cai=t-(GA-.32),yh=cai<.32?mix(740,YP,cl(cai/.32)**2):YP-Math.abs(Math.sin((cai-.32)*16))*50*Math.exp(-7*(cai-.32)),al=sm(t,F+.15,F+.35)*(1-sm(t,O+.05,O+.3));x.save();x.globalAlpha*=al;
  for(let i=-3;i<=7;i++){const X=sx(i);if(X<-170||X>1250)continue;if(i==1){if(cai<.32)luz(X,YP,122,0,{dash:1,t})}else luz(X,YP+16*Math.sin(t*6-i*1.1),122,i<=0?1:cl((v-i)*6+1),{})}
  if(cai<0){const e=out(t,F+.2,F+.6);hielo(sx(1),mix(200,740,e)+14*Math.sin(t*6),205*e,.12*Math.sin(t*4),1)}else{hielo(sx(1),yh,262,0);onda(t,GA,sx(1),YP,130,520,'#8fdcff');chispas(t,GA,sx(1),YP,140,['#8fdcff','#fff'],18)}
  const f=u-Math.floor(u),hop=t<RS1&&p>=0?48*Math.abs(Math.sin((t-F)*6)):Math.sin(PI*f)*130;bolaP(sx(u),YP-(122+82)-hop,82,u*4,p>=0&&t<RS1?.05*Math.sin(t*10):0);x.restore()}
 // lo dejó todo… y las fichas se levantan
 if(t>O){const v=cl((t-(Z-1.35))/1.3),e=sm(t,O+.12,O+.4),sit=t<Z-1.4;x.save();x.globalAlpha*=e;suelo(YS,.4+.6*v);fichas(t-Z,i=>{const u=cl((v*1.35-i*.1)/.42);return 1-(1-(1-u)**3)},1);const s=spr(t,O+.1,9,7),sal=io(t,Z-1.3,Z-.75);if(sal<1){const X=mix(620,1300,sal);bolaP(X,YS-300-85*0-Math.sin(PI*sal)*230+6*Math.sin(t*3),130*s,-.7*(1-sal)+sal*7+.16*Math.sin(t*4.5)*(1-sal),.07*Math.sin(t*5));if(t>w[75]-.1){const b=spr(t,w[75]-.1,10,7)*(1-sal);en(X+20,YS-560,b,.05*Math.sin(t*5),()=>{boca(300,170,'#fff');tx('uf…',0,0,96,INK)})}}
  const mk=out(t,Z-.5,Z);if(mk>0)malaF(t,-.02,mix(1400,1000,mk));x.restore()}
 txt(t)}
ev('zumb',.05,.6,.3);for(let i=0;i<8;i++)ev('madera',.62+i*.12+.08,1.2-i*.07,.8);ev('boom',.7,.9,.6);ev('boom',1.75,.7,.7);ev('whoosh',A-.05,1.1,.5);
for(let i=0;i<12;i++)ev('tintin',A+.3+i*(L12-A-.3)/11,.8+i*.08,.45);ev('bzz',w[16]-.05,.7,.6);ev('boom',G13,.8,.4);ev('pop',w[17],.8,.4);ev('whoosh',G14,.9,.4);ev('zumb',G14+.4,.7,.3);ev('pop',w[23]-.1,.7,.6);ev('bzz',X14,.5,.7);for(let i=0;i<12;i++)ev('clic',X14+.45+i*.05,1.2-i*.06,.5);ev('boom',X14+.8,.6,.7);
ev('whoosh',K,.8,.5);for(let i=0;i<14;i++)ev('tic',K+.3+(w[35]-K-.4)*(1-(1-i/14)**.6),1+i*.05,.45);ev('zumb',w[34]+.6,.8,.3);ev('acorde',NO,1,.4);ev('whoosh',SI-.2,1.2,.4);ev('crujido2',SI-.1,1.2,.5);ev('boom',SI,1.2,.95);
ev('whoosh',J,1,.5);ev('whoosh',J+.5,1.3,.5);ev('rebote',w[43]+.12,1.2,.8);ev('acorde',w[43]+.15,1.1,.35);ev('whoosh',D2,.9,.4);ev('whoosh',D2+.45,1,.5);ev('bzz',w[46]+.2,.6,.4);ev('whoosh',w[46]+.3,.6,.7);ev('boom',w[46]+.7,.7,.6);
ev('whoosh',H1,.8,.5);for(let i=0;i<9;i++)ev('tintin',w[50]+i*.11,1.2+i*.08,.3);ev('whoosh',S,1.1,.5);{const p=(w[57]+.35-S-.35)/7;for(let i=0;i<7;i++)ev('clic',S+.38+i*p,.9+i*.09,.7),ev('tintin',S+.4+i*p,.9+i*.1,.3)}ev('whoosh',CU,1.3,.6);ev('acorde',CU+.35,1.3,.6);ev('boom',CU+.35,1.2,.6);
ev('whoosh',F,.9,.5);for(let i=0;i<2;i++)ev('madera',F+.4+i*.3,.9,.4);ev('whoosh',GA-.35,1.3,.6);ev('boom',GA,1.3,.9);ev('tintin',GA+.03,1.6,.6);ev('tintin',GA+.15,1.9,.4);for(let i=0;i<5;i++)ev('tintin',RS1+.2+i*(O-RS1)/5,1+i*.12,.45);
ev('whoosh',O,.7,.5);ev('zumb',O+.5,.5,.25);ev('pop',w[75]-.1,.6,.5);ev('whoosh',Z-1.3,1.1,.4);for(let i=0;i<8;i++)ev('madera',Z-1.1+i*.1,.8+i*.08,.55);ev('whoosh',Z-.5,.8,.4);
await pon(escena,{rap:[A,K,J,H1,S,CU,F,O]});

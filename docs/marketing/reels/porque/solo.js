// «¿Por qué tu dinero se va solo?»: una moneda que se escapa → cuatro botones que se la tragan → al mes 52, al año 624 → apaga uno y vuelve
import {W,H,PI,INK,cl,mix,sm,io,out,inn,spr,hs,OR,TE,MO,VE,LI,RS,AZ,AM,x,ico,rr,gl,cristal,tx,pil,dots,guion,ev,fondo,iris,w as V,pon} from './botones.js';
import {RO,per,en,onda,chispas,mon} from './piezas.js';
const w=V.w,A=w[7]-.15,B=w[12]-.15,C=w[17]-.17,ST=[w[19],w[23],w[27],w[31]].map(a=>a-.17),PR=[w[22],w[26],w[30],w[34]].map(a=>a-.05),L=w[35]-.17,T1=w[39]-.05,T2=w[41]+.1,NN=w[42]-.1,N=w[45]-.17,AN=w[48]-.05,R=w[51]-.17,Q=w[54]-.1,E=w[60]-.05,AP=w[61]-.02,O=w[62]-.17,Z=V.fin+.1;
const txt=guion('¿Por qué *tu|*dinero se va *solo?/{c}Hoy no has|comprado *nada./{c}Y aun así,|*has *pagado./¿A *quién?/{c}A la|*música, once./A las|*series, trece./{c}A la|*nube, tres./Y al *gimnasio,|veinticinco./{c}¿Es *mucho?/{c}Al *mes,|cincuenta y dos./{c}*Ni *lo *notas./¿Y *al *año?/*Seiscientos|*veinticuatro|*euros./{c}Ahora míralos|*juntos./{c}¿Cuál llevas un mes|*sin *usar?/{c}*Ese./{c}*Apágalo./{y360}{s112}Envíaselo a quien|paga un *gimnasio|*que *no *pisa.',w);
const G=[[MO,'nota','Música','11 € al mes',11],[RS,'tele','Series','13 € al mes',13],[AZ,'nube','Nube','3 € al mes',3],[OR,'gym','Gimnasio','25 € al mes',25]];
const pista=(Y,al=1,claro=0)=>{x.fillStyle=claro?`rgba(60,40,20,${.3*al})`:`rgba(255,255,255,${.25*al})`;x.fillRect(0,Y-2,W,4)};
const YF=1420,ini=t=>{pista(YF);const g=t<.45?-70*Math.sin(PI/2*cl(t/.45)):-70+1500*cl((t-.45)/1.85)**2.1,X=540+g,vel=cl((t-.6)/1.2);for(let i=0;i<8;i++){const q=vel*(120+120*hs(i));if(q>8){x.globalAlpha=.5*vel;x.fillStyle='#ffc24a';rr(X-300-q-60*hs(i+4)-i*14,YF-60-i*62,q,8,9);x.fill();x.globalAlpha=1}}mon(X,YF-262-6*Math.abs(Math.sin(t*8))*(t<.5?1:0),260,g/260)};
const precio=(n,Y,h,al,col='#fff')=>{const s=String(n),wi=(s.length*6.5-1.5)*h/7,g=h*.2,ew=h*.62;dots(s,540-(ew+g)/2,Y,h,al,col);tx('€',540+(wi+g)/2,Y,h*1.02,col,{al})};
// interruptor
const inte=(X,Y,s,k)=>en(X,Y,s,0,()=>{rr(0,0,340,170,99);x.fillStyle='#c9c9cf';x.fill();x.save();x.globalAlpha*=1-k;gl(0,0,340,170,VE,{core:0,glow:.4});x.restore();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=24;x.shadowOffsetY=8;x.fillStyle='#fff';x.beginPath();x.arc(mix(85,-85,k),0,72,0,7);x.fill()});
function escena(t){fondo('#000');
 if(t<A+.35)ini(t);
 iris(t,A,AM,'#efece6',900,1150);
 // hoy no has comprado nada: cartera cerrada, cero euros. Y la moneda sale sola
 if(t>A+.15&&t<C+.35){const e=spr(t,A+.15,9,7),ap=t>B?spr(t,w[15]-.1,9,6):0,ti=t>B&&t<w[15]?Math.sin(t*60)*9*sm(t,B,w[15]):0,s=t-w[15]+.05;
  if(s>0){const X=540+s*330,Y=960-900*s+1150*s*s+0;const u=cl(s/1.05);if(u<1){x.save();x.beginPath();x.rect(0,0,W,s<.2?1010:H);x.clip();mon(540+u*700,1000-190*Math.sin(PI*u*.92),125,u*8);x.restore()}}
  en(540+ti,1180+8*Math.sin(t*5),e*(1+.1*(ap>0?Math.exp(-5*(t-w[15]+.1))*Math.sin((t-w[15]+.1)*18):0)),.02*Math.sin(t*4),()=>{gl(0,0,560,470,VE,{r:120,glow:.4,cw:.6,ch:.6});ico('wal',0,0,300,'#fff',1.6)});
  const n=t<w[15]?0:1;precio(n?52:0,1600,170*(1+.06*Math.sin(t*6)),sm(t,A+.3,A+.5)*(1-n)*1,INK);if(n)tx('¿y esto?',540,1600,140*spr(t,w[15]+.05,10,7),'#c2410c')}
 iris(t,C,VE,'#000',540,1150);
 // ¿a quién? rebota entre cuatro botones apagados
 if(t>C+.15&&t<ST[0]+.35){const e=i=>spr(t,C+.15+i*.05,10,7),P=[[290,870],[790,870],[290,1400],[790,1400]],q=(t-C-.15)/.24,i=Math.floor(q),f=q-i,or=[0,3,1,2,0,3,1,2],a=P[or[i%8]]||P[0],b=P[or[(i+1)%8]]||P[0];P.forEach(([X,Y],j)=>{const g=or[i%8]==j?Math.exp(-6*f):0;en(X+g*14*Math.sin(t*50),Y+8*Math.sin(t*5+j),e(j)*(1+.1*g),0,()=>{cristal(0,0,400,400);if(g>.02)gl(0,0,400,400,G[j][0],{al:g,glow:.6});dots('?',0,0,190,.35+.65*g)})});mon(mix(a[0],b[0],f),mix(a[1],b[1],f)-90*Math.sin(PI*f),88,t*9)}
 // cada botón se traga lo suyo
 ST.forEach((s,k)=>{iris(t,s,G[k][0],k%2?'#000':'#efece6',540,1060);const z=k<3?ST[k+1]:L;if(t<s+.15||t>z+.35)return;const cla=!(k%2),p=PR[k],e=spr(t,s+.15,9,7),u=cl((t-s-.2)/(p-s-.2)),on=io(t,p-.02,p+.16),b=t>p?Math.exp(-5*(t-p))*Math.sin((t-p)*20):0,ab=.1*sm(u,.6,1)*(t<p?1:0),n=G[k][4],cu=Math.round(n*sm(t,p,p+.3));
  en(540,1060+10*Math.sin(t*5),e,0,()=>{x.scale(1+ab+.16*b,1+ab-.16*b);cristal(0,0,580,580,{cl:cla});if(on>0)gl(0,0,580*on,580*on,G[k][0],{glow:.8});ico(G[k][1],0,0,310,on>.5?'#fff':cla?'rgba(23,22,26,.4)':'rgba(255,255,255,.4)',1.6)});
  if(u<1){const kk=k%2?-1:1;mon(540-kk*760*(1-u),1060-215*Math.sin(PI*u),mix(130,60,sm(u,.7,1)),kk*u*9,{al:1-sm(u,.92,1)})}
  onda(t,p,540,1060,290,860,G[k][0][0]);chispas(t,p,540,1060,300,[AM[0],G[k][0][0]],16);if(t>p)precio(cu,1580,250*(1+.12*Math.exp(-6*(t-p))),1,cla?INK:'#fff')});
 iris(t,L,OR,'#efece6',540,1060);
 // al mes
 if(t>L+.12&&t<N+.35){const ni=sm(t,NN,NN+.35);G.forEach((g,i)=>{const e=spr(t,L+.15+i*.07,10,7),s0=T1+i*(T2-T1)/4,p=Math.sin(PI*cl((t-s0)/.3));pil(mix(i%2?1500:-420,540,e)+(ni?Math.sin(t*9+i)*0:0),760+i*190+6*Math.sin(t*5+i),.74*(1+.06*p)*(1-.1*ni),g[0],g[1],g[2],g[3],{cl:1,hecho:io(t,s0,s0+.22),al:1-.72*ni})});let q=0;G.forEach((g,i)=>{if(t>T1+i*(T2-T1)/4+.05)q+=g[4]});if(t>w[38]-.05){precio(q,1600,210*(1+.05*Math.sin(t*6))*mix(1,.55,ni),spr(t,w[38]-.05,10,8)*mix(1,.5,ni),INK)}}
 iris(t,N,MO,'#000',540,1130);
 // ¿y al año? doce meses, uno detrás de otro
 if(t>N+.15&&t<R+.35){const m=11.99*cl((t-w[47]-.05)/(AN-w[47]-.12))**1.5,done=t>AN,e=spr(t,N+.15,9,7),b=done?Math.exp(-4*(t-AN)):0,n=done?624:Math.max(1,Math.ceil(m))*52*(t>w[47]?1:0)||52,g=done?1+.16*b*Math.cos((t-AN)*16):1;
  if(done)for(let i=0;i<30;i++){const u=t-AN-hs(i)*.9;if(u<0)continue;const Y=-120+1300*u*(.7+.5*hs(i+2));if(Y<2100)mon(60+960*hs(i+7),Y,34+34*hs(i+3),0,{gi:t*7+i,glow:0,al:(Math.hypot(60+960*hs(i+7)-540,Y-1215)>490?.9:.22)*sm(Y,650,780)})}
  for(let i=0;i<12;i++){const a=-PI/2+i*PI/6+(done?(t-AN)*.5:0),o=done?1:cl(m-i),r=430*e*(done?1+.09*b:1),z=112*(1+.35*Math.sin(PI*cl((m-i)/1.3)));en(540+Math.cos(a)*r,1215+Math.sin(a)*r,e,0,()=>{cristal(0,0,z,z);if(o>0)gl(0,0,z*o,z*o,AM,{glow:.5,core:.5});tx('EFMAMJJASOND'[i],0,0,52,o>.5?'#fff':'rgba(255,255,255,.5)')})}
  en(540,1215,g*e*(done?1:1+.05*Math.sin(t*20)*sm(t,w[47],AN)),0,()=>{x.translate(-540,-1215);precio(n,1215,done?208:165,1,done?'#ffc24a':'#fff');x.translate(540,1215)});
  if(done){onda(t,AN,540,1215,300,1000,AM[0]);}}
 iris(t,R,AM,'#efece6',540,1180);
 // míralos juntos: ¿cuál sobra?
 if(t>R+.15&&t<O+.35){const P=[[290,870],[790,870],[290,1390],[790,1390]],f=io(t,E,E+.45),off=io(t,AP,AP+.3);const q=cl((t-Q)/(E-Q)),pa=Math.floor(15*(1-(1-q)**1.9)),se=t<Q?-1:t<E-.12?[0,1,3,2][pa%4]:3;
  G.forEach((g,i)=>{const[X,Y]=P[i],e=spr(t,R+.15+i*.06,10,7),l=i==3,al=l?1:1-f,s=l?mix(1,1.32,f):1,S=se==i&&t<E?1:0;if(al<=0)return;en(mix(X,540,l?f:0),mix(Y,1010,l?f:0)+9*Math.sin(t*5+i*1.4),e*s*(1+.08*S),.03*Math.sin(t*4+i),()=>{cristal(0,0,420,420,{cl:1});const o=l?1-off:1;if(o>0)gl(0,0,420*o,420*o,g[0],{glow:.45});ico(g[1],0,-30,200,o>.5?'#fff':'rgba(23,22,26,.35)',1.7);tx(g[4]+' €',0,118,74,o>.5?'#fff':'rgba(23,22,26,.45)');if(S){x.lineWidth=20;x.strokeStyle='#ffb52e';x.beginPath();x.arc(0,0,236,0,7);x.stroke()}},al)});
  if(f>0&&t<AP+.2)onda(t,E,540,1010,280,820,OR[0]);
  if(f>0){inte(540,1450,spr(t,E+.12,10,7)*(1-.0*off)*(1+.06*Math.sin(PI*cl((t-AP)/.3))),off);if(t<AP){const d=io(t,E+.35,AP);ico('user',0,0,1,'#000');x.save();x.globalAlpha*=sm(t,E+.3,E+.5);x.fillStyle='rgba(23,22,26,.28)';x.beginPath();x.arc(mix(860,625,d),mix(1640,1450,d),62*(1-.2*d),0,7);x.fill();x.restore()}}
  if(off>0){const u=cl((t-AP-.12)/.75);mon(540,mix(1010,1130,u)-420*Math.sin(PI*u)*.5-60*u,mix(60,205,out(u,0,1)),u*2*PI,{gi:0,al:sm(u,0,.12)});chispas(t,AP+.1,540,1010,240,[AM[0],OR[0]],20);tx('date de baja tú, hoy',540,1660,78,INK,{al:sm(t,AP+.3,AP+.5)});onda(t,AP+.1,540,1010,240,900,AM[0])}}
 iris(t,O,OR,'#000',540,1010);
 // paga un gimnasio que no pisa → y otra vez la moneda quieta
 if(t>O+.15){const v=io(t,Z-.6,Z-.05),e=spr(t,O+.15,9,7);if(v<1){x.save();x.globalAlpha*=1-sm(v,.2,.8);const g=n=>((t-O-.4)/.5-n);en(790+300*v,960,e,0,()=>{const m=cl(1-Math.abs(((t-O-.4)/.5)%1-.05)*5);x.scale(1+.09*m,1-.07*m);gl(0,0,440,440,OR,{glow:.8});ico('gym',0,0,240)});per(270-400*v,1410+6*Math.sin(t*3),165*e,TE,{rot:-1.35+.05*Math.sin(t*3),glow:.5});tx('z',mix(330,430,(t*.7)%1),1230-120*((t*.7)%1),150,'#fff',{al:Math.sin(PI*((t*.7)%1))*.9});for(let n=0;n<6;n++){const u=g(n);if(u<=0||u>=1.02)continue;mon(mix(330,790,u),mix(1330,960,u)-300*Math.sin(PI*u),mix(70,40,sm(u,.7,1)),u*7,{glow:.3,al:1-sm(u,.93,1.02)})}x.restore()}
  if(v>0){pista(YF,v);mon(540,mix(700,YF-262,v),mix(20,260,v),-(1-v)*6,{al:sm(v,0,.3)})}}
 txt(t)}
ev('madera',.02,.8,.4);ev('zumb',.4,.8,.3);ev('whoosh',.8,.8,.6);ev('whoosh',1.5,1.2,.7);for(let i=0;i<10;i++)ev('tic',.5+1.5*(i/10)**.7,1+i*.06,.35);ev('whoosh',A,1,.4);ev('madera',A+.3,.8,.6);ev('tic',w[10],1,.4);ev('bzz',w[12],1,.25);ev('pop',w[15]-.05,1,.7);ev('moneda',w[15]+.02,1,.9);ev('moneda',w[15]+.6,1.2,.5);
ev('whoosh',C,.9,.4);for(let i=0;i<5;i++)ev('moneda',C+.2+i*.24,1+i*.08,.55);ST.forEach((s,k)=>{ev('whoosh',s,1+k*.08,.5);ev('whoosh',PR[k]-.5,1.3,.35);ev('pop',PR[k]-.02,.6+k*.08,.8);ev('moneda',PR[k]+.04,1+k*.1,.9);ev('boom',PR[k],1.1-k*.05,.5)});
ev('whoosh',L,.9,.5);for(let i=0;i<4;i++){ev('pop',L+.2+i*.07,.8+i*.1,.4);ev('clic',T1+i*(T2-T1)/4,1+i*.1,.6);ev('moneda',T1+.03+i*(T2-T1)/4,1+i*.1,.5)}ev('whoosh',NN,1.4,.25);ev('whoosh',N,.7,.6);for(let i=0;i<12;i++)ev('clic',w[47]+.05+(AN-w[47]-.12)*(i/12)**(1/1.5),.8+i*.07,.6);ev('zumb',AN-.6,1,.3);ev('boom',AN,.9,1);ev('acorde',AN+.05,.9,.5);for(let i=0;i<14;i++)ev('moneda',AN+.15+i*.14,.9+hs(i)*.5,.4);
ev('whoosh',R,1,.5);for(let i=0;i<4;i++)ev('pop',R+.2+i*.06,.8+i*.1,.45);for(let i=0;i<15;i++)ev('tic',Q+(E-Q)*(1-(1-i/15)**(1/1.9)),1.1,.5);ev('boom',E,1,.8);ev('clic',AP,.7,.9);ev('zumb',AP+.02,.5,.4);ev('moneda',AP+.15,1,.9);ev('acorde',AP+.25,1.2,.6);ev('moneda',AP+.8,.9,.5);
ev('whoosh',O,.8,.5);for(let i=0;i<4;i++){const a=O+.9+i*.5;if(a<Z-.4){ev('pop',a-.02,.6,.5);ev('moneda',a,1.1,.5)}}ev('whoosh',Z-.6,1.1,.5);ev('madera',Z-.06,.8,.7);
await pon(escena,{rap:[1.2,A,C,...ST,L,N,R,E,O]});

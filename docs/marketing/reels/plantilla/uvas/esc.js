const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),$=i=>document.getElementById(i),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5453;return s-Math.floor(s)};
const EV=[],ev=(...a)=>EV.push(a),M=window.TM0,X=window.X,C0=M.c0,F=M.DUR;
const hit=(t,t0,d=.08)=>{const k=cl((t-t0)/d),u=t-t0-d;return{v:t>=t0,k,s:k<1?1+1.6*(1-k*k):1,i:k<1?0:Math.exp(-u*11)*Math.cos(u*36)}};
const ent=(t,t0,d=.35)=>{const k=cl((t-t0)/d);return 1-Math.pow(1-k,3)};
const SUB=[[-1,M.a12-.04,'Esta noche vas a <b>mentir</b>'],[M.a12-.03,M.dec-.3,'A las doce, con las <b>campanadas</b>,'],[M.dec-.28,M.este-.08,'vas a <b>decir</b>:'],[M.este-.05,M.yf-.1,''],[M.yf-.03,M.no-.15,'Y en febrero, ya <b>nada</b>'],[M.no-.03,M.te-.05,'No te falta <b>voluntad</b>'],[M.te-.03,M.esta-.15,'Te sobran <b>propósitos</b>'],[M.esta-.03,M.los-.12,'Esta noche, elige <b>solo dos</b>'],[M.los-.03,M.cada-.08,'Los escribes en <b>esta hoja</b>'],[M.cada-.03,M.es-.15,'Cada día que cumples, lo <b>marcas</b>'],[M.es-.03,M.man-.36,'Es <b>gratis</b>,'],[M.man-.33,M.para-.1,'pero mañana la <b>quito</b>'],[M.para-.03,M.escr-.05,'Para tenerla,'],[M.escr-.03,C0-.35,'escríbeme <b>esta palabra</b>'],[M.yte-.05,M.ysi-.1,'y <b>te la mando</b>'],[M.ysi-.03,M.dia-.06,'Y <b>sígueme</b>:'],[M.dia-.03,M.preg-.06,'El <b>día 10</b>'],[M.preg-.03,M.env-.15,'te pregunto <b>si sigues</b>'],[M.env-.03,M.noc-.08,'Envíaselo a quien'],[M.noc-.05,99,'esta noche diga <b>«este año, sí»</b>']];
const DX=d=>464+(d-1)*44.43,FY=k=>352+k*71.5;
const pon=(p,x,y,h,c='')=>{const e=document.createElement('s');e.style.left=x+'px';e.style.top=y+'px';e.textContent=h;e.className=c;$(p).append(e);return e};
const E1=[pon('n1',150,322,'Leer'),pon('n1',150,394,'Andar')],TE=[[M.los+.35,M.los+.8],[M.hoja+.02,M.hoja+.45]],X1=[],FAL=[[9,20,27],[6,17,24]];pon('n1',96,164,'Enero','m');pon('n1',544,168,'27');
const XA=M.cada+.1,XB=XA+1.75;for(let d=1;d<=31;d++)for(let k=0;k<2;k++)if(!FAL[k].includes(d))X1.push({e:pon('n1',DX(d)-11,FY(k)-36,'x'),t:d<=11?XA+(d-1)*.15+k*.05:XB+(d-12)*.034+k*.015});
const T1=[pon('n1',1836,322,'28'),pon('n1',1836,394,'28')];
const L=10,LT=i=>M.no-.05+i*.27,HO=M.los-.1,GO=M.es-.12,QU=M.quito-.05,CA=M.para-.05,PU=M.uv2+.6,SG=M.sig-.12,FB=M.sig+.5,CL=M.diez-.05,MV=M.env-.12;
// sonidos
ev('tic',.05,1,.9);ev('tic',.5,1.2,.7);ev('boom',M.men+.05,1,1);ev('madera',M.men+.05,.8,.8);const CP=i=>M.a12+.05+i*.2;for(let i=0;i<12;i++){ev('pop',CP(i)+.05,.8+i*.03,.55);if(i%3==0)ev('tintin',CP(i),.55,.8)}
ev('whoosh',M.este-.35,1,.6);ev('boom',M.este+.04,1.1,.7);ev('madera',M.este+.04,1,.7);ev('whoosh',M.nada,1.5,.8);ev('madera',M.nada+.22,.8,.7);ev('whoosh',M.no-.25,1,.6);for(let i=0;i<L;i++)ev('tiza',LT(i),1+i*.04,.55);
ev('tiza',M.eli+.1,.9,.7);ev('tintin',M.dos,1.1,.6);ev('tintin',M.dos+.14,1.3,.6);ev('papel',HO,1,.9);TE.forEach(([a])=>{ev('tiza',a,1,.8);ev('tiza',a+.2,1.1,.7)});X1.forEach((x,i)=>{if(x.t<XB)ev('pop',x.t,1.1+i*.015,.3);else if(i%4==0)ev('pop',x.t,1.4+i*.01,.18)});ev('tintin',XB+.75,1.2,.5);
ev('whoosh',GO,1,.6);ev('pop',M.grat,.8,.9);ev('tintin',M.grat+.03,1.2,.6);ev('whoosh',QU,.8,.8);ev('pop',CA+.05,.9,.6);ev('boom',C0+.05,.9,1);ev('madera',C0+.05,.8,.8);ev('acorde',C0+.08,1,1);ev('brillo',C0+.1,1,.6);ev('pop',PU,1.2,.9);ev('tintin',PU+.05,1.1,.5);
ev('whoosh',SG,1,.6);ev('pop',FB,1,.9);ev('tintin',FB+.04,1.2,.6);ev('boom',CL+.05,1.1,.7);ev('madera',CL+.05,.9,.7);ev('tiza',M.sigues-.1,1,.8);ev('whoosh',MV,1,.6);ev('pop',MV+.35,1,.7);if(window.RED=='ig'){ev('pop',M.com2-.3,1.1,.6);ev('pop',30.25,1.1,.8)}ev('pop',(window.RED=='ig'?31.1:M.noc+.35)+0,.9,.9);ev('tintin',(window.RED=='ig'?31.1:M.noc+.35)+0.03,1.2,.6);ev('whoosh',(window.RED=='ig'?31.1:M.noc+.35)+0.05,1.2,.5);ev('pop',M.este2,1.1,.7);
for(let s=1;s<C0-1;s++)ev('tic',C0-s,s%2?1:1.25,s<6?.6:.22);EV.forEach(e=>e[1]=+Math.max(.02,e[1]).toFixed(3));
const sube=(e,o,x,y,r=0,s=1)=>{e.style.opacity=o;e.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+r+'deg) scale('+s+')'};
const ver=(e,o,cx,cy,s,py=800,r=0)=>{e.style.opacity=o;e.style.transform='translate(540px,'+py+'px) rotate('+r+'deg) scale('+s+') translate('+-cx+'px,'+-cy+'px)'};
const traza=(e,k)=>{e.style.clipPath='inset(-20px '+(100-k*112)+'% -30px -20px)'},rot=(e,g)=>e.setAttribute('transform','rotate('+g+' 100 100)');
window.render=t=>{let sx=0,sy=0,z=0;const sh=(i,f)=>{sx+=i*20*f*Math.sin(t*88);sy+=i*22*f*Math.cos(t*101);z+=Math.max(0,i)*.03*f},w=Math.sin(t*1.3),w2=Math.cos(t*1.05);[...$('cam').children].forEach(e=>e.style.opacity=0);
 $('noche').style.opacity=1;$('noche').style.transform='translate('+w*50+'px,'+w2*40+'px)';
 // 1 · el reloj a punto de dar las doce
 const FR=M.este-.3;if(t<FR+.5){const ro=1-sm(t,M.a12-.1,M.a12+.5);$('rojo').style.opacity=ro;$('luz').style.opacity=.16*ro;$('luz').style.transform='rotate('+t*60+'deg)';const h=hit(t,M.men+.03),d=t>=M.a12,q=sm(t,FR,FR+.45);if(h.v)sh(h.i,.8);const pu=d?Math.exp(-(((t-M.a12)%.6))*7)*.035:0;
  sube($('reloj'),1-q,540,825+w*8-q*500,w2*1.5+(h.v?h.i*5:0)+(d?Math.sin(t*30)*pu*40:0),(1+.05*sm(t,0,M.a12))*(1+pu)*(h.v?1+.07*h.i:1));const s=Math.floor(t*2)/2,sg=d?0:-(M.a12-t)*12,tk=Math.round(sg/6)*6;rot($('as'),d?0:tk+Math.exp(-((t*2)%1)*9)*2.5);rot($('am'),d?0:-3);rot($('ah'),d?0:-.6);
  for(let i=0;i<12;i++){const a=CP(i),k=(t-a)/.85;if(k>0&&k<1){const x=110+((i*5)%12)*78;sube($('u'+i),1,x,mix(-120,2050,k*k*.75+k*.25),k*260*(i%2?1:-1),1.05+.35*hs(i,2))}}}
 // 2 · «Este año, sí» … y en febrero, nada
 if(t>M.este-.1&&t<M.no+.35){const h=hit(t,M.este-.02,.1),s=sm(t,M.nada,M.nada+.25),f=sm(t,M.no-.3,M.no+.1);if(h.v&&!s)sh(h.i,.7);const si=hit(t,M.si);sube($('bor'),h.v?cl(h.k*2):0,540,850+w*9+f*f*1500,-3+w2*1.2+h.i*3+s*3+f*35,h.s*(1-.06*h.i)*(si.v&&!s?1+.05*si.i:1));$('bor').lastChild.style.width=s*($('bor').offsetWidth-80)+'px';$('bor').style.background=s>.5?'#b9bccb':'#fff';
  const g=ent(t,M.yf+.02,.3);$('feb').style.clipPath='inset(-20px '+(100-sm(t,M.yf+.05,M.yf+.55)*112)+'% -40px -30px)';sube($('feb'),g*(1-f),540,560+w*6,-4,1)}
 // 3 · demasiados propósitos; se quedan dos
 if(t>M.no-.3&&t<HO+.5){const k=ent(t,M.no-.28,.4),el=sm(t,M.esta-.2,M.eli+.15),f=sm(t,HO-.05,HO+.4),over=sm(t,M.te,M.prop+.5)*(1-el);
  const n=cl((t-LT(0))/.27,0,L),H=mix(620,1770,sm(n,2.5,L)),sc2=Math.min(1,985/H);$('lis').style.height=H+'px';$('lis').style.overflow='hidden';sube($('lis'),1,540+w*7-f*f*200,335+H*sc2/2+mix(1900,0,k)+w2*6+f*f*2400,-1.5+w2*1+Math.sin(t*22)*over*.7-f*20,sc2);
  for(let i=0;i<L;i++){const p=$('i'+i),ok=i==1||i==4;traza(p.firstChild,sm(t,LT(i),LT(i)+.24));const r=sm(t,M.eli-.1+i*.03,M.eli+.12+i*.03);p.firstChild.style.display='inline-block';p.lastChild.style.width=ok?0:r*(p.firstChild.offsetWidth+30)+'px';p.lastChild.style.opacity=r>0&&!ok?1:0;p.style.opacity=ok?1:1-.62*r;const g=ok?hit(t,M.dos+(i==4?.14:0)):{v:0,i:0};p.style.color=g.v?'#1c36b8':'#23242f';p.style.transformOrigin='0 50%';p.style.transform='scale('+(g.v?1.42+.12*g.i:1)+')'}}
 // 4 · la hoja
 const A=$('n1');A.classList.add('mk');if(t>HO-.1&&t<GO+.6){const k=ent(t,HO,.5),pan=sm(t,XB-.05,XB+.8),zo=sm(t,HO+.35,HO+.9),fu=sm(t,GO,GO+.45);ver(A,1,mix(mix(620,505,zo),1478,pan)+w*5,300,mix(.98,1.16,zo)+.02*w2,mix(2300,800,k)+w2*8-fu*fu*1900,mix(-9,-1.2,k)+w*.5-fu*8);
  E1.forEach((e,i)=>traza(e,sm(t,...TE[i])));X1.forEach(x=>{const h=hit(t,x.t,.06);x.e.style.opacity=h.v?1:0;x.e.style.transform='scale('+h.s*(1+.3*Math.max(0,h.i))+') rotate('+(hs(x.t)*24-12)+'deg)'});T1.forEach((e,i)=>traza(e,sm(t,XB+.62+i*.08,XB+.8+i*.08)))}
 // 5 · gratis, mañana la quito, la palabra
 if(t>GO&&t<SG+.5){const k=ent(t,GO+.05,.45),q=sm(t,QU,QU+.75),em=t>=C0,ex=1-sm(t,SG-.1,SG+.06);let y=mix(2400,820,k)+w*9,s=.86,r=-2+w2,dx=0;const back=CA-.02;if(t<back){r+=q*14+Math.sin(t*40)*q*(1-q)*3;dx=q*1300}else if(!em){dx=(1-ent(t,back,.5))*1300;y=820+w*9}else{const b=ent(t,C0,.5);y=mix(820,850,b)+w*9;s=mix(.86,.72,b)}
  const osc=sm(t,back+.05,back+.4);sube($('hoja'),ex,540+dx,y,r,s);$('hoja').style.filter=t<back||em?'none':'brightness('+(1-.62*osc)+') blur('+5*osc+'px)';
  const g=hit(t,M.grat-.02);if(g.v&&t<QU+.3)sube($('gra'),1-sm(t,QU,QU+.2),800,470+w*6,8+g.i*4,g.s*(1-.08*g.i));
  if(t>CA){const b=ent(t,CA,.3),cu=Math.floor(t*2)%4;sube($('caja'),b*ex,540,(em?1130:860)+w*8,0,(.8+.2*b)*(em?1+.06*Math.max(0,hit(t,C0).i):1));document.querySelectorAll('.sl').forEach((e,i)=>{const h=hit(t,C0+i*.04);e.firstChild.style.opacity=h.v?1:0;e.style.background=!h.v&&i==cu?'#bfc3ff':'#e7e9f6'})}
  if(em){$('vio').style.opacity=1;const h=hit(t,C0-.02),l=ent(t,C0+.02,.2);sube($('lab'),l*ex,540,385+w*6,0,.9+.1*l);const pb=hit(t,PU),on=t>=PU;$('bot').style.transform='scale('+(t>PU-.15&&!pb.v?.88:1+.12*Math.max(0,pb.i))+')';$('bot').style.background=on?'#22c58a':'#4346e8';$('bot').textContent=on?'Enviado':X[1];const u=hit(t,M.uv2);sube($('emp'),ex,540,600+w*6,-4+h.i*3,1.12*h.s*(1-.1*h.i)*(u.v?1+.07*u.i:1));sh(h.i,1.1);if(window.RED=='ig'){const c=ent(t,M.com2-.35,.4);sube($('tam'),c*ex,540,1575+w*5,0,.85+.15*c);$('tam').firstChild.style.transform='rotate('+180*ent(t,M.com2+.25,.6)+'deg)'}}}
 // 6 · sígueme: el día diez te pregunto
 if(t>SG-.05&&t<MV+.45){const fu=sm(t,MV,MV+.35);$('vio').style.opacity=1-fu;const k=ent(t,SG,.4),up=ent(t,CL-.3,.4),on=t>=FB,pb=hit(t,FB);sube($('per'),1,540-fu*1200,mix(mix(2200,840,k),520,up)+w*8,-2+w2,1+.03*Math.max(0,pb.i));$('seg').textContent=on?X[4]:X[3];$('seg').style.background=on?'#22c58a':'#4346e8';$('seg').style.transform='scale('+(t>FB-.15&&!on?.88:1+.14*Math.max(0,pb.i))+')';
  const h=hit(t,CL,.1);if(h.v){sh(h.i,.7);sube($('cal'),cl(h.k*2),540-fu*1200,1000+w2*8,3+h.i*4-w,h.s*(1-.07*h.i));traza($('cal').lastChild,sm(t,M.sigues-.15,M.sigues+.35))}}
 // 7 · envíaselo
 if(t>MV){const k=ent(t,MV+.05,.45),TP=window.RED=='ig'?31.1:M.noc+.35,on=t>=TP,h=hit(t,TP),f=ent(t,TP+.02,.7);
  [[-330,-120,-15],[330,-120,15],[-210,130,-8],[210,130,8]].forEach(([x,y,r],i)=>{if(on)sube($('k'+(i+1)),cl(f*2),540+x*f,620+y*f*.6+w*6,r*f,.86-.3*f)});
  sube($('k0'),1,540,mix(2300,window.RED=='ig'?555:620,k)+w*8,-2+w2,(window.RED=='ig'?.9:.98)*(1+.04*Math.max(0,h.i)));if(window.RED=='ig'){const T1=30.25,c=ent(t,MV+.25,.45);sube($('pack'),c,540,1140+w*4,0,(.82+.18*c)*(1+.05*Math.max(0,h.i)));
   [[1,T1],[2,TP]].forEach(([n,a])=>{const e=$('f'+n),y=t>=a,p=hit(t,a);e.style.background=y?'#c9f5e2':'#eceeff';e.style.transform='scale('+(t>a-.14&&!y?.95:1+.05*Math.max(0,p.i))+')';e.lastChild.style.transform='scale('+(y?p.k*(1+.25*Math.max(0,p.i)):0)+')'});
   $('f2').firstChild.style.transform='rotate('+(on?180*ent(t,TP,.5):0)+'deg)';$('pack').lastChild.style.top=($('f2').offsetTop-11-38)+'px'}
  else{const c=ent(t,MV+.3,.4);sube($('com'),c,540,(window.RED=='ig'?1090:1175)+w*4,0,(.8+.2*c)*(t>TP-.16&&!on?.92:1+.08*Math.max(0,h.i)));
  $('com').style.background=on?'#22c58a':'#fff';$('com').style.color=on?'#04261a':'#15161c';$('com').firstChild.style.color=on?'#04261a':'#4346e8';$('com').firstChild.style.transform=window.RED=='ig'?'rotate('+(on?180*ent(t,TP,.5):Math.sin(t*3)*8)+'deg)':'translateX('+(Math.sin(t*5)*5)+'px)';
  const p=hit(t,window.RED=='ig'?M.noc+.5:M.este2,.12);if(p.v)sube($('pil'),1,540,(window.RED=='ig'?1262:1640)+w*4,window.RED=='ig'?0:-1.5,(p.k<1?1+.5*(1-p.k):1+.015*Math.sin(t*6)));}
  $('marca').style.opacity=sm(t,M.noc,M.noc+.4);$('marca').style.transform='translate(0,1745px)'}
 // subtítulo
 if(window.RED=='ig'&&!SUB.ig){SUB.ig=1;const n=SUB.findIndex(z=>z[0]>=MV-.4);SUB.splice(n,SUB.length,[MV+.1,30.95,'Escríbeme <b>«UVAS»</b>'],[30.95,99,'¡y <b>comparte</b><br>la publicación!'])}
 const S=SUB.find(s=>t>=s[0]&&t<s[1]),e=$('sub');if(S){if(e.dataset.k!=S[0]){e.innerHTML=S[2];e.dataset.k=S[0]}const k=ent(t,S[0],.16),b=S[0]<0;e.style.fontSize=b?'112px':'88px';e.style.opacity=k*(1-sm(t,S[1]-.06,S[1])*.6);e.style.transform='translateY('+(1-k)*26+'px)'}else e.style.opacity=0;
 // contador
 const q=cl(1-t/C0),hh=34*(1-q);$('ra').setAttribute('y',46-34*q);$('ra').setAttribute('height',34*q);$('rb').setAttribute('y',83-hh);$('rb').setAttribute('height',hh+1);$('hilo').setAttribute('stroke-dashoffset',-t*40);$('n').textContent='Es tuyo en 0:'+String(Math.max(0,Math.ceil(C0-t))).padStart(2,'0');$('ct').style.opacity=t<C0?1:0;const fn=t>C0-3?Math.exp(-(((t-C0%1+1)%1))*7)*.08:0;$('ct').style.transform='scale('+(1+fn)+')';
 $('bl').style.opacity=t>=C0-.01&&t<C0+.3?.7*(1-sm(t,C0,C0+.25)):0;
 $('cam').style.transform='translate('+sx+'px,'+sy+'px) scale('+(1.02+z)+')'};

const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),$=i=>document.getElementById(i),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5453;return s-Math.floor(s)};
const EV=[],ev=(...a)=>EV.push(a),C0=28.58,M=window.TM0;
// el guion visual va en su propio tiempo; aquí se engancha a las palabras de esta voz
const AN=[[0,1.13],[M.tu27,2.39],[M.tu26,4.35],[M.en,6.07],[M.gim,7.99],[M.leer,8.99],[M.mad,9.67],[M.yf,10.63],[M.ya,11.51],[M.con,12.79],[M.emz,13.59],[M.dos,14.63],[M.cada,15.75],[M.marcas,17.19],[M.yc,17.99],[M.anad,19.51],[M.otroF,20.4],[M.es,23.11],[M.grat,23.27],[M.laq,24.62],[M.para,25.51],[M.com,26.31],[M.c0-.02,C0],[M.c0+1.1,29.7],[M.env-.08,29.7],[M.env,29.95],[M.env+3.6,33.55]];
const inter=(x,i,o)=>{let k=1;while(k<AN.length-1&&x>AN[k][i])k++;const a=AN[k-1],b=AN[k];return a[o]+(b[o]-a[o])*(x-a[i])/((b[i]-a[i])||1)},real=t=>+inter(t,1,0).toFixed(3);
const hit=(t,t0,d=.07)=>{const k=cl((t-t0)/d),u=t-t0-d;return{v:t>=t0,k,s:k<1?1+2.2*(1-k*k):1,i:k<1?0:Math.exp(-u*12)*Math.cos(u*40)}};
const ent=(t,t0,d=.35)=>{const k=cl((t-t0)/d);return 1-Math.pow(1-k,3)}; // entrada suave
// subtítulos: frases cortas, quietas y con tiempo de leerlas
const SUB=[[.97,2.36,'Si deslizas este vídeo,'],[2.36,3.86,'tu <b>2027</b> será'],[3.86,6.0,'igual que tu <b>2026</b>'],[6.05,7.95,'En enero quieres cambiarlo <b>todo</b>'],[7.95,10.55,''],[10.6,12.72,'Y en febrero ya lo has <b>dejado</b>'],[12.77,14.0,'Con esta hoja'],[14.0,15.7,'empiezas solo con <b>dos hábitos</b>'],[15.73,17.96,'Cada día que cumples, lo <b>marcas</b>'],[17.98,19.48,'Y cuando ya te salen solos,'],[19.48,20.44,'añades <b>otro</b>'],[20.5,23.0,'mes a mes'],[23.1,23.88,'Es <b>gratis</b>,'],[23.88,25.47,'pero en unas horas la <b>quito</b>'],[25.5,26.28,'Para tenerla,'],[26.28,28.2,'comenta <b>esta palabra</b>'],[30.05,29.95+M.lod-M.env,'Y envíaselo a quien siempre'],[29.95+M.lod-M.env,40,'lo deja en <b>febrero</b>']];
const DX=d=>464+(d-1)*44.43,FY=k=>352+k*71.5;
const pon=(p,x,y,h,c='')=>{const e=document.createElement('s');e.style.left=x+'px';e.style.top=y+'px';e.textContent=h;e.className=c;$(p).append(e);return e};
const HAB=['Leer','Andar','Estudiar','Inglés','Entrenar','Ahorrar','Dibujar'],MES=['Enero','Marzo','Mayo','Julio','Septiembre','Noviembre'],FAL=[[9,20,27],[6,17,24]];
// hoja 1: se escribe en directo
const E1=[pon('n1',150,322,'Leer'),pon('n1',150,394,'Andar')],TE=[[13.7,14.2],[14.55,15.15]],X1=[];pon('n1',96,164,'Enero','m');pon('n1',544,168,'27');
for(let d=1;d<=31;d++)for(let k=0;k<2;k++)if(!FAL[k].includes(d))X1.push({e:pon('n1',DX(d)-11,FY(k)-36,'x'),t:d<=11?15.95+(d-1)*.175+k*.06:17.95+(d-12)*.047+k*.02});
const T1=[pon('n1',1836,322,'28'),pon('n1',1836,394,'28')];
// hojas 2 a 6
let E3;for(let n=2;n<=6;n++){pon('n'+n,96,164,MES[n-1],'m');pon('n'+n,544,168,'27');for(let k=0;k<=n;k++){const e=pon('n'+n,150,322+k*71.5,HAB[k]);if(n==2&&k==2)E3=e;for(let d=1;d<=31;d++)if(hs(n*40+k,d)>.1){const x=pon('n'+n,DX(d)-11,FY(k)-36,'x');if(n==2)x.dataset.x=1}}}
const X2=[...document.querySelectorAll('#n2 [data-x]')];
// sonidos
ev('boom',.02,1.2,1);ev('madera',.02,.7,1);ev('rebote',.02,.6,1);ev('tintin',.18,.8,.7);ev('tintin',.28,.9,.7);ev('whoosh',1.15,.9,.7);ev('boom',2.42,1.1,.8);ev('madera',2.42,.9,.7);ev('boom',4.5,.9,1);ev('madera',4.5,.7,.9);ev('rebote',4.5,.7,.7);
ev('whoosh',5.98,1.1,.6);[7.99,8.99,9.67].forEach(t=>{ev('tiza',t,1,.8);ev('tiza',t+.18,1.1,.7)});[11.55,11.75,11.95].forEach((t,i)=>ev('whoosh',t,1.7-i*.2,.45));ev('papel',12.6,1,.9);ev('whoosh',12.66,1,.6);
TE.forEach(([a])=>{ev('tiza',a,1,.8);ev('tiza',a+.2,1.1,.7)});X1.forEach((x,i)=>{if(x.t<17.9)ev('pop',+x.t.toFixed(3),1.1+i*.015,.3);else if(i%4==0)ev('pop',+x.t.toFixed(3),1.4+i*.01,.18)});ev('tintin',18.95,1.2,.5);ev('papel',19.2,1,.8);ev('tiza',19.62,1,.8);ev('tiza',19.85,1.1,.7);
const TM=n=>20.55+(n-1)*.4;for(let n=1;n<=6;n++)ev('papel',TM(n),1+n*.04,.7);ev('whoosh',22.95,1,.5);ev('pop',23.27,.8,.9);ev('tintin',23.3,1.2,.6);ev('whoosh',24.75,.8,.8);ev('whoosh',25.4,1.1,.5);ev('pop',25.7,.9,.6);
ev('boom',28.12,1.2,.4);ev('boom',28.3,1.1,.3);ev('boom',C0+.05,.9,1);ev('madera',C0+.05,.8,.8);ev('acorde',C0+.08,1,1);ev('brillo',C0+.1,1,.6);ev('whoosh',30.0,1,.6);ev('whoosh',30.7,1.3,.7);ev('pop',31.2,.9,.9);ev('pop',31.75,1.1,.7);
const sube=(e,o,x,y,r=0,s=1,c=1)=>{e.style.opacity=o;e.style.transform='translate('+x+'px,'+y+'px)'+(c?' translate(-50%,-50%)':'')+' rotate('+r+'deg) scale('+s+')'};
// cámara sobre una hoja: el punto (cx,cy) de la hoja cae en (540,py)
const ver=(e,o,cx,cy,s,py=800,r=0)=>{e.style.opacity=o;e.style.transform='translate(540px,'+py+'px) rotate('+r+'deg) scale('+s+') translate('+-cx+'px,'+-cy+'px)'};
const traza=(e,k)=>{e.style.clipPath='inset(-20px '+(100-k*112)+'% -30px -20px)'};
EV.splice(0,EV.length,...EV.filter(e=>e[1]>=1.1));EV.forEach(e=>e[1]=Math.max(.02,real(e[1])));const PU=M.emp2+.72;ev('pop',PU,1.2,.9);ev('tintin',PU+.05,1.1,.5);for(let s=1;s<M.c0-1;s++)ev('tic',M.c0-s,s%2?1:1.25,s<6?.6:.22);
window.render=rt=>{const t=inter(rt,0,1);let sx=0,sy=0,z=0;const sh=(i,f)=>{sx+=i*22*f*Math.sin(t*88);sy+=i*24*f*Math.cos(t*101);z+=Math.max(0,i)*.03*f},w=Math.sin(rt*1.3),w2=Math.cos(rt*1.05);[...$('cam').children].forEach(e=>e.style.opacity=0);
 $('noche').style.opacity=1;$('noche').style.transform='translate('+w*50+'px,'+w2*40+'px)';
 // 1 · gancho
 if(t<6.3){const fu=1-sm(t,5.95,6.2);$('rojo').style.opacity=fu;const v=1-sm(t,.86,.98);$('luz').style.opacity=.75*v+.14*fu;$('luz').style.transform='rotate('+(t<1?t*430:430+(t-1)*60)+'deg)';
  const st=(e,t0,x,y,r,g)=>{const h=hit(t,t0,.08);e.style.opacity=h.v?cl(h.k*2)*v:0;e.style.transform='translate('+x+'px,'+y+'px) rotate('+(r+h.i*g)+'deg) scale('+h.s*(1-.1*h.i)*(1+.4*(1-v))+')';if(h.v)sh(h.i,.6)};if(v>0){st($('oct'),-.06,60,465,-6+Math.sin(t*60)*1.2,5);st($('t1'),.1,60,1500,-14,14);st($('t2'),.2,770,1500,12,14)}
  $('c1').style.opacity=$('c2').style.opacity=v;$('c1').style.transform='translate('+((t*620)%154.5-350)+'px,372px) rotate(-3deg)';$('c2').style.transform='translate('+(-(t*620)%154.5-200)+'px,1765px) rotate(3deg)';
  if(t>.95){const sw=sm(t,1.12,1.5)*(1-sm(t,1.75,2.15));sy-=sw*330; const h=hit(t,.97,.1),c6=t>=4.44,q=hit(t,4.44);sube($('an'),h.v?fu*cl(h.k*2):0,540,850+w*8,-3+h.i*2+(t>2.36&&t<4.4?Math.sin(t*3)*1.5:0)+q.i*3*(c6?1:0),(1-.05*h.i)*(h.k<1?1+.6*(1-h.k):1)*(1-.07*(c6?q.i:0))*(1+.03*sm(t,2.3,4.4)));const g=$('an').lastElementChild,fl=sm(t,4.28,4.52);g.textContent=t<4.4?'7':'6';g.style.transform='scaleY('+Math.abs(Math.cos(fl*Math.PI))+')';g.style.color=t<2.36?'#15161c':t<4.4?'#4346e8':'#d9001a';if(c6)sh(q.i,1);const m=hit(t,2.36);if(m.v)sh(m.i,.5)}}
 // 2 · la lista de enero y febrero
 if(t>5.95&&t<13.1){const k=ent(t,5.95,.4),f=sm(t,12.62,13.05);sube($('lis'),1,540+f*f*250,mix(2500,835,k)+w*10+f*f*1700,-2+w2*1.2+f*40,1+.012*(t-6));const fe=sm(t,10.75,11.0);$('le').style.opacity=1-fe;$('lf').style.opacity=1;traza($('lf'),sm(t,10.85,11.3));$('lis').style.filter='brightness('+(1-.16*fe)+')';
  [7.99,8.99,9.67].forEach((a,i)=>{const p=$('i'+i),r=sm(t,11.5+i*.2,11.72+i*.2);traza(p.firstChild,sm(t,a,a+.5));p.firstChild.style.display='inline-block';p.lastChild.style.width=r*(p.firstChild.offsetWidth+32)+'px';p.lastChild.style.opacity=r>0?1:0;p.style.color=r>.5?'#9a9daa':'#23242f'})}
 // 3 · la hoja: dos hábitos, y se marca cada día
 const A=$('n1');A.classList.toggle('mk',t<20.4);
 if(t>12.6&&t<19.75){const k=ent(t,12.72,.6),pan=sm(t,17.9,18.95),zo=sm(t,13.2,13.9),fu=sm(t,19.3,19.7);ver(A,1,mix(mix(620,505,zo),1478,pan)+w*5,300,mix(.98,1.16,zo)+.02*w2,mix(2300,800,k)+w2*8-fu*0,mix(-9,-1.2,k)+w*.5);if(t>19.2)A.style.filter='brightness('+(1-.6*fu)+')';else A.style.filter='none';
  E1.forEach((e,i)=>traza(e,sm(t,...TE[i])));X1.forEach(x=>{const h=hit(t,x.t,.06);x.e.style.opacity=h.v?1:0;x.e.style.transform='scale('+h.s*(1+.3*Math.max(0,h.i))+') rotate('+(hs(x.t)*24-12)+'deg)'});T1.forEach((e,i)=>traza(e,sm(t,18.7+i*.08,18.88+i*.08)))}
 // 4 · hoja siguiente: se añade el tercero
 const B=$('n2');B.classList.toggle('mk',t<20.8);
 if(t>19.1&&t<20.75){const k=ent(t,19.18,.36);ver(B,1-sm(t,20.48,20.68),505+w*5,330,1.16+.03*sm(t,19.5,20.4),mix(2400,800,k),mix(8,-1,k)+w*.5);traza(E3,sm(t,19.62,20.1));X2.forEach(e=>e.style.opacity=0);const f=hit(t,19.52,.12);$('foco').style.opacity=f.v?cl(f.k)*(1-sm(t,20.42,20.5)):0;$('foco').style.transform='translate('+(540-460-6)+'px,'+(800+(FY(2)-330)*1.17-46)+'px) rotate(-1deg) scale('+(f.k<1?1+.3*(1-f.k):1+.012*Math.sin(t*9))+')'}else if(t>=20.75){E3.style.clipPath='none';X2.forEach(e=>e.style.opacity=1)}
 // 5 · todo el año, hoja a hoja
 if(t>20.42&&t<23.25){const f=sm(t,22.95,23.25);if(t>20.7){E3.style.clipPath='none';X2.forEach(e=>e.style.opacity=1)}let c=0;for(let n=1;n<=6;n++){const e=$('n'+n);if(t<TM(n)-.05)continue;e.classList.remove('mk');e.style.filter='none';const k=ent(t,TM(n)-.05,.34);if(k>0)c=n;ver(e,1,994,703,.5+.006*(t-20.5),mix(2300,878+(n-3)*9,k)-f*1900,mix(16,(hs(n,3)-.5)*7,k)+w*.4)}
  if(c){const h=ent(t,TM(c)-.02,.18);$('mes').textContent=MES[c-1];$('mes').style.opacity=1-f;$('mes').style.transform='translate(0,'+(325-20*(1-h))+'px) rotate(-2deg) scale('+(.94+.06*h)+')'}}
 // 6 · gratis, pero la quito
 if(t>22.95&&t<30.3){const k=ent(t,22.98,.45),q=sm(t,24.55,25.45),em=t>=C0;let y=mix(2400,820,k)+w*9,o=1,s=.86,r=-2+w2;if(t<25.5){r+=q*14+Math.sin(t*40)*q*(1-q)*3;$('hoja').dataset.x=q*1300}else if(!em){const b=ent(t,25.4,.5);y=820+w*9;r=-2+w2;$('hoja').dataset.x=(1-b)*1300}else{const b=ent(t,C0,.5);y=mix(820,850,b)+w*9;s=mix(.86,.72,b);$('hoja').dataset.x=0}
  sube($('hoja'),o,540+(+$('hoja').dataset.x||0),y,r,s);$('hoja').style.filter=t<25.4?'none':em?'none':'brightness('+(1-.62*sm(t,25.45,25.8))+') blur('+5*sm(t,25.45,25.8)+'px)';
  const g=hit(t,23.25,.09);if(g.v&&t<24.7)sube($('gra'),1-sm(t,24.5,24.7),800,470+w*6,8+g.i*4,g.s*(1-.08*g.i));
  if(t>25.6&&t<30.1){const b=ent(t,25.6,.3),x=sm(t,29.75,30);const cu=Math.floor(t*2)%7;sube($('caja'),b*(1-x),540,(em?1130:860)+w*8,0,(.8+.2*b)*(em?1+.06*Math.max(0,hit(t,C0).i):1));document.querySelectorAll('.sl').forEach((e,i)=>{const h=hit(t,C0+i*.03);e.firstChild.style.opacity=h.v?1:0;e.style.background=!h.v&&i==cu?'#bfc3ff':'#e7e9f6'})}
  if(em){$('vio').style.opacity=1-sm(t,29.9,30.2);const h=hit(t,C0-.02);const ex=1-sm(t,29.75,30),l=ent(t,C0+.02,.2);sube($('lab'),l*ex,540,385+w*6,0,.9+.1*l);const pb=hit(rt,PU,.08);$('bot').style.transform='scale('+(rt>PU-.15&&!pb.v?.88:1+.12*Math.max(0,pb.i))+')';$('bot').style.background=rt>PU?'#22c58a':'#4346e8';$('bot').textContent=rt>PU?'Enviado':'Publicar';sube($('emp'),ex,540,585+w*6,-4+h.i*3,h.s*(1-.1*h.i));sh(h.i,1.3)}}
 // 7 · envíaselo
 if(t>29.9){const k=ent(t,29.95,.45);$('mov').style.opacity=1;$('mov').style.transform='translate(230px,'+(mix(2000,330,k)+w*6)+'px) rotate('+w2*.8+'deg)';const f=sm(t,30.65,31.25),h=hit(t,31.75);$('g2').style.opacity=h.v?1:0;$('g2').style.transform='scale('+(h.v?1+.3*(1-h.k):1)+')';
  const X=mix(-820,430,f),Y=mix(900,520,f)-Math.sin(f*Math.PI)*260+w*6;$('vuela').style.opacity=t>30.6?1:0;$('vuela').style.transform='translate('+X+'px,'+Y+'px) rotate('+(1-f)*-24+'deg) scale('+mix(.75,.5,f)+')';
  const p=hit(t,32.0,.12);if(p.v)sube($('pil'),1,540,1580+w*4,-1.5,(p.k<1?1+.5*(1-p.k):1+.02*Math.sin(t*6)));$('marca').style.opacity=sm(t,31.3,31.7);$('marca').style.transform='translate(0,1690px)'}
 // subtítulo
 const S=rt>=M.yte-.05&&rt<M.env-.08?[M.yte,99,'y <b>te la mando</b>']:SUB.find(s=>t>=s[0]&&t<s[1]&&!(t>=C0&&t<29.9)),e=$('sub');if(S){if(e.dataset.k!=S[0]){e.innerHTML=S[2];e.dataset.k=S[0]}const k=ent(S[1]==99?rt:t,S[0],.16);e.style.opacity=k*(1-sm(t,S[1]-.06,S[1])*.6);e.style.transform='translateY('+(1-k)*26+'px)'}else e.style.opacity=0;
 // contador
 const q=cl(1-rt/M.c0),h=34*(1-q);$('ra').setAttribute('y',46-34*q);$('ra').setAttribute('height',34*q);$('rb').setAttribute('y',83-h);$('rb').setAttribute('height',h+1);$('hilo').setAttribute('stroke-dashoffset',-t*40);$('n').textContent='Es tuyo en 0:'+String(Math.max(0,Math.ceil(M.c0-rt))).padStart(2,'0');$('ct').style.opacity=t<C0?1:0;const fn=t>C0-3?Math.exp(-(((rt-M.c0%1+1)%1))*7)*.08:0;$('ct').style.transform='scale('+(1+fn)+')';
 $('bl').style.opacity=t>=C0-.01&&t<C0+.3?.7*(1-sm(t,C0,C0+.25)):0;
 $('cam').style.transform='translate('+sx+'px,'+sy+'px) scale('+(1.02+z)+')'};

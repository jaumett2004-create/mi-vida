const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),$=i=>document.getElementById(i),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5453;return s-Math.floor(s)},mix=(a,b,k)=>a+(b-a)*k;
const EV=[],PAU=.55,T=TM.map(x=>x[1]>16.3?+(x[1]-PAU).toFixed(3):x[1]),Z=.07;
// golpe: 0→1 en Z segundos y rebote
const hit=(t,t0,d=Z)=>{const k=cl((t-t0)/d),u=t-t0-d;return{v:t>=t0,k,s:k<1?1+2.4*(1-k*k):1,i:k<1?0:Math.exp(-u*12)*Math.cos(u*40)}};
const C0=15.55; // el contador llega a cero
// frases: [sale, [texto, nº de palabra, x, y, tamaño, giro, fuerza, color]…]
const F=[[.52,['¡PARA!',0,540,945,262,-6,2]],
[1.08,['Si',1,300,760,260,-5,.6],['te',2,640,770,260,4,.6],['vas…',3,560,1060,400,-4,1.1]],
[2.66,['tu',4,540,640,210,-4,.6],['2027',5,540,930,425,-4,1.6],['está',6,300,1230,190,3,.5],['en',7,590,1230,190,-3,.5],['juego',8,540,1430,300,-3,1]],
[3.96,['Si',9,270,740,210,-3,.5],['te',10,470,740,210,3,.5],['quedas',11,540,950,280,-2,.8],['es',12,205,1250,250,3,.6],['tuyo',13,665,1250,345,-4,1.5]],
[4.66,['es',14,300,740,230,4,.6],['GRATIS',15,540,1010,300,-5,1.9]],
[5.94,['y',16,220,700,190,3,.3],['en',17,400,700,190,-3,.3],['unas',18,700,700,190,2,.4],['horas',19,540,900,300,-3,.8],['desaparece',20,540,1160,215,2,1]],
[7.36,['Diez',21,250,465,190,-4,1],['propósitos',22,700,465,130,2,.6],['en',23,330,610,120,-2,.3],['enero',24,620,610,170,-3,.7]],
[8.44,['CERO',25,540,900,430,-5,1.9],['en',26,240,1230,170,3,.4],['febrero',27,620,1230,220,-3,.9]],
[9.86,['Aquí',28,190,440,130,-3,.5],['solo',29,455,440,130,2,.4],['juegas',30,790,440,150,-2,.5],['con',31,330,600,170,-3,.4],['DOS',32,680,595,230,-4,1.5]],
[11.3,['El',33,240,440,150,-3,.4],['resto',34,600,440,190,2,.6],['con',35,240,605,140,2,.4],['candado',36,650,605,190,-3,1.1]],
[12.46,['Uno',37,300,440,180,-3,.7],['ya',38,570,440,150,2,.3],['te',39,760,440,150,-2,.3],['sale',40,310,605,180,-2,.4],['SOLO',41,700,600,220,3,1]],
[13.42,['y',42,200,440,150,-3,.3],['se',43,370,440,150,2,.3],['abre',44,680,440,200,-2,.7],['OTRO',45,540,605,240,-4,1.7]],
[14.98,['Se',46,190,560,170,-3,.4],['consigue',47,650,565,190,2,.7],['con',48,300,790,190,2,.4],['una',49,680,790,200,-3,.6],['PALABRA',50,540,1030,240,-3,1.6]],
[16.12,['EMPIEZO',51,540,400,250,-4,2.4]],
[17.86,['Coméntala',52,540,880,200,-3,1.1],['y',53,150,1070,140,2,.2],['te',54,290,1070,140,-2,.2],['lo',55,440,1070,140,2,.2],['mando',56,740,1070,190,-2,.6],['GRATIS',57,540,1290,290,-4,1.8,'#b9bcff']],
[99,['Envíaselo',58,540,460,200,-3,1],['a',59,240,660,150,2,.2],['quien',60,510,660,180,-2,.4],['siempre',61,540,880,220,2,.6],['llega',62,240,1110,170,-2,.4],['TARDE',63,680,1110,260,-4,1.8]]];
const P=[];F.forEach(([o,...L])=>L.forEach(([w,n,x,y,z,r,f,c])=>{const e=document.createElement('div');e.className='p';e.textContent=w;e.style.fontSize=z+'px';if(c)e.style.color=c;if(w=='EMPIEZO')e.className='p caj';$('cam').append(e);P.push({e,a:n==0?-.05:T[n]-.05,o,x,y:Math.round(y/20)*20,y0:Math.round(y/20),r,f,w})
 const h=n==0?.02:T[n]+.02;EV.push(['madera',h,1.05-f*.15,.35+f*.25]);if(f>=.7){EV.push(['boom',h,1.4-f*.2,cl(f*.6)]);EV.push(['rebote',h,1-f*.15,cl(f*.5)])}}));
EV.push(['tintin',.18,.8,.7],['tintin',.28,.9,.7],['whoosh',2.42,1.2,1],['whoosh',5.3,1.6,.8],['whoosh',5.45,.8,.8],['crujido2',14.98,.6,.5],['acorde',15.6,1,1],['whoosh',15.45,.7,.8],['moneda',17.2,1,.8],['pop',16.2,1,.9],['pop',16.95,1.2,.9],['whoosh',17.95,1.3,.8],['whoosh',19.1,.9,.8]);
// colocar cada renglón: mismo hueco entre palabras y nunca fuera de márgenes
window.coloca=()=>{const m={};P.forEach(p=>{if(p.w=='¡PARA!')return;(m[p.o+'_'+p.y0]??=[]).push(p)});for(const k in m){const L=m[k];const W=()=>L.map(p=>p.e.offsetWidth),g=()=>Math.min(...L.map(p=>parseFloat(p.e.style.fontSize)))*.3+10;let w=W(),tot=w.reduce((a,b)=>a+b,0)+g()*(L.length-1);if(tot>930){const f=930/tot;L.forEach(p=>p.e.style.fontSize=parseFloat(p.e.style.fontSize)*f+'px');w=W();tot=w.reduce((a,b)=>a+b,0)+g()*(L.length-1)}let x=540-tot/2;L.forEach((p,i)=>{p.x=x+w[i]/2;x+=w[i]+g();p.r=cl(p.r,-3.5,3.5)})}};
const TI=i=>5.98+i*.085; for(let i=0;i<10;i++){EV.push(['clic',TI(i)+.05,.8+i*.06,.8]);EV.push(['madera',7.5+i*.045,.6+hs(i)*.4,.35])}
const FI=i=>i<2?[8.66,T[32]-.02][i]:9.98+(i-2)*.17; for(let i=0;i<7;i++){EV.push(['madera',FI(i)+.06,.8,.6]);if(i>1)EV.push(['bzz',FI(i)+.06,1.4,.35],['tintin',FI(i)+.07,.55,.45])}
const CK=j=>11.42+j*.088; for(let j=0;j<9;j++)EV.push(['pop',CK(j),.9+j*.11,.55]);
const AB=T[45]; EV.push(['tintin',AB+.03,1.3,.9],['whoosh',AB+.05,1.5,.6],['acorde',AB+.06,1.5,.45]);
for(let s=0;s<15;s++)EV.push(['tic',C0-s,s%2?1:1.25,s<4?.9:.5]);
for(let q=2.8;q<14.9;q+=.42)EV.push(['boom',+q.toFixed(3),1.35,.26]);
EV.push(['boom',15.02,.9,.6],['boom',15.2,.8,.4]);
// granos de la hoja que se deshace
const G=Array.from({length:1500},(_,i)=>({x:120+hs(i)*840,y:330+hs(i,2)*1190,s:7+hs(i,3)*16,d:hs(i,4),c:['#8b8d98','#a8abb8','#6d6fd8','#777986'][i%4]})),cx=$('cv').getContext('2d');
const SX=['p8','p4','p3','p1'];
EV.forEach(e=>{if(e[1]>16.11)e[1]=+(e[1]+PAU).toFixed(3)});
window.render=rt=>{const t=rt<16.02?rt:Math.max(16.02,rt-PAU);let sx=0,sy=0,z=0;const sh=(i,f,n)=>{sx+=i*24*f*Math.sin(t*88+n*1.7);sy+=i*28*f*Math.cos(t*101+n);z+=Math.max(0,i)*.03*f};
 P.forEach((p,i)=>{const on=t>=p.a&&t<p.o;p.e.style.opacity=on?1:0;if(!on)return;const h=hit(t,p.a),d=t-p.a-Z;const br=sm(t,p.o-.07,p.o);if(br)p.e.style.opacity=1-br*.7;let x=p.x,y=p.y,fl='';
  if(h.k<1)fl='blur('+(1-h.k)*16+'px)';if(p.w=='desaparece'){const q=sm(t,5.35,5.94);fl='blur('+q*14+'px)';y-=q*60;p.e.style.opacity=1-q;p.e.style.letterSpacing=-.04+q*.12+'em'}
  p.e.style.filter=fl||'none';p.e.style.transform='translate('+(x+Math.sin(rt*2.3+i)*5)+'px,'+(y+Math.cos(rt*1.9+i)*6)+'px) translate(-50%,-50%) rotate('+(p.r*(3-2*h.k)+h.i*2.5*p.f)+'deg) scale('+(h.s*(1-.12*h.i*p.f/1.5+.015*Math.min(1,Math.max(0,d)))*(1+br*.05))+')';if(d>=0&&d<.5)sh(h.i,p.f,i)});
 // fondos
 const enR=t<2.58?2600:2600*(1-sm(t,2.58,2.76));$('rojo').style.opacity=t<2.8?1:0;$('rojo').style.clipPath='circle('+(enR*1.1)+'px at 455px 440px)';
 $('luz').style.transform='rotate('+t*430+'deg)';$('luz').style.opacity=t<2.55?.75-.45*sm(t,.5,.8):0;
 const gr=t>=T[15]-.02&&t<4.66,fin=t>=C0;$('vio').style.opacity=1;const rv=gr?2600*sm(t,T[15]-.02,T[15]+.14):fin?2600*sm(t,C0,C0+.2):0;$('vio').style.clipPath='circle('+rv+'px at 50% 52%)';$('ray').style.opacity=gr||fin?1:0;$('ray').style.transform='rotate('+rt*38+'deg)';
 $('hielo').style.opacity=t>8.42&&t<C0?sm(t,8.42,8.6):0;
 // stop, avisos y cintas
 const v=1-sm(t,.44,.54),st=(e,t0,b)=>{const h=hit(t,t0,.08);e.style.opacity=h.v?cl(h.k*2)*v:0;e.style.transform=b(h)+' scale('+h.s*(1-.1*h.i)*(1+.5*(1-v))+')'};
 st($('oct'),-.06,h=>'rotate('+(-6+h.i*5+Math.sin(t*60)*1.2)+'deg)');st($('t1'),.1,h=>'translate(60px,1500px) rotate('+(-14+h.i*14)+'deg)');st($('t2'),.2,h=>'translate(770px,1500px) rotate('+(12+h.i*14)+'deg)');
 const ci=t<2.56?1:0;$('c1').style.opacity=$('c2').style.opacity=ci;$('c1').style.transform='translate('+((t*620)%154.5-150)+'px,'+(372-60*(1-cl((t+.05)/.1)))+'px) rotate(-3deg)';$('c2').style.transform='translate('+(-(t*620)%154.5)+'px,1765px) rotate(3deg)';
 // hoja borrosa: se aclara poco a poco; se deshace en «desaparece» y vuelve
 const fall=sm(t,1,2.55),sal=sm(t,2.6,2.75),tr='translateY('+(fall*(1-sal)*190+Math.sin(t*2)*14)+'px) rotate('+(-4+Math.sin(t*(t<2.7?31:1.7))*(t<2.7?1.3:2.5)+fall*(1-sal)*19)+'deg) scale(1.06)';
 $('h1').style.transform=$('h2').style.transform=tr;$('h2').style.opacity=t<2.7?sm(t,.4,.55)*.6*(1-sm(t,2.56,2.62)):0;
 const ds=sm(t,5.02,5.8);let ho=t>=T[15]-.02&&t<4.66?.0:t<5.9?1:t<8.44?.35:t<13.4?.16:t<C0?.95:0;if(t>=5.94&&t<6.1)ho*=sm(t,5.94,6.1);$('h1').style.opacity=ho;$('h1').style.clipPath=t>5&&t<5.94?'inset(0 0 0 '+ds*100+'%)':'none';$('hb').style.opacity=sm(t,5.9,8);$('hc').style.opacity=sm(t,13.4,14.9);
 cx.clearRect(0,0,1080,1920);
 if(t>5&&t<6.1)for(const g of G){const t0=5.02+(g.x-60)/960*.6+g.d*.1,k=cl((t-t0)/.55);if(k<=0||k>=1)continue;const e=k*k;cx.globalAlpha=(1-k*k)*1;cx.fillStyle=g.c;const x=mix(g.x+Math.sin(k*7+g.d*9)*50*k,285,e),y=mix(g.y-90*k*g.d,270,e),s=g.s*(1-.75*k);cx.save();cx.translate(x,y);cx.rotate(k*9*g.d);cx.fillRect(-s/2,-s/2,s,s);cx.restore()}
 // diez propósitos: caen a plomo en febrero
 for(let i=0;i<10;i++){const e=$('l'+i),on=t>=TI(i)&&t<8.5;e.style.opacity=on?1:0;if(!on)continue;const h=hit(t,TI(i)),X=95+(i%2)*460,Y=770+Math.floor(i/2)*178,t0=7.42+Math.floor(hs(i,5)*10)*.03,f=Math.max(0,t-t0),pre=sm(t,7.1,7.42)*(f?0:1);
  e.style.transform='translate('+(X+(hs(i,6)-.5)*900*f+Math.sin(t*70+i)*7*pre)+'px,'+(Y+Math.sin(t*3+i)*5-420*f+3600*f*f)+'px) rotate('+((hs(i,7)-.5)*6+(hs(i,8)-.5)*560*f+h.i*4)+'deg) scale('+h.s*(1-.08*h.i)+')';sh(h.i,.25,i)}
 // niveles: dos abiertos, el resto con candado
 const nv=t>=8.6&&t<13.5,ex=sm(t,13.36,13.5);for(let i=0;i<7;i++){const e=$('f'+i),h=hit(t,FI(i));e.style.opacity=nv&&h.v?1-ex:0;if(!nv||!h.v)continue;const ab=i<2||(i==2&&t>=AB),pu=i==2&&t>=AB?hit(t,AB):0,tem=i==2?sm(t,12.3,AB)*(t<AB?1:0):0,foc=i==0&&t>11.35&&t<12.5?.05*sm(t,11.35,11.5):0;
  e.style.transform='translate('+((i>1&&h.k<1?0:0)+Math.sin(t*75)*13*tem+Math.sin(t*2+i)*5)+'px,'+(720+i*124+Math.sin(t*2.6+i*.7)*4)+'px) scale('+h.s*(1-.08*h.i)*(1+foc+(pu?.12*Math.max(0,pu.i):0))+')';e.firstChild.style.opacity=ab?0:1;e.lastChild.style.opacity=ab?1:0;sh(h.i,.45,i);if(pu)sh(pu.i,1,i);
  const m=e.querySelectorAll('.ck i');m.forEach((c,j)=>{let k=0;if(i==0)k=hit(t,CK(j)).v?1:j<2&&t>10?0:0;if(i==1)k=j<3&&t>11.4+j*.3?1:0;c.firstChild.style.opacity=k;c.style.background=k?'#22d391':'#ffffff30';c.style.transform='scale('+(i==0&&k?1+.5*Math.max(0,hit(t,CK(j)).i):1)+')'})}
 const lf=t-AB;$('lk').style.opacity=lf>=0&&lf<.9?1-sm(lf,.6,.9):0;$('lk').querySelector('.arco').setAttribute('transform','rotate(38 44 34)');$('lk').style.transform='translate('+(110+520*lf)+'px,'+(940-1150*lf+2100*lf*lf)+'px) rotate('+lf*620+'deg) scale('+(1+lf*1.1)+')';
 // la palabra: siete huecos vacíos, y se escriben de golpe
 const cj=t>=13.7&&t<16.14,ch=hit(t,13.7);$('caja').style.opacity=cj?1:0;$('caja').style.transform='translateY('+(1330+Math.sin(rt*2.5)*8)+'px) scale('+(ch.s*(1-.08*ch.i)*(t>C0?1+.1*Math.max(0,hit(t,C0).i):1+.03*Math.sin(rt*9))*(1-sm(t,16.04,16.14)*.3))+')';[...document.querySelectorAll('.sl')].forEach((e,i)=>{const h=hit(t,C0-.02+i*.035);e.firstChild.style.opacity=h.v?1:0;e.style.background=!h.v&&Math.floor(t*8)%7==i&&t<15?'#aeb2ff':'#e7e9f6';e.style.transform='scale('+(1+.25*Math.max(0,h.v?h.i:0))+')'});
 // la hoja de verdad
 const X=[[[-900,600],[90,560],-17],[[1200,900],[240,960],14],[[-1100,1500],[30,1130],-7],[[160,-1300],[160,560],-3]];SX.forEach((id,i)=>{const e=$(id),k=t<C0?0:1-Math.pow(1-cl((t-C0-i*.05)/.4),4),[a,b,r]=X[i],q=sm(t,17.8,18.3);e.style.opacity=t>=C0?1:0;const d=rt-C0;e.style.transform='translate('+(mix(a[0],b[0],k)+Math.sin(d*1.6+i*2)*22)+'px,'+(mix(a[1],b[1],k)+Math.cos(d*1.3+i)*20-d*14*(i%2?1:-1))+'px) rotate('+(r*(3-2*k)+Math.sin(d*1.1+i)*3)+'deg) scale('+(1+d*.012)+')'});
 $('osc').style.opacity=t<C0?0:.6*sm(t,C0+.05,C0+.2)*(t<16.1?.2:1)+.3*sm(t,16.1,16.3);
 const cm=(e,t0,t1,x,y,r)=>{const h=hit(t,t0),o=t>=t0&&t<t1;e.style.opacity=o?1:0;e.style.transform='translate('+x+'px,'+(y+Math.sin(t*2.4+x)*7)+'px) rotate('+(r+h.i*3)+'deg) scale('+h.s*(1-.08*h.i)+')'};cm($('k1'),16.14,17.86,70,330,-2);cm($('k2'),T[56]+.05,17.86,250,520,2);
 // envío
 const u=cl((t-17.95)/1.9);$('avi').style.opacity=t>17.92?1:0;$('avi').style.transform='translate('+mix(-380,1150,u)+'px,'+(1330-Math.sin(u*9)*70-330*u*u)+'px) rotate('+(Math.cos(u*9)*-10+4)+'deg)';
 const ph=hit(t,19.0);$('pil').style.opacity=ph.v?1:0;$('pil').style.transform='translate(540px,1420px) translate(-50%,-50%) rotate(-2deg) scale('+ph.s*(1-.1*ph.i)*(1+.035*Math.sin(t*9))+')';if(ph.v)sh(ph.i,1,3);$('marca').style.opacity=sm(t,18,18.4);
 // contador: último grano a cámara lenta
 const q=cl(1-t/C0),w=34*(1-q),big=sm(t,14.94,15.1)*(1-sm(t,C0,C0+.08));$('ra').setAttribute('y',46-34*q);$('ra').setAttribute('height',34*q);$('rb').setAttribute('y',84-w-1);$('rb').setAttribute('height',w+1);$('hilo').style.opacity=t<14.95?1:0;$('hilo').setAttribute('stroke-dashoffset',-t*40);
 const gk=cl((t-15.05)/(C0-15.05));$('gr').style.opacity=t>14.98&&t<C0?1:0;$('gr').setAttribute('cy',46+gk*gk*8+gk*12);
 $('n').textContent='Se abre en 0:'+String(Math.max(0,Math.ceil(C0-t))).padStart(2,'0');const pu=Math.exp(-(((t-C0%1+1)%1))*9)*(.05+.1*sm(t,11,15))+(t>2.72?Math.exp(-(t-2.72)*6)*.3:0);$('ct').style.opacity=t<C0?1:1-sm(t,C0,C0+.1);$('ct').style.transform='translateY('+big*620+'px) scale('+(1+pu)*(1+big*.35)*(1+2*sm(t,C0,C0+.1))+')';$('ct').firstChild.style.transform='translate('+big*258+'px,'+-big*210+'px) scale('+(1+big*1.9)+')';$('n').style.transform='translateX('+-big*52+'px)';
 $('vin').style.opacity=sm(t,14.9,15.2)*(t<C0?.9:0);$('bl').style.opacity=t>=C0-.01?.85*(1-sm(t,C0,C0+.22)):0;
 if(t>=C0){const h=hit(t,C0,.01);sh(h.i,1.5,9)}
 $('cam').style.transform='translate('+sx+'px,'+sy+'px) scale('+(1.03+z+.05*sm(t,14.9,C0)*(t<C0?1:0))+')';$('cam').style.filter=t>14.95&&t<C0?'brightness('+(1-.45*big)+') blur('+big*7+'px)':'none'};

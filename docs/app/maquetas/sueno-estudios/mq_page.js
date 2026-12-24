// ---- luna: esfera por píxeles, con cráteres, color y fase ----
window.moon=(cv,f,px,on=true)=>{ const N=cv.width=cv.height=px; const c=cv.getContext('2d'); const im=c.createImageData(N,N); const R=N/2*0.98;
 let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647; const cr=[]; for(let i=0;i<70;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*0.95; cr.push([Math.cos(a)*r,Math.sin(a)*r,0.02+rnd()*rnd()*rnd()*0.2]);}
 const seas=[[-.3,-.35,.34],[.12,-.42,.24],[-.42,.08,.3],[.38,-.12,.26],[.05,.12,.2],[-.15,.5,.2]];
 const t=(1-2*f); // terminador
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const u=(x+.5-N/2)/R,v=(y+.5-N/2)/R,d=u*u+v*v; if(d>1.02)continue; const z=Math.sqrt(Math.max(0,1-d)); const edge=Math.min(1,Math.max(0,(1-Math.sqrt(d))*R));
  let sh=0; for(const [a,b,r] of seas){const q=Math.hypot(u-a,v-b)/r; if(q<1.3) sh+=0.3*Math.max(0,1-q/1.3);} let bump=0; for(const [a,b,r] of cr){const dx=u-a,dy=v-b,q=Math.hypot(dx,dy)/r; if(q<1.15){ const e=Math.max(0,1-Math.abs(q-.8)/.35); bump+= (q<.8? -.035*(1-q*q):0) + e*(-(dx+dy)/r)*.045;} }
  const w=Math.sqrt(Math.max(0,1-v*v)); const lit=on?Math.min(1,Math.max(0,((f>=.99?u+2:u-w*t)/.22)+.5)):0; const k=(0.82+0.28*z)*(1-sh)+bump;
  const m=(u+v+1.4)/2.8; const A=[255,250,240],B=[196,186,255],C=[126,140,255]; const g=m<.5?A.map((q,i)=>q+(B[i]-q)*m*2):B.map((q,i)=>q+(C[i]-q)*(m*2-1));
  const D=[44,40,92].map(q=>q*(0.55+.5*(1-z))*(1-sh*.8)); const i=(y*N+x)*4; for(let j=0;j<3;j++) im.data[i+j]=D[j]*(1-lit)+Math.min(255,g[j]*k*1.06)*lit; im.data[i+3]=255*edge; }
 c.putImageData(im,0,0); };
window.phase=(h,g=8)=>Math.max(0,Math.min(1,(h/g-.4)/.6));
const I=(d)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const MO='<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.500 9.500z"/>',SU='<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.400 1.400"/>';
const css=`
#slh,#sth{position:relative} .mq-top .sp{flex:1}
.mq-sky{position:absolute;inset:-80px -18px auto;height:640px;z-index:-1;pointer-events:none;background:radial-gradient(70% 46% at 50% 44%,rgba(98,84,255,.5),transparent 72%),radial-gradient(90% 40% at 80% 12%,rgba(190,90,255,.2),transparent 70%),linear-gradient(#0c0a2c,#0a0822 45%,transparent)}
html[data-m=papel] .mq-sky{background:radial-gradient(70% 46% at 50% 44%,rgba(120,110,255,.34),transparent 72%),linear-gradient(#d9d6f6,#e2dff2 50%,transparent)}
.mq-sky i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff}
html[data-m=papel] .mq-sky i{display:none}
.m-wk{display:grid;grid-template-columns:repeat(7,1fr);margin:12px 0 0} .m-wk div{display:grid;justify-items:center;gap:6px;font-size:13px;color:var(--mut)} .m-wk canvas{width:34px;height:34px} .m-wk .s{color:var(--ink);font-weight:600} .m-wk .s canvas{border-radius:50%;box-shadow:0 0 0 3px #0d0b2c,0 0 0 4.5px #fff} html[data-m=papel] .m-wk .s canvas{box-shadow:0 0 0 3px #e2dff2,0 0 0 4.5px #17161a}
.m-big{display:block;width:226px;height:226px;margin:26px auto 22px;border-radius:50%;box-shadow:0 0 70px 6px rgba(140,130,255,.55),0 0 150px 30px rgba(100,80,255,.32)}
.mq-h{text-align:center;font-weight:400;font-size:30px;line-height:1.15;letter-spacing:-.6px;margin:0} .mq-p{text-align:center;color:var(--mut);font-size:15px;margin:6px 0 0} .mq-p u{text-decoration:none;color:var(--ink)}
.m-card{margin-top:26px;padding:18px;border-radius:30px;background:linear-gradient(120deg,rgba(91,72,255,.34),rgba(255,150,90,.2)),var(--sf);box-shadow:inset 0 0 0 1px var(--ln)}
.m-card h3{margin:0 0 14px;font-weight:500;font-size:18px;display:flex;justify-content:space-between} .m-card h3 small{font-weight:400;font-size:15px;color:var(--mut)}
.m-night{height:14px;border-radius:9px;background:linear-gradient(90deg,#4a3bff,#8a5cff 45%,#ff8fb0 78%,#ffc56b);box-shadow:0 0 22px -4px #7b5cff}
.m-ends{display:flex;justify-content:space-between;margin:12px 0 16px} .m-ends div{display:flex;gap:10px;align-items:center;font-size:14px;color:var(--mut);line-height:1.2} .m-ends b{display:block;font-weight:500;font-size:22px;color:var(--ink)} .m-ends div:last-child{text-align:right;flex-direction:row-reverse}
body.halo .halo .mq-go:not(#x):not(#y),body.halo .mq-go:not(#x):not(#y){width:100%;height:54px;border:0;border-radius:99px;font:500 17px/1 var(--f);color:#fff;background:linear-gradient(100deg,#5a48ff,#9a5cff);box-shadow:inset 0 0 0 1px rgba(255,255,255,.28),0 12px 30px -12px #6a4cff}
.mq-s{margin:34px 4px 4px;font-weight:500;font-size:20px;letter-spacing:-.2px} .mq-sp{margin:0 4px 16px;color:var(--mut);font-size:15px}
.m-ch{position:relative;height:196px;margin:0 0 0;display:grid;grid-template-columns:repeat(7,1fr);padding-left:44px} .m-ch .c{position:relative} .m-ch .c i{position:absolute;left:50%;width:18px;margin-left:-9px;border-radius:9px;background:linear-gradient(#6a55ff,#b48bff)} .m-ch .c.s i{background:linear-gradient(#ffd9a0,#ff8fb0);box-shadow:0 0 16px -2px #ff9fb0} .m-ch .c b{position:absolute;bottom:0;width:100%;text-align:center;font-weight:400;font-size:13px;color:var(--mut)} .m-ch .c.s b{color:var(--ink);font-weight:600} .m-ch .mln{position:absolute;left:0;right:0;margin:0;border:0;border-top:1px dashed var(--ln)} .m-ch .mln::before{content:attr(data-t);position:absolute;left:0;top:-9px;font-size:12px;color:var(--mut);background:var(--bg);padding-right:6px}
.mq-r{display:flex;align-items:center;gap:14px;padding:12px 4px;font-size:17px;line-height:1.25} .mq-r+.mq-r{border-top:1px solid var(--ln)} .mq-r i{width:44px;height:44px;flex:none;border-radius:15px;display:grid;place-items:center;color:#fff;background:linear-gradient(140deg,var(--a),var(--b))} .mq-r span{flex:1} .mq-r small{display:block;color:var(--mut);font-size:14px} .mq-r em{color:var(--mut);font-style:normal;font-size:20px}
/* estudios */
.e-glow{position:absolute;inset:-80px -18px auto;height:560px;z-index:-1;background:radial-gradient(75% 44% at 24% 62%,color-mix(in srgb,var(--b) 46%,transparent),transparent 74%),radial-gradient(80% 36% at 80% 18%,rgba(178,60,255,.26),transparent 72%)} html[data-m=papel] .e-glow{opacity:.6}
.e-sh{display:flex;align-items:flex-end;gap:9px;height:246px;margin:14px -18px 0;padding:0 18px;overflow:hidden;position:relative}
.e-sh::after{content:'';position:absolute;left:0;right:0;bottom:0;height:9px;background:linear-gradient(rgba(255,255,255,.26),rgba(255,255,255,.06))} html[data-m=papel] .e-sh::after{background:linear-gradient(#fff,#cfc8bc)}
.e-b{position:relative;flex:none;width:66px;height:178px;margin-bottom:9px;border-radius:14px 14px 5px 5px;background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(255,255,255,.16) 16%,transparent 34%,transparent 78%,rgba(0,0,0,.3)),linear-gradient(170deg,var(--a),var(--b));color:#fff;opacity:.72} .e-b span{position:absolute;left:0;right:0;bottom:16px;top:46px;writing-mode:vertical-rl;transform:rotate(180deg);display:flex;align-items:center;font-weight:500;font-size:18px;text-shadow:0 1px 8px rgba(0,0,0,.35)} .e-b small{position:absolute;top:13px;left:0;right:0;text-align:center;font-weight:600;font-size:14px;line-height:1.05;text-shadow:0 1px 6px rgba(0,0,0,.35)}
.e-b.on{width:84px;height:222px;opacity:1;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55),0 0 46px -4px var(--b)} .e-b.on span{font-size:22px} .e-b.on small{font-size:16px} .e-b.pl{background:none;opacity:1;color:var(--mut);box-shadow:inset 0 0 0 1.5px var(--ln);display:grid;place-items:center;width:54px;height:150px}
.e-d{margin:18px 4px 0} .e-d h2{margin:0;font-weight:500;font-size:26px;letter-spacing:-.5px;display:flex;justify-content:space-between;align-items:center} .e-d h2 small{font-weight:400;font-size:15px;color:var(--mut);letter-spacing:0} .e-d p{margin:4px 0 0;font-size:15.5px;color:var(--mut)} .e-d p b{font-weight:500;color:var(--ink)}
.e-seg{display:grid;grid-template-columns:repeat(5,1fr);margin:16px 0 12px;padding:4px;border-radius:99px;background:var(--gl);box-shadow:inset 0 0 0 1px var(--ln);font-size:15px;text-align:center;line-height:40px} .e-seg .on{border-radius:99px;background:var(--ink);color:var(--bg);font-weight:600}
body.halo .e-go:not(#x):not(#y):not(#z){background:linear-gradient(100deg,var(--a),var(--b));color:#10131c;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4),0 12px 30px -12px var(--b)}
.e-w{display:grid;grid-template-columns:repeat(7,1fr);gap:10px;height:130px;align-items:end;text-align:center;font-size:13px;color:var(--mut)} .e-w div{display:grid;gap:6px} .e-w p{margin:0;display:grid;gap:3px} .e-w p i{display:block;border-radius:7px;background:linear-gradient(var(--a),var(--b))} .e-w .z i{height:6px;background:var(--ln)} .e-w .s{color:var(--ink);font-weight:600}
.k-lime{--a:#d2ec5a;--b:#3fb56a}.k-ice{--a:#6cc0ff;--b:#2b46ff}.k-sand{--a:#ffce7d;--b:#e0701c}.k-plum{--a:#ff8ce0;--b:#a23cff}.k-vio{--a:#b49bff;--b:#5b2bd6}.k-mint{--a:#62f5b0;--b:#0f9a6a}
.run{position:absolute;inset:-10px 0 auto;height:852px;display:flex;flex-direction:column;align-items:center;padding:74px 22px 0} .run .bg{position:absolute;inset:-60px 0 -60px;z-index:-1;background:radial-gradient(90% 46% at 50% 42%,color-mix(in srgb,var(--b) 62%,transparent),transparent 78%),#04050c}
.disc{position:relative;width:286px;height:286px;margin:34px 0 34px;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 2px rgba(255,255,255,.3),0 0 90px -6px var(--b);background:rgba(4,8,30,.6)} .disc .w{position:absolute;left:-20%;right:-20%;bottom:0;height:62%} .disc .t{position:absolute;inset:0;display:grid;place-items:center;font-size:62px;color:#fff;filter:drop-shadow(0 2px 8px rgba(0,30,15,.7))}
.run .mq-go{height:58px} .run .lk{margin-top:18px;font-size:16px;color:rgba(255,255,255,.75)}
`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
const stars=Array.from({length:44},(_,i)=>`<i style="left:${(i*37.7)%100}%;top:${(i*53.3)%72}%;opacity:${.25+((i*7)%10)/14};${i%9?'':'width:3px;height:3px'}"></i>`).join('');
const nights=[['X',7,23.5],['J',8,23.1],['V',6.5,24.6],['S',5.5,26],['D',8,25],['L',7,23.6],['M',8,23.25]];
window.mqSleep=()=>{ const r=document.getElementById('slh'); const top=r.querySelector('.ax-top'); [...r.children].forEach(x=>x!==top&&x.remove());
 r.insertAdjacentHTML('beforeend',`<div class="mq-sky">${stars}</div>
 <div class="m-wk">${nights.map((n,i)=>`<div class="${i===6?'s':''}"><canvas data-h="${n[1]}"></canvas>${n[0]}</div>`).join('')}</div>
 <canvas class="m-big" data-h="${window.H||8}"></canvas>
 <h2 class="mq-h">${window.H?'Dormiste 6 h':'Luna llena: dormiste 8 h'}</h2><p class="mq-p">${window.H?'Te faltaron 2 h para la luna llena.':'De 23:15 a 07:15.'} <u>Cambiar ›</u></p>
 <div class="m-card"><h3>Esta noche<small>8 h de sueño</small></h3><div class="m-night"></div><div class="m-ends"><div>${I(MO)}<span>A la cama<b>23:00</b></span></div><div>${I(SU)}<span>Despertar<b>07:15</b></span></div></div><button class="mq-go">Me voy a dormir</button></div>
 <h3 class="mq-s">Te faltan 6 h esta semana</h3><p class="mq-sp">Acostarte 30 min antes ya ayuda. El sábado fue la noche más corta.</p>
 <div class="m-ch"><div class="mln" data-t="23:00" style="top:18px"></div><div class="mln" data-t="03:00" style="top:70px"></div><div class="mln" data-t="07:00" style="top:122px"></div>${nights.map((n,i)=>`<div class="c${i===6?' s':''}"><i style="top:${18+(n[2]-23)*13}px;height:${n[1]*13}px"></i><b>${n[0]}</b></div>`).join('')}</div>
 <h3 class="mq-s">Para dormir mejor</h3>
 <div class="mq-r k-ice"><i>${I('<path d="M4 9h10a2.500 2.500 0 1 0-2.500-2.500M4 13h14a2.500 2.500 0 1 1-2.500 2.500M4 17h6"/>')}</i><span>Respirar 1 minuto<small>Para bajar el ritmo en la cama</small></span><em>›</em></div>
 <div class="mq-r k-sand"><i>${I('<path d="M5 9.500h11.500V15a4.500 4.500 0 0 1-4.500 4.500H9.500A4.500 4.500 0 0 1 5 15zM16.500 11H18a2.300 2.300 0 0 1 0 4.600h-1.600M8.500 6.500v-2M12.500 6.500v-2"/>')}</i><span>Qué te quita sueño<small>Con café duermes 45 min menos</small></span><em>›</em></div>
 <div class="mq-r k-vio"><i>${I(MO)}</i><span>Tu plan para esta noche<small>22:00 deja el móvil</small></span><em>›</em></div><div style="height:90px"></div>`);
 r.querySelectorAll('canvas').forEach(c=>moon(c,phase(+c.dataset.h),c.className?680:102)); };
const bk=[['Matemáticas','lime','21 días'],['Historia','ice','24 días'],['Inglés','sand','29 días'],['Biología','plum','']];
window.mqStudy=()=>{ const r=document.getElementById('sth'); const top=r.querySelector('.ax-top'); [...r.children].forEach(x=>x!==top&&x.remove());
 const wk=[[['lime',44],['ice',40]],[['lime',50],['sand',22]],0,0,0,0,0];
 r.insertAdjacentHTML('beforeend',`<div class="e-glow k-lime"></div>
 <div class="e-sh">${bk.map((b,i)=>`<div class="e-b k-${b[1]}${i?'':' on'}"><small>${b[2].replace(' ','<br>')}</small><span>${b[0]}</span></div>`).join('')}<div class="e-b pl">${I('<path d="M12 6v12M6 12h12"/>')}</div></div>
 <div class="e-d"><h2>Matemáticas<small>Ver ›</small></h2><p><b>Examen en 21 días.</b> Llevas 2 h 30 min.</p></div>
 <div class="e-seg"><span>15</span><span class="on">25 min</span><span>45</span><span>60</span><span>Libre</span></div>
 <button class="mq-go e-go k-lime">Estudiar 25 min</button>
 <h3 class="mq-s">2 h 45 min esta semana</h3><p class="mq-sp">Lo que más, Matemáticas.</p>
 <div class="e-w">${wk.map((w,i)=>`<div class="${w?'':'z'}${i===1?' s':''}"><p>${w?w.map(x=>`<i class="k-${x[0]}" style="height:${x[1]}px"></i>`).join(''):'<i></i>'}</p>${'LMXJVSD'[i]}</div>`).join('')}</div>
 <h3 class="mq-s">Para el examen</h3>
 <div class="mq-r k-ice"><i>${I('<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>')}</i><span>Plan<small>Hoy toca Historia</small></span><em>›</em></div>
 <div class="mq-r k-plum"><i>${I('<rect x="4" y="7.500" width="12" height="12.500" rx="2.500"/><path d="M8.500 4.500H17A3 3 0 0 1 20 7.500V16"/>')}</i><span>Tarjetas<small>12 para repasar hoy</small></span><em>›</em></div>
 <div class="mq-r k-mint"><i>${I('<path d="M4.500 19.500V12M10 19.500V5M15.500 19.500V9M20 19.500h-17"/>')}</i><span>Progreso<small>Tus horas y semanas</small></span><em>›</em></div><div style="height:90px"></div>`); };
window.mqRun=()=>{ const r=document.getElementById('sth'); r.innerHTML=`<div class="run k-lime"><div class="bg"></div><div style="font-size:24px;color:#fff;font-weight:500">Matemáticas</div><div style="color:rgba(255,255,255,.7);margin-top:4px">Acabas a las 17:36</div><div class="disc"><svg class="w" viewBox="0 0 400 200" preserveAspectRatio="none"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#5fae4e"/><stop offset="1" stop-color="#0e5a3a"/></linearGradient></defs><path d="M0 26C50 6 90 6 140 24S240 44 290 24 370 8 400 20V200H0z" fill="url(#g)" opacity=".45"/><path d="M0 34C60 50 100 48 150 32S250 12 300 30 370 42 400 34V200H0z" fill="url(#g)"/></svg><div class="t"><span id="mqt"></span></div></div><button class="mq-go" style="background:#fff!important;color:#10131c!important">Pausa</button><div class="lk">Terminar y guardar</div></div>`; dm(document.getElementById('mqt'),'15:30'); document.getElementById('hbar').style.display='none'; };

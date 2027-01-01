const run=require('./eng.cjs');
const lb=(n,t,x,y)=>`<div class="lb" style="left:${x}px;top:${y}px"><b>${n}</b>${t}</div>`;
const go=(g)=>async(p,st)=>{await p.evaluate(g=>document.querySelector(`#hbar button[data-g="${g}"]`).click(),g);for(let i=0;i<70;i++)await st(33)};
const tab=(s)=>async(p,st)=>{await p.evaluate(s=>document.querySelector(s).click(),s);for(let i=0;i<40;i++)await st(33)};
const up=(n,t)=>`<div class="gr" style="top:0;height:430px;background:linear-gradient(#000 72%,transparent)"></div><div class="tx" style="top:232px"><b>${n}</b>${t}</div>`;
const dn=(n,t,y=1375)=>`<div class="gr" style="top:${y-170}px;bottom:0;background:linear-gradient(transparent,#000000f2 24%,#000000f2 46%,#000000a8)"></div><div class="tx" style="top:${y}px"><b>${n}</b>${t}</div>`;
const only='#hoyh>*:not(:has([data-orb])),#hoyh .hx-top,#hbar{opacity:0!important}';
const S={
 orbe:{dur:3,pre:4,css:`#view-hoy .hx-top,#hbar,#hoyh *{visibility:hidden}#hoyh [data-orb],#hoyh [data-orb] *{visibility:visible}`,cam:[[0,195,232,246],[3,195,232,268]],
  dedo:[{t:.02,a:[150,262],d:1},{t:.5,a:[258,190],v:.48},{t:.85,a:[136,214],v:.35},{t:1.1,a:[215,270],d:0,v:.25},{t:1.35,a:[205,236],d:1,v:.25},{t:2.3,a:[206,237],d:0}],
  html:`<div class="tx" style="top:262px;font-size:190px">The art of</div><div class="tx" style="top:1385px;font-size:190px">app design</div><div class="tx" id="sb" style="top:1610px;font:500 50px/1 Urbanist;opacity:.0">Hay seis. Quédate con una.</div>`,js:`window.__ov=t=>{sb.style.opacity=Math.min(1,Math.max(0,(t-1)/.3))}`},
 habitos:{dur:3.5,cam:[[0,195,240,300],[.6,195,346,390],[3.7,195,346,384]],
  dedo:[{t:.65,a:'#hoyh .hx-hb[data-id="h2"]',d:'c'},{t:1.45,a:'#hoyh .hx-hb[data-id="h3"]',d:'c'},{t:2.25,a:'#hoyh .hx-hb[data-id="h5"]',d:'c'}],html:up(1,'Cada hábito, una luz')},
 viaje:{dur:4.1,cam:[[0,195,497,390],[1,195,497,390],[2,195,620,310],[4.1,195,620,300]],
  dedo:[{t:.3,a:'#hbar [data-g="1"]',d:'c'},{t:2.05,a:'#hbar [data-g="2"]',d:'c'},{t:2.65,a:'#hbar [data-g="3"]',d:'c'},{t:3.25,a:'#hbar [data-g="4"]',d:'c'}],html:up(2,'El orbe viaja contigo')},
 luna:{dur:2.9,setup:go(2),cam:[[0,195,250,390],[2.9,195,250,372]],
  dedo:[{t:.4,a:'#slh [data-n="2027-01-12"]',d:'c'},{t:1.2,a:'#slh [data-n="2027-01-10"]',d:'c'},{t:2,a:'#slh [data-n="2027-01-09"]',d:'c'}],html:dn(3,'Duermes y se llena')},
 estudio:{dur:3.7,css:'#sth [data-bt]{visibility:hidden}#sth .sd-tmr{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55)!important}#sth :has(>.sd-tmr){position:relative}#sth :has(>.sd-tmr)::before{content:"";position:absolute;left:50%;top:var(--gy,173px);width:560px;height:560px;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--c2) 85%,transparent) 50%,color-mix(in srgb,var(--c2) 38%,transparent) 62%,color-mix(in srgb,var(--c2) 11%,transparent) 77%,transparent)}',js:`const q_=document.querySelector('#sth .sd-tmr');window.__ov=()=>{const P=q_.parentElement;P.style.setProperty('--gy',(q_.offsetTop+q_.offsetHeight/2)+'px')}`,setup:go(3),cam:[[0,195,330,372],[1.1,195,346,390],[2.2,195,325,366],[3.7,195,325,356]],
  dedo:[{t:.2,a:'#sth [data-pick]:nth-child(2)',d:'c'},{t:.8,a:'#sth [data-pick]:nth-child(4)',d:'c'},{t:1.4,a:'#sth [data-pickers] [data-start]',d:'c'}],
  vel:t=>t<1.8?1:1+880*Math.min(1,(t-1.8)/.5),html:dn(4,'El tiempo es agua',1440)},
 mes:{dur:2.8,setup:tab('#view-hoy .htabs [data-tab="habitos"]'),cam:[[0,195,300,390],[2.8,195,290,370]],
  dedo:[{t:.35,a:'#hbh [data-mo="-1"]',d:'c'},{t:1.15,a:'#hbh [data-mo="-1"]',d:'c'},{t:1.95,a:'#hbh [data-mo="1"]',d:'c'}],html:dn(5,'El mes llega en ola')},
 agenda:{dur:3.2,setup:async(p,st)=>{await go(1)(p,st);await tab('#agh [data-p="1"]')(p,st)},cam:[[0,195,466,390],[3.2,195,466,380]],
  dedo:[{t:.3,a:[112,532],d:1},{t:1.45,a:[350,450],v:.5},{t:2.15,a:[302,660],v:.4},{t:2.85,a:[302,662],d:0}],html:up(6,'Mantén pulsado')},
 final:{dur:5.6,seed:11,setup:async(p,st)=>{for(const h of ['h2','h3','h5']){await p.evaluate(h=>document.querySelector(`#hoyh .hx-hb[data-id="${h}"]`).click(),h);for(let i=0;i<45;i++)await st(33)}await go(4)(p,st)},
  cam:[[0,195,530,352],[.8,195,497,390],[1.7,195,346,390],[2.7,195,232,306],[5.6,195,232,294]],dedo:[{t:.2,a:'#hbar [data-g="0"]',d:'c'}],css:`.fin .hx-top,.fin #hbar,.fin #hoyh *{opacity:var(--o,1)}.fin #hoyh [data-orb],.fin #hoyh [data-orb] *,.fin #hoyh .pc-a,.fin #hoyh *:has([data-orb]){opacity:1}`,
  html:`<div class="tx" id="q" style="top:200px;font-size:128px">¿Con cuál te quedas?</div><div class="tx" id="q2" style="top:1330px;font:500 54px/1 Urbanist">Comenta su número</div>
  <div id="q3" style="position:absolute;left:50%;top:1420px;width:640px;margin-left:-320px;height:104px;border-radius:60px;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;gap:22px;font:600 48px Urbanist"><svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/></svg>Compártelo</div>
  <div class="tx" id="q4" style="top:1572px;font:600 60px/1.1 Urbanist">Konsta<div style="font:400 38px/1.4 Urbanist;opacity:.75">De constancia.</div></div>`,
  js:`document.documentElement.classList.add('fin');const E=u=>{u=Math.min(1,Math.max(0,u));return 1-(1-u)**3};window.__ov=t=>{document.documentElement.style.setProperty('--o',1-E((t-2.1)/.5));[[q,2.5],[q2,2.95],[q3,3.3],[q4,3.7]].forEach(([e,a])=>{const u=E((t-a)/.45);e.style.opacity=u;e.style.transform='translateY('+(1-u)*50+'px)'})}`},
};
const n=process.argv[2];run(S[n],n).catch(e=>{console.log(n,e.message.slice(0,500));process.exit(1)});

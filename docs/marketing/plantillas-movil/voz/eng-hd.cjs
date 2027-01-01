// motor: la app de verdad con el reloj parado; cada fotograma avanza 1/60 s y se fotografía
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const FPS=60,VW=390,VH=844;
const ez=u=>u<=0?0:u>=1?1:u*u*u*(u*(6*u-15)+10);
const key=(K,t)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i],u=ez((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u)}return K.at(-1).slice(1)};
module.exports=async function run(S,name){
 const only=process.argv.includes('t')?process.argv[process.argv.indexOf('t')+1].split(',').map(Number):null;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:S.dpr||2,hasTouch:true,isMobile:true,locale:'es-ES',timezoneId:'Europe/Madrid'});
 const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.clock.install({time:new Date('2027-01-14T18:20:00+01:00')});
 await p.addInitScript(({s,r})=>{if(!localStorage.getItem('mi-vida'))localStorage.setItem('mi-vida',s);let x=r;Math.random=()=>(x=(x*16807)%2147483647)/2147483647},{s:fs.readFileSync('seed.json','utf8'),r:S.seed||7});
 await p.goto('http://localhost:5198/');await p.waitForFunction(()=>document.querySelector('#hbar .blob .ob'),null,{timeout:20000});
 await p.clock.pauseAt(new Date('2027-01-14T18:20:30+01:00'));await p.clock.runFor(4500);
 await p.addStyleTag({content:`#toasts{display:none!important} ${S.css||''}
 #zz{position:fixed;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;z-index:99999;pointer-events:none;font-family:Urbanist;color:#fff;contain:layout}
 #zz .gr{position:absolute;left:0;right:0} #zz .tx{position:absolute;left:0;right:0;text-align:center;font:400 104px/1 'Instrument Serif';letter-spacing:-.01em;text-shadow:0 0 40px #000} #zz .tx b{font:600 40px/68px Urbanist;display:inline-block;width:68px;height:68px;border-radius:50%;background:#fff;color:#000;text-shadow:none;vertical-align:22px;margin-right:24px}
 #zz .lb{position:absolute;display:flex;align-items:center;gap:22px;font-weight:500;font-size:46px;letter-spacing:-.01em;background:rgba(10,10,16,.62);border:2px solid rgba(255,255,255,.2);border-radius:60px;padding:14px 38px 14px 16px;backdrop-filter:blur(18px)}
 #zz .lb b{width:66px;height:66px;border-radius:50%;background:#fff;color:#000;display:grid;place-items:center;font:600 42px Urbanist}
 #zf{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.34);border:1.5px solid rgba(255,255,255,.75);box-shadow:0 2px 14px rgba(0,0,0,.35);z-index:99998;pointer-events:none;opacity:0}`});
 await p.evaluate(h=>{const z=document.createElement('div');z.id='zz';z.innerHTML=h||'';const f=document.createElement('div');f.id='zf';document.body.append(z,f);
  const seen=new WeakMap();window.__st=dt=>{for(const a of document.getAnimations()){let t=seen.get(a);if(t===undefined){t=a instanceof CSSTransition?dt:0;try{a.pause()}catch{continue}}else t+=a instanceof CSSTransition?dt:Math.min(dt,40);seen.set(a,t);const e=a.effect.getComputedTiming().endTime;try{if(t>=e)a.finish();else a.currentTime=t}catch{}}}},S.html);
 const cdp=await c.newCDPSession(p);
 const step=async(ms)=>{if(ms>120)await p.clock.fastForward(ms);else await p.clock.runFor(ms);await p.evaluate(d=>window.__st(d),ms)};
 const tap=async q=>{const l=typeof q==='string'?await p.evaluate(s=>{const e=[...document.querySelectorAll(s)].map(x=>x.getBoundingClientRect()).find(r=>r.width>0);if(!e)return[195,500];return[e.x+e.width/2,e.y+e.height/2]},q):q;return l};
 if(S.setup)await S.setup(p,step);if(S.js)await p.evaluate(S.js);
 for(let i=0;i<(S.pre??20);i++)await step(33);
 // dedo: [t,x|selector,y?,abajo]
 const F=(S.dedo||[]).map(f=>({...f}));let pos=[195,500],from=pos,fi=0,fa=0,down=false,ft=0,sq=1;
 const N=Math.round(S.dur*FPS);let ff=null;
 if(!only){ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','12','-g','1','-vf','scale=1560:3376:in_range=pc:out_range=tv:out_color_matrix=bt709','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`p_${name}.mp4`],{stdio:['pipe','inherit','inherit']})}
 const t0=Date.now();await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:50,topMax:50,bottom:20,bottomMax:20}}).catch(e=>console.log('SAFE',e.message));await p.addStyleTag({content:'#zz{display:none!important}'});for(let i=0;i<6;i++)await step(33);let ms=0;const subs=S.at?S.at.map(x=>[...x]):[];
 for(let k=0;k<N;k++){const t=k/FPS;
  while(subs.length&&subs[0][0]<=t)await subs.shift()[1](p);
  // dedo hacia su siguiente punto
  const g=F[fi];if(g){if(g.P===undefined){from=pos;ft=fi?F[fi-1].t:0;}if(g.d!=='u')g.P=await tap(g.a);
   const u=ez((t-Math.max(ft,g.t-(g.v||.45)))/(g.t-Math.max(ft,g.t-(g.v||.45))));
   if(t>=g.t){pos=g.P;await p.mouse.move(...pos);if(g.d===1){await p.mouse.down();down=true}if(g.d===0){await p.mouse.up();down=false}if(g.d==='c'){g.d='u';g.t=t+.09;await p.mouse.down();down=true}else if(g.d==='u'){await p.mouse.up();down=false;fi++}else fi++}
   else if(g.d!=='u'){pos=[from[0]+(g.P[0]-from[0])*u,from[1]+(g.P[1]-from[1])*u];await p.mouse.move(...pos)}}
  const show=g&&t>(g.h||0)||down;fa+=((show?1:0)-fa)*.16;sq+=((down?.78:1)-sq)*.3;
  const sp=S.vel?S.vel(t):1;ms+=1000/FPS*sp;const r=Math.round(ms);ms-=r;if(r)await step(r);
const x=0,y=0,w=390,h=844;
  await p.evaluate(([x,y,s,px,py,o,q,t])=>{zz.style.transform=`translate(${x}px,${y}px) scale(${s})`;zf.style.transform=`translate(${px}px,${py}px) scale(${q})`;zf.style.opacity=o;window.__ov&&window.__ov(t)},[x,y,w/1080,...pos,fa*(S.nodedo?0:1),sq,t]);
  if(only&&!only.some(o=>Math.abs(o-t)<.5/FPS))continue;
  const im=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:93,clip:{x,y,width:w,height:h,scale:4},captureBeyondViewport:false});
  const B=Buffer.from(im.data,'base64');if(only)fs.writeFileSync(`s_${name}_${t.toFixed(2)}.jpg`,B);else if(!ff.stdin.write(B))await new Promise(r=>ff.stdin.once('drain',r));
 }
 if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}
 console.log(name,N,'fot',((Date.now()-t0)/1000).toFixed(0)+'s');await b.close();
};

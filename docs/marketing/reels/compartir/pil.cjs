const {chromium}=require('playwright'),fs=require('fs');
const IC='<path d="M17 1.5l4 4-4 4M3 11.5v-2a4 4 0 0 1 4-4h14M7 22.5l-4-4 4-4M21 12.5v2a4 4 0 0 1-4 4H3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
const F=fs.readFileSync('/home/user/mi-vida/docs/marketing/reels/orbe/urbanist-latin-700-normal.woff2').toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:300}});
await p.setContent(`<style>@font-face{font-family:U;src:url(data:font/woff2;base64,${F})}body{margin:0;background:transparent}#c{position:absolute;left:540px;top:150px;display:flex;align-items:center;gap:24px;white-space:nowrap;border-radius:80px;font:700 56px U;letter-spacing:-.03em;padding:28px 48px 32px 38px;box-shadow:0 0 60px #6a6cff}svg{width:86px;height:86px;flex:none}</style><div id=c><svg viewBox="0 0 24 24">${IC}</svg><span>Comparte esta publicación</span></div>`);
await p.evaluate(()=>document.fonts.ready);
for(let i=0;i<105;i++){await p.evaluate(t=>{const c=document.getElementById('c'),s=c.firstChild,cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-(1-cl(x))**3,on=t>=1.6,e=t-1.6,k=eo(t/.4),o=k*(1-cl((t-3)/.25));
c.style.opacity=o;c.style.background=on?'#22c58a':'#fff';c.style.color=on?'#04261a':'#15161c';s.style.color=on?'#04261a':'#4346e8';s.style.transform=`rotate(${on?180*eo(e/.5):Math.sin(t*3)*8}deg)`;
c.style.transform=`translate(-50%,-50%) scale(${(.8+.2*k)*(t>1.44&&!on?.93:1+(on?.09*Math.exp(-e*6)*Math.cos(e*18):0))})`},i/30);await p.screenshot({path:'pil/'+String(i).padStart(3,'0')+'.png',omitBackground:true})}
await b.close()})()

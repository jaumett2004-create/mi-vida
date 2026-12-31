// Llaves / Un vídeo más: node w.cjs k n [desde] [hasta] · node w.cjs t 1,2 · node w.cjs ev
const {chromium}=require('playwright'),fs=require('fs');const S=__dirname,F='/home/user/mi-vida/docs/marketing/reels/orbe/urbanist-latin-700-normal.woff2',TM0=JSON.parse(fs.readFileSync(S+'/tm.json'));
const html=`<!doctype html><meta charset=utf-8><style>@font-face{font-family:U;font-weight:700;src:url(data:font/woff2;base64,${fs.readFileSync(F).toString('base64')})}*{margin:0}body{width:1080px;height:1920px;overflow:hidden;background:#07080f}svg{display:block;font-family:U}</style><svg id=v width=1080 height=1920 viewBox="0 0 1080 1920"><text font-weight=700>a</text></svg><script>window.TM0=${JSON.stringify(TM0)};${fs.readFileSync(__dirname+'/../lib.js','utf8')}
${fs.readFileSync(S+'/esc.js','utf8')}</script>`;
(async()=>{const a=process.argv.slice(2),br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
if(a[0]=='ev')fs.writeFileSync(S+'/ev.json',JSON.stringify(await p.evaluate(()=>EV)));
else if(a[0]=='t'){for(const t of a[1].split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:S+'/s_'+t+'.jpg',type:'jpeg',quality:85})}}
else{const[k,n]=a.map(Number);for(let i=k+n*Math.ceil((+a[2]||0)/n);i<(+a[3]||Math.round(TM0.DUR*30));i+=n){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:S+'/z/'+String(i).padStart(4,'0')+'.jpg',type:'jpeg',quality:93})}}await br.close()})();

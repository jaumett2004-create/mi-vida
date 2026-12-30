const {chromium}=require('playwright'),fs=require('fs');const S=__dirname,R='/home/user/mi-vida/docs/marketing/reels/orbe/';
const b=(f,t)=>`data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const html=`<meta charset=utf-8><style>@font-face{font-family:U;font-weight:700;src:url(${b(R+'urbanist-latin-700-normal.woff2','font/woff2')})}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#000;font:700 200px/1 U;color:#fff}
#cam{position:absolute;inset:0}#cam>*{position:absolute}.bg{inset:-120px;background:#07070b}#rojo{inset:-120px;background:radial-gradient(circle at 50% 48%,#ff3040,#d9001a 65%,#8d000f)}
.hw{left:-30px;top:260px;width:1140px}.hw img{width:1140px;display:block}
.p{left:0;top:0;white-space:nowrap;letter-spacing:-.04em;text-shadow:0 14px 0 #0004,0 10px 60px #000a}
#ct{position:absolute;left:0;right:0;top:215px;display:flex;gap:26px;justify-content:center;align-items:center;font-size:62px;z-index:9}#ct span{background:#000b;padding:14px 36px 18px;border-radius:60px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}#ct svg{height:122px}</style>
<div id=cam><div class=bg></div><div class=hw id=h1><img src="${b(S+'/h1.png','image/png')}"></div><div id=rojo></div><div class=hw id=h2><img src="${b(S+'/h2.png','image/png')}"></div></div>
<div id=ct><svg viewBox="0 0 60 92"><defs><linearGradient id=g x1=0 y1=1 x2=1 y2=0><stop offset=0 stop-color="#7feaff"/><stop offset=.5 stop-color="#5a68ff"/><stop offset=1 stop-color="#a98bff"/></linearGradient><clipPath id=a><path d="M10 8H50C50 28 34 36 32 46H28C26 36 10 28 10 8Z"/></clipPath><clipPath id=d><path d="M28 46H32C34 56 50 64 50 84H10C10 64 26 56 28 46Z"/></clipPath></defs><rect id=ra clip-path="url(#a)" x=5 width=50 fill="url(#g)"/><rect id=rb clip-path="url(#d)" x=5 width=50 fill="url(#g)"/><path d="M30 44V84" stroke="#b9b0ff" stroke-width=1.6 stroke-dasharray="3 2" id=hilo /><path d="M10 8H50C50 28 34 36 32 46C34 56 50 64 50 84H10C10 64 26 56 28 46C26 36 10 28 10 8Z" fill=none stroke="#fff" stroke-width=2.4 /><path d="M6 6H54M6 86H54" stroke="#fff" stroke-width=4.5 stroke-linecap=round /></svg><span id=n></span></div>
<script>
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),$=i=>document.getElementById(i),sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};
// palabra, entra, sale, x, y, tamaño, giro, fuerza
const P=[['¡PARA!',-0.05,0.44,540,930,335,-6,1.5],['Si',0.42,0.98,300,760,260,-5,.6],['te',0.52,0.98,640,770,260,4,.6],['vas…',0.62,0.98,560,1060,400,-4,1.1],
['tu',0.96,1.96,540,640,210,-4,.6],['2027',1.06,1.96,540,930,425,-4,1.5],['está',1.36,1.96,300,1230,190,3,.5],['en',1.44,1.96,590,1230,190,-3,.5],['juego',1.53,1.96,540,1430,300,-3,1],
['Si',2.02,9,270,740,210,-3,.5],['te',2.1,9,470,740,210,3,.5],['quedas',2.19,9,540,950,280,-2,.8],['es',2.5,9,205,1250,250,3,.7],['tuyo',2.6,9,665,1250,345,-4,1.6]];
const E=P.map(p=>{const e=document.createElement('div');e.className='p';e.textContent=p[0];e.style.fontSize=p[5]+'px';$('cam').append(e);return e});
window.render=t=>{let sx=0,sy=0,z=0;
P.forEach((p,i)=>{const e=E[i],d=t-p[1],D=.07;let v=t>=p[1]&&t<p[2];e.style.opacity=v?1:0;if(!v)return;const k=cl(d/D),imp=d>=D?Math.exp(-(d-D)*13)*Math.cos((d-D)*42):0;
 const s=k<1?1+2.6*(1-k*k):1-.13*imp*p[7]/1.5+ .035*(d-D);const g=p[6]*(k<1?3-2*k:1)+imp*2.5*p[7];
 e.style.filter=k<1?'blur('+(1-k)*16+'px)':'none';e.style.transform='translate('+p[3]+'px,'+p[4]+'px) translate(-50%,-50%) rotate('+g+'deg) scale('+s+')';
 if(d>=D&&d<D+.45){const q=Math.exp(-(d-D)*11)*p[7];sx+=Math.sin(d*88+i)*30*q;sy+=Math.cos(d*101+i*2)*34*q;z+=.035*q}});
 $('cam').style.transform='translate('+sx+'px,'+sy+'px) scale('+(1.03+z)+')';
 const fall=sm(t,.96,1.92),sal=sm(t,1.95,2.1),rot=-4+Math.sin(t*31)*1.3*(1-sal)+fall*(1-sal)*19,ty=fall*(1-sal)*190+Math.sin(t*2)*14,op=sm(t,.3,.46);
 const tr='translateY('+ty+'px) rotate('+rot+'deg) scale(1.06)';for(const h of[$('h1'),$('h2')])h.style.transform=tr;
 $('h2').style.opacity=op*.6*(1-sm(t,1.92,1.98));
 const r=t<1.94?2600:2600*(1-sm(t,1.94,2.12))**1.6;$('rojo').style.clipPath='circle('+r+'px at 455px 400px)';
 const L=24.4,q=cl(1-t/L),u=34*q,w=34*(1-q);$('ra').setAttribute('y',46-u);$('ra').setAttribute('height',u);$('rb').setAttribute('y',84-w-1);$('rb').setAttribute('height',w+1);$('hilo').setAttribute('stroke-dashoffset',-t*40);
 $('n').textContent='Se abre en 0:'+String(Math.ceil(L-t-.4)).padStart(2,'0');const pu=Math.exp(-((t%1))*9)*.05+(t>2.08?Math.exp(-(t-2.08)*6)*.3:0);$('ct').style.transform='scale('+(1+pu)+')'};
</script>`;
(async()=>{const [k,n]=process.argv.slice(2).map(Number);const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(let i=k;i<96;i+=n){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:S+'/z/'+String(i).padStart(4,'0')+'.jpg',type:'jpeg',quality:92})}await br.close()})();

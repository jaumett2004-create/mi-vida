// comp.cjs k n : final común «Compártelo, para que más gente lo vea» (129 fotogramas en c/)
const {chromium}=require('playwright'),fs=require('fs'),[k,n]=process.argv.slice(2).map(Number);
const F=fs.readFileSync('/home/user/mi-vida/docs/marketing/reels/orbe/urbanist-latin-700-normal.woff2').toString('base64');
const page=()=>{const cv=document.getElementById('c'),x=cv.getContext('2d'),cl=v=>Math.max(0,Math.min(1,v)),eo=v=>1-(1-cl(v))**3,spr=e=>e<=0?0:1-Math.exp(-e*7)*Math.cos(e*13);
const V=.1,IC=new Path2D('M17 1.5l4 4-4 4M3 11.5v-2a4 4 0 0 1 4-4h14M7 22.5l-4-4 4-4M21 12.5v2a4 4 0 0 1-4 4H3'),CY=1110,PR=V+.72;
const P=[];for(let r=0;r<8;r++)for(let c=0;c<7;c++){const X=90+c*150+(r%2?75:0),Y=655+r*132;if(X>1010||Math.abs(Y-CY)<135)continue;P.push({X,Y,d:Math.hypot(X-540,(Y-CY)*1.1),s:P.length})}
P.sort((a,b)=>a.d-b.d);P.forEach((p,i)=>p.t=V+1.0+1.35*(i/(P.length-1))**.8);window.PT=P.map(p=>p.t);
const W=[['Compártelo,',0,0,1],['para',1.04,1],['que',1.2,1],['más',1.36,1,1],['gente',1.6,1,1],['lo',1.92,2],['vea.',2.08,2]];
window.render=t=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,1080,1920);
 let g=x.createRadialGradient(540,CY,0,540,CY,300+640*eo((t-PR)/1.8));g.addColorStop(0,'rgba(88,92,255,.55)');g.addColorStop(.6,'rgba(120,60,255,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 for(let i=0;i<4;i++){const e=t-PR-i*.42;if(e<0)continue;const R=160+e*620,a=.6*(1-cl(e/1.5));if(a<=0)continue;x.strokeStyle=`rgba(150,160,255,${a})`;x.lineWidth=7;x.beginPath();x.ellipse(540,CY,R*1.15,R*.8,0,0,7);x.stroke()}
 for(const p of P){const e=t-p.t,s=spr(e);if(s<=0)continue;const f=eo(e/.35),X=540+(p.X-540)*f+Math.sin(t*2+p.s)*6,Y=CY+(p.Y-CY)*f+Math.cos(t*2.3+p.s*1.7)*7,R=50*s;
  g=x.createRadialGradient(X,Y,R*.6,X,Y,R*1.7);g.addColorStop(0,'rgba(110,110,255,.55)');g.addColorStop(1,'rgba(110,110,255,0)');x.fillStyle=g;x.fillRect(X-R*2,Y-R*2,R*4,R*4);
  g=x.createRadialGradient(X-R*.35,Y-R*.4,0,X,Y,R*1.15);g.addColorStop(0,'#cfe0ff');g.addColorStop(.45,'#6f86ff');g.addColorStop(1,'#7a35e8');x.fillStyle=g;x.beginPath();x.arc(X,Y,R,0,7);x.fill();
  x.strokeStyle='#fff';x.lineWidth=R*.1;x.lineCap='round';x.beginPath();x.arc(X,Y-R*.2,R*.24,0,7);x.stroke();x.beginPath();x.arc(X,Y+R*.62,R*.44,Math.PI*1.12,Math.PI*1.88);x.stroke()}
 const on=t>=PR,e=t-PR,a=cl(t/.12),s=(.75+.25*spr(t))*(on?1+.1*Math.exp(-e*6)*Math.cos(e*18)+.012*Math.sin(t*5):1-.09*cl((t-PR+.14)/.12));
 x.globalAlpha=a;x.translate(540,CY);x.scale(s,s);x.shadowColor=on?'#22c58a':'#6a6cff';x.shadowBlur=70;x.fillStyle=on?'#22c58a':'#fff';x.beginPath();x.roundRect(-460,-85,920,170,85);x.fill();x.shadowBlur=0;
 x.save();x.translate(-368,0);x.rotate(on?Math.PI*eo(e/.5):Math.sin(t*6)*.12);x.scale(4.1,4.1);x.translate(-12,-12);x.strokeStyle=on?'#04261a':'#4346e8';x.lineWidth=2.6;x.lineCap=x.lineJoin='round';x.stroke(IC);x.restore();
 x.fillStyle=on?'#04261a':'#15161c';x.font='700 62px U';x.letterSpacing='-2px';x.textBaseline='middle';x.fillText('Comparte esta publicación',-296,0);
 x.setTransform(1,0,0,1,0,0);x.font='700 116px U';x.letterSpacing='-3.5px';
 [0,1,2].forEach(l=>{const w=W.filter(q=>q[2]==l),sp=30,T=w.reduce((q,z)=>q+x.measureText(z[0]).width,0)+sp*(w.length-1);let X=540-T/2;for(const z of w){const m=x.measureText(z[0]).width,k=eo((t-V-z[1]+.06)/.16);x.globalAlpha=k;x.fillStyle=z[3]?'#ffc24a':'#fff';x.shadowColor='#000';x.shadowBlur=24;x.fillText(z[0],X,255+l*122+(1-k)*24);X+=m+sp}});x.shadowBlur=0;x.globalAlpha=1}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent(`<style>@font-face{font-family:U;src:url(data:font/woff2;base64,${F})}body{margin:0;font-family:U}canvas{display:block}</style><canvas id=c width=1080 height=1920></canvas><i style="position:absolute;opacity:0">x</i>`);await p.evaluate(()=>document.fonts.load('700 60px U'));await p.evaluate('('+page+')()');
if(!k)fs.writeFileSync('pt.json',JSON.stringify(await p.evaluate('PT')));
for(let i=k;i<129;i+=n){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:`c/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:95})}await b.close()})()

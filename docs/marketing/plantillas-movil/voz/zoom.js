// «¿Cuántas aciertas?»: de un primerísimo plano que no se reconoce… a lo que es de verdad
const ss=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(6*u-15)+10)},mi=(a,b,u)=>a+(b-a)*u,A0=2.35,A1=3.25;
// m: cámara pegada [x,y,aumento,gx,gy,gz] → deriva m2; f: cámara al abrirse
const IT=[
 {es:'seda',co:'vi',c:'orbe',n:270,a:.35,v:1,m:[.30,.27,11,0,16,14],m2:[.36,.34,9.5,6,-12,-8],f:[.5,.3,1.16,3,-7,-2,1090],q:'Son 4 cosas. ¿Cuántas aciertas?',r:'Tu día, en una nota.',D:4.7},
 {es:'rocas',co:'ce',c:'lunb',n:174,a:.1,v:.62,m:[.62,.305,11.5,-5,-14,-10],m2:[.50,.335,9.5,5,12,6],f:[.5,.36,1.2,4,7,2,1090],q:'¿Y esto?',r:'Lo que has dormido.',D:4.4},
 {es:'manoB',co:'mo',c:'estudio',n:300,a:2.13,v:.37,m:[.36,.575,9.5,8,14,10],m2:[.58,.50,8,-6,-12,-7],f:[.5,.42,1.3,3,-8,-2,1090],q:'¿Y esto?',r:'Lo que llevas estudiado.',D:4.4},
 {es:'manoAm',co:'am',c:'habitos',n:252,a:.5,v:.62,m:[.39,.80,11.5,-6,-14,-9],m2:[.53,.775,9.5,6,12,7],f:[.5,.52,1.22,4,8,2,1110],q:'¿Y esto?',r:'Un hábito cumplido.',D:4.4},
 {es:'seda',co:'vi',c:'final',n:336,a:2.45,v:.63,r0:'/f',fin:1,m:[.5,.215,2.6,0,-16,-6],f:[.5,.24,1.3,-3,7,2,800],q:'¿Cuántas has acertado?',D:4.8}];
let T0_=0;PL=IT.map((i,k)=>{const a=T0_;T0_+=i.D;return{g:[i.es,0,i.co,{c:i.c,n:i.n,a:i.a,v:i.v,r:i.r0||'/hd/f'}],a,z:T0_,D:i.D,i,k,pri:1}});
PL.forEach(l=>{const i=l.i;l.cam=t=>{if(i.fin){const u=ss(t/1.1),w=t/i.D;return[mi(i.m[0],i.f[0],u),mi(i.m[1],i.f[1],u),Math.exp(mi(Math.log(i.m[2]),Math.log(i.f[2]),u)),mi(i.m[3],i.f[3],u),mi(i.m[4],i.f[4]-12*w,u),mi(i.m[5],i.f[5],u),mi(960,i.f[6],u)]}
 const w=Math.min(1,t/A1),u=ss((t-A0)/(A1-A0)),M=i.m.map((a,k)=>k===2?Math.exp(mi(Math.log(a),Math.log(i.m2[2]),w)):mi(a,i.m2[k],w)),h=Math.max(0,t-A1+.3)/2;
 return[mi(M[0],i.f[0],u),mi(M[1],i.f[1],u),Math.exp(mi(Math.log(M[2]),Math.log(i.f[2]*(1+.09*h)),u)),mi(M[3],i.f[3],u),mi(M[4],i.f[4]-9*h,u),mi(M[5],i.f[5],u),mi(1060,i.f[6],u)]}});
RES=2;window.prep=async()=>T0_;
const nb=document.createElement('div');nb.id='nb';nb.style.cssText='position:absolute;left:0;right:0;top:112px;text-align:center;font:600 38px Urbanist;letter-spacing:.04em;text-shadow:0 2px 20px #000c';o.before(nb);
const bl=document.createElement('div');bl.style.cssText='position:absolute;inset:0;backdrop-filter:blur(9px);-webkit-mask:linear-gradient(#000 0 24%,transparent 42% 66%,#000 88%)';document.getElementById('som').before(bl);
const vi_=document.createElement('div');vi_.style.cssText='position:absolute;inset:0;background:radial-gradient(75% 55% at 50% 55%,transparent 45%,#000b)';bl.after(vi_);
let U2='';window.cuadro=async T=>{let l=PL.find(l=>T<l.z)||PL.at(-1);const t=T-l.a,i=l.i;await plano(l,t,T);const u=i.fin?0:1-ss((t-A0+.1)/(A1-A0));bl.style.display=u>.02?'':'none';bl.style.opacity=u;vi_.style.opacity=u;
 const rv=!i.fin&&t>A0+.5,tx=rv?i.r:i.q,s=t-(rv?A0+.5:0);if(U2!==tx+l.k){U2=tx+l.k;o.innerHTML='<div class=cp>'+tx.split(' ').map(w=>`<span>${w}</span>`).join(' ')+'</div>';o.firstChild.style.fontSize=(tx.length<10?170:tx.length<24?122:116)+'px'}
 nb.textContent=i.fin?'':`${l.k+1} de 4`;[...o.querySelectorAll('span')].forEach((e,k)=>{const q=l.k===0&&!rv?1:ea((s-k*.07)/.2);e.style.opacity=q;e.style.transform=`translateY(${(1-q)*34}px)`});
 const a=1.0;fin.style.opacity=i.fin?ea((t-a)/.4):0;if(i.fin){const q=ea((t-a-.05)/.45),pu=Math.max(0,1-Math.abs(t-2.6)/.16);bt.style.transform=`translateY(${(1-q)*90}px) scale(${1-.07*pu+.012*Math.sin(t*6)})`;kk.style.opacity=ea((t-a-.5)/.5);kk.style.transform=`translateY(${(1-ea((t-a-.5)/.5))*50}px)`}};
som.style.height='860px';som.style.background='linear-gradient(#05050cf2 12%,#05050cd0 28%,#05050c80 50%,#05050c38 70%,#05050c10 87%,#05050c00)';

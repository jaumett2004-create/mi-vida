// «¿Y si tu móvil te pusiera nota cada día?» · corto sin voz ni caras: la app es el gancho (prueba contra «La hice para mí»)
const ss=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(6*u-15)+10)},mi=(a,b,u)=>a+(b-a)*u;
// K: cámara [segundo, x, y, aumento, gx, gy, gz, altura]; seg: [segundo del vídeo, segundo del clip]
const IT=[
 {es:'manoA',co:'vi',c:'orbe',n:270,a:.2,v:.9,D:2.2,K:[[0,.5,.335,1.72,4,-9,-3,1120],[2.2,.5,.34,1.42,-2,8,2,1120]],q:[[0,'¿Y si tu móvil te pusiera nota cada día?',118]]},
 {es:'seda',co:'ve',c:'habitos',n:252,seg:[[0,.42],[.35,.8],[1.15,1.3],[1.3,1.47],[2.15,2.1],[2.55,2.3],[3.1,2.31]],D:2.95,K:[[0,.5,.6,1.45,6,10,3,1350],[.7,.5,.5,1.4,2,2,0,1200],[1.9,.52,.52,1.44,-2,-7,-2,1190],[2.95,.47,.56,1.55,-4,-9,-3,1330]],q:[[0,'Lees.',170],[1.2,'Estiras.',170],[2.1,'Dejas el móvil…',128]]},
 {es:'rocas',co:'mo',c:'nota',n:300,a:1.15,v:.9,D:3.85,fin:1,K:[[0,.5,.5,1.15,-5,12,4,930],[.75,.5,.33,1.42,3,-6,-2,910],[3.85,.5,.33,1.7,-3,8,2,880]],q:[[0,'¿Qué nota sacarías tú hoy?',128]]}];
let T0_=0;PL=IT.map((i,k)=>{const a=T0_;T0_+=i.D;return{g:[i.es,0,i.co,{c:i.c,n:i.n,a:i.a||0,v:i.v||1,r:'/hd/f'}],a,z:T0_,D:i.D,i,k,pri:k===0}});
const pw=(S,t)=>{for(let j=1;j<S.length;j++)if(t<=S[j][0]||j===S.length-1)return mi(S[j-1][1],S[j][1],Math.min(1,(t-S[j-1][0])/(S[j][0]-S[j-1][0])))};
PL.forEach(l=>{const K=l.i.K;l.cam=t=>{let j=1;while(j<K.length-1&&t>K[j][0])j++;const A=K[j-1],B=K[j],x=Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0]))),u=K.length>2?mi(x,ss(x),.6):x;const r=A.slice(1).map((a,i)=>i===2?Math.exp(mi(Math.log(a),Math.log(B[i+1]),u)):mi(a,B[i+1],u));if(l.k)r[2]*=1+.16*Math.exp(-t*9);return r}});
RES=2;window.prep=async()=>T0_;
// punto a punto, como la nota de la app
const PT='01110 10001 00001 00010 00100 00000 00100'.split(' ');
const P0=plano;window.plano=async(pl,t,T)=>{if(pl.i.seg){const s=pl.g[3];s.v=0;s.a=pw(pl.i.seg,t)}await P0(pl,t,T);if(pl.i.fin){const a=t-1.05;if(a<=0)return;x.setTransform(2,0,0,2,0,0);const g=x.createRadialGradient(390,572,40,390,572,190);g.addColorStop(0,'#0a0620dd');g.addColorStop(.6,'#0a0620a0');g.addColorStop(1,'#0a062000');x.globalAlpha=ea(a/.35);x.fillStyle=g;x.fillRect(190,372,400,400);x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=10;for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(PT[r][c]==='1'){const q=ea((a-(r*5+c)*.014)/.18);x.globalAlpha=q*(1+0*Math.sin(T*6+r+c));x.beginPath();x.arc(390+(c-2)*34,572+(r-3)*34,15*q,0,7);x.fill()}x.globalAlpha=1;x.shadowBlur=0}};
let U2='';window.cuadro=async T=>{let l=PL.find(l=>T<l.z)||PL.at(-1);const t=T-l.a,i=l.i;await window.plano(l,t,T);
 const q=i.q.filter(q=>t>=q[0]-.001).at(-1),s=t-q[0];if(U2!==q[1]){U2=q[1];o.innerHTML='<div class=cp>'+q[1].split(' ').map(w=>`<span>${w}</span>`).join(' ')+'</div>';o.firstChild.style.fontSize=q[2]+'px'}
 [...o.querySelectorAll('span')].forEach((e,k)=>{const u=l.k===0?1:ea((s-k*.06)/.18);e.style.opacity=u;e.style.transform=`translateY(${(1-u)*34}px) scale(${.92+.08*u})`});
 const a=1.35;fin.style.opacity=i.fin?ea((t-a)/.35):0;if(i.fin){const q=ea((t-a-.05)/.4),pu=Math.max(0,1-Math.abs(t-2.6)/.16);bt.style.transform=`translateY(${(1-q)*90}px) scale(${1-.07*pu+.012*Math.sin(t*6)})`;kk.style.opacity=ea((t-a-.35)/.4);kk.style.transform=`translateY(${(1-ea((t-a-.35)/.4))*50}px)`}};
som.style.height='760px';som.style.background='linear-gradient(#05050cf2 16%,#05050cd0 36%,#05050c70 62%,#05050c20 84%,#05050c00)';

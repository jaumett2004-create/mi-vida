const SUB=[[0,2.6,'¡Los dos tienen tres tareas y una hora'],[2.62,4.7,'pero uno no va a acabar ninguna!'],[4.8,6.9,'Este empieza las tres a la vez.'],[7.2,8.5,'Un poco de esta.'],[8.7,10.1,'Un poco de la otra.'],[10.4,12.5,'Espera, ¿por dónde iba?'],[12.8,14.5,'Este solo mira una.'],[14.8,15.6,'La acaba.',1],[15.9,17.6,'Y pasa a la siguiente.'],[18,19.5,'Una hora después:'],[19.6,20.9,'tres de tres.',1],[21,22.0,'Y este…'],[22.1,23.2,'tres a medias.',1],[23.4,25.3,'¿Cuántas cosas tienes tú a medias?']];
const COL=['#ff6a45','#ffc93d','#8a6bff','#2fc4ff','#35dba0','#ff5ca8'];
// tubos de cristal que se llenan
const TU=Array.from({length:6},(_,i)=>{const g=new T.Group();const v=new T.Mesh(new T.CapsuleGeometry(.27,.9,14,40),glass('#cfe0ff'));v.position.y=.72;g.add(v);const lm=new T.MeshPhysicalMaterial({color:COL[i],roughness:.2,clearcoat:1,emissive:new T.Color(COL[i]),emissiveIntensity:.35});const l=add(new T.CylinderGeometry(.225,.225,1,40),lm,0,.5,0,g),bt=add(new T.SphereGeometry(.225,32,16,0,6.283,1.5708,1.5708),lm,0,.27,0,g),tp=add(new T.CylinderGeometry(.225,.225,.012,40),glow(COL[i],1.35),0,.5,0,g);add(new T.CylinderGeometry(.34,.38,.08,48),M('#2a2844',.4,{clearcoat:.6}),0,.02,0,g);S.add(g);const ck=mkCheck();return{g,l,bt,tp,ck}});
const DRp=Array.from({length:14},()=>{const m=new T.Mesh(new T.SphereGeometry(.06,16,12),glow('#fff',1.2));S.add(m);return m});
// saltos de A entre tubos: [tiempo, tubo, sube hasta]
const JA=[[5.0,0,.16],[5.6,1,.15],[6.2,2,.14],[7.3,0,.3],[8.8,1,.32],[9.6,2,.24],[16.2,0,.4],[17.0,2,.35],[17.8,1,.45]];
const LV=(t,i)=>{let v=.06,p=.06;for(const[a,k,u]of JA)if(k==i){if(t>a)v=mix(p,u,sm(t,a+.12,a+.6));if(t>a)p=u}return v};
const FB=[[13.0,14.85],[15.9,17.2],[17.6,18.9]],LB2=(t,i)=>mix(.06,1,cl((t-FB[i][0])/(FB[i][1]-FB[i][0])));
const TXa=[-1.75,-1.08,-.41],TXb=[.41,1.08,1.75];
window.EV=[['whoosh',.05,1,.5],...[0,1,2,3,4,5].map(i=>['pop',.12+i*.08,.8+i*.1,.5]),...JA.flatMap(([a,k])=>[['pop',a,1+k*.15,.5],['zumb',a+.15,1.6+k*.2,.25]]),['bzz',10.4,.8,.3],...FB.flatMap(([a,b],i)=>[...Array.from({length:Math.floor((b-a)/.13)},(_,j)=>['clic',a+j*.13,.8+j*.07,.28]),['moneda',b,1+i*.15,.8],['acorde',b+.03,1+i*.12,.45]]),['boom',19.6,1.3,.3],['bzz',22.1,.6,.5],['whoosh',25.05,1,.5],['acorde',26.05,1.25,.7]];
window.render=t=>{E.on=false;vis(Pr,false);E.key=120;E.bg=[.68,.68,.72];const T0=25.3,out=sm(t,25.05,25.3);
 let cx=0,cy=1.5,cz=16.6,dy=1.15,sk=0,L=0;const a=sm(t,4.6,5.1)*(1-sm(t,12.4,12.8)),b=sm(t,12.5,12.9)*(1-sm(t,17.6,18.1)),c=sm(t,20.9,21.3)*(1-sm(t,23.1,23.6));
 cx=-1.0*a+1.0*b-1.0*c;cz-=3.4*(a+b+c);cy-=.05*(a+b+c);MX=cx*1.12;MY=-.1*(a+b+c)+.12;if(t<4.6)cz=mix(15.8,16.6,sm(t,.1,1.6));
 const done=FB.filter(f=>t>f[1]).length,mn=Math.round(t<12.6?mix(0,24,cl((t-4.6)/8)):mix(24,60,cl((t-12.6)/6.3)));
 mark(back(t,0,.3)*(1-out),'ACABADAS',0,done,mn>=60?'18:00':'17:'+String(mn).padStart(2,'0'),3.8,1+hit(t,22.1,.35),1+FB.reduce((s,f)=>s+hit(t,f[1],.3),0));MK.g.scale.multiplyScalar(1-.13*(a+b+c));
 TU.forEach((o,i)=>{const A_=i<3,k=back(t,.08+i*.07,.35)*(1-out),lv=A_?LV(t,i):LB2(t,i-3),h=Math.max(.02,lv*.93);show(o.g,k);const wob=!A_&&t>FB[i-3][1]?hit(t,FB[i-3][1],.18):0;o.g.position.set(A_?TXa[i]:TXb[i-3],0,1.0);o.g.scale.set(k*(1+wob),k*(1-wob),k*(1+wob));o.l.scale.y=h;o.l.position.y=.27+h/2;o.tp.position.y=.27+h;show(o.ck,!A_?back(t,FB[i-3][1]+.05,.3)*(1-out)*.62:0);o.ck.position.set(o.g.position.x,.85,1.42)});
 // A salta de uno a otro
 let ja=-1;JA.forEach((j,i)=>{if(t>j[0]-.25)ja=i});let xa=-1.08,ya=1.4;if(ja>=0){const j=JA[ja],p=ja&&ja!=6?TXa[JA[ja-1][1]]:-1.08,q=cl((t-j[0]+.25)/.35);xa=mix(p,TXa[j[1]],q*q*(3-2*q));ya=1.4+Math.sin(q*3.14)*.45}
 const lost=t>10.2&&t<12.7,fi=t>18;if(t>10.2&&t<15.95||t>19)xa=mix(xa,-1.08,sm(t,t<16?10.2:19,t<16?10.5:19.3));
 let fa={m:'n',open:1.1,smile:.6,ly:1.8},ra=[.2,.08,0];if(t<4.6)fa={m:'n',open:blink(t,.8),smile:1.1,ly:t>2?1.6:0};else if(lost){fa={m:'n',open:1.3,smile:-.6,lx:Math.sin((t-10.2)*5.5)*2.8,ly:1.5,talk:t>10.4&&t<11.7?A(t)*.7:0};ra=[.12,Math.sin((t-10.2)*5.5)*.35,Math.sin(t*3)*.08]}else if(t>22.0)fa={m:'sad',open:1.15,smile:-1.2,ly:1.6};else if(t>19)fa={m:'n',open:1.3,smile:-.5,lx:t<21?2:0,ly:t<21?0:2};else if(ja>=0)fa={m:'n',open:1.25,smile:.2,lx:Math.sin(t*7)*1.2,ly:2};
 if(out<1)put(Ro,xa-out*3.4,ya,-.05,.68,1+(ja>=0?hit(t,JA[ja][0]+.1,.12):0),ra,fa,1.06,0,t);else vis(Ro,false);
 // B: de uno en uno
 let jb=FB.findIndex(f=>t<f[1]+.35);if(jb<0)jb=2;const pb=TXb[Math.max(0,jb-1)],q=jb?cl((t-FB[jb-1][1]-.35)/.35):sm(t,12.5,12.9);let xb=t<12.5?1.08:mix(jb?pb:1.08,TXb[jb],q*q*(3-2*q)),yb=1.4+(q>0&&q<1&&jb?Math.sin(q*3.14)*.4:0);const wk=t>FB[jb][0]&&t<FB[jb][1];
 let fb={m:'n',open:blink(t,.2),smile:1,ly:1.4},rb=[.2,-.06,0];if(wk){fb={m:'angry',open:.85,smile:.6,ly:2.4};}else if(FB.some(f=>t>f[1]&&t<f[1]+.6))fb={m:'happy',smile:1.6};if(t>18.95){xb=mix(1.75,1.08,sm(t,18.95,19.3));fb=t<21?{m:'happy',smile:1.6,talk:t>19.6&&t<20.6?.5:0}:{m:'n',open:blink(t,.2),smile:1.2,lx:-1.8};yb=1.4+Math.abs(Math.sin((t-19)*6))*.4*Math.exp(-(t-19)*1.1);rb=[.1,-.1,0]}
 if(t<T0)put(Ve,mix(xb,0,out),mix(yb,0,out),-.05,.68,1+(wk?Math.sin(t*24)*.012:0),rb,fb,1.06,0,t);
 // gotas
 DRp.forEach((m,i)=>{const isA=i<6;let on=false,x,y0,top,c2;if(isA&&ja>=0){const j=JA[ja];on=t>j[0]&&t<j[0]+.6;x=TXa[j[1]];top=.27+LV(t,j[1])*.93;c2=COL[j[1]]}else if(!isA&&wk){on=true;x=TXb[jb];top=.27+LB2(t,jb)*.93;c2=COL[jb+3]}const u=(t*3.2+i/(isA?6:8))%1;m.visible=!!on;if(!on)return;m.position.set(x,mix(1.75,top,u*u),1.0);m.material.color.set(c2).multiplyScalar(1.5)});
 const lf=FB.map((f,i)=>[f[1],TXb[i]]).filter(f=>t>f[0]).pop();burst(t,lf&&out<=0?lf[0]:-9,lf?lf[1]:0,1.2,1.2,.6,34,1.0);flash(lf?Math.exp(-(t-lf[0])*5)*.22:0,lf?lf[1]:0,.9,1.2,2.6);
 if(t>=T0){L=fin(t,T0,Ve,0,.68,{},0,-.05);cz=mix(16.6,17.6,L);cy=mix(1.5,2.45,L);dy=mix(1.15,.4,L);cx=0}else ph.visible=false;
 TX(t,SUB,'','','');view(t,cx,cy,dy,cz,sk,L)};

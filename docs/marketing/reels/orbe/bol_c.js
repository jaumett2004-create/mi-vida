const SUB=[[0,1.62,'Este hombre ganó tres millones'],[1.62,2.8,'¡y no cobró nada!',1],[2.8,4.5,'Y no te esperas el porqué.'],[4.6,6.2,'Había perdido el boleto.'],[6.35,8.65,'Pero un ordenador demostró que lo compró.'],[8.9,10.3,'Y aun así…',1],[10.35,11.9,'le dijeron que no.'],[12.1,13.25,'¿Por qué?',1],[13.4,15.6,'Tenía 30 días para avisar.'],[15.9,17.3,'Y no lo sabía.',1],[17.5,19.5,'¿Y a ti qué fecha se te está pasando?'],[19.6,20.65,'¡Apúntala!',1]];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const put=(o,p,sc,s,rot,f,L,gr,t)=>{vis(o,true);o.set(p,[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],rot,f,L,gr,t)};
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<2.8?'A':t<4.5?'B':t<6.25?'C':t<8.7?'D':t<11.95?'E':t<17.35?'F':'G';
 // cámara
 let cx=0,cy=.8,cz=14.7,dy=1.15;if(Q=='A'){const k=sm(t,.9,1.9);cz=mix(12.6,14.7,k);cy=mix(.95,.8,k)}if(Q=='B'){const e=1-Math.pow(1-(t-2.8)/1.7,2.2);cx=1.2;cy=.52;cz=mix(8.3,7.5,e);dy=.98}if(Q=='C')cz=14.2-(t-4.5)*.3;if(Q=='D')cz=14.6-sm(t,7.4,7.8)*.7;if(Q=='E')cz=mix(14.9,13.8,sm(t,8.7,11));if(Q=='F')cz=mix(14.7,13.2,sm(t,12,15.3));if(Q=='G'){const f=sm(t,19.4,20.1);cz=mix(11.6,20,f);cy=mix(.8,2.5,f);dy=mix(1.15,.4,f)}
 const sk=[[2.05,.07],[7.5,.05],[11.15,.17],[15.72,.13]].reduce((s,[a,k])=>s+(t>a?Math.exp(-(t-a)*7)*k:0),0);
 cam.position.set(cx+Math.sin(t*.5)*.08+Math.sin(t*91)*sk,cy+dy+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(-cx*.35,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 // panel
 pg.visible='ABCE'.includes(Q);pg.position.set(0,3.42,-1.25);let c='#ffb22e';
 if(Q=='A'){t<2.0?panel(['3.011.065','LIBRAS'],Math.floor(t*9)%2&&t<1.1?'#fff':c,{gap:4}):t<2.3?panel(['3.011.065','LIBRAS'],'#ff4d3a',{gap:4,noise:.5+(t-2)*4}):panel(['0'],c='#ff4d3a',{sc:2})}
 if(Q=='B')panel(['¿POR','QUÉ?'],c='#cfd6ff',{gap:4});if(Q=='C')panel(['¿BOLETO?'],Math.floor(t*4)%2?c:'#7a5010');if(Q=='E')t<11.15?panel(['¿COBRA?'],c='#5ff0a0'):panel(['0','LIBRAS'],c='#ff4d3a',{gap:4});
 pgl.color.set(c);pgl.position.set(.6,2.6,.2);pgl.intensity=pg.visible?6:0;
 // premio
 const A=Q=='A';rack.visible=A;rack.position.set(0,0,2.15);balls.forEach((b,i)=>{b.visible=A;const L=[-.3,-.1,.16,.36,.56,.76][i],q=t-L,x=-1.58+i*.632;let y=.46;if(q<0)y=.46+(-q)*7.5+0;else if(q<.36)y=.46+Math.max(0,2*q-5.6*q*q);b.position.set(x,y,2.15);b.rotation.set(q<0?q*9:0,0,q<0?q*3:Math.sin(q*14)*.12*Math.exp(-q*5))});
 rain2(t+.7,t-2.02,A);papers(t-4.35,Q=='C');
 pcG.visible=Q=='D';pcG.scale.setScalar(.92);pcG.position.set(-.62,0,-.5);pcG.rotation.y=.1;pcl.intensity=Q=='D'?(t>7.5?14:5):0;if(Q=='D')crt(t-6.35);
 NO.visible=Q=='E'&&t>10.8;NO.scale.setScalar(.86);NO.position.set(-.72,t<11.15?Math.max(0,(11.15-t)*20):Math.max(0,hop(t,11.15,.16,.12)),.55);NO.rotation.set(0,.12,t>11.15?-.03:0);
 // calendario
 const F=Q=='F';cal.visible=F;if(F){cal.position.set(-.62,hop(t,15.72,.25,.18),0);cal.rotation.set(0,.14,Math.sin(t*60)*.02*(t>13.7&&t<15.3||t>15.72&&t<16.1));let n=1;while(n<30&&t>=calT(n+1))n++;if(t>15.72)n=31;calP.material=PM[n-1];FL.forEach(m=>m.visible=false);for(let k=2;k<=31;k++){const a=k==31?15.72:calT(k),q=t-a;if(q<0||q>.7)continue;const m=FL[k%14],s=k%4?1:-1;m.visible=k%2==0||k>28;m.material=PM[k-2];m.position.set(s*q*3.4+Math.sin(k*2.4)*q,1.33+q*6.5-q*q*1.5,.05+q*1.6);m.rotation.set(-q*3.4,s*q*2.2,s*q*2.4);m.scale.setScalar(1-q*.9)}}
 // ganador
 const W1='ACDE'.includes(Q)||F&&t>15.55;vis(Wi,false);if(W1){const wi=(x,y,z,sc,s,rot,f,gr=0,L=1.05)=>put(Wi,[x,y+sc*s,z],sc,s,rot,f,L,gr,t+50);
  if(A){const j=t<1.95?Math.abs(Math.sin(t*6.6+.9))*.5:0,b=t>2.02;wi(-1.18,j,0,.92,1+hit(t,2.02,-.2),[0,.1,b?0:Math.sin(t*6.6)*.12],b?{m:'n',open:1.15,talk:.75,smile:-1}:{m:'happy',talk:.45+.3*Math.sin(t*13)},b?sm(t,2.1,2.7)*.75:0)}
  if(Q=='C')wi(-.75,.02+Math.abs(Math.sin(t*9))*.1,.15,1,1+Math.sin(t*18)*.03,[.14,Math.sin(t*7)*.45,Math.sin(t*9)*.09],{m:'n',lx:Math.sin(t*7)*2,ly:1.4,smile:-1.1,open:1.1});
  if(Q=='D'){const b=t>7.55;wi(1.36,b?Math.abs(Math.sin((t-7.55)*8))*.6:0,.95,.72,1,[0,b?-.05:-.45,b?Math.sin((t-7.55)*8)*.16:0],b?{m:'happy',talk:.6}:{m:'n',lx:-1.6,ly:-1,smile:-.2,open:blink(t,.3)})}
  if(Q=='E'){const b=t>11.15;wi(1.42,b?hop(t,11.15,.35,.5):hop(t,9.0,.35,.25)+hop(t,9.4,.35,.25),0,.92,1+hit(t,11.5,-.25),[b?.12:0,b?-.12:-.05,Math.sin(t*2)*.03],b?{m:'sad',smile:-1.3,open:.8,lx:-.6}:{m:t<10.35?'happy':'n',smile:t<10.35?1.2:.3,ly:-1.2,open:1.1},sm(t,11.3,11.8)*.85,b?.85:1.05)}
  if(F){const k=back(t,15.55,.4);wi(mix(-3.6,-1.18,k),hop(t,15.55,.4,.4),2.1,.56,1+hit(t,15.95,-.15),[.05,.2,Math.sin(t*2)*.04],{m:'sad',smile:-1.2,lx:1,ly:-1.2,open:.9},.7,.95)}}
 // presentador
 {let p=[1.38,0,0],sc=.88,ry=-.12,rx=0,rz=Math.sin(t*2.3)*.035,s=1+ax*.05,f={m:'n',open:blink(t,.9),smile:1.1,talk:ax,wide:1.25},on=1;
 if(A){p[1]=hop(t,.05,.5,.35);if(t>1.62)f.m=t<2.05?'happy':'n',f.wide=1.5;f.lx=t<1.5?-1.2:0}
 if(Q=='B'){const u=(t-2.8)/1.7,e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.7,.77)*(1-sm(u,.94,1));f={m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5};p=[mix(1.3,1.2,e),.1,mix(.2,1.35,e)];ry=-.05;rx=.1*e;rz=mix(-.02,.13,e)+Math.sin(t*5)*.02;sc=.92}
 if(Q=='C'){p=[1.62,0,-.3];sc=.7;f.lx=-1.4;f.smile=-.3;ry=-.3}
 if(Q=='D'){p=[-1.1,2.5,-.75];sc=.46;f.m=t>7.55?'happy':'n';p[1]+=t>7.55?Math.abs(Math.sin((t-7.55)*8))*.22:0;f.lx=t<7.5?1:0}
 if(Q=='E'){on=t<10.95;const k=sm(t,10.55,10.95);p=[-1.15-k*3.2,hop(t,10.55,.4,.5),0];sc=.86;ry=.1;f.smile=t>9.6?-.6:.9;f.lx=t>10.4?0:1;f.wide=.9}
 if(F){const k=back(t,11.95,.35);p=[mix(3.6,1.5,k),0,.75];sc=.7;ry=-.18;f.smile=-.2;f.wide=.75;f.lx=t<12.75?0:-1.7;f.ly=t<12.75?0:-.8;rz=t<13.3?.14:rz;if(t>15.6){f.lx=-.6;f.smile=-.9;f.ly=0}}
 if(Q=='G'){const go=sm(t,19.55,20.25),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.82,back(t,19.45,.7)),ty=2.82+h/2+.12;ph.visible=t>19.4;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(t,19.45,20.2));sc=mix(1.02,.5,go);p=[mix(0,.62,go),mix(0,ty-.02,go)+Math.sin(go*Math.PI)*.9,mix(0,.3,go)+Math.sin(go*Math.PI)*.9];ry=0;rz=mix(rz,-.1,go);s*=1+hit(t,20.27,-.25);if(t<18.4){rx=.06;f.lx=0}if(t>19.55)f.m='happy';if(t>20.9&&t<21.25)f={m:'n',smile:1.3,wink:1}}else ph.visible=false;
 vis(Pr,false);if(on){put(Pr,[p[0],p[1]+sc*s,p[2]],sc,s,[rx,ry,rz],f,1.08,0,t+20);if(Q=='D'||Q=='G'&&t>19.6)Pr.rf.visible=false}}
 // textos
 const te=$('t');if(Q!='G'){te.textContent=Q=='B'?'':'Historia real · Reino Unido, 2001';te.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95'}else{te.textContent='Moke';te.style.cssText=`font-size:120px;top:180px;opacity:${sm(t,20.1,20.35)}`}
 const s=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>20.65,lo=t>19.45;se.textContent=end?'Ponle nota a tu día.':s?s[2]:'';se.style.top=lo?'1440px':'1335px';se.style.fontSize=end?'62px':s&&s[3]?'98px':'74px';se.style.transform=s&&t>.3?`scale(${.84+.16*back(t,s[0]-.03,.2)})`:'';$('k').textContent='';
 comp.render()};
window.ready=1;

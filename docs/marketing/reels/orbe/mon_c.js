const SUB=[[0,1.95,'Este hombre rompió una montaña'],[1.95,2.85,'¡a martillazos!',1],[2.9,4.5,'Y no te esperas el porqué.'],[4.7,5.8,'Vendió sus cabras'],[5.8,7.0,'para comprar el martillo.'],[7.2,9.0,'Todos decían que estaba loco.'],[9.3,10.1,'Un año.',1],[10.2,11.5,'Diez años.',1],[11.6,13.7,'¡Veintidós años!',1],[14.3,16.1,'Su mujer había muerto.'],[16.3,17.85,'Y el médico estaba…'],[17.9,19.1,'al otro lado.'],[19.6,21.7,'Abrió el camino para los demás.'],[22.2,24.1,'¿Sabes cuánto avanzaba al día?'],[24.4,25.75,'Un centímetro.',1]];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.7;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const put=(o,x,y,z,sc,s,rot,f,L,gr,t)=>{vis(o,true);o.set([x,y+sc*s,z],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],rot,f,L,gr,t);if(OUT.visible){o.rf.visible=false;o.li.intensity*=.35}};
const kI=key.intensity;
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<2.87?'A':t<4.6?'B':t<7.05?'C':t<9.15?'D':t<14?'E':t<19.2?'F':t<22?'G':'H';const out=Q!='H';
 OUT.visible=sky.visible=out;bg.visible=desk.visible=under.visible=!out;key.intensity=out?0:kI;dl.visible=hl.visible=out;S.environmentIntensity=.3;
 let cx=0,cy=1.35,cz=14.5,dy=.9,g=0;
 if(Q=='A'){cx=0;cz=mix(12.6,14.2,sm(t,.1,2.2));cy=mix(1.5,1.35,sm(t,.1,2.2))}if(Q=='B'){const e=1-Math.pow(1-(t-2.87)/1.73,2.2);cx=0;cy=.62;cz=mix(8.8,7.9,e);dy=.7}if(Q=='C')cz=14.4-(t-4.6)*.3;if(Q=='D')cz=14.6-(t-7.05)*.25;
 if(Q=='E'){cz=14.6-(t-9.15)*.3;g=t<9.5?.05:mix(.05,.42,sm(t,9.5,10.1))+mix(0,.6,sm(t,10.4,11.3))+mix(0,.8,sm(t,11.8,13.5))}
 if(Q=='F'){g=1.87;const k=sm(t,15.6,18.8);cx=.45*sm(t,15.6,17);cz=mix(13.6,1.4,k)-(t-14)*.05;cy=mix(1.3,1.7,k);dy=mix(.8,.25,k)}if(Q=='G'){g=1.87;cz=14.6-(t-19.2)*.3;cy=1.5}
 if(Q=='H'){const f=sm(t,25.9,26.6);cz=mix(13.4,17.6,f)-(t<25.7?(t-22)*.25:.92*(1-f));cy=mix(.95,2.45,f);dy=mix(1.1,.4,f)}
 gap(g);
 const sk2=HT.reduce((s,h,i)=>s+(t>h?Math.exp(-(t-h)*8)*(i==0||i==2?.11:i<3?.08:.035):0),0)+(t>6.5?Math.exp(-(t-6.5)*7)*.06*(t<7.05):0);
 cam.position.set(cx+Math.sin(t*.5)*.06+Math.sin(t*91)*sk2,cy+dy+Math.cos(t*77)*sk2,cz);cam.lookAt(cx,cy,Q=='F'?cz-14:0);
 for(const b of[bg,sky]){const d=b==sky?60:30,h=2*d*Math.tan(33*Math.PI/360)*1.12;b.scale.set(h*W/H*1.12,h,1);b.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));b.quaternion.copy(cam.quaternion)}
 // luz del día y de la noche
 let night=0,wm=0;stars.visible=false;sun.visible=moon.visible=false;
 if(Q=='E'){const w=(t-9.15)*mix(.75,1.25,(t-9.15)/4.85),c=w%1;night=sm(c,.5,.62)*(1-sm(c,.9,1));night>0&&night<1?cielo('dia','noche',night):cielo('dia','noche',night);const a=c<.55?c/.55:(c-.55)/.45,o=c<.55?sun:moon;o.visible=true;o.position.set(mix(-7.5,7.5,a),3.2+Math.sin(a*Math.PI)*4.8,-16);stars.visible=night>.5}
 else if(Q=='F'){night=1;cielo('noche','noche',0);stars.visible=true;moon.visible=t<30;moon.position.set(4.4,8.6,-20)}
 else if(Q=='G'){const k=sm(t,19.2,21.4);cielo('tarde','alba',k);wm=1;sun.visible=true;sun.position.set(0,mix(.4,3.0,k),-30);sun.scale.setScalar(2.1)}else if(out)cielo('dia','dia',0);if(Q!='G')sun.scale.setScalar(1);
 dl.color.set(night>.5?'#8fa4ff':wm?'#ffc890':'#fff0d8');dl.intensity=mix(wm?2.4:2.7,.75,night);dl.position.set(-6,wm?7:10,8);dl.target.position.set(0,1,-2);hl.intensity=mix(1,.28,night);hl.color.set(night>.5?'#6a7cff':'#bfe0ff');CS.visible=Q=='F'||Q=='G';{const k=Q=='F'?sm(t,16.1,17.4):1;CS.L.intensity=Q=='F'?13*k:0;CS.lit.forEach(m=>m.color.copy(m.userData.c).multiplyScalar(Math.max(.03,k)))}
 // panel de puntos
 pg.visible=Q=='C'||Q=='E'||Q=='G';pg.position.set(0,Q=='C'?3.75:4.15,-.6);let c='#ffb22e';if(Q=='E'){const y=1960+Math.floor(22*cl((t-9.4)/4));panel([t<13.45?''+y:'1982'],t>13.4?c='#5ff0a0':c,{sc:2})}if(Q=='C')t<6.4?panel(['3 CABRAS'],c):panel(['1','MARTILLO'],c='#5ff0a0',{gap:3});if(Q=='G')t<20.4?panel(['55 KM'],c='#ff4d3a'):panel(['15 KM'],c='#5ff0a0',{noise:t<20.6?(20.6-t)*4:0});pgl.color.set(c);pgl.position.set(0,3.4,.8);pgl.intensity=pg.visible?3:0;
 // roca, martillo, esquirlas
 BO.visible=Q=='A'||Q=='D';const sw=swing(t);HM.visible=false;let P=[0,0,0,0],k=1;
 const ham=(x,y,z,s,a)=>{HM.visible=true;HM.position.set(x,y,z);HM.rotation.set(0,0,a);HM.scale.setScalar(s)};
 GO.forEach(o=>o.visible=false);for(const o of[He,V1,V2,Pr])vis(o,false);tur.visible=true;bar2.visible=t>11.7;bar2.scale.setScalar(t<12.1?back(t,11.7,.4):1);
 const old=t>11.7;
 if(Q=='A'){const u=cl((sw+1.12)/2.07);put(He,-1.02,hop(t,1.55,.6,.35),.1,.95,1+(1-u)*-.08+.04,[0,.15,mix(-.2,.16,u)],{m:'angry',open:1,smile:-.3,talk:u>.8?.5:.15,lx:.8},1.05,0,t);ham(-.22,.75,.75,1.12,sw);BO.rotation.z=hit(t,HT.filter(h=>h<=t).pop()??-9,.03);P=[1.2,1.45,.7,1];k=1.15}
 if(Q=='B'){const u=(t-2.87)/1.73,e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.72,.79)*(1-sm(u,.95,1));put(Pr,mix(.1,0,e),0,mix(.2,1.35,e),.92,1+ax*.05,[.1*e,-.02,mix(-.02,.13,e)+Math.sin(t*5)*.02],{m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5,open:1},1.08,0,t+20)}
 if(Q=='C'){const s=t-4.6;GO.forEach((o,i)=>anda(o,-.55+i*1.0+Math.max(0,s-.25)*1.75+(i==2?.1:0),.9-i*.55,t+i*.2));put(He,-1.45,t>6.5?hop(t,6.52,.4,.45):0,0,.86,1+hit(t,6.92,-.15),[0,.25,Math.sin(t*3)*.04],t<6.35?{m:'sad',lx:1.8,smile:-.8,open:.9}:{m:'n',lx:1.4,smile:.9,open:1.1},1.05,0,t);if(t>6.05){const q=t-6.05;ham(.75,Math.max(0,3.6-q*q*18)+Math.abs(hit(t,6.5,.18)),.6,1.05,-.12*sm(t,6.5,6.6))}}
 if(Q=='D'){const u=cl((sw+1.12)/2.07);put(He,-1.0,0,-1.6,.8,1,[0,.2,mix(-.2,.16,u)],{m:'angry',smile:-.3,lx:.9,talk:.15},1.05,0,t);ham(-.35,.62,-1.0,.95,sw);BO.position.set(1.65,1.0,-2.2);BO.scale.setScalar(.85);P=[.85,1.25,-1.0,1];k=.8;[[V1,-1.35,0],[V2,1.35,.5]].forEach(([o,x,d],i)=>{const l=Math.abs(Math.sin((t+d)*11));put(o,x,l*.13,2.2,.62,1+l*.06,[0,x>0?-.35:.35,Math.sin((t+d)*11)*.09],{m:'happy',talk:.35+.5*l,wide:1.4,lx:x>0?-1:1},1.05,0,t+i*30)})}else{BO.position.set(2.0,1.2,-.5);BO.scale.setScalar(1)}
 if(Q=='E'){const u=cl((sw+1.12)/2.07);put(He,-1.05,0,.4,.78,1,[0,.2,mix(-.2,.16,u)],{m:t>13.6?'n':'angry',open:old?.7:1,smile:t>13.6?.8:-.2,lx:.8,talk:0},1.05,0,t);ham(-.42,.6,.95,.95,sw);P=[.95,1.0,-1.4,1];k=.7}
 if(Q=='F'){put(He,-1.3,0,-.4,.8,1+Math.sin(t*1.6)*.015,[.08,.45,-.04],{m:'sad',open:t>15.2?.55:.7,smile:-.7,lx:1.6,ly:.6},.8,.15,t);ham(-2.15,.0,-.3,.9,.0);HM.rotation.set(-.12,0,.12)}
 if(Q=='G'){const s=t-19.2;put(He,-1.35,0,.9,.72,1,[0,.3,Math.sin(t*2)*.03],{m:t>20.6?'happy':'n',smile:1,lx:1.4,open:.8},1.05,0,t);[[V1,.95,2.6,0],[V2,.25,.4,.35]].forEach(([o,x,z,d],i)=>{const zz=z-s*2.6;put(o,mix(x,0,cl(s/2)),Math.abs(Math.sin((t+d)*6.5))*.4,zz,.5,1,[0,Math.PI*.0+.0,Math.sin((t+d)*6.5)*.1],{m:'happy',talk:.3},1.05,0,t+i*30)});GO[0].visible=true;anda(GO[0],mix(1.7,.7,cl(s/2.6)),1.5-s*1.6,t);GO[0].rotation.y=Math.PI*.42}
 golpe(t,P,k);
 // final: regla y móvil
 RG.visible=Q=='H'&&t<25.75;ph.visible=false;if(Q=='H'){const a=back(t,22.05,.45);RG.scale.setScalar(.84);RG.position.set(0,mix(-1.2,.36,a),1.35);RG.rotation.x=-.12;const g1=back(t,24.42,.35)*(t>24.42?1:0);RG.b.visible=t>24.42;RG.b.scale.x=RG.cm*Math.max(.01,g1);RG.b.position.x=RG.X0+RG.cm*g1/2;
  const go=sm(t,25.95,26.7),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.82,back(t,25.75,.7)),ty=2.82+h/2-398/1385*h,tr=192/640*w;ph.visible=t>25.72;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(t,25.75,26.6));let s=1+ax*.05+hit(t,22.05,-.12),sc=mix(.95,tr,go)*(1+hit(t,26.7,.12)),y=mix(.95*s+.28*(1-sm(t,25.7,25.9)),ty,go)+Math.sin(go*Math.PI)*.8,z=mix(.2,.5,go)+Math.sin(go*Math.PI)*.9;const f={m:t>24.42&&t<25.9?'happy':'n',open:blink(t,.2),smile:1.1,talk:ax,wide:1.1,lx:t>23.95&&t<24.42?-1.6:0,ly:t>23.95&&t<24.42?1:0};if(t>26.35){f.num='80';f.noise=t<26.55?1-(t-26.35)/.2:0;f.open=1}const fl=mix(1,.22,sm(t,26.45,26.85));vis(Pr,true);Pr.set([0,y,z],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[0,Math.sin(t*1.3)*.05*(1-go),Math.sin(t*2.3)*.035*(1-go)],f,1.08,0,t+20);Pr.rf.visible=t<25.75}
 // textos
 const te=$('t');if(t<25.72){te.textContent=Q=='B'?'':Q=='H'?(t>24.42?'De media: 110 metros en 22 años':''):'Historia real · India, 1960–1982';te.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95'}else{te.textContent='Moke';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,26.4,26.65)}`}
 const s=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s'),end=t>26.4;se.textContent=end?'Ponle nota a tu día.':s?s[2]:'';se.style.top=t>25.75?'1440px':'1335px';se.style.fontSize=end?'62px':s&&s[3]?'98px':'74px';se.style.transform=s&&t>.3?`scale(${.84+.16*back(t,s[0]-.03,.2)})`:'';$('k').textContent='';
 comp.render()};
window.ready=1;

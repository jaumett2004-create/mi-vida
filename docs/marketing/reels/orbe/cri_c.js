const SUB=[[0,1.95,'Este hombre rompió una montaña'],[1.95,2.85,'¡a martillazos!',1],[2.9,4.5,'Y no te esperas el porqué.'],[4.7,5.8,'Vendió sus cabras'],[5.8,7.0,'para comprar el martillo.'],[7.2,9.0,'Todos decían que estaba loco.'],[9.4,10.7,'Un año.',1],[11.25,12.7,'Diez años.',1],[13.15,15.0,'¡Veintidós años!',1],[17.65,19.5,'Su mujer había muerto.'],[19.75,21.4,'Y el médico estaba…'],[21.65,23.0,'al otro lado.'],[23.65,25.9,'Abrió el camino para los demás.'],[26.35,28.3,'¿Sabes cuánto avanzaba al día?'],[28.6,29.95,'Un centímetro.',1]];
const hit=(t,a,k=.32)=>t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*22)*k,blink=(t,o)=>{const q=(t+o)%2.9;return q<.13?Math.abs(q-.065)/.065:1},hop=(t,a,d,h)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*h:0;
const HA=[.1,1.0,2.15],HE=[9.35,10.05,10.7,11.3,11.85,12.35,12.8,13.2,13.55,13.85,14.12,14.36,14.57,14.75,14.9,15.03],SP=15.62,HT=[...HA,...HE];
const RA=[1.0,1.9,2.9],RE=HE.map((_,i)=>.75+i/(HE.length-1)*4.6);
const HP=[.45,1.5,1.05],MS=.76;MO.scale.setScalar(MS);
const put=(o,x,y,z,sc,s,rot,f,L,g,tt,rf=true)=>{vis(o,true);o.set([x,y+sc*s,z],[sc/Math.sqrt(s),sc*s,sc/Math.sqrt(s)],rot,f,L,g,tt+20);o.rf.visible=rf};
const DV=ES.map((_,k)=>{const a=h3(k,2,3)*6.283,e=.25+h3(k,4,1)*.75;return[Math.cos(a)*e*1.9,Math.sin(a)*e*1.7+1.0,.5+h3(k,6,2)*1.7]});
const kI=key.intensity,bgc=.5;
window.render=t=>{const ax=amp.x[Math.min(amp.x.length-1,Math.round(t*30))];
 const Q=t<2.87?'A':t<4.6?'B':t<7.05?'C':t<9.1?'D':t<17.35?'E':t<23.1?'F':t<26.15?'G':'H';
 // golpes
 const past=HT.filter(h=>h<=t),Th=past.length?past.at(-1):-9,nx=HT.find(h=>h>t),q=t-Th,gp=nx?nx-Math.max(Th,nx-1.0):1,ho=nx?nx-t:9;
 let sw=-1.12;const st=Math.min(.17,gp*.38);if(nx&&ho<1.0){const lift=mix(.25,.75,cl(gp));if(ho<st){const u=1-ho/st;sw=mix(-1.12+lift,-1.12,u*u*u)}else sw=-1.12+lift*sm(1-(ho-st)/(gp-st+.001),.12,1)}
 // grietas
 let r=0,g=1,gap=0;if(t<4.6){const i=HA.filter(h=>h<=t).length;const a=i>1?RA[i-2]:0;r=i?mix(a,RA[i-1],1-Math.exp(-(t-HA[i-1])*7)):0;if(Q=='B')g=1-sm(t,2.9,3.6)*.75}else{const i=HE.filter(h=>h<=t).length;if(i){const a=i>1?RE[i-2]:0;r=mix(a,RE[i-1],1-Math.exp(-(t-HE[i-1])*8))}if(t>15.05)r=mix(RE.at(-1),6.6,sm(t,15.05,15.5))}
 const spl=t>=SP;if(spl){const u=t-SP;gap=.66*(1-Math.exp(-u*3.2))*(1+.12*Math.exp(-u*3)*Math.sin(u*14))+.09*cl(u/1.6)}else if(t>13)gap=.012*(HE.filter(h=>h<=t).length-9)/7;
 const dk=Q=='F'?sm(t,17.35,18.3):Q=='G'?1-sm(t,23.1,24.2):0;
 const pul=(Q=='A'||Q=='E')?Math.exp(-q*5):0;const hush=t>15.05&&t<SP?sm(t,15.05,15.5):0;U.uR.value=r;U.uP.value=pul+(spl?Math.exp(-(t-SP)*1.6)*1.2:0)+hush*.35;U.uG.value=g*(1-dk*.93);wm.color.setScalar(mix(1.9,.12,dk)*(spl?1:.9));
 HF.forEach((h,k)=>{const s=k?1:-1;for(const e of[h,h.r]){e.position.x=s*gap;e.rotation.z=-s*gap*.06*(e==h?1:-1)}});
 MO.visible=Q!='H';const mz=Q=='D'?-.5:0;MO.position.set(.2+(pul?Math.sin(t*80)*.012*pul:0),0,-.6+mz);
 key.intensity=(Q=='H'?210:kI)*(1-dk*.86);RIM.intensity=Q=='H'?20:46*(1-dk*.75);RI2.intensity=Q=='H'?0:34*(1-dk*.85);S.environmentIntensity=.3*(1-dk*.72);bg.material.color.setScalar(Q=='H'?1:bgc*(1-dk*.88));
 LI.intensity=Q=='H'?0:(spl?120:2+r*3.2+pul*14)*(1-dk*.97)*g;LF.intensity=Q=='H'?0:(4+pul*9)*(1-dk);LF.position.set(HP[0],HP[1],HP[2]+1.2);
 // martillo
 HM.visible='ACDE'.includes(Q)&&(Q!='C'||t>5.95);HM.scale.setScalar(1);
 if(Q=='A'||Q=='E'){const out=spl?sm(t,SP-.02,SP+.4):hush*0;const a=sw;HM.position.set(HP[0]-1.9-out*1.6,HP[1]-.42-out*.6,HP[2]+.0);HM.rotation.set(0,.12,a+out*1.1);if(Q=='E'&&t<9.35){const e=sm(t,9.1,9.2)}if(out>.98)HM.visible=false}
 else if(Q=='C'){const u=t-5.95,y=Math.max(0,5.2-u*u*17);HM.position.set(.15,y+Math.abs(hit(t,6.5,.16)),1.7);HM.rotation.set(0,mix(-2.6,.5,sm(t,5.95,6.8)),hit(t,6.5,.1))}
 else if(Q=='D'){HM.position.set(1.02,0,.75);HM.rotation.set(0,.4,-.1)}
 // destellos y esquirlas
 let O=HP,qq=q,vel=1,life=.75,n=t>14?26:36;let on=(Q=='A'||Q=='E')&&past.length>0;
 if(Q=='C'){const pops=[5.35,5.62,5.89],i=pops.filter(h=>h<=t).length;on=i>0&&t<6.6;if(on){O=[-.55+(i-1)*.95+.1,.75,1.35];qq=t-pops[i-1];n=22;vel=.8}}
 if(spl){qq=t-SP;life=9;n=70;O=[.2,2.0,.3]}
 ES.forEach((e,k)=>{if(!on||k>=n||qq>life){e.visible=false;return}e.visible=true;const d=DV[k];if(spl){const m=1-Math.exp(-qq*2.6);e.position.set(O[0]+d[0]*m*1.15,.35+h3(k,1,5)*4.0+d[1]*m*.55-qq*qq*.1+Math.sin(qq*2+k)*.03,O[2]+d[2]*m*1.15);e.scale.set(.5,1.7,.35).multiplyScalar(.95*(1-sm(qq,1.0,1.75)))}else{e.position.set(O[0]+d[0]*qq*1.7*vel,Math.max(.05,O[1]+d[1]*qq*1.9*vel-qq*qq*4.4),O[2]+.1+d[2]*qq*vel);e.scale.set(.5,1.7,.35).multiplyScalar(.85*(1-qq/life))}const w=spl?1.4:7;e.rotation.set(k+qq*w,k*2+qq*w*.8,k*3+qq*w*.6)});
 const fk=on?Math.exp(-qq*(spl?3.2:11)):0;FL.visible=fk>.02;FL.position.set(O[0],spl?1.9:O[1],O[2]+(spl?.2:.35));FL.scale.setScalar(spl?6.5:mix(1.2,2.1,fk));FL.material.opacity=fk*(spl?.85:.8);
 // cabras
 GO.forEach((o,i)=>{const p=[5.35,5.62,5.89][i];o.visible=Q=='C'&&t<p;if(o.visible){const e=back(t,4.55+i*.1,.4);o.scale.setScalar(Math.max(.001,e)*.72*(1+.18*sm(t,p-.16,p)));o.position.set(-.55+i*.95,Math.abs(Math.sin(t*6+i))*.05,1.35);o.rotation.y=-.35+Math.sin(t*2+i)*.1;o.legs.forEach((l,k)=>{l.rotation.z=Math.sin(t*9+k*1.6+i)*.3})}});
 // casita y sendero
 CA.visible=Q=='F'&&t>19.55||Q=='G';{const k=Q=='F'?.0+.18*sm(t,19.6,21.0)+.82*sm(t,21.5,22.4):Q=='G'?1:0.02;CA.w.emissiveIntensity=.75*k;CA.children.forEach(e=>{if(e.material&&e.material!==CA.c){e.material.userData.c??=e.material.color.clone();e.material.color.copy(e.material.userData.c).multiplyScalar(Math.max(.02,k))}});CA.c.color.copy(CA.c0).multiplyScalar(Math.max(.05,k));CA.L.intensity=15*k}
 {const k=Q=='G'?sm(t,23.3,24.7):0,L=6.0*k;SEN.visible=k>0;SEN.scale.y=Math.max(.001,L);SEN.position.set(.2,.012,2.7-L/2);SEN.material.opacity=.75}
 for(const o of[Pr,V1,V2])vis(o,false);let cx=0,cy=1.45,cz=14.9,dy=1.1;const ss=1+ax*.05,rz=Math.sin(t*2.1)*.035;
 if(Q=='A'){cz=mix(14.0,14.7,sm(t,0,2.8));put(Pr,-1.5,hop(t,2.15,.5,.25),1.2,.5,ss,[0,.4,rz],{m:'n',open:blink(t,1),smile:1,talk:ax,wide:1.1,lx:-1.2,ly:1},1.05,0,t)}
 if(Q=='B'){const u=(t-2.87)/1.73,e=1-Math.pow(1-cl(u*2.2),3),w=sm(u,.72,.79)*(1-sm(u,.95,1));cz=mix(13.4,12.6,sm(t,2.87,4.6));cy=.8;put(Pr,mix(-.5,0,e),0,mix(1.6,3.1,e),mix(.7,.98,e),1+ax*.05,[.1*e,-.02,mix(-.02,.13,e)+Math.sin(t*5)*.02],{m:'n',smile:1.3,talk:ax,wide:1.25,wink:w>.5,open:1},1.08,0,t)}
 if(Q=='C'){cz=13.7-(t-4.6)*.15;cy=1.05;put(Pr,-1.5,hop(t,6.52,.45,.4),1.2,.48,1+hit(t,6.95,-.15)+ax*.04,[0,.35,rz],t<6.4?{m:'sad',lx:-1.4,smile:-.8,open:.9,talk:ax}:{m:'happy',talk:ax},1.05,0,t);if(t>6.98)Pr.g.visible=true}
 if(Q=='D'){cz=14.3-(t-7.05)*.2;cy=1.1;put(Pr,0,0,1.0,.55,ss,[0,0,rz],{m:t>8.35?'angry':'sad',open:.95,smile:t>8.35?.2:-.8,lx:t<8.35?Math.sin(t*3)*1.2:0},1.02,0,t);[[V1,-1.2,0],[V2,1.2,.5]].forEach(([o,x,d],i)=>{const l=Math.abs(Math.sin((t+d)*9)),e=back(t,7.08+i*.12,.4);put(o,x,l*.13-(1-e)*1.6,1.5,.5,1+l*.05,[0,x>0?-.4:.4,Math.sin((t+d)*9)*.09],{m:'happy',talk:.35+.5*l,wide:1.4,lx:x>0?-1:1},1.05,0,t+i*30)})}
 if(Q=='E'){const z=sm(t,9.1,15.1);cz=mix(14.9,14.0,z)+(spl?.9*(1-Math.exp(-(t-SP)*3)):-.5*hush);put(Pr,-1.55,spl?hop(t,15.75,.5,.3):0,1.2,.47,ss,[0,.42,rz*(1-hush)],spl?{m:'n',open:1.2,smile:.8,talk:.55*(1-sm(t,16.2,16.6)),wide:.9,lx:-1.3,ly:1.3}:{m:hush>.3?'n':'angry',open:hush>.3?1.15:1,smile:.2,talk:ax,lx:-1.2,ly:1},1.05,0,t)}
 if(Q=='F'){const z=sm(t,17.5,22.9);cx=.2*z;cz=mix(14.7,12.2,z);cy=mix(1.45,1.1,z);dy=mix(1.1,.75,z);put(Pr,mix(-1.55,-1.12,z),0,1.2,.44,1+Math.sin(t*1.5)*.012,[0,.75,-.04],{m:'sad',open:.75,smile:-.6,lx:-1.2,ly:.4},mix(1.05,.55,dk),0,t)}
 if(Q=='G'){const s=t-23.1;cx=.2;cz=13.0-s*.35;cy=1.15;dy=.95;[[V1,.2,0,.42],[Pr,-.02,.75,.46],[V2,.35,1.5,.42]].forEach(([o,x,d,sc],i)=>{const u=cl((s-.25-d*.55)/2.3),zz=mix(3.3,-2.9,u);if(s<.05)return;put(o,mix([.95,-1.0,1.15][i],x*.6+.1,sm(u,0,.42)),Math.abs(Math.sin((t+d)*7))*.32*(u>0&&u<1?1:0),zz,sc*.92,1,[0,0,Math.sin((t+d)*7)*.1],{m:'happy',talk:.2},1.05,0,t+i*30)})}
 if(Q!='H'){RG.visible=ph.visible=false}
 let end=false;
 if(Q=='H'){const u=t-4.2,f=sm(u,25.9,26.6);cz=mix(13.4,17.6,f)-(u<25.7?(u-22)*.25:.92*(1-f));cy=mix(.95,2.45,f);dy=mix(1.1,.4,f);RG.visible=u<25.75;const a=back(u,21.95,.45);RG.scale.setScalar(.84);RG.position.set(0,mix(-1.2,.36,a),1.35);RG.rotation.x=-.12;const g1=back(u,24.42,.35)*(u>24.42?1:0);RG.b.visible=u>24.42;RG.b.scale.x=RG.cm*Math.max(.01,g1);RG.b.position.x=RG.X0+RG.cm*g1/2;
  const go=sm(u,25.95,26.7),w=ph.userData.w,h=ph.userData.h,py=mix(-4.6,2.82,back(u,25.75,.7)),ty=2.82+h/2-398/1385*h,tr=192/640*w;ph.visible=u>25.72;ph.position.set(0,py,.35);ph.rotation.y=mix(-.5,0,sm(u,25.75,26.6));let s=ss+hit(u,22.05,-.12),sc=mix(.95,tr,go)*(1+hit(u,26.7,.12)),y=mix(.95*s+.28*(1-sm(u,25.7,25.9)),ty,go)+Math.sin(go*Math.PI)*.8,z=mix(.2,.5,go)+Math.sin(go*Math.PI)*.9;const F={m:u>24.42&&u<25.9?'happy':'n',open:blink(t,.2),smile:1.1,talk:ax,wide:1.1,lx:u>23.95&&u<24.42?-1.6:0,ly:u>23.95&&u<24.42?1:0};if(u>26.35){F.num='80';F.noise=u<26.55?1-(u-26.35)/.2:0;F.open=1}const fl=mix(1,.22,sm(u,26.45,26.85));vis(Pr,true);Pr.set([0,y,z],[sc/Math.sqrt(s),sc*s,sc*fl/Math.sqrt(s)],[0,Math.sin(t*1.3)*.05*(1-go),rz*(1-go)],F,1.08,0,t+20);Pr.rf.visible=u<25.75;end=u>26.45}
 const sk=(Q=='A'||Q=='E'&&!spl?.05*Math.exp(-q*9)*(past.length?1:0):spl&&Q=='E'?.11*Math.exp(-(t-SP)*4):0)+(Q=='C'&&t>6.5?.05*Math.exp(-(t-6.5)*8):0);
 cam.position.set(cx+Math.sin(t*.5)*.08*(1-hush)+Math.sin(t*91)*sk,cy+dy+Math.cos(t*77)*sk,cz);cam.lookAt(cx,cy,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 // textos
 const te=$('t');if(Q=='E'&&t>=9.35){const y=spl?1982:[1960,1961,1961,1962,1970,1971,1972,1973,1974,1975,1976,1977,1978,1979,1980,1981,1982][HE.filter(h=>h<=t).length];te.textContent=t>16.9?'':y;te.style.cssText=`font:700 150px U;letter-spacing:4px;top:250px;color:#ffe2b8;text-shadow:0 0 60px #ff7a2a,0 0 22px #ff9a4a;transform:scale(${1+.12*pul})`}else if(Q=='H'){te.textContent='Moke';te.style.cssText=`font-size:120px;top:192px;opacity:${sm(t,30.6,30.85)}`}else te.textContent='';
 const kk=$('k');kk.textContent=Q=='H'?(t>28.62&&t<29.9?'De media: 110 metros en 22 años':''):Q=='B'?'':'Historia real · India, 1960–1982';kk.style.cssText='font:500 38px U;letter-spacing:0;top:1268px;opacity:.95';
 const s0=SUB.find(s=>t>=s[0]&&t<s[1]),se=$('s');se.textContent=end?'Ponle nota a tu día.':s0?s0[2]:'';se.style.top=end?'1440px':'1335px';se.style.fontSize=end?'62px':s0&&s0[3]?'98px':'74px';se.style.transform=s0&&t>.3?`scale(${.88+.12*back(t,s0[0]-.03,.22)})`:'';
 comp.render()};
window.ready=1;

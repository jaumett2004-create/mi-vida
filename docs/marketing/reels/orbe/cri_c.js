const TT=[['¡a martillazos!',1.2,0,.0],['¡Veintidós años!',3.9,.02,.0],['¡Veintidós años!',9,.62,0]];
window.render=t=>{const i=Math.round(t),[tx,r,g]=TT[i];U.uR.value=r;ph.visible=false;HF.forEach((h,k)=>{const s=k?1:-1;for(const e of[h,h.r]){e.position.x=s*g;e.rotation.z=-s*g*.055*(e==h?1:-1)}});
 LI.intensity=[6,16,90][i];LF.intensity=[5,3,8][i];
 const hx=.35,hy=2.0,hz=1.2;HM.visible=i<2;HM.scale.setScalar(1.15);HM.position.set(-1.45,1.55,2.0);HM.rotation.set(0,.25,-1.12);
 ES.forEach((e,k)=>{const a=h3(k,2,3)*6.28,b=h3(k,4,1),q=.25+h3(k,9,9)*1.5;const o=i==2?[.25+(h3(k,1,5)-.5)*.9,b*5,.6+h3(k,8,2)*1.6]:[hx+Math.cos(a)*q*.8,hy+Math.sin(a)*q*.8,hz+.5+b*1.2];e.position.set(...o);e.rotation.set(a,b*6,a*2);e.visible=i!=1&&k<(i==2?46:34)});
 cam.position.set(0,2.9,12.6);cam.lookAt(0,1.45,0);
 {const d=30,h=2*d*Math.tan(33*Math.PI/360)*1.12;bg.scale.set(h*W/H*1.12,h,1);bg.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));bg.quaternion.copy(cam.quaternion)}
 vis(Pr,true);const sc=.55;Pr.set([-1.3,sc,2.5],[sc,sc,sc],[0,.35,-.05],{m:i==2?'happy':'n',open:1,smile:1,talk:i==2?0:.5,wide:1.1,lx:-1.5,ly:1.2},1.05,0,t+20);
 $('t').textContent='';const se=$('s');se.textContent=tx;se.style.top='1400px';se.style.fontSize='98px';$('k').textContent='';comp.render()};
window.ready=1;

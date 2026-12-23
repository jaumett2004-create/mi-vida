// panel: no se usa en cubo
// PORTADAS de los vídeos antiguos: una por número (render(i)). Título dentro del recorte 3:4 de Instagram.
const C1=mkCama('#5a4bd0'),C2=mkCama('#2f9a8a'),RA=mkReloj('#ff5a6a'),RB2=mkReloj('#2fb8a0');
const HU='#ffb648';
const TIT=[['Tu <i>winter arc</i>','no llega a enero'],['¿<i>2 horas</i>','o 20 minutos?'],['Los primeros','<i>10 minutos</i>'],['Este café','cuesta <i>547 €</i>'],['No son','<i>21 días</i>'],['¿Quién llega','al <i>día 30</i>?'],['¿Duermes','<i>6 horas</i>?'],['¿Cuántos días','<i>entrenas</i>?'],['Casi nadie','<i>llega al final</i>'],['¿Cuánto vale','<i>tu día</i>?']];
const iron=M('#23243a',.35,{clearcoat:.8}),bar=M('#cfd3ea',.2,{metalness:1,envMapIntensity:3});
const mancuerna=(c,L,R)=>{const g=new T.Group(),m=M(c,.35,{clearcoat:1});const r=(a,b,mm,x)=>{const e=add(new T.CylinderGeometry(a,a,b,48),mm,x,0,0,g);e.rotation.z=Math.PI/2};r(.055,L,bar,0);for(const s of[-1,1]){r(R,.16,m,s*(L/2-.22));r(R*.72,.14,iron,s*(L/2-.06))}S.add(g);g.visible=false;return g};
const D1=mancuerna('#ff4f6a',2.5,.52),D2=mancuerna('#2fb8a0',1.25,.27);
const NI=Array.from({length:46},(_,i)=>{const e=new T.Mesh(new T.SphereGeometry(.03+h3(i,1,2)*.05,14,10),glow('#dff0ff',1.15));e.position.set((h3(i,3,1)-.5)*5.4,h3(i,5,2)*3.5,(h3(i,7,3)-.6)*3);S.add(e);return e});
const nieveS=add(new T.SphereGeometry(1,40,20),M('#eef4ff',.8,{sheen:1}),0,-.62,-.3,S);nieveS.scale.set(2.3,.78,1.2);
const bl=Array.from({length:33},(_,i)=>{const b=box(.34,.2,.34,M(i<3?['#ff6a45','#ffc93d','#ff5ca8'][i]:PAL[2+i%4],.3,{clearcoat:1}),0,0,0,.05,S);return b});
const CAL=Array.from({length:21},(_,i)=>{const on=[2,5,9,10,15].includes(i);return box(.4,.4,.12,on?M('#ff8a3c',.3,{clearcoat:1,emissive:new T.Color('#a03a00')}):M('#4a4390',.5,{clearcoat:.5}),-1.5+(i%7)*.5,3.05-Math.floor(i/7)*.5,-1.1,.08,S)});
const monton=Array.from({length:5},(_,k)=>k);
window.EV=[];
const TL=new T.TextureLoader(),TX_={};for(const n of['Hoy','Agenda','Cuerpo','Dinero']){const m=await TL.loadAsync('n_'+n+'.png');m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;TX_[n]=m}
const pant=n=>{ph.children[1].material.map=TX_[n];ph.children[1].material.needsUpdate=true};const HOY0=ph.children[1].material.color.clone();
bt.wrapS=T.MirroredRepeatWrapping;{const x=bc.getContext('2d'),w=bc.width,h=bc.height;const p=x.getImageData(w-1,0,1,h).data;let a=h,b=0;for(let y=0;y<h*.5;y++){const i=y*4;if(p[i]>90&&p[i+1]>90){a=Math.min(a,y);b=Math.max(b,y)}}window.LUNA=[a,b,w,h];if(b>a){const m=(b-a)*.5+h*.02,c=(a+b)/2,X=w-(b-a)*1.0-h*.02;const r=x.getImageData(X-3,0,1,h);x.save();x.setTransform(1,0,0,1,0,0);for(let y=Math.max(0,Math.floor(c-m*1.5));y<c+m*1.5;y++){const i=y*4;x.fillStyle=`rgb(${r.data[i]},${r.data[i+1]},${r.data[i+2]})`;x.fillRect(X,y,w-X,1)}x.restore();bt.needsUpdate=true}}
// panorámica: n trozos de 1080 px de la misma escena
const pano=(i,n,cy,dy,cz)=>{cam.setViewOffset(1080*n,1920,1080*i,0,1080,1920);bt.repeat.set(n,1);view(0,0,cy,dy,cz,0,0);bg.scale.x*=n;comp.render();cam.clearViewOffset();cam.aspect=W/H;cam.updateProjectionMatrix();bt.repeat.set(1,1)};
const tit=(a,b,top,z=150,sub='')=>{$('t').innerHTML=`<style>#t i{font-style:normal;color:${HU}}</style>${a}${b?'<br>'+b:''}${sub?`<div style="font:500 50px U;letter-spacing:0;margin-top:22px">${sub}</div>`:''}`;$('t').style.cssText=`left:40px;right:40px;top:${top}px;font-size:${z}px;line-height:1.04;letter-spacing:-3px;text-shadow:0 6px 44px #0a0420,0 2px 10px #0a0420aa`;$('s').textContent=$('k').textContent=''};
const tel=(n,x,y,z,s,ry)=>{pant(n);ph.visible=true;ph.position.set(x,y,z);ph.rotation.set(0,ry,0);ph.scale.setScalar(s)};
window.render=i=>{i=Math.round(i);const t=.6;ph.scale.setScalar(1);E.on=false;E.key=130;E.bg=[.62,.62,.68];ph.visible=false;FLS.visible=false;[Pr,Ro,Ve].forEach(o=>vis(o,false));MK.g.visible=false;[C1,C2,D1,D2].forEach(g=>g.visible=false);RA(0,0,0,0,0,0,0);RB2(0,0,0,0,0,0,0);zeta(0,false,0,0);NI.forEach(e=>e.visible=i==0);nieveS.visible=false;bl.forEach(e=>e.visible=i==5);CAL.forEach(e=>e.visible=i==7);mug.visible=false;coins.visible=false;burst(0,-9,0,0,0);
 let cy=1.75,cz=12.2;const uno=(o,f,sc=1.2,x=0,y=0,g=0,rz=0)=>put(o,x,y,0,sc,1,[0,x*-.1,rz],f,1.08,g,t);
 const dos=(fa,fb,ya=0,yb=0,r=.86,xa=-1.02,xb=1.02)=>{put(Ro,xa,ya,0,r,1,[0,.1,0],fa,1.05,0,t);put(Ve,xb,yb,0,r,1,[0,-.1,0],fb,1.05,0,t)};
 if(i==0)uno(Pr,{m:'sad',open:.9,smile:-1.3},1.12,0,.02,.12,.08);
 if(i==1){dos({m:'angry',open:.85,smile:-.9},{m:'happy',smile:1.6});D1.visible=D2.visible=true;D1.position.set(-1.0,2.08,.1);D1.scale.setScalar(.62);D1.rotation.z=.12;D2.position.set(1.02,1.98,.1);D2.scale.setScalar(.85)}
 if(i==2){C1.visible=C2.visible=true;C1.position.set(-1.05,0,0);C2.position.set(1.05,0,0);C1.scale.setScalar(.95);C2.scale.setScalar(.95);dos({m:'sleep',smile:.2},{m:'n',open:1.25,smile:1.5},.28,.28,.78,-1.05,1.05);RA(0,.0,1.55,.95,420,1,.31)}
 if(i==3){mug.visible=true;mug.position.set(-.68,0,.3);mug.scale.setScalar(2.2);put(Pr,1.08,0,.1,.86,1,[0,-.25,-.06],{m:'n',open:1.5,smile:-.6,lx:-2.4,talk:.7},1.08,0,t);coins.visible=true;const c=[[-1.38,1],[-.2,1],[.12,1.4],[-1.05,1.5]];for(let k=0;k<NC;k++){const [x,z]=c[k%4],n=Math.floor(k/4),h=[9,6,4,5][k%4];O3.position.set(k<40&&n<h?x+Math.sin(k)*.03:0,k<40&&n<h?.05+n*.07:-9,1.15+z*.55);O3.rotation.set(0,k,0);O3.updateMatrix();coins.setMatrixAt(k,O3.matrix)}coins.instanceMatrix.needsUpdate=true}
 if(i==4)uno(Pr,{m:'n',num:'66',open:1},1.42,0,0,0,-.05);
 if(i==5){dos({m:'sad',open:1,smile:-1.2},{m:'happy',smile:1.7},.24,.62,.68,-1.0,.96);bl.forEach((b,k)=>{if(k<3)b.position.set(-1.38+k*.38,.1,.0);else{const q=k-3;b.position.set(.2+(q%5)*.37,.1+Math.floor(q/10)*.205,-.2+(Math.floor(q/5)%2)*.4)}})}
 if(i==6){C1.visible=true;C1.position.set(0,0,0);C1.scale.setScalar(1.5);put(Pr,0,.45,-.05,1.12,1,[0,0,.1],{m:'n',open:.42,smile:-.8},1.0,.1,t);RA(1.35,0,1.35,.95,360,0,0);zeta(2.2,true,.9,2.35)}
 if(i==7){put(Ro,0,0,.2,.98,1,[0,0,.05],{m:'n',open:1.3,smile:-.3,lx:1.6,ly:-1.6},1.06,0,t);D1.visible=true;D1.position.set(0,.36,1.6);D1.scale.setScalar(.72);CAL.forEach(b=>b.position.y=b.position.y)}
 if(i==8){put(Pr,-.62,0,0,1.05,1,[0,.2,-.05],{m:'n',open:1.35,smile:.5,lx:1.8},1.08,0,t);RA(1.12,0,.4,1.75,55,1,.31)}
 if(i==9)uno(Ve,{m:'n',num:'80',open:1},1.42,0,0,0,.05);
 if(i>=20&&i<23){const k=i-20,X=4.06; // trío fijo
  put(Pr,-X,0,0,1.42,1,[0,.12,-.08],{m:'happy',smile:1.7},1.1,0,t);
  tel('Hoy',0,1.67,-.35,.585,0);put(Ro,-1.36,0,.75,.55,1,[0,.35,0],{m:'n',open:1.2,smile:1.3,lx:1.6,ly:-1.4},1.05,0,t);
  put(Ve,X,0,0,1.42,1,[0,-.12,.08],{m:'n',open:1.15,smile:1.8,ly:1.2},1.1,0,t);
  mug.visible=true;mug.position.set(1.62,0,.9);mug.scale.setScalar(1.15);
  [()=>tit('Hola, soy','<i>Konsta</i>',300,176),()=>tit('Tu día, en','<i>un solo sitio</i>',282,124),()=>tit('Apúntate','<i>gratis</i>',300,176,'Enlace en el perfil ↑')][k]();return pano(k,3,2.1,.75,12.2)}
 if(i>=30&&i<34){const k=i-30,D=[['Hoy','Ponle nota','<i>a tu día</i>',Pr],['Agenda','Que no se te','<i>pase nada</i>',Ro],['Cuerpo','Mira cómo','<i>duermes</i>',Pr],['Dinero','¿En qué se va','<i>tu dinero</i>?',Ve]][k];
  tel(D[0],.3,1.98,-.2,.70,-.14);put(D[3],-1.22,0,1.0,.62,1,[0,.35,0],k==2?{m:'sleep',smile:.6}:{m:'n',open:1.2,smile:1.4,lx:1.5,ly:-1.6},1.08,0,t);tit(D[1],D[2],272,120);return view(0,0,2.25,.75,12.6,0,0)}
 if(i>=40&&i<43){put(Ro,-3.05,0,-.3,.66,1,[0,.2,0],{m:'happy',smile:1.5},1.05,0,t);put(Pr,-1.42,0,.2,.98,1,[0,.12,-.05],{m:'happy',smile:1.7},1.1,0,t);put(Ve,3.1,0,-.3,.66,1,[0,-.2,0],{m:'n',open:1.2,smile:1.4,lx:-1.5},1.05,0,t);tit('','',0);return pano(i-40,3,1.0,.55,12.6)}
 const T_=TIT[i];$('t').innerHTML=`<style>#t i{font-style:normal;color:${HU}}</style>${T_[0]}<br>${T_[1]}`;$('t').style.cssText=`left:40px;right:40px;top:330px;font-size:${Math.min(138,Math.floor(1900/Math.max(...T_.map(x=>x.replace(/<[^>]*>/g,'').length))))}px;line-height:1.04;letter-spacing:-2px;text-shadow:0 6px 44px #0a0420,0 2px 10px #0a0420aa`;$('s').textContent=$('k').textContent='';
 view(0,0,cy+.35,.75,cz,0,0)};

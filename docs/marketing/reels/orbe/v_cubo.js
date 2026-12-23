// cubo de cristal que gira por capas
const SUB=[[0,2.9,'¡El inventor de este cubo no sabía resolverlo!'],[2.95,5.6,'Y no te vas a creer cuánto tardó.'],[5.8,7.6,'Lo giró para probarlo…'],[7.7,9.6,'y ya no supo volver atrás.'],[9.8,12.1,'No sabía ni si tenía solución.'],[12.3,13.4,'¿Una hora?'],[13.6,14.6,'¿Un día?'],[14.8,16.1,'¿Una semana?'],[17.15,19.3,'Un mes entero.',1],[19.6,20.65,'Giro a giro.'],[20.7,21.2,'Como tus días.']];
const u=.8,MC=M('#150f33',.16,{clearcoat:1,clearcoatRoughness:.05,envMapIntensity:2}),MS=PAL.map(c=>M(c,.14,{clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.6,emissive:new T.Color(c),emissiveIntensity:.22}));
const G0=new RB(u*.985,u*.985,u*.985,5,.09),G1=new RB(u*.82,u*.82,.05,5,.1),mk=par=>{const L=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const g=new T.Group();add(G0,MC,0,0,0,g);[[x,0],[y,1],[z,2]].forEach(([v,a])=>{if(!v)return;const m=add(G1,MS[a*2+(v>0?0:1)],0,0,0,g);const n=new T.Vector3().setComponent(a,v);m.position.copy(n).multiplyScalar(u*.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n)});par.add(g);L.push({g,x,y,z})}return L};
const CU=new T.Group(),CM=new T.Group(),CI=new T.Group();CM.scale.y=-1;CM.add(CI);S.add(CU,CM);const Q1=mk(CU),Q2=mk(CI);
const AX=[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)];
const solved=()=>Q1.map(c=>({p:new T.Vector3(c.x,c.y,c.z),q:new T.Quaternion()}));
const app=(s,m,k=1)=>s.map(c=>{if(Math.round(c.p.getComponent(m[0]))!=m[1])return c;const r=new T.Quaternion().setFromAxisAngle(AX[m[0]],m[2]*k*Math.PI/2);const p=c.p.clone().applyQuaternion(r);if(k==1)p.round();return{p,q:r.clone().multiply(c.q)}});
const rnd=(n,sd)=>{const o=[];let i=0;while(o.length<n){i++;const a=Math.floor(h3(i,sd,1)*3),l=Math.floor(h3(i,sd,2)*3)-1,d=h3(i,sd,3)>.5?1:-1;if(o.length&&o.at(-1)[0]==a)continue;o.push([a,l||1,d])}return o},inv=L=>[...L].reverse().map(m=>[m[0],m[1],-m[2]]);
let s0=solved();for(const m of rnd(14,5))s0=app(s0,m);
const P=rnd(9,11),RR=rnd(10,23),W1=rnd(7,31),AC=[];{const n=29;for(let i=0;i<n;i++)AC.push(12.35+4.62*(1-Math.pow(1-(i+1)/n,1.55)))} // tiempos: cada vez más seguidos
{const n=29,e=[];let q=0;for(let i=0;i<n;i++)e.push(q+=.34*Math.pow(.945,i)+.045);const k=4.62/q;for(let i=0;i<n;i++)AC[i]=12.38+e[i]*k}
const TR=[[-1,s0,W1.map((m,i)=>[[.1,.62,1.15,1.7,2.25,3.5,4.6][i],m])],[5.62,solved(),[...P.map((m,i)=>[[6.25,6.75,7.2,7.62,8.05,8.4,8.72,9.02,9.32][i],m]),...[...RR,...inv(RR),...inv(P)].map((m,i)=>[AC[i],m])]]];
for(const tr of TR){tr[3]=[tr[1]];for(const[,m]of tr[2])tr[3].push(app(tr[3].at(-1),m))}
const TE=TR.flatMap(x=>x[2].map(m=>m[0]));const SOL=AC.at(-1);
// ---- inventor
const In=orb(['#d9481f','#ff9a2e','#b8336a','#ffc46b']),HR=new T.Group(),BG=new T.Group();
{const m=M('#ffd98a',.2,{metalness:1,envMapIntensity:4});for(const s of[-1,1]){const e=add(new T.TorusGeometry(.285,.036,14,44),m,s*.335,.13,.975,In.g);e.rotation.y=s*.22}const b=add(new T.CylinderGeometry(.028,.028,.13,10),m,0,.17,1.04,In.g);b.rotation.z=Math.PI/2;
 const w=M('#b9b2d6',.85,{sheen:1});[[-.98,.42,.0,.26],[-.9,.68,-.1,.27],[-.68,.9,-.12,.27],[-1.04,.14,-.05,.2],[.98,.42,.0,.26],[.9,.68,-.1,.27],[.68,.9,-.12,.27],[1.04,.14,-.05,.2],[-.35,1.03,-.15,.2],[.3,1.05,-.18,.18]].forEach(p=>add(new T.IcosahedronGeometry(p[3],3),w,p[0],p[1],p[2],HR));In.g.add(HR);
 const L=new T.Group();add(new T.CylinderGeometry(.055,.055,.85,6),M('#ffcf3a',.4,{clearcoat:.6}),0,0,0,L);add(new T.ConeGeometry(.055,.15,6),M('#f2d2a8',.7),0,-.5,0,L).rotation.x=Math.PI;add(new T.CylinderGeometry(.058,.058,.12,12),M('#ff7a9a',.6),0,.47,0,L);L.position.set(.86,.62,.42);L.rotation.set(-.5,0,-1.05);In.g.add(L);
 const d=M('#4a2a6a',.7,{transparent:true,opacity:.75});for(const s of[-1,1]){const e=add(new T.TorusGeometry(.2,.03,8,24,Math.PI*.8),d,s*.335,-.2,.985,BG);e.rotation.z=Math.PI*1.1;e.castShadow=false}In.g.add(BG)}
const SW=Array.from({length:4},()=>add(new T.SphereGeometry(.07,20,14),M('#bfeaff',.05,{clearcoat:1,emissive:new T.Color('#3aa8ff'),emissiveIntensity:.5}),0,0,0,S));
// ---- pizarra
const bcv=document.createElement('canvas');bcv.width=1000;bcv.height=690;const bx=bcv.getContext('2d'),btx=new T.CanvasTexture(bcv);btx.colorSpace=T.SRGBColorSpace;btx.anisotropy=8;
const BD=new T.Group();{box(3.3,2.35,.14,M('#8a5a34',.5,{clearcoat:.4}),0,0,-.08,.06,BD);const s=new T.Mesh(new T.PlaneGeometry(3.08,2.125),new T.MeshBasicMaterial({map:btx,color:new T.Color(1.1,1.1,1.1)}));s.position.z=.01;BD.add(s);box(2.2,.07,.22,M('#8a5a34',.5),0,-1.17,.08,.03,BD);add(new T.CylinderGeometry(.04,.04,.3,12),M('#fff',.9),-.5,-1.1,.12,BD).rotation.z=Math.PI/2;S.add(BD)}
const ln=(p,c,w=9,k=1)=>{bx.strokeStyle=c;bx.lineWidth=w;bx.lineCap=bx.lineJoin='round';const n=p.length-1,q=k*n;bx.beginPath();bx.moveTo(...p[0]);for(let i=1;i<=n;i++){if(q>=i)bx.lineTo(...p[i]);else{const f=q-i+1;if(f>0)bx.lineTo(mix(p[i-1][0],p[i][0],f),mix(p[i-1][1],p[i][1],f));break}}bx.stroke()};
const CK=['#ffffff','#ffd24d','#7fdcff','#ff9ac2'];
const cubeD=(x,y,s,c,k)=>{const a=s*.87,b=s*.5;ln([[x,y],[x-a,y-b],[x,y-s],[x+a,y-b],[x,y],[x,y+s],[x-a,y+b],[x-a,y-b]],c,9,cl(k*2));ln([[x,y+s],[x+a,y+b],[x+a,y-b]],c,9,cl(k*2-1));for(const f of[1/3,2/3]){ln([[x-a*f,y-b*f],[x-a*f,y+s-b*f]],c,5,cl(k*2-1));ln([[x+a*f,y-b*f],[x+a*f,y+s-b*f]],c,5,cl(k*2-1));ln([[x-a,y-b+s*f],[x,y+s*f],[x+a,y-b+s*f]],c,5,cl(k*2-1));ln([[x-a*f,y-b*f],[x+a*(1-f),y-b*(1+f)+0]],c,5,cl(k*2-1));ln([[x+a*f,y-b*f],[x-a*(1-f),y-b*(1+f)]],c,5,cl(k*2-1))}};
const tx=(s,x,y,z,c)=>{bx.font=`700 ${z}px U`;bx.textAlign='center';bx.textBaseline='middle';bx.fillStyle=c;bx.fillText(s,x,y)};
const scrib=k=>{for(let i=0;i<26;i++){const q=cl(k*26-i);if(q<=0)break;const x=90+h3(i,1,1)*800,y=80+h3(i,2,1)*530,c=CK[i%4];if(i%4==0){const d=h3(i,3,3)*6.28,X=x+Math.cos(d)*130,Y=y+Math.sin(d)*90;ln([[x,y],[X,Y]],c,8,q);if(q>=1)ln([[X-Math.cos(d-.6)*36,Y-Math.sin(d-.6)*36],[X,Y],[X-Math.cos(d+.6)*36,Y-Math.sin(d+.6)*36]],c,8)}else if(i%4==1){ln([[x-34,y-34],[x+34,y+34]],'#ff6a6a',12,cl(q*2));ln([[x+34,y-34],[x-34,y+34]],'#ff6a6a',12,cl(q*2-1))}else if(i%4==2){tx('?',x,y,120*q+1,c)}else{const P=[];for(let j=0;j<=22;j++)P.push([x+Math.cos(j*.75)*(20+j*2),y+Math.sin(j*.75)*(14+j*1.4)]);ln(P,c,6,q)}}};
function board(t,day){bx.fillStyle='#17352f';bx.fillRect(0,0,1000,690);bx.fillStyle='rgba(255,255,255,.035)';for(let i=0;i<9;i++)bx.fillRect(h3(i,5,5)*800,h3(i,6,5)*600,260,60);
 if(t<5.62){scrib(1);bx.fillStyle='rgba(23,53,47,.82)';bx.fillRect(0,0,1000,690);['¿','?','¿','?'].forEach((c,i)=>{const e=back(t,-.2+i*.12,.25),w=Math.sin(t*9+i)*14;if(t<2.92||i<4)tx(c,170+i*220,345+w,330*Math.max(.01,e),CK[i])})}
 else if(t<9.65){cubeD(500,300,200,'#fff',cl((t-5.4)/.7));if(t>6)tx('¡Mi invento!',500,610,92*back(t,6,.25)+1,'#ffd24d')}
 else if(t<12.2){cubeD(500,300,200,'rgba(255,255,255,.35)',1);scrib(cl((t-9.7)/2.2))}
 else{tx('Día '+day,500,205,250,day>=30?'#ffd24d':'#fff');for(let i=0;i<day;i++){const g=Math.floor(i/5),j=i%5,X=105+g*140,Y=470;j<4?ln([[X+j*24,Y-60],[X+j*24+4,Y+60]],'#7fdcff',9):ln([[X-22,Y+48],[X+96,Y-48]],'#ff9ac2',9)}if(day>=30)ln([[330,470],[450,590],[720,360]],'#5fffa8',46,cl((t-SOL-.12)/.28))}
 btx.needsUpdate=true}
// ---- flexo, bloques, reloj, tazas, bolas de papel
const FX=new T.Group();{const m=M('#ff5f7a',.3,{clearcoat:1}),n=M('#c8cce0',.2,{metalness:1,envMapIntensity:3});add(new T.CylinderGeometry(.42,.46,.12,40),m,0,.06,0,FX);const bar=(a,b)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),e=add(new T.CylinderGeometry(.045,.045,v.length(),14),n,0,0,0,FX);e.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};bar([0,.1,0],[-.35,1.5,0]);bar([-.35,1.5,0],[.35,2.55,.2]);add(new T.SphereGeometry(.09,20,14),m,-.35,1.5,0,FX);const h=new T.Group();add(new T.CylinderGeometry(.14,.46,.55,40,1,true),M('#ff5f7a',.3,{clearcoat:1,side:2}),0,0,0,h);add(new T.SphereGeometry(.17,24,16),glow('#ffe0a0',2.2),0,-.14,0,h).castShadow=false;h.position.set(.45,2.5,.25);h.rotation.set(-.35,0,.55);FX.add(h);S.add(FX)}
const BL=new T.Group();{const m=M('#c98a4e',.7),q=[[0,.2,0,.1],[.44,.2,.05,-.2],[.2,.6,0,.35],[-.4,.2,.3,.5]];q.forEach(([x,y,z,r])=>{box(.4,.4,.4,m,x,y,z,.04,BL).rotation.y=r});S.add(BL)}
const CKG=new T.Group(),hd=[];{const f=add(new T.CylinderGeometry(.62,.62,.12,56),M('#fff8ea',.5),0,0,0,CKG);f.rotation.x=Math.PI/2;add(new T.TorusGeometry(.63,.07,16,56),M('#8a6bff',.25,{clearcoat:1}),0,0,.05,CKG);for(let i=0;i<12;i++){const a=i/12*6.283;add(new T.BoxGeometry(.035,i%3?.07:.13,.02),M('#2a2440',.6),Math.sin(a)*.5,Math.cos(a)*.5,.075,CKG).rotation.z=-a}for(const[l,w,c]of[[.3,.055,'#2a2440'],[.44,.035,'#ff4d6a']]){const g=new T.Group();add(new T.BoxGeometry(w,l,.02),M(c,.5),0,l/2,0,g);g.position.z=.1+hd.length*.02;CKG.add(g);hd.push(g)}S.add(CKG)}
const MG=[];for(let i=0;i<8;i++){const g=mug.clone();S.add(g);MG.push(g);if(i%3)g.traverse(o=>{if(o.material&&o.material.clearcoat)o.material=M(['','#5fc8ff','#ffd24d'][i%3],.35,{clearcoat:.8})})}mug.visible=false;
const PB=Array.from({length:22},(_,i)=>{const g=new T.IcosahedronGeometry(.2,3),p=g.attributes.position;for(let j=0;j<p.count;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j),k=.78+.34*h3(Math.round(X*28),Math.round(Y*28)+i,Math.round(Z*28));p.setXYZ(j,X*k,Y*k,Z*k)}g.computeVertexNormals();const m=add(g,M('#a9a4b8',.95,{flatShading:true}),0,0,0,S);let x,z,w=0;do{w++;x=-2.3+h3(i,w,8)*4.4;z=-1+h3(i,w,9)*2.1}while(x>1.05&&z>.4||Math.hypot(x-.82,z-.75)<.85||Math.hypot(x+.95,z)<1.05);return{m,x,z,d:9.75+i*.1+(i>12?(i-12)*.38:0),r:h3(i,3,8)*6}});
const TS=12.38,mugT=i=>12.75+i*.52;
const thud=[3.35,3.95,4.55,5.15];
window.EV=[['whoosh',1.42,1,.9],['rebote',2.02,1,1],['rebote',2.42,1.2,.7],['rebote',2.66,1.35,.5],['pop',2.95,1,.4],...thud.map(x=>['madera',x,.7,.8]),['acorde',5.7,1.3,.35],...TE.filter(x=>x<17.2).map((t,i)=>['clic',t,.9+h3(i,9,9)*.35,t>12?.85:1]),
 ...[7.95,8.6,9.2].map(x=>['pop',x,1.7,.35]),...Array.from({length:8},(_,i)=>['tiza',9.8+i*.27,1+h3(i,1,2)*.4,.6]),...PB.map((p,i)=>['papel',p.d+.55,.8+h3(i,4,4)*.6,.55]),...MG.map((_,i)=>['tintin',mugT(i)+.2,.85+i*.08,.6]),...Array.from({length:9},(_,i)=>['tic',12.4+i*.5,i%2?1.2:1,.5]),
 ['acorde',SOL+.02,1,1],['boom',SOL,1,.55],['papel',SOL+.05,.8,1],['pop',20.3,1,.5],['whoosh',20.6,1,.5],['acorde',21.6,1.25,.7]];
const cubeAt=(x,y,z,s,rx,ry,rz)=>{CU.visible=CI.visible=s>.01;for(const g of[CU,CI]){g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(Math.max(.001,s))}};
window.render=t=>{E.on=false;const ax=A(t),tr=TR[t<5.62?0:1],n=tr[2].filter(m=>m[0]<=t).length,nx=tr[2][n];let st=tr[3][n],kk=0;if(nx){const pv=n?tr[2][n-1][0]:-1,d=Math.min(.3,(nx[0]-pv)*.92),k=cl((t-(nx[0]-d))/d);if(k>0&&t<17.2){kk=k*k*(3-2*k);st=app(tr[3][n],nx[1],kk*.9999+.00001)}}
 const lt=n?t-tr[2][n-1][0]:9;Q1.forEach((c,i)=>{const a=st[i];for(const g of[c.g,Q2[i].g]){g.position.copy(a.p).multiplyScalar(u);g.quaternion.copy(a.q)}});
 const won=t>=SOL,wq=t-SOL,B=t>2.92&&t<5.62,HK=t<=2.92,F=t>=12.2&&!won,out=sm(t,20.2,20.6),dn=AC.filter(a=>a<=t).length,day=won?30:Math.max(1,Math.min(29,dn));
 MS.forEach((m,i)=>m.emissiveIntensity=.2+(won?.7*Math.exp(-wq*1.3)+.3:.18*Math.exp(-lt*9)));
 const ss=1+ax*.05,CS=.49,fy=1.2*CS;let cz=14.2,cy=1.28,dy=1.2,cx=0,sk=won?.08*Math.exp(-wq*5):.006*Math.exp(-lt*12),L=0;
 // cubo
 let cbx=.82,cbz=.75;
 if(HK){const a=1.42,q=t-a;if(q<0){const w=1;cbx=.5+Math.sin(t*21)*.05*w;cubeAt(cbx,fy+.28+Math.abs(Math.sin(t*10.5))*.12,.75,CS,Math.sin(t*13)*.16,-.55+Math.sin(t*9)*.3,Math.sin(t*17)*.14)}else{const T1=.6,T2=.4,T3=.24;let y=0,p=cl(q/(T1+T2+T3));if(q<T1)y=1.0*4*(q/T1)*(1-q/T1)+.28*(1-q/T1);else if(q<T1+T2)y=.42*4*((q-T1)/T2)*(1-(q-T1)/T2);else if(q<T1+T2+T3)y=.12*4*((q-T1-T2)/T3)*(1-(q-T1-T2)/T3);cbx=mix(.5,.88,1-(1-p)*(1-p));cubeAt(cbx,fy+y*1.5,.75,CS,0,-.55+p*.5,-Math.PI*2*(1-Math.pow(1-p,1.6)))}cz=mix(12.6,14.0,sm(t,.2,2.2));sk+=t>2.0?.05*Math.exp(-(t-2.02)*8):0}
 else if(B){cubeAt(-.45,.5*1.2,.2,.5,0,-.5,0)}
 else{const ap=back(t,5.5,.4),jm=won?Math.abs(Math.sin(wq*5.2))*.75*Math.exp(-wq*1.1):0,rise=won?sm(wq,.1,.8)*.35:0;const tw=F?Math.sin((t-12.2)*2.1)*.7:0;cubeAt(cbx,(fy+jm+rise+(F?.22+Math.sin(t*3)*.05:0))*1,cbz,CS*ap*(1-out)*(1+(won?hit(t,SOL,.16):0)),F?.18+Math.sin(t*2.7)*.12:won?.25:0,-.62+(t-5.62)*(t<12.2?.08:.03)+tw+(won?wq*.5+3.2*(1-Math.exp(-wq*1.6)):0),0)}
 // inventor
 {let x=-1.0,z=0,sc=.9,s=1,r=[0,.2,Math.sin(t*1.9)*.03],f={m:'n',open:blink(t,.9),smile:1,lx:1.2,ly:.6},g=0,y=0;
  HR.scale.set(1,1,1);BG.visible=false;HR.rotation.z=0;
  if(HK){const q=t-1.42;if(q<0){x=-.9+Math.sin(t*21+.5)*.06;r=[.08,.22,Math.sin(t*17)*.09];s=1+Math.sin(t*21)*.03;f={m:'angry',open:1,smile:-1,lx:1.4,ly:.8}}else{y=hop(t,1.46,.4,.35);s=1+hit(t,1.45,.25);r=[-.1,.25,-.12*Math.exp(-q*3)];f={m:q>.9?'sad':'n',open:1.2,smile:-.8,talk:q<.9?.75:0,lx:1.9,ly:q>.6?.8:-1.2}}}
  else if(B){x=-1.35;z=0;sc=.8;const c=thud.reduce((a,b)=>{const d=t-b;return Math.max(a,d<0?Math.pow(cl(1+d/.32),2):Math.exp(-d*9))},0);r=[.12+c*.3,.85,-c*.38];x+=c*.22;f={m:'sad',open:1,smile:-1,lx:.6,ly:.5};s=1-c*.06}
  else if(t<7.72){y=hop(t,5.72,.42,.4)+hop(t,6.12,.34,.18);s=1+hit(t,6.14,.12);f={m:t<6.3?'happy':'n',open:1.05,smile:1.4,lx:1.6,ly:1};r[0]=.05}
  else if(t<9.68){const w=sm(t,7.75,8.6);f={m:w>.9?'sad':'n',open:1.25,smile:mix(.6,-1.1,w),lx:1.7,ly:1,talk:t>8.9?.35:0};x+=Math.sin(t*31)*.018*w;r[2]+=Math.sin(t*6)*.03*w;s=1-.03*w}
  else if(t<12.2){const tu=sm(t,9.7,9.95)*(1-sm(t,11.7,12.05));r=[-.12*tu,mix(.2,.05,tu),Math.sin(t*7)*.06];f={m:'n',open:1.1,smile:-.9,lx:mix(1.5,Math.sin(t*4.5)*2.6,tu),ly:mix(.8,-2.4,tu)};y=0}
  else if(!won){const w=sm(t,12.6,16.4);const nod=Math.max(0,Math.sin((t-14.2)*2.7))*(t>14.2&&t<16.2?1:0);f={m:t>16.35?'n':'n',open:t>16.35?1.2:mix(1,.42,w)*(nod>.75?.3:1),smile:-.4,lx:1.7,ly:.9};r=[.06+nod*.2,.18,Math.exp(-lt*12)*.06+nod*.08];g=.12*w;s=1-.05*w-nod*.03;HR.scale.setScalar(1+.12*w);HR.rotation.z=Math.sin(t*5)*.05*w}
  else{const j=Math.abs(Math.sin(wq*5.2));y=j*1.05*Math.exp(-wq*.75);s=1+(j<.25?-.08:.05)*Math.exp(-wq*.8);r=[-.08,.3+Math.sin(wq*4)*.15,Math.sin(wq*5.2)*.12*Math.exp(-wq*.6)];f={m:'happy',smile:1.6,talk:wq<1.6?.6+.3*Math.sin(wq*20):0,wide:1.3}}
  if(out<1)put(In,x,y,z,sc*(1-out)+.001,s,r,f,1.08,g,t);else vis(In,false);
  const sw=t>7.95&&t<9.75||t>13&&t<16.9;SW.forEach((d,i)=>{const q=((t*1.25+i*.27)%1);d.visible=sw&&i<(t<9.8?3:4);const a=[-.75,.62,-.4,.85][i];d.position.set(x+a*sc,sc*1.45-q*q*1.0,z+sc*(.72+q*.25));d.scale.set(.8,1.35,.8).multiplyScalar(Math.sin(Math.min(1,q*1.15)*Math.PI)*.95+.01)})}
 // decorado
 const pr=!HK&&!B,lv=1-out;board(t,day);BD.visible=out<1;BD.position.set(-.42,3.78+out*5+(HK?0:B?-.25:(1-back(t,5.45,.5))*-.4),-1.5);BD.rotation.z=won?hit(t,SOL,.06):0;
 for(const g of[FX,BL])g.visible=out<1;FX.position.set(-2.0,0,-1.15);FX.scale.setScalar(.98*lv+.001);BL.position.set(1.75,0,-1.1);BL.scale.setScalar((F||won?0:1)*lv+.001);BL.visible=BL.scale.x>.01;
 CKG.visible=(F||won)&&out<1;CKG.position.set(1.55,4.1+out*5,-1.4);CKG.scale.setScalar(back(t,12.15,.35)+.001);const hh=won?Math.PI*.2:(t-12.2)*9;hd[1].rotation.z=-hh*1.6;hd[0].rotation.z=-hh/7.5;
 MG.forEach((g,i)=>{const q=t-mugT(i),on=q>0&&out<1;g.visible=on;if(!on)return;const lv2=Math.floor(i/2),e=cl(q/.2);g.position.set(1.32+(i%2)*.68+(h3(i,1,1)-.5)*.1,lv2*.62+(1-e*e)*1.6,-.85);g.rotation.set(0,h3(i,2,2)*2-1,Math.sin(t*4+lv2)*.015*lv2+(won?hit(t,SOL,.08)*lv2:0));g.scale.setScalar(lv)});
 PB.forEach((p,i)=>{const q=t-p.d,on=q>0&&out<1&&t>9.7;p.m.visible=on;if(!on)return;const T0=.55;let y=.15,x=p.x,z=p.z,a=p.r;if(q<T0){const k=q/T0;x=mix(-.9,p.x,k);z=mix(-.2,p.z,k);y=1.7+2.2*k-3.75*k*k;a+=k*7}else{const b=q-T0;y=.15+(b<.3?.35*4*(b/.3)*(1-b/.3)*.6:0);a+=7+(1-Math.exp(-b*5))}if(won){const w=wq;y+=Math.max(0,(3.6+h3(i,7,7)*2.4)*w-5.2*w*w);x+=(h3(i,8,7)-.5)*1.2*Math.min(w,1);a+=w<1.1?w*8:8.8}p.m.position.set(x,Math.max(.15,y),z);p.m.rotation.set(a,a*.7,p.r);p.m.scale.setScalar(lv)});
 // narrador
 const rz=Math.sin(t*2.1)*.035;
 if(B){const e=back(t,2.93,.4),w=sm(t,4.55,4.65)*(1-sm(t,4.95,5.05));cz=mix(13.4,12.8,sm(t,2.9,5.6));cy=1.0;put(Pr,mix(1.5,.62,e),0,3.0,mix(.55,.86,cl(e)),ss,[.1,-.12,.08+Math.sin(t*5)*.02],{m:'n',smile:1.3,talk:ax,wide:1.25,open:1,wink:w>.5,lx:-.4},1.08,0,t)}
 else if(t<20.62){const m=sm(t,20.2,20.55),x=mix(1.42,0,m),jp=won?Math.abs(Math.sin(wq*6))*.45*Math.exp(-wq*.9):hop(t,1.6,.35,.25);put(Pr,x,jp+Math.sin(m*Math.PI)*.4,mix(1.9,.6,m),mix(.36,.9,m),ss,[0,mix(-.4,0,m),rz],{m:won&&wq<2.3?'happy':'n',open:HK?1.15:blink(t,1),smile:won?1.2:t>7.8&&t<12.2?-.5:.8,talk:ax,wide:1.1,lx:mix(-1.4,0,m),ly:F?Math.sin(t*2)*.8-.6:-.5},1.05,0,t)}
 if(F)cz=mix(14.2,13.6,sm(t,12.2,16.9));if(won)cz=mix(13.6,14.4,sm(wq,0,.6));
 if(t>=20.62){L=fin(t,20.62,Pr,.9,.9,{},0,.6);if(!ph.visible)put(Pr,0,0,.6,.9,ss,[0,0,0],{m:'n',talk:ax,smile:1.2,wide:1.1},1.08,0,t);cz=mix(14.4,17.6,L);cy=mix(1.28,2.45,L);dy=mix(1.2,.4,L)}else ph.visible=false;
 flash(won?Math.exp(-wq*4)*.45:0,.8,1.2,-.6,6);burst(t,SOL,.72,1.3,.6,1.15);
 TX(t,SUB,'','',B?'':'Historia real · Ernő Rubik, 1974');
 view(t,cx,cy,dy,cz,sk,L);
};
// día y noche: la luz de la habitación da vueltas mientras pasa el mes
{const v0=comp.render.bind(comp);comp.render=()=>{const t=window.__t||0;if(t>12.2&&t<20.62){const on=sm(t,12.3,12.8),d=t<SOL?.5-.5*Math.cos((t-12.4)*4.1):mix(.5-.5*Math.cos((SOL-12.4)*4.1),.75,sm(t,SOL,SOL+.4)),w=d*on*(1-sm(t,20.1,20.6));bg.material.color.setRGB(.5+w*1.3,.5+w*2.2,.5+w*1.5);key.intensity=70+w*95}else if(t<12.2){key.intensity=115;bg.material.color.setScalar(.72)}v0()};const r0=window.render;window.render=t=>{window.__t=t;r0(t)}}

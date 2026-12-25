import {T,RB,S,cam,M,mk,im,D,set,done,spot,pl,draw,halo,plane,caps,tag,on,cl,sm,mix,back,hs,spr,kf,glow,head} from './kit.js';
S.fog=new T.Fog('#030308',45,110);
const key=spot('#ffe9cf',1500,.55),rA=pl('#5a78ff',500),rB=pl('#8a5aff',260),inn=pl('#ffb347',0,14),in2=pl('#ffb347',0,14);
const fl=mk(new T.CircleGeometry(90,64),M('#0d0b18',.3,{metalness:.45}));fl.rotation.x=-Math.PI/2;fl.position.y=-.35;
const N=330,FR=427,DT=.034,R=.36,JR=2.2,JH=7;const F=new Float32Array(await(await fetch('canicas.bin')).arrayBuffer());
const mb=im(new T.SphereGeometry(R,28,18),M('#fff',.16,{metalness:.35,clearcoat:1,emissive:'#ff9a00',emissiveIntensity:.1}),N*2+40);
const gl=new T.MeshPhysicalMaterial({color:'#cfd8ff',roughness:.04,transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false,clearcoat:1,envMapIntensity:3}),rim=M('#dfe6ff',.1,{emissive:'#93a4ff',emissiveIntensity:.12,transparent:true,opacity:.9});
const jar=()=>{const G=new T.Group();S.add(G);const g=mk(new T.CylinderGeometry(JR+.12,JR+.12,JH,64,1,true),gl,G,false);g.position.y=JH/2;for(const y of[0,JH]){const r=mk(new T.TorusGeometry(JR+.12,.07,12,80),rim,G,false);r.rotation.x=Math.PI/2;r.position.y=y}const b=mk(new T.CylinderGeometry(JR+.2,JR+.3,.3,64),M('#1c2038',.25,{metalness:.7}),G);b.position.y=-.18;return G};
const J=[jar(),jar()];
// funda negra (dos mitades)
const fm=M('#20223a',.34,{metalness:.75,clearcoat:.6,side:T.DoubleSide}),SL=new T.Group();S.add(SL);const HF=[0,1].map(i=>{const g=new T.Group();SL.add(g);const m=mk(new T.CylinderGeometry(JR+.3,JR+.3,JH+.1,48,1,true,i*Math.PI,Math.PI),fm,g);m.position.y=JH/2;for(let q=0;q<3;q++){const r=mk(new T.TorusGeometry(JR+.33,.06,8,60,Math.PI),M('#3b3f63',.25,{metalness:.9}),g);r.rotation.x=Math.PI/2;r.rotation.z=i?0:Math.PI;r.rotation.order='XYZ';r.position.y=.4+q*3.1}return g});
const slit=mk(new T.BoxGeometry(.05,JH,.05),glow('#ffc85a',3),S,false);
// los 138 tarros
const PO=[];for(let ring=0;PO.length<138;ring++){const r=8.5+ring*5.6,n=Math.floor(r*2*Math.PI/6.0);for(let i=0;i<n&&PO.length<138;i++){const a=(i+.5*(ring%2))/n*Math.PI*2+ring*.3,x=Math.sin(a)*r,z=-Math.cos(a)*r;if(z>0&&Math.abs(x)<z*.75+4)continue;PO.push([x,z])}}
const cj=im(new T.CylinderGeometry(JR+.25,JR+.25,JH,32),M('#fff',.34,{metalness:.7,clearcoat:.6}),138),cg=im(new T.CylinderGeometry(JR,JR,1,32),M('#fff',.3,{emissive:'#ff9500',emissiveIntensity:.3}),138),rg=im(new T.TorusGeometry(JR+.12,.09,8,40),rim,276,false);
const ra=im(new T.SphereGeometry(R*1.1,14,10),glow('#ffb84a',1.8),200,false);
const ringM=im(new T.TorusGeometry(JR+.17,.035,8,80),glow('#ffffff',1.1),8,false);
const BIG=mk(new T.SphereGeometry(.85,48,32),M('#ffb52e',.15,{metalness:.3,clearcoat:1,emissive:'#ff8a1a',emissiveIntensity:.55}));const HA=halo('#ffb347',.5),ORB=mk(new T.SphereGeometry(1,48,32),glow('#ffd08a',1.8),S,false);
const NUM=plane(1200,512),HE=head(.95),tU=tag('tú','#ffd34d',58);
const CAP=caps('¿Por qué unos *siguen en *marzo… | y otros lo dejan *el *jueves? | Muchas veces *no es por *ganas. | Es que *no *ven que avanzan. | Haces *un *día bien, | y *no *se *nota. | Haces *dos, y tampoco. | Así que *paras. | Pero unos *psicólogos juntaron | *138~4 estudios. | ¿Qué ayudaba *a *cumplir? | *Mirar *cuánto *llevas. | Y todavía más, si *lo *apuntas. | Por eso, ponle | *un *número a *hoy. | Mañana querrás *ganarle. | *Envíaselo a quien | cada *lunes dice: | *«esta *semana *sí».',
[.07,.32,.48,.88,1.2,1.36,2.2,2.32,2.64,2.76,3.04,3.2,4.24,4.64,5.12,5.28,5.44,5.56,6.24,6.44,6.64,6.8,7.04,7.12,8,8.32,8.4,8.6,9.08,9.2,9.36,9.6,10.12,10.56,10.92,11,11.92,12.16,12.32,13.09,13.28,13.48,14.13,14.64,14.96,15.36,15.44,15.6,16.59,16.72,17.16,17.28,19.04,19.52,19.96,20.76,20.88,21.32,21.72,21.84,21.92,22.88,23.12,23.52,23.84,23.96,24.28,24.4,24.96,25.36,25.76,26.6,27.16,27.28,27.6,27.8,28.16,28.88,29.12,29.6],30.05);
const MES=['enero','febrero','marzo'].map(x=>tag(x,'#ffd34d',64)),DIA=['lunes','martes','miércoles','jueves'].map((x,i)=>tag(x,i==3?'#ff5470':'#fff',64,i==3?'#fff':'#08080f'));
const tG=tag('¡ganas tengo!','#fff',58),tN=tag('¿avanzo?','#fff',62),tD=[1,2,3].map(i=>tag('día '+i,'#ffd34d',60)),tP=tag('lo dejo','#8a90a8',62),tH=tag('hoy: 47','#ffd34d',84),tM=[10,20,30,40,50,60].map(n=>tag(String(n),'#0b0d1ccc',46,'#fff')),tL=tag('mañana: 61','#ffd34d',84);
const cGo=new T.Color('#ffb400'),cGr=new T.Color('#4d5470'),cV=new T.Color('#ff8a00'),col=new T.Color();
const pos=(i,f)=>{f=cl(f,0,FR-1.001);const k=Math.floor(f),u=f-k,a=(k*N+i)*3,c=a+N*3;return F[a+1]>29&&F[c+1]>29?null:F[a+1]>29?[F[c],F[c+1],F[c+2]]:[0,1,2].map(j=>mix(F[a+j],F[c+j],u))};
// caída sencilla con dos botes
const bot=(t,a,h,y0)=>{const g=42,u=t-a;if(u<0)return null;const tf=Math.sqrt(2*h/g);if(u<tf)return y0+h-.5*g*u*u;let v=u-tf,hh=h*.09;for(let b=0;b<3;b++){const d=2*Math.sqrt(2*hh/g);if(v<d)return y0+4*hh*(v/d)*(1-v/d);v-=d;hh*=.2}return y0};
const DT4=[2.3,2.55,2.8,3.12],SP=[[-.9,.6],[.8,.9],[.2,-.7],[-.1,1.3]];
const EV=window.EV=[['whoosh',0,.7,.9]];for(let i=0;i<30;i++)EV.push(['tintin',.12+i*.062,.7+i*.03+hs(i)*.2,.34]);DT4.forEach((a,i)=>EV.push(['tintin',a+.62,.8+i*.1,.8],['tic',a,1,.4]));EV.push(['boom',3.9,.8,.6]);[4.5,4.95,5.4,5.8].forEach((a,i)=>EV.push(['rebote',a,1+i*.08,.35]));for(let i=0;i<7;i++)EV.push(['rebote',6.9+i*.78,1.1+hs(i)*.3,.35]);EV.push(['pop',19.4,1.1,.6],['whoosh',6.45,.6,.8],['madera',7.2,.5,1],['whoosh',8.35,1,.5],['madera',8.98,.7,.7],['rebote',9.15,.6,.4],['whoosh',10.3,1.1,.5],['madera',10.92,.75,.7],['bzz',12.35,.8,.3],['madera',12.85,.8,.8],['rebote',13.1,1,.5],['whoosh',13.15,.6,1]);
for(let i=0;i<34;i++)EV.push(['madera',13.5+2.0*Math.pow(i/34,.8),.6+hs(i)*.5,.4]);EV.push(['boom',15.62,1,.7]);for(let i=0;i<14;i++)EV.push(['tic',14.7+i*.07,1+i*.04,.35]);EV.push(['zumb',17.7,.6,.5],['zumb',18.3,.8,.6],['boom',19.06,1.2,1],['acorde',19.1,.8,.9],['whoosh',19.05,.8,.9],['whoosh',20.1,1.1,.6]);for(let i=0;i<6;i++)EV.push(['tiza',21.0+i*.24,.8+i*.08,.8],['tintin',21.05+i*.24,1+i*.12,.3]);EV.push(['pop',24.0,.8,.8],['whoosh',24.1,1,.5],['tintin',24.55,.8,.9]);for(let i=0;i<44;i++)EV.push(['tintin',25.0+i*.062,.7+i*.02+hs(i)*.3,.32]);EV.push(['pop',26.0,1.3,.8],['whoosh',28.6,.6,1],['whoosh',29.1,.9,.9],['acorde',29.6,1,.7]);
window.render=t=>{
 const c=kf(t,[[0,-5,7,27,-1.4,4.6,0],[1.9,-1,6,30,-.6,5.2,0],[4.0,3,6,31,.6,5.2,0],[5.6,6.5,8.5,20,2.6,5.3,0],[7.6,-1,9.5,24,2.6,7.3,0],[10,6,10,24,2.6,7.9,0],[12.2,3,10,25,2.6,7.8,0],[13.1,3,9.5,26,2.6,6.0,0],[15.8,2.6,46,58,2.6,5,-10],[17.2,2.6,30,42,2.6,6,-4],[18.9,4,7.2,19,2.6,5.4,0],[19.7,3.4,8,21,2.6,5.9,0],[21.2,1.2,11,29,2.6,6.6,0],[22.8,4.5,9.5,23,2.6,7.4,0],[25,1,9.5,25,2.6,7.9,0],[27.8,5,8,24,2.6,6.6,0],[29.9,2.6,10,24,2.6,8.6,0]]);
 const sh=spr(t,.02,0)+spr(t,19.06,.12)+spr(t,7.2,.08)+(t>13.6&&t<15.8?.05*Math.sin(t*60):0);
 cam.position.set(c[0],c[1]+sh,c[2]);cam.lookAt(c[3],c[4]+sh*.6,c[5]);cam.updateMatrixWorld();
 const dim=1-.75*sm(t,16.7,17.6)*(1-sm(t,19.02,19.3))-.45*sm(t,3.85,4.1)*(1-sm(t,4.3,4.7));const w=sm(t,13.1,15.5)*(1-sm(t,17,18.7));
 key.position.set(c[3]-10,24+w*30,c[5]+16+w*10);key.target.position.set(c[3],2,c[5]);key.intensity=mix(900,4200,w)*dim;rA.position.set(c[3]+14,14,-14);rB.position.set(c[3]-14,10,-10);rA.intensity=500*dim;rB.intensity=260*dim;S.environmentIntensity=.25*dim;
 const X0=-2.75-14*sm(t,4.6,6),X1=2.6;const f0=mix(20,FR-1,sm(t,-.7,2.15));
 J[0].position.x=X0;J[0].visible=t<6.2;J[1].position.x=X1;
 let n=0;const put=(x,y,z,cc,s=1)=>{set(mb,n,x,y,z,0,0,0,s);mb.setColorAt(n++,cc)};
 if(t<6.2)for(let i=0;i<N;i++){const p=pos(i,f0);if(p&&(p[0]**2+p[2]**2<5.4))put(p[0]+X0,p[1],p[2],col.copy(cGo).lerp(cV,hs(i)*.7).multiplyScalar(.8+.4*hs(i,3)))}
 // los cuatro días del que lo deja
 const gr=sm(t,3.75,4.1);if(t<8)DT4.forEach((a,i)=>{let y=bot(t,a,10,R);if(y==null)return;const e=sm(t,4.3,4.6)*(1-sm(t,6.3,6.7));y+=e*Math.abs(Math.sin((t-4.3)*7+i*1.3))*(1.6+.5*i);put(X1+SP[i][0],y,SP[i][1],col.copy(cGo).lerp(cGr,gr*(1-e*.75)),1.35)});
 // funda
 const up=sm(t,6.45,7.2),op=sm(t,19.05,19.75);SL.visible=t>6.4&&t<19.9;SL.position.set(X1,mix(-JH-.6,0,up*up),0);HF.forEach((g,i)=>{const s=i?-1:1;g.position.set(0,-op*op*9,s*0);g.rotation.y=-Math.PI/2+.12;g.position.x=-s*0;const d=op*5.5;g.position.x=(i?1:-1)*d;g.rotation.z=(i?-1:1)*op*.9});
 const kn=t>17.6&&t<19.05?Math.sin(t*46)*.035*(sm(t,17.6,19)):0;SL.position.x+=kn;
 const sl=sm(t,17.7,18.95)*(1-sm(t,19.06,19.2));slit.visible=sl>0;slit.position.set(X1+kn+.26,JH/2,JR+.33);slit.scale.set(1+sl*2.5,Math.max(.01,sl),1);
 // tarro principal lleno
 const q=t<24.9?200:mix(200,330,cl((t-24.95)/2.7)),fq=t<24.95?((200*DT)+1.6)*30:((200*DT)+(t-24.95)*0)*30;const eq=sm(t,28.6,29.85);
 if(t>19){const ff=t<24.95?null:1;for(let i=0;i<N;i++){let p;if(t<24.95){if(i>=200)break;p=pos(i,(200*DT+1.9)*30)}else{const st=(200*DT+(t<26.8?Math.min(1,(t-24.95)/1.6)*(62*DT+1.3):62*DT+1.3+(t-26.8)*(68*DT+2)/2))*30;const a=i<200?pos(i,(200*DT+1.9)*30):null,b=pos(i,st);if(!b)continue;p=a?a.map((v,j)=>mix(v,b[j],sm(t,24.95,25.5)*sm(st,(200*DT+1.2)*30,(200*DT+1.9)*30))):b}
  let [x,y,z]=p;if(eq>0){const d=cl((t-28.6-hs(i)*.35)/.85),e=d*d*(3-2*d),a=e*7+hs(i,5)*6,rr=Math.sin(e*Math.PI)*(3+hs(i,6)*2.5);x=mix(x,0,e)+Math.cos(a)*rr;z=mix(z,0,e)+Math.sin(a)*rr;y=mix(y,3.4,e)+Math.sin(e*Math.PI)*(3+4*hs(i,7))}
  put(X1+x,y,z,col.copy(cGo).lerp(cV,hs(i)*.7).multiplyScalar(.8+.4*hs(i,3)),1-.5*eq)}}
 done(mb,n);inn.position.set(X1,3,0);inn.intensity=t>19?38*sm(t,19.05,19.3)*(1+1.2*spr(t,19.1,1)):0;in2.position.set(X0,3.5,0);in2.intensity=t<6?60*sm(t,.2,1.5):0;
 // canica grande: día 1, 2, 3 y hoy
 let B=null,bg=0;const fall=(a,y1=10.2)=>{const u=t-a;return y1-.5*30*Math.max(0,u-.28)**2+(1-back(t,a,.28))*4};
 if(t>8.3&&t<9.1)B=[X1,fall(8.3),0];else if(t>10.25&&t<11.05)B=[X1,fall(10.25),0];else if(t>11.75&&t<13.6){const u=t-12.42;bg=sm(t,12.2,12.5);B=[X1,10.2+(1-back(t,11.75,.3))*4+Math.sin(t*5)*.08,0];if(u>0){const x=u*7;let y=10.2-.5*30*u*u;if(y<.5){const v=u-Math.sqrt(2*9.7/30);y=.5+Math.abs(Math.sin(v*7))*2.2*Math.exp(-v*2)}B=[X1+x*.75,y,x*.9+.4]}}else if(t>23.6&&t<24.75)B=[X1,10.2+(1-back(t,23.6,.3))*4-.5*30*Math.max(0,t-24.25)**2,0];
 BIG.visible=!!B&&B[1]>(t>13?-1:t>23?4.6:1);if(B)BIG.position.set(...B);BIG.material.color.set('#ffb52e').lerp(cGr,bg);BIG.material.emissiveIntensity=.55*(1-bg);HA.visible=BIG.visible&&bg<.9;if(B)HA.position.set(...B);HA.scale.setScalar(5);HA.material.opacity=.45*(1-bg);
 ORB.visible=eq>.25;const os=sm(t,28.95,29.8);ORB.position.set(X1,3.4,0);ORB.scale.setScalar(.2+1.75*os);
 // tú: saltas para asomarte y no llegas a ver; luego te rindes; al final lo celebras
 let HX=X1-1.7,HY=1.4;{const a=t>6.6&&t<14,b=t>19.35&&t<28.9;HE.visible=a||b;let op=1.25,sm1=.4;if(a){const e=back(t,6.65,.4),u=(t-6.9)%.78/.78,q=t>7&&t<11.9?1:0,go=sm(t,12.95,13.7);HX=X1-1.1+Math.sin(t*1.1)*1.0*(t<11.9?1:.3)-go*9;HY=mix(-3,1.5,e)+q*4*(3.1+hs(Math.floor((t-6.9)/.78))*.9)*u*(1-u)+(go>0?Math.abs(Math.sin(t*12))*.3:0);const g=sm(t,11.95,12.4);op=mix(1.25,.45,g);sm1=mix(.4,-.8,g);HE.mat.emissiveIntensity=mix(.7,.1,g);HE.mat.color.set('#ffd9a0').lerp(cGr,g*.6);HE.scale.set(1-(q&&u<.12?-.1:0),1-(q&&u<.12?.16:0),1)}
  if(b){const e=back(t,19.4,.35),u=(t-19.8)%.62/.62;HX=X1-2.1;HY=mix(-3,3.1,e)+(t>19.8?4*(t<21||t>25?1.6:.55)*u*(1-u):0);op=1.2;sm1=1.15;HE.mat.emissiveIntensity=.8;HE.mat.color.set('#ffd9a0');HE.scale.setScalar(1-sm(t,28.5,28.85))}
  HE.position.set(HX,HY,b?3.4:4);HE.face(Math.abs(t%2.3-1)<.05?.1:op,sm1);HE.rotation.set(a?-.25:0,Math.atan2(cam.position.x-HX,cam.position.z-4)*.7+(a?.5:.25),0)}
 // 138
 let a=0,b=0,r=0;if(t>13.2){PO.forEach(([x,z],i)=>{const ta=13.45+2.0*Math.pow(i/138,.8),e=cl((t-ta)/.22);if(e<=0)return;const y=JH/2+(1-e*e)*16,rv=sm(t,19.9+Math.hypot(x,z)*.018,20.3+Math.hypot(x,z)*.018),k=1-sm(t,28.7,29.4);const sy=(1-rv)*1;if(sy>.02){set(cj,a,x+X1,y*1-JH/2*(1-sy),z,0,0,0,1,sy,1);cj.setColorAt(a++,col.set('#2c3052').multiplyScalar(.8+.5*hs(i)))}if(rv>0){const h=(2+4.5*hs(i,4))*Math.max(.02,k);set(cg,b,x+X1,h/2,z,0,0,0,1,h,1);cg.setColorAt(b++,col.copy(cGo).lerp(cV,hs(i,8)*.6).multiplyScalar(.75));if(k>.1)for(const yy of[0,JH])set(rg,r++,x+X1,yy,z,Math.PI/2)}})}
 done(cj,a);done(cg,b);done(rg,r);
 // lluvia de canicas sobre los 138
 n=0;if(t>14.6&&t<17.6)for(let i=0;i<200;i++){const p=i%4?PO[(i*7)%138]:[0,0],per=.75,u=((t-14.6)/per+hs(i))%1,y=24-u*18;if(t-14.6<hs(i)*.6||t>17-hs(i,2)*.4)continue;set(ra,n++,p[0]+X1,y,p[1],0,0,0,1,1.8,1)}done(ra,n);
 // marcas
 n=0;for(let i=0;i<6;i++){const k=on(t,21.0+i*.24,28.6),y=.3+(i+1)*.96;if(k>0)set(ringM,n++,X1,y,0,Math.PI/2,0,0,k);tM[i].put(X1+JR*.72,y,JR*.75,62,0,k)}done(ringM,n);
 // carteles
 const mi=t<.75?0:t<1.3?1:2;MES.forEach((g,i)=>g.put(X0,JH+1.3,0,0,0,i==mi?(i?on(t,[0,.75,1.3][i],i==2?4.4:1.3):1):0));DIA.forEach((g,i)=>g.put(X1,JH+1.3,0,0,0,t>=DT4[i]+.1&&(i==3||t<DT4[i+1]+.1)?on(t,DT4[i]+.1,i==3?4.4:9):0));
 tG.put(X1,JH+.9,0,0,0,on(t,4.75,6.35));tN.put(HX,HY,4,150,-120,Math.max(on(t,9.15,10.2),on(t,11.05,11.95)));
 tD.forEach((g,i)=>{if(B)g.put(B[0],B[1],B[2],160,0,[on(t,8.35,8.95),on(t,10.3,10.9),on(t,11.8,12.45)][i]);else g.style.opacity=0});tP.put(HX,HY,4,150,-120,on(t,12.45,13.15));tU.put(HX,HY,4,-20,150,Math.max(on(t,7.1,9.0),on(t,19.9,21.6)));
 if(B&&t>23)tH.put(B[0],B[1],B[2],0,-0,0);tH.put(X1,JH+1.6,0,0,0,on(t,24.0,25.0));tL.put(X1,JH+1.6,0,0,0,t>25.0&&t<28.7?on(t,25.0,28.7):0);const v=Math.round(mix(47,61,sm(t,25.1,26.0)));const tx='mañana: '+v;if(tL.textContent!=tx)tL.textContent=tx;
 // contador
 const o=sm(t,14.0,14.2)*(1-sm(t,16.4,16.7));NUM.visible=o>0;if(o>0){let k=0;for(let i=0;i<138;i++)if(t>13.45+2.0*Math.pow(i/138,.8)+.2)k++;NUM.write(k,k==138?'#ffc24a':'#dfe4ff');NUM.material.opacity=o;NUM.quaternion.copy(cam.quaternion);const d=new T.Vector3(0,.128*2,-1).normalize().applyQuaternion(cam.quaternion);NUM.position.copy(cam.position).addScaledVector(new T.Vector3(0,.115,-1).applyQuaternion(cam.quaternion),20);NUM.scale.setScalar(.42*(1+spr(t,15.6,.15)));NUM.material.depthTest=false;NUM.renderOrder=9}
 CAP(t);draw()};
window.ready=1;

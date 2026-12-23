// ---- A contra B: dos orbes, marcador y utilidades
FX.visible=false;let MX=0,MY=0;
const Ro=orb(['#ff3f5e','#ff9a3c','#ff4f9a','#ffb37a']),Ve=orb(['#12a884','#3fd0ff','#2f8fff','#b4ffb8']);
const CA='#ff8a5c',CBB='#5fffc0';
const MK=screen(3.7,1.72,1110,516,M('#20212e',.4,{clearcoat:.6}));
// marcador: etiqueta, número A, número B, reloj opcional
const mark=(k,lab,a,b,hh,y=3.85,ga=1,gb=1)=>{show(MK.g,k);MK.g.position.set(MX,y+MY,-1.5);if(k<=.01)return;const x=MK.x;x.fillStyle='#0b0a18';x.fillRect(0,0,1110,516);x.fillStyle='#2a2844';x.fillRect(552,120,6,350);wr(x,lab,555,62,58,'#cfd3f5');wr(x,'A',70,150,74,CA);wr(x,'B',1040,150,74,CBB);const f=(s,X,c,g)=>{const z=String(s).length>3?150:230;x.save();x.translate(X,310);x.scale(g,g);wr(x,String(s),0,0,z,c);x.restore()};f(a,290,CA,ga);f(b,820,CBB,gb);if(hh){x.fillStyle='#0b0a18';x.beginPath();x.roundRect(425,410,260,96,20);x.fill();wr(x,hh,555,460,78,'#fff')}MK.up()};
const mkOpen=c=>{const g=new T.Group(),pm=new T.MeshStandardMaterial({side:2,roughness:.9,color:'#cfc8ba',map:tex(400,520,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#8a90b8';for(let i=0;i<13;i++)x.fillRect(46,56+i*33,i%4==3?170:300,11);x.fillStyle='#ff7a5c';x.fillRect(46,24,130,16)})}),cv=M(c,.45,{clearcoat:.5}),pg=M('#d8d0c0',.95);
 for(const s of[-1,1]){const h=new T.Group();box(.98,.05,1.26,cv,s*.49,0,0,.02,h);box(.92,.1,1.18,pg,s*.46,.075,0,.03,h);const q=new T.Mesh(new T.PlaneGeometry(.9,1.16),pm);q.rotation.x=-Math.PI/2;q.position.set(s*.46,.128,0);q.receiveShadow=true;h.add(q);h.rotation.z=s*.12;g.add(h)}
 const fp=Array.from({length:3},()=>{const e=new T.PlaneGeometry(.9,1.16,10,1);e.translate(.45,0,0);const m=new T.Mesh(e,pm);m.castShadow=true;const h=new T.Group();m.rotation.x=-Math.PI/2;h.add(m);g.add(h);return h});S.add(g);
 return(x,y,z,s,ph,on)=>{g.visible=s>.01;g.position.set(x,y,z);g.scale.setScalar(Math.max(.001,s));g.rotation.set(.42,0,0);fp.forEach((h,i)=>{h.visible=on;const q=((ph+i/3)%1+1)%1;h.position.y=.15;h.rotation.z=.12+q*(Math.PI-.24)})}};

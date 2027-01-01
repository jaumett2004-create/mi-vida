import*as T from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{MeshBVH}from'three-mesh-bvh';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';import{mergeVertices}from'three/addons/utils/BufferGeometryUtils.js';import{LoopSubdivision}from'/node_modules/three-subdivide/build/index.module.js';
const W=71.5,H=147,RAD=12.6,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1080,1920);r.toneMapping=T.NoToneMapping;document.querySelector('#c').append(r.domElement);
const s=new T.Scene(),cam=new T.PerspectiveCamera(17,1080/1920,10,3000);
const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.35;
// fondo: color de la escena, con luz detrás del móvil
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},p:{value:new T.Vector2(.5,.5)},t:{value:0},haz:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 u;uniform vec3 a,b;uniform vec2 p;uniform float t,haz;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}void main(){vec2 q=(u-p)*vec2(.62,1.);float d=length(q+.05*vec2(sin(t*.9+u.y*5.),cos(t*.7+u.x*4.)));vec3 c=mix(b,a,smoothstep(.72,.05,d));if(haz>.5){vec2 z=u-.5;float w=.05*sin(u.y*5.+t*.8)+.03*sin(u.y*11.-t*.6);float k=z.x*.94+z.y*.22+w-.02-.05*sin(t*.5);
 float be=exp(-pow(k/.15,2.)),nu=exp(-pow(k/.045,2.))*(.55+.45*sin(u.y*3.+1.+t*.4));float g1=exp(-pow(length((u-vec2(.08,.4))*vec2(1.,1.3))/.3,2.)),g2=exp(-pow(length((u-vec2(.95,.12))*vec2(1.,1.2))/.32,2.));
 vec3 d0=b*b*.5+vec3(.002);c=mix(d0,b*.85,clamp(be*.9+g1*.75+g2*.6,0.,1.));c=mix(c,a,clamp(be*be*.85+g1*.22+g2*.15,0.,1.));c=mix(c,a*.6+.4,nu*.55);c*=1.-.45*smoothstep(.3,.75,length(z*vec2(.7,1.)));c+=(h(gl_FragCoord.xy+t)-.5)*.022;}
 c+=(h(gl_FragCoord.xy)-.5)/170.;gl_FragColor=linearToOutputTexel(vec4(c,1.));}`}));bg.frustumCulled=false;bg.renderOrder=-10;s.add(bg);
const G=new T.Group();s.add(G);
const rr=(w,h,q)=>{const k=new T.Shape(),x=-w/2,y=-h/2;k.moveTo(x+q,y);k.lineTo(x+w-q,y);k.absarc(x+w-q,y+q,q,-Math.PI/2,0);k.lineTo(x+w,y+h-q);k.absarc(x+w-q,y+h-q,q,0,Math.PI/2);k.lineTo(x+q,y+h);k.absarc(x+q,y+h-q,q,Math.PI/2,Math.PI);k.lineTo(x,y+q);k.absarc(x+q,y+q,q,Math.PI,1.5*Math.PI);return k};
const ti=new T.MeshStandardMaterial({color:'#b9b9c2',metalness:1,roughness:.28,envMapIntensity:3});
const body=new T.Mesh(new T.ExtrudeGeometry(rr(W-2.4,H-2.4,RAD-1.2),{depth:5.6,bevelEnabled:true,bevelSize:1.2,bevelThickness:1.2,bevelSegments:8,curveSegments:32}),ti);body.position.z=-4;G.add(body);
const gl=new T.Mesh(new T.ShapeGeometry(rr(W-1.1,H-1.1,RAD-.5),32),new T.MeshStandardMaterial({color:'#020203',roughness:.25,metalness:0,envMapIntensity:.3}));gl.position.z=4.03;G.add(gl);
const cv=document.createElement('canvas');cv.width=780;cv.height=1688;const x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;
const sw=W-4.6,sh=sw*844/390,sg=new T.ShapeGeometry(rr(sw,sh,RAD-2.6),32);{const p=sg.attributes.position,u=sg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/sw+.5,p.getY(i)/sh+.5)}
const sc=new T.Mesh(sg,new T.MeshBasicMaterial({map:tx,toneMapped:false}));sc.position.z=4.09;G.add(sc);
// cristal: brillo suave que corre al moverse
const gs=new T.Mesh(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float d=u.x+u.y*1.3-k;float g=smoothstep(.34,.0,abs(d))*.045+smoothstep(.05,.0,abs(d-.47))*.03;gl_FragColor=vec4(vec3(g),1.);}'}));gs.position.z=4.15;G.add(gs);
for(const[sx,y,l]of[[-1,34,7],[-1,20,12],[-1,5,12],[1,18,19]]){const b=new T.Mesh(new T.CapsuleGeometry(1.1,l-2.2,6,14),ti);b.scale.x=.55;b.position.set(sx*(W/2+.15),y,0);G.add(b)}
// mano de MakeHuman (CC0) ya posada y suavizada en mano.bin
const ab=await(await fetch('/mano.bin')).arrayBuffer(),[nV,nI]=new Uint32Array(ab,0,2);let of=8;const tk=(C,n)=>{const q=new C(ab,of,n);of+=n*4;return q};
const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(tk(Float32Array,nV*3),3));hg.setAttribute('normal',new T.BufferAttribute(tk(Float32Array,nV*3),3));hg.setAttribute('uv',new T.BufferAttribute(tk(Float32Array,nV*2),2));hg.setIndex(new T.BufferAttribute(tk(Uint32Array,nI),1));
{ // sombra de contacto: 40 rayos por vértice contra mano y móvil
 const bx=new T.BoxGeometry(W,H,8.2).toNonIndexed(),hp=hg.toNonIndexed(),A=new Float32Array(hp.attributes.position.count*3+bx.attributes.position.count*3);A.set(hp.attributes.position.array);A.set(bx.attributes.position.array,hp.attributes.position.count*3);const cg=new T.BufferGeometry();cg.setAttribute('position',new T.BufferAttribute(A,3));
 const bv=new MeshBVH(cg),ry=new T.Ray(),col=new Float32Array(nV),p=hg.attributes.position,n=hg.attributes.normal,N=new T.Vector3(),t1=new T.Vector3(),t2=new T.Vector3(),D=[];for(let i=0;i<40;i++){const u=(i+.5)/40,a=i*2.39996,r_=Math.sqrt(u);D.push([r_*Math.cos(a),r_*Math.sin(a),Math.sqrt(1-u)])}
 for(let i=0;i<nV;i++){N.fromBufferAttribute(n,i);t1.set(Math.abs(N.x)>.8?0:1,Math.abs(N.x)>.8?1:0,0).cross(N).normalize();t2.crossVectors(N,t1);let o=0;for(const d of D){ry.origin.fromBufferAttribute(p,i).addScaledVector(N,.35);ry.direction.set(0,0,0).addScaledVector(t1,d[0]).addScaledVector(t2,d[1]).addScaledVector(N,d[2]);const h=bv.raycastFirst(ry,T.DoubleSide);if(h&&h.distance<55)o+=1-h.distance/55}col[i]=1-o/40}
 hg.setAttribute('ao',new T.BufferAttribute(col,1))}
const tl=new T.TextureLoader(),tex=async f=>{const q=await tl.loadAsync(f);q.anisotropy=8;return q},piel={clara:await tex('/piel_clara.jpg'),morena:await tex('/piel_morena.jpg')},rel=await tex('/relieve.jpg');for(const k in piel)piel[k].colorSpace=T.SRGBColorSpace;
const U={gris:{value:0},osc:{value:1},borde:{value:new T.Color('#ff5a3c')},bk:{value:.3},uPor:{value:.05}};
const sk=new T.MeshPhysicalMaterial({map:piel.clara,bumpMap:rel,bumpScale:3.2,roughness:.5,envMapIntensity:.9,sheen:.25,sheenRoughness:.5,specularIntensity:.55});
sk.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vao;varying vec3 vo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvao=ao;vo=position;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
 varying float vao;varying vec3 vo;uniform float gris,osc,bk;float una(vec2 q){float m=0.;vec2 C[5];C[0]=vec2(.5866,.0556);C[1]=vec2(.6238,.0149);C[2]=vec2(.6805,.0164);C[3]=vec2(.7124,.0425);C[4]=vec2(.7226,.0818);for(int i=0;i<5;i++)m=max(m,1.-smoothstep(i==0?.0043:.0033,i==0?.0049:.0039,length(q-C[i])));return m;}uniform vec3 borde;
 vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
 float wor(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);float d=length(g+h3(i+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return smoothstep(0.,.35,b-a);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int x=0;x<=1;x++)for(int y=0;y<=1;y++)for(int z=0;z<=1;z++){vec3 g=vec3(x,y,z);vec3 w=mix(1.-f,f,g);s+=w.x*w.y*w.z*h3(i+g).x;}return s;}
 float poro(vec3 p){return wor(p*1.7)*.4+wor(p*3.1+7.)*.2+n3(p*.35)*.9;}`)
 .replace('#include <map_fragment>',`#include <map_fragment>
 {float m=n3(vo*.09)*.6+n3(vo*.3)*.4;diffuseColor.rgb*=mix(vec3(.93,.88,.86),vec3(1.05,1.04,1.03),m);diffuseColor.rgb*=.96+.04*wor(vo*1.7);
 float g=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g),gris)*osc;
 float un=una(vMapUv);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6)*osc,un*.8*gris);
 float o=clamp(vao,0.,1.);diffuseColor.rgb*=pow(vec3(o),mix(vec3(.95,1.55,1.75),vec3(1.2),gris));}`)
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(n3(vo*.5)-.5)*.16,.2,1.);roughnessFactor=mix(roughnessFactor,.3,una(vMapUv));')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float e=.12,h0=poro(vo);vec3 gr=vec3(poro(vo+vec3(e,0,0))-h0,poro(vo+vec3(0,e,0))-h0,poro(vo+vec3(0,0,e))-h0)/e;vec3 gv=normalize(vec3(0,0,1));mat3 nm=mat3(viewMatrix);gr=(NM*gr);normal=normalize(normal-uPor*(1.-una(vMapUv))*(gr-dot(gr,normal)*normal));}`)
 .replace('varying float vao;','varying float vao;uniform mat3 NM;uniform float uPor;')
 .replace('#include <opaque_fragment>',`{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=borde*f*bk*vao;}
 #include <opaque_fragment>`);q.uniforms.NM={value:hand.normalMatrix}};
const hand=new T.Mesh(hg,sk);hand.castShadow=hand.receiveShadow=true;G.add(hand);body.castShadow=body.receiveShadow=true;gl.receiveShadow=true;
// manga de punto: sigue el antebrazo
const M=new T.Matrix4().fromArray((await(await fetch('/pose.json')).json()).M),wP=new T.Vector3().applyMatrix4(M),up=new T.Vector3(0,1,0).transformDirection(M),sl=new T.Group();
{const p=hg.attributes.position,mx=[],q=new T.Vector3();for(let i=0;i<nV;i++){q.fromBufferAttribute(p,i).sub(wP);const d=q.dot(up);if(d>0){const k=Math.min(11,Math.floor(d/14));(mx[k]??=[]).push(q.clone())}}
 const C=mx.filter(Boolean).map(a=>{const c=new T.Vector3();a.forEach(v=>c.add(v));c.divideScalar(a.length);return{c,r:Math.max(...a.map(v=>{const u=v.clone().sub(c);return u.addScaledVector(up,-u.dot(up)).length()}))}});
 const a0=new T.Vector3(0,0,1).addScaledVector(up,-up.z).normalize(),b0=new T.Vector3().crossVectors(up,a0),N=150,K=200,ps=[],id=[];
 for(let i=0;i<=N;i++){const u=i/N,f=Math.min(C.length-1.001,.9+u*(C.length-1.9)),k=Math.floor(f),w=f-k,c=C[k].c.clone().lerp(C[k+1].c,w),r0=C[k].r+(C[k+1].r-C[k].r)*w;for(let j=0;j<K;j++){const t=j/K*6.28318,cu=u<.16,fold=cu?.9*Math.pow(Math.abs(Math.sin(t*32)),.6)+(i<3?-2.6+i*.9:0):2.4+2.6*Math.sin(u*34+1.6*Math.sin(t+1)+t*.7)*Math.min(1,(u-.16)*9)+1.5*Math.sin(u*61+t*2)+.35*Math.sin(t*90)*Math.sin(u*420),rr_=r0+4.2+fold+u*7;const v=wP.clone().add(c).addScaledVector(a0,Math.cos(t)*rr_).addScaledVector(b0,Math.sin(t)*rr_);ps.push(v.x,v.y,v.z);if(i<N){const A=i*K+j,B=i*K+(j+1)%K;id.push(A,B,A+K,B,B+K,A+K)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(id);g.computeVertexNormals();const me=new T.Mesh(g,new T.MeshPhysicalMaterial({color:'#15151b',roughness:.95,envMapIntensity:.5,sheen:.8,sheenRoughness:.7,sheenColor:new T.Color('#55556a'),side:T.DoubleSide}));me.castShadow=me.receiveShadow=true;sl.add(me);G.add(sl)}
// luces: dos contraluces del color de la escena + relleno suave
const L1=new T.DirectionalLight('#fff',3),L2=new T.DirectionalLight('#fff',2.4),L3=new T.DirectionalLight('#fff',.5);L1.position.set(-260,160,-120);L2.position.set(280,40,-90);L3.position.set(60,200,300);s.add(L1,L2,L3);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;L3.castShadow=true;L3.position.set(-120,230,330);L3.shadow.mapSize.set(4096,4096);Object.assign(L3.shadow.camera,{left:-170,right:170,top:170,bottom:-170,near:50,far:900});L3.shadow.radius=6;L3.shadow.bias=-.0006;L3.shadow.normalBias=.5;
// luz de la pantalla sobre los dedos
const LP=new T.PointLight('#fff',0,140,1.6);LP.position.set(0,0,34);G.add(LP);
const ez=u=>u<=0?0:u>=1?1:u*u*u*(u*(6*u-15)+10);
const im=new Image();
window.pinta=async(src,e,t)=>{await new Promise((o,k)=>{im.onload=o;im.onerror=k;im.src=src});
 x.fillStyle='#000';x.fillRect(0,0,780,1688);x.drawImage(im,0,0,780,1688);
 x.fillStyle='#fff';x.font='600 34px Urbanist';x.textAlign='center';x.fillText('18:20',132,74);
 for(let i=0;i<4;i++){x.beginPath();x.roundRect(590+i*10,66-i*6,7,8+i*6,2);x.fill()}
 x.lineWidth=3;x.strokeStyle='#fff';x.globalAlpha=.5;x.beginPath();x.roundRect(648,50,48,24,8);x.stroke();x.globalAlpha=1;x.beginPath();x.roundRect(653,55,32,14,4);x.fill();x.beginPath();x.roundRect(699,58,4,8,2);x.fill();
 x.fillStyle='#000';x.beginPath();x.roundRect(266,24,248,72,36);x.fill();x.fillStyle='#0c1024';x.beginPath();x.arc(476,60,11,0,7);x.fill();x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.roundRect(260,1662,260,9,5);x.fill();tx.needsUpdate=true;
 // e.k: [t, giroX, giroY, giroZ, x, y, distancia]
 const K=e.k;let k=K.at(-1).slice(1);if(t<=K[0][0])k=K[0].slice(1);else for(let i=1;i<K.length;i++)if(t<K[i][0]){const A=K[i-1],B=K[i],u=ez((t-A[0])/(B[0]-A[0]));k=A.slice(1).map((q,j)=>q+(B[j+1]-q)*u);break}
 if(e.i){const u=Math.exp(-t*7.5)*(1+t*7.5),z=e.i;k=k.slice();k[1]+=42*z*u;k[2]+=-9*z*u;k[0]+=-10*u;k[4]-=34*u;k[5]+=40*u}
 const q=Math.PI/180;G.rotation.set((k[0]+.9*Math.sin(t*1.5+1))*q,(k[1]+1.2*Math.sin(t*1.1))*q,(k[2]+.6*Math.sin(t*1.3+2))*q,'ZYX');G.position.set(k[3]+.7*Math.sin(t*1.2),k[4]+1.1*Math.sin(t*1.7+.6),0);cam.position.set(0,0,k[5]*1.422);cam.lookAt(0,0,0);
 bg.material.uniforms.a.value.set(e.c[0]);bg.material.uniforms.b.value.set(e.c[1]);bg.material.uniforms.t.value=t;bg.material.uniforms.p.value.set(.5+k[3]/260,.5+k[4]/460);
 L1.color.set(e.c[0]);L2.color.set(e.c[2]||e.c[0]);const o_={piel:'clara',gris:0,osc:1,bk:.16,key:2.2,rim:2.4,env:.55,manga:0,pan:900,...(window.OP||{}),...(e.o||{})};bg.material.uniforms.haz.value=o_.haz?1:0;hand.scale.x=o_.der?-1:1;sk.side=o_.der?T.BackSide:T.FrontSide;ti.color.set(o_.negro?'#1b1b20':'#b9b9c2');ti.roughness=o_.negro?.42:.28;if(o_.por)U.uPor.value=o_.por;sk.map=piel[o_.piel];U.gris.value=o_.gris;U.osc.value=o_.osc;U.bk.value=o_.bk;U.borde.value.set(o_.gris?e.c[0]:'#ff6a48');sk.sheenColor.set(e.c[0]);L1.intensity=o_.rim;L2.intensity=o_.rim*.8;L3.intensity=o_.key;s.environmentIntensity=o_.env;ti.envMapIntensity=o_.negro?1.1:1.7;sk.specularIntensity=o_.esp??.55;sl.visible=!!o_.manga;LP.intensity=o_.pan;LP.color.set(e.c[0]);if(o_.fondo){bg.material.uniforms.a.value.set(e.c[1]).multiplyScalar(.55);bg.material.uniforms.b.value.set('#030306')}gs.material.uniforms.k.value=.9+k[1]*.03+t*.08;
 r.render(s,cam);window.__ov&&window.__ov(t)};
window.listo=1;

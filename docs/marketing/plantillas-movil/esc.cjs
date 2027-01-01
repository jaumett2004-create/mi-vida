// colores y cámara de cada escena: [t, giroX, giroY, giroZ, x, y, distancia]
const n=(k,t,y)=>`<div class="tx" style="top:${y||225}px"><b>${k}</b>${t}</div>`;
module.exports={
 orbe:{c:['#8f8bf5','#3b35b8','#ffd0f0'],s:1.9,k:[[0,-16,24,12,4,-31,515],[3,-9,10,7,2,-30,540]],h:`<div class="tx" style="top:215px;font-size:176px">The art of<br>app design</div>`},
 habitos:{i:-1,c:['#ff9a5a','#a83418','#ffd9a0'],s:1.9,k:[[0,-10,-24,-9,2,-20,520],[3.5,-4,-12,-5,2,-17,480]],h:n(1,'Cada hábito, una luz')},
 viaje:{i:1,c:['#62d9ff','#14569e','#ffffff'],s:2.9,k:[[0,-30,14,9,0,-15,500],[4.1,-22,-12,-6,0,-15,475]],h:n(2,'El orbe viaja contigo')},
 luna:{i:-1,c:['#a9a4ff','#2a2178','#dcd8ff'],s:1.6,k:[[0,-6,30,9,0,-18,510],[2.9,-4,14,5,0,-18,475]],h:n(3,'Duermes y se llena')},
 estudio:{i:1,c:['#d77bff','#5a1496','#ffb8f4'],s:3,k:[[0,-20,-18,-12,0,-16,505],[3.7,-9,-6,-6,0,-18,470]],h:n(4,'El tiempo es agua')},
 mes:{i:-1,c:['#b6e86a','#2f6e1c','#f4ffc8'],s:1.5,k:[[0,-8,24,-7,0,-18,510],[2.8,-14,8,4,0,-17,480]],h:n(5,'El mes llega en ola')},
 agenda:{i:1,c:['#4fe0bb','#0c5c52','#ffd58a'],s:1.05,k:[[0,-26,-10,11,0,-14,510],[3.2,-14,10,6,0,-16,480]],h:n(6,'Mantén pulsado')},
 final:{c:['#9a95ff','#2f2aa8','#ffc8ec'],s:4.6,k:[[0,-18,-22,-10,0,-10,500],[2.4,-6,8,5,0,-6,560],[5.6,-4,-6,3,0,-6,545]],h:`<div id="g" style="position:absolute;left:0;right:0;bottom:0;height:980px;background:linear-gradient(transparent,#06060c 42%)"></div><div class="tx" id="q" style="top:190px;font-size:136px">¿Con cuál te quedas?</div><div class="tx" id="q2" style="top:1330px;font:600 58px/1 Urbanist">Comenta su número</div><div id="q3" style="position:absolute;left:50%;top:1424px;width:640px;margin-left:-320px;height:108px;border-radius:60px;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;gap:22px;font:600 50px Urbanist"><svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/></svg>Compártelo</div><div class="tx" id="q4" style="top:1584px;font:600 62px/1.1 Urbanist">Konsta<div style="font:400 40px/1.4 Urbanist;opacity:.8">De constancia.</div></div>`,fin:1},
};

// PLANTILLAS de escenario. Cambia aquí dónde sale el móvil en cada escena
const P={manoA:{foto:'foto1'},manoAespejo:{foto:'foto1',esp:1},manoB:{foto:'foto2'},manoBespejo:{foto:'foto2',esp:1},
 rocas:{foto:'foto4',obj:1,osc:.95,S:.56,up:80},seda:{foto:'foto5',obj:1,osc:1,S:.575,up:40}};
// escena: [plantilla, retoque de sitio/giro/tamaño, segundos]
const R={orbe:['manoA',{y:100,s:.95},3],habitos:['manoB',{},3.5],viaje:['rocas',{},4.1],luna:['seda',{},2.9],estudio:['manoBespejo',{},3.7],mes:['rocas',{},2.8],agenda:['seda',{},3.2],final:['manoBespejo',{y:-40},5.6]};
for(const n in R)module.exports[n].r={...R[n][1],d:R[n][2],o:P[R[n][0]]};

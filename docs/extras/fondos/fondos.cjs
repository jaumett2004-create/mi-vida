// Fondos de pantalla de Konsta (iPhone y iPad) con el orbe de la app (src/ui/halo/orb.js).
// Uso: node fondos.cjs   → deja los .jpg en esta carpeta
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../../..');
const src = fs.readFileSync(path.join(root, 'src/ui/halo/orb.js'), 'utf8');
const FS = src.match(/const FS = `([\s\S]*?)`;/)[1].replace(/\$\{REACH\}/g, '1.5').replace(/\$\{MAX\}/g, '12')
  .replace(/float mid=.*/, 'float mid=0.;'); // sin la sombra que en la app deja leer la nota
const font = fs.readFileSync(path.join(root, 'public/apuntate-img/Geist-normal-400-600.woff2')).toString('base64');
const silkFn = FS.match(/vec4 silk[\s\S]*?\n}/)[0];
const hash = FS.match(/float h\(vec3 p\).*/)[0];
// la seda de dentro del orbe, a toda pantalla
const SEDA = `precision highp float;uniform vec2 r;uniform vec3 a,b,c;
${hash}
${silkFn}
void main(){
 vec2 u=(gl_FragCoord.xy-.5*r)/1320.;
 vec3 O=vec3(u.x*.80+u.y*.22,u.y*.62-u.x*.12,.55);
 vec4 f1=silk(O*1.15,31.4),f2=silk(O.zxy*.8+4.,18.);
 vec3 h1=mix(mix(a,b,smoothstep(.25,.75,f1.x)),c,smoothstep(.62,1.,f1.y)*.8);
 vec3 h2=mix(mix(b,a,smoothstep(.3,.8,f2.x)),c,smoothstep(.7,1.,f2.y)*.6);
 vec3 k=a*.34+h2*h2*.55*f2.z*f2.z+h1*1.05*f1.z*f1.z;
 k+=mix(h1,vec3(1.),.55)*pow(f1.w,5.)*.55;
 float l=max(k.r,max(k.g,k.b));k/=max(1.,.55+.45*l);
 float y=gl_FragCoord.y/r.y;
 k*=mix(.86,.5,smoothstep(.60,.88,y));k*=mix(.62,1.,smoothstep(.12,.42,y));
 k+=(h(vec3(gl_FragCoord.xy,3.))-.5)/90.;
 gl_FragColor=vec4(clamp(k,0.,1.),1.);}`;

// cristal líquido: dobla lo que tiene detrás, separa un poco los colores en el borde y brilla con la luz
const VIDRIO = `precision highp float;uniform sampler2D tx;uniform vec2 r;uniform vec4 s[8];uniform float k,B,F,claro;
float cap(vec2 p,vec4 q){p-=q.xy;p.x-=clamp(p.x,-q.z,q.z);return length(p)-q.w;}
float sm(float a,float b){float h=max(k-abs(a-b),0.)/max(k,.001);return min(a,b)-h*h*k*.25;}
float D(vec2 p){float d=1e5;for(int i=0;i<8;i++){if(s[i].w>0.)d=d>9e4?cap(p,s[i]):sm(d,cap(p,s[i]));}return d;}
vec3 T(vec2 p){return texture2D(tx,clamp(p/r,0.,1.)).rgb;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);
 float d=D(p);vec3 c=T(p);
 float so=D(p-vec2(0.,26.));
 c*=1.-(claro>.5?.16:.4)*exp(-max(so,0.)/46.)*step(0.,d+2.);
 if(d<1.5){
  vec2 n=normalize(vec2(D(p+vec2(1.5,0.))-D(p-vec2(1.5,0.)),D(p+vec2(0.,1.5))-D(p-vec2(0.,1.5)))+1e-5);
  float t=clamp(-d/B,0.,1.),e=1.-t,b=1.-sqrt(max(1.-e*e,0.));
  vec2 o=-n*b*F;
  vec3 g=vec3(T(p+o*.93).r,T(p+o).g,T(p+o*1.07).b);
  g=mix(g,vec3(1.),claro>.5?.10:.045);
  float L=dot(n,normalize(vec2(-.6,-.8)));
  float rim=smoothstep(7.,0.,-d);
  g+=rim*(pow(max(L,0.),1.6)*.95+pow(max(-L,0.),2.2)*.6+.10);
  g+=pow(e,3.)*(max(L,0.)*.20+max(-L,0.)*.10);
  g-=claro>.5?pow(e,5.)*.07:0.;
  c=mix(c,clamp(g,0.,1.),smoothstep(1.,-1.,d));
 }
 gl_FragColor=vec4(c,1.);}`;

const dibuja = ({ FS, SEDA, VIDRIO, W, H, cual, pad, T }) => {
  const VS = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
  const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255);
  function gl2(w, h, fs, set) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) {
      const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o);
      if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o));
      g.attachShader(p, o);
    }
    g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'q');
    g.vertexAttribPointer(g.getAttribLocation(p, 'q'), 2, g.FLOAT, false, 0, 0);
    g.viewport(0, 0, w, h);
    set(g, (n) => g.getUniformLocation(p, n));
    g.drawArrays(g.TRIANGLES, 0, 3); g.finish();
    return c;
  }
  const orbe = (R, t, col, o = {}) => {
    // «suave»: para el orbe gigante, sin punto de brillo y con los blancos contenidos
    const fs = o.suave ? FS.replace('(pow(s,70.)*.95+pow(s,9.)*.24*(1.-.7*mid))', '0.').replace('k*=.88+.34*e;', 'k*=.62;') : FS;
    const w = Math.round(Math.max(R, 60) * 3);
    return gl2(w, w, fs, (g, u) => {
      const f = { w, t, e: o.e ?? 0.9, born: 1, wave: 1, paper: o.paper ? 1 : 0 };
      for (const k in f) g.uniform1f(u(k), f[k]);
      g.uniform2f(u('tilt'), 0, o.pi ?? 0); g.uniform2f(u('off'), 0, 0);
      g.uniformMatrix2fv(u('M'), false, [1, 0, 0, 1]);
      ['a', 'b', 'c'].forEach((n, i) => g.uniform3fv(u(n), rgb(col[i])));
    });
  };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high';
  const pon = (R, cx, cy, ...a) => x.drawImage(orbe(R, ...a), cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);
  const cx = W / 2, cy = pad ? 1560 : 1760, yT = pad ? 2110 : 2330;
  const frase = (lines, color, y = yT) => {
    x.font = `500 ${pad ? 74 : 66}px B`; x.letterSpacing = '-1.6px'; x.textAlign = 'center'; x.fillStyle = color;
    lines.forEach((l, i) => x.fillText(l, cx, y + i * (pad ? 94 : 84)));
  };
  const marca = (color) => { x.font = '500 38px B'; x.letterSpacing = '-.4px'; x.textAlign = 'center'; x.fillStyle = color; x.fillText('Konsta', cx, pad ? 2350 : 2780); };
  const luz = (px, py, R, col, o) => {
    const g = x.createRadialGradient(px, py, 0, px, py, R), n = rgb(col).map((v) => Math.round(v * 255));
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(${n},${o * (Math.cos((Math.PI * i) / 10) + 1) / 2})`);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  };
  const cristal = (formas, { k = 0, B = 60, F = 90, claro = 0 } = {}) => {
    const copia = document.createElement('canvas'); copia.width = W; copia.height = H; copia.getContext('2d').drawImage(cv, 0, 0);
    x.drawImage(gl2(W, H, VIDRIO, (g, u) => {
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      for (const [n, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, n, v);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, copia);
      const q = new Float32Array(32); formas.forEach((f, i) => q.set(f, i * 4));
      g.uniform4fv(u('s'), q); g.uniform2f(u('r'), W, H);
      for (const [n, v] of Object.entries({ k, B, F, claro })) g.uniform1f(u(n), v);
    }), 0, 0);
  };
  const fondo = (c) => { x.fillStyle = c; x.fillRect(0, 0, W, H); };
  const A = ['#7b6bff', '#ff8a3d', '#5fe1ff'];
  const blanco = 'rgba(255,255,255,.94)', tinta = '#1b1d29', gris = 'rgba(27,29,41,.5)', humo = 'rgba(255,255,255,.55)';

  if (cual === 'dia') { // un orbe y, debajo, los 7 puntos de la semana: hoy, encendido
    fondo('#000'); luz(cx, cy, 1150, '#5a4dff', 0.3);
    pon(285, cx, cy - 60, T, A, { e: 0.6 });
    const y = cy + 390;
    cristal([[cx, y, 200, 46]], { B: 34, F: 60 });
    for (let i = 0; i < 7; i++) { x.fillStyle = i === 3 ? '#fff' : 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(cx + (i - 3) * 62, y, i === 3 ? 15 : 11, 0, 7); x.fill(); }
    frase(['Un día a la vez'], blanco, yT + 40); marca(humo);
  }
  if (cual === 'despacio') { // un control de iOS: la barra de cristal y el orbe, que avanza sin prisa
    fondo('#eceff8');
    luz(cx - 420, cy - 120, 900, '#8f7bff', 0.55); luz(cx + 420, cy + 60, 850, '#ffa06a', 0.5); luz(cx + 60, cy + 420, 800, '#6fd8ff', 0.5); luz(cx + 80, cy - 480, 700, '#ff9fdc', 0.35);
    const px = cx - 190, l = 380;
    const g = x.createLinearGradient(cx - l - 90, 0, px, 0); g.addColorStop(0, '#6a5cff'); g.addColorStop(1, '#c46bff');
    x.fillStyle = g; x.beginPath(); x.roundRect(cx - l - 92, cy - 92, px - (cx - l - 92), 184, [92, 0, 0, 92]); x.fill();
    cristal([[cx, cy, l, 92]], { B: 70, F: 60, claro: 1 });
    pon(128, px, cy, T, A, { paper: 1, e: 0.75 });
    frase(['Progresa despacio,', 'que tienes prisa'], tinta, pad ? 1900 : 2110); marca(gris);
  }
  if (cual === 'amanecer') {
    fondo('#000');
    const R = pad ? 1500 : 1180, top = pad ? 1560 : 1690;
    pon(R, cx, top + R, 23, A, { suave: 1, e: 0.6 });
    frase(['Un día bueno no es suerte'], blanco, pad ? 1330 : 1440); marca('rgba(255,255,255,.8)');
  }
  if (cual === 'gota') { // cuatro gotas de cristal en fila, cada una mayor; la última ya es el orbe
    fondo('#e9f0fa');
    luz(cx + 200, cy - 200, 900, '#7fb8ff', 0.6); luz(cx - 420, cy + 260, 800, '#ffb3e2', 0.55); luz(cx + 460, cy + 380, 760, '#b9a2ff', 0.6);
    const base = cy + 250;
    cristal([[cx - 450, base - 26, 0, 26], [cx - 340, base - 52, 0, 52], [cx - 160, base - 98, 0, 98]], { B: 80, F: 120, claro: 1 });
    pon(250, cx + 225, base - 250, T, A, { paper: 1, e: 0.7 });
    frase(['Pequeño cada día,', 'enorme en un año'], tinta); marca(gris);
  }
  if (cual === 'hoy') { // la seda de dentro del orbe, vista a través de una lente
    x.drawImage(gl2(W, H, SEDA, (g, u) => { g.uniform2f(u('r'), W, H); ['a', 'b', 'c'].forEach((n, i) => g.uniform3fv(u(n), rgb(['#4a3fd6', '#ff4fa8', '#ff7a3d'][i]))); }), 0, 0);
    cristal([[cx, cy, 0, 400]], { B: 300, F: 620 });
    frase(['Hoy también cuenta'], blanco, cy + 22); marca(humo);
  }
  return cv.toDataURL('image/jpeg', 0.93);
};

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [ap, W, H] of [['iphone', 1320, 2868], ['ipad', 2752, 2752]])
    for (const cual of (process.argv[2] || 'dia,despacio,amanecer,gota,hoy').split(',')) {
      const p = await b.newPage();
      await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${font});font-weight:400 600}</style><p style="font:500 20px B">a</p>`);
      await p.evaluate(() => document.fonts.load('500 100px B'));
      const u = await p.evaluate(dibuja, { FS, SEDA, VIDRIO, W, H, cual, pad: ap === 'ipad', T: +(process.argv[3] || 23) });
      fs.writeFileSync(path.join(__dirname, `${cual}-${ap}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
      await p.close();
    }
  await b.close();
})();

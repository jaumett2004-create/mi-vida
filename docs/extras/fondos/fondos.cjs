// Fondos de pantalla de Konsta (iPhone y iPad) con el orbe de la app (src/ui/halo/orb.js).
// Uso: node fondos.cjs   → deja los .jpg en esta carpeta
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../../..');
const src = fs.readFileSync(path.join(root, 'src/ui/halo/orb.js'), 'utf8');
const FS = src.match(/const FS = `([\s\S]*?)`;/)[1].replace(/\$\{REACH\}/g, '1.5').replace(/\$\{MAX\}/g, '12')
  .replace(/float mid=.*/, 'float mid=0.;'); // sin la sombra que en la app deja leer la nota
const font = fs.readFileSync(path.join(root, 'public/apuntate-img/Bricolage-Grotesque-normal-400-700.woff2')).toString('base64');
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

const dibuja = ({ FS, SEDA, W, H, cual, pad, T }) => {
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
  const texto = (lines, px, y, size, color, align) => {
    x.font = `600 ${size}px B`; x.letterSpacing = `${-size * 0.035}px`; x.textAlign = align; x.fillStyle = color;
    lines.forEach((l, i) => x.fillText(l, px, y + i * size * 1.04));
  };
  const marca = (y, color, px = W / 2, al = 'center') => { x.font = '600 46px B'; x.letterSpacing = '-1px'; x.textAlign = al; x.fillStyle = color; x.fillText('Konsta', px, y); };
  const A = ['#7b6bff', '#ff8a3d', '#5fe1ff'], B = ['#5aa8ff', '#ff5fd0', '#ffd23a'], C = ['#4a3fd6', '#ff6b3d', '#ff5fd0'];
  const yM = pad ? 2300 : 2560;
  const izq = pad ? 344 + 180 : 120;

  if (cual === 'amanecer') {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const R = pad ? 1500 : 1180, top = pad ? 1560 : 1690;
    pon(R, W / 2, top + R, T, A, { suave: 1, e: 0.6 });
    texto(['Un día bueno', 'no es suerte.'], W / 2, pad ? 1200 : 1240, pad ? 170 : 148, '#fff', 'center');
    marca(yM, '#fff');
  }
  if (cual === 'enorme') {
    x.fillStyle = '#eef0f6'; x.fillRect(0, 0, W, H);
    // 12 orbes, uno por mes: cada uno crece sobre el anterior
    let R = 400, px = pad ? 1960 : 880, py = pad ? 1720 : 2240;
    const giro = [225, 110, 70, 35, 30, 15, 0, -10, -20, -25, -30];
    const l = [[R, px, py, 0]];
    giro.forEach((g, i) => {
      const d = R * 1.66 + 20 * 0.66 ** i, an = (g * Math.PI) / 180;
      px += Math.cos(an) * d; py += Math.sin(an) * d; R *= 0.66;
      l.push([R, px, py, i + 1]);
    });
    l.reverse().forEach(([r, a, b, i]) => pon(r, a, b, 40 + i * 7.3, [A, B, C][i % 3], { paper: 1, e: 0.55 + 0.4 * (1 - i / 11) }));
    const tinta = '#12151b';
    if (pad) texto(['Pequeño', 'cada día.', 'Enorme', 'en un año.'], 440, 1260, 145, tinta, 'left');
    else texto(['Pequeño cada día.', 'Enorme en un año.'], izq, 1170, 132, tinta, 'left');
    marca(pad ? 1960 : 2790, 'rgba(18,21,27,.6)', pad ? 445 : W / 2, pad ? 'left' : 'center');
  }
  if (cual === 'seda') {
    x.drawImage(gl2(W, H, SEDA, (g, u) => { g.uniform2f(u('r'), W, H); ['a', 'b', 'c'].forEach((n, i) => g.uniform3fv(u(n), rgb(['#4a3fd6', '#ff4fa8', '#ff7a3d'][i]))); }), 0, 0);
    texto(['Hoy', 'también', 'cuenta.'], izq, pad ? 1560 : 1880, pad ? 270 : 250, '#fff', 'left');
    marca(pad ? 2300 : 2790, 'rgba(255,255,255,.85)', pad ? izq + 8 : W / 2, pad ? 'left' : 'center');
  }
  if (cual === 'puntos') {
    // un mes de puntos: lo vivido, más claro; lo que viene, más tenue; y hoy, el orbe
    x.fillStyle = '#3a2be0'; x.fillRect(0, 0, W, H);
    const paso = 172, x0 = W / 2 - 3 * paso, y0 = pad ? 1420 : 1580, hoy = 17;
    for (let i = 0; i < 35; i++) {
      if (i === hoy) continue;
      x.fillStyle = i < hoy ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.2)';
      x.beginPath(); x.arc(x0 + (i % 7) * paso, y0 + Math.floor(i / 7) * paso, 34, 0, 7); x.fill();
    }
    pon(104, x0 + (hoy % 7) * paso, y0 + Math.floor(hoy / 7) * paso, 40, ['#ff5fd0', '#ff7a2a', '#ffd23a'], { e: 1 });
    texto(['Un día a la vez.'], W / 2, pad ? 1180 : 1270, 158, '#fff', 'center');
    marca(pad ? 2320 : 2790, 'rgba(255,255,255,.8)');
  }
  if (cual === 'caracol') {
    x.fillStyle = '#ffd02e'; x.fillRect(0, 0, W, H);
    const R = pad ? 300 : 325, cx = pad ? 1400 : 560, cy = pad ? 1840 : 2020, tinta = '#1c1430';
    x.save(); x.translate(cx, cy); x.scale(R, R); x.lineCap = 'round';
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 0.07; // el rastro
    x.beginPath(); x.moveTo(-9, 1.045); x.lineTo(-1.2, 1.045); x.stroke();
    x.fillStyle = x.strokeStyle = tinta;
    const cuerpo = new Path2D('M-1.42 1.08C-.95 .8-.4 .7 .3 .72C.68 .62 .85 .4 .9 .05C.95-.28 1.1-.44 1.29-.43C1.52-.42 1.62-.2 1.57 .1C1.5 .5 1.62 .78 1.56 .95C1.52 1.05 1.44 1.08 1.32 1.08Z');
    x.fill(cuerpo);
    x.lineWidth = 0.075;
    for (const [a, b, c, d] of [[1.2, -0.35, 1.1, -0.78], [1.4, -0.35, 1.55, -0.75]]) {
      x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + 0.04, (b + d) / 2, c, d); x.stroke();
      x.beginPath(); x.arc(c, d, 0.075, 0, 7); x.fill();
    }
    x.restore();
    pon(R, cx, cy, 40, A, { paper: 1, e: 0.85 });
    texto(['Progresa despacio,', 'que tienes prisa.'], pad ? W / 2 : 110, pad ? 1160 : 1190, pad ? 150 : 132, tinta, pad ? 'center' : 'left');
    marca(pad ? 2320 : 2790, 'rgba(28,20,48,.65)');
  }
  return cv.toDataURL('image/jpeg', 0.93);
};

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [ap, W, H] of [['iphone', 1320, 2868], ['ipad', 2752, 2752]])
    for (const cual of (process.argv[2] || 'amanecer,enorme,seda,puntos,caracol').split(',')) {
      const p = await b.newPage();
      await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${font});font-weight:400 700}</style><p style="font:600 20px B">a</p>`);
      await p.evaluate(() => document.fonts.load('600 100px B'));
      const u = await p.evaluate(dibuja, { FS, SEDA, W, H, cual, pad: ap === 'ipad', T: +(process.argv[3] || 23) });
      fs.writeFileSync(path.join(__dirname, `${cual}-${ap}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
      await p.close();
    }
  await b.close();
})();

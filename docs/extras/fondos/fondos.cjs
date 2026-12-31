// Fondos de pantalla de Konsta (iPhone y iPad). Las escenas están en escena.glsl; aquí, la frase curvada y el tamaño.
// Uso: node fondos.cjs [cuáles] [nitidez]   p. ej.  node fondos.cjs dia,hoy 0.5   (2 = calidad final)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const geist = b64(path.join(__dirname, '../../../public/apuntate-img/Geist-normal-400-600.woff2'));
const serif = b64(path.join(__dirname, 'Newsreader-italic.woff2'));
const FS = fs.readFileSync(path.join(__dirname, 'escena.glsl'), 'utf8');

const dibuja = ({ FS, W, H, cual, pad, ss }) => {
  // --- medidas en píxeles finales, con la y hacia abajo ---
  const cx = W / 2;
  const E = {
    dia: { m: 0, C: [cx - (pad ? 0 : 60), pad ? 1600 : 1800], S: 300, semilla: 2.4 },
    despacio: { m: 4, S: pad ? 150 : 135, semilla: 5.1, loma: pad ? [2150, 1330, 40] : [2300, 1610, 34], x: pad ? 830 : 270 },
    amanecer: { m: 2, C: [cx, pad ? 3560 : 3330], S: pad ? 1900 : 1560, semilla: 3.3 },
    enorme: { m: 3, C: pad ? [2050, 3300] : [1180, 3080], S: pad ? 1620 : 1360, semilla: 8.2, mini: pad ? [860, 1420, 34] : [190, 1500, 28] },
    hoy: { m: 1, C: [cx, pad ? 1640 : 1840], S: 285, semilla: 6.7 },
  }[cual];
  const loma = E.loma && [H - E.loma[0], H - E.loma[1], E.loma[2]];
  const cima = (X) => { const t = X / W; return H - (loma[0] + (loma[1] - loma[0]) * (t * t * (3 - 2 * t)) + loma[2] * Math.sin(t * 5.3 + 0.6)); };
  if (cual === 'despacio') { const p = (cima(E.x + 2) - cima(E.x - 2)) / 4, n = Math.hypot(1, p); E.C = [E.x + (p / n) * E.S * 0.97, cima(E.x) - (1 / n) * E.S * 0.97]; }

  // --- escena ---
  const w = Math.round(W * ss), h = Math.round(H * ss);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  const p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}'], [g.FRAGMENT_SHADER, FS]]) {
    const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o);
    if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o));
    g.attachShader(p, o);
  }
  g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const at = g.getAttribLocation(p, 'q'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
  const u = (n) => g.getUniformLocation(p, n);
  g.viewport(0, 0, w, h);
  g.uniform2f(u('r'), w, h); g.uniform2f(u('C'), E.C[0] * ss, (H - E.C[1]) * ss); g.uniform1f(u('S'), E.S * ss);
  g.uniform1f(u('ss'), ss); g.uniform1f(u('semilla'), E.semilla); g.uniform1i(u('m'), E.m);
  if (E.mini) g.uniform4f(u('mini'), E.mini[0] * ss, (H - E.mini[1]) * ss, E.mini[2] * ss, 0);
  if (loma) g.uniform4f(u('loma'), loma[0] * ss, loma[1] * ss, loma[2] * ss, 0);
  g.enable(g.SCISSOR_TEST);
  const T = 512; // a trozos, para no atascar el aparato
  for (let y = 0; y < h; y += T) for (let X = 0; X < w; X += T) { g.scissor(X, y, T, T); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); }

  // --- letra sobre una curva ---
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'); x.drawImage(c, 0, 0); x.scale(ss, ss);
  const F = { s: (t) => [`500 ${t}px G`, -0.018], i: (t) => [`400 ${t}px N`, -0.012] };
  // trozos: [texto, letra, tamaño, color]; camino: puntos seguidos; medio: 0..1, dónde cae el centro de la frase
  function enCurva(trozos, camino, medio = 0.5, brillo = 0) {
    const L = [0]; for (let i = 1; i < camino.length; i++) L.push(L[i - 1] + Math.hypot(camino[i][0] - camino[i - 1][0], camino[i][1] - camino[i - 1][1]));
    const letras = []; let s = 0;
    for (const [t, f, tam, col] of trozos) {
      const [font, tr] = F[f](tam); x.font = font; const a = [...t];
      a.forEach((ch, i) => {
        const antes = x.measureText(a.slice(0, i).join('')).width, luego = x.measureText(a.slice(0, i + 1).join('')).width;
        letras.push({ ch, font, col, s: s + antes + i * tr * tam + (luego - antes) / 2, w: luego - antes });
      });
      s += x.measureText(t).width + a.length * tr * tam;
    }
    const ini = L.at(-1) * medio - s / 2; let j = 1;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (const l of letras) {
      const d = ini + l.s; while (j < L.length - 1 && L[j] < d) j++; while (j > 1 && L[j - 1] > d) j--;
      const [a, b] = [camino[j - 1], camino[j]], k = (d - L[j - 1]) / (L[j] - L[j - 1]);
      x.save(); x.translate(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      x.font = l.font; x.fillStyle = l.col; if (brillo) { x.shadowColor = l.col; x.shadowBlur = brillo * ss; }
      x.fillText(l.ch, 0, 0); x.restore();
    }
  }
  const arco = (R, a0, a1, C = E.C) => Array.from({ length: 721 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 720) * Math.PI) / 180; return [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]; });
  const ladera = (sube, x0, x1) => Array.from({ length: 721 }, (_, i) => { const X = x0 + ((x1 - x0) * i) / 720, q = (cima(X + 2) - cima(X - 2)) / 4, n = Math.hypot(1, q); return [X + (q / n) * sube, cima(X) - (1 / n) * sube]; });
  const cla = '#f4efe8';

  if (cual === 'dia') enCurva([['Un día ', 's', 84, '#2a2320'], ['a la vez', 'i', 118, '#c2410c']], arco(362, 180, 360));
  if (cual === 'hoy') enCurva([['Hoy también ', 's', 78, cla], ['cuenta', 'i', 116, '#ffb27a']], arco(400, 170, 370), 0.5, 10);
  if (cual === 'amanecer') enCurva([['Un día bueno no es ', 's', 72, cla], ['suerte', 'i', 112, '#ffa24d']], arco(E.S + (pad ? 120 : 110), 225, 315));
  if (cual === 'enorme') {
    enCurva([['Pequeño cada día,', 's', 64, cla]], arco(E.S + 215, 180, 270), pad ? 0.66 : 0.7);
    enCurva([['enorme ', 'i', 176, '#ff9a4d'], ['en un año', 's', 64, cla]], arco(E.S + 72, 180, 270), pad ? 0.66 : 0.7);
  }
  if (cual === 'despacio') {
    const a = pad ? 1020 : 400, b = pad ? 2300 : 1290;
    enCurva([['Progresa ', 's', 72, cla], ['despacio,', 'i', 128, '#ff9a4d']], ladera(168, a, b), 0.5);
    enCurva([['que tienes prisa', 's', 72, cla]], ladera(62, a, b), 0.5);
  }
  x.font = '500 34px G'; x.textAlign = 'center'; x.fillStyle = cual === 'dia' ? 'rgba(42,35,32,.55)' : 'rgba(255,255,255,.55)';
  x.fillText('Konsta', cx, pad ? 2350 : 2785);

  if (ss === 1) return cv.toDataURL('image/png');
  const f = document.createElement('canvas'); f.width = W; f.height = H;
  const y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(cv, 0, 0, W, H);
  return f.toDataURL('image/png');
};

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [ap, W, H] of [['iphone', 1320, 2868], ['ipad', 2752, 2752]])
    for (const cual of (process.argv[2] || 'dia,despacio,amanecer,enorme,hoy').split(',')) {
      const p = await b.newPage(); p.setDefaultTimeout(0);
      await p.setContent(`<style>@font-face{font-family:G;src:url(data:font/woff2;base64,${geist});font-weight:400 600}@font-face{font-family:N;src:url(data:font/woff2;base64,${serif})}</style>`);
      await p.evaluate(() => Promise.all([document.fonts.load('500 99px G'), document.fonts.load('400 99px N')]));
      const u = await p.evaluate(dibuja, { FS, W, H, cual, pad: ap === 'ipad', ss: +(process.argv[3] || 2) });
      const png = path.join(require('os').tmpdir(), `${cual}-${ap}.png`);
      fs.writeFileSync(png, Buffer.from(u.split(',')[1], 'base64'));
      execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=95,subsampling=0,optimize=True)', png, path.join(__dirname, `${cual}-${ap}.jpg`)]);
      fs.unlinkSync(png); await p.close();
    }
  await b.close();
})();

// Todo depende solo de «t» (segundos): el mismo t pinta siempre lo mismo.
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => cl((t - a) / (b - a));
const io = (k) => k * k * (3 - 2 * k);
const io5 = (k) => (k < 0.5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2);
const out = (k) => 1 - (1 - k) ** 3;
const inn = (k) => k ** 3;
/** Muelle de 0 a 1 que se pasa un poco y se asienta. */
const spr = (t, f = 2.2, z = 0.42) => { if (t <= 0) return 0; const w = f * 6.2832, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t)); };
const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mixc = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/*SHADER*/
/** El orbe de la app. draw({ t, e, colors, wave, born, sq, lights }) */
function makeOrb(cv, size) {
  cv.width = cv.height = size;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
  if (!gl) return () => {};
  const p = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(p, n);
  const L = Object.fromEntries(['w', 't', 'e', 'born', 'wave', 'paper', 'tilt', 'a', 'b', 'c', 'sp', 'sc', 'M', 'off', 'fin', 'rp'].map((n) => [n, U(n)]));
  gl.viewport(0, 0, size, size);
  return ({ t, e, colors, wave = 1, born = 1, sx = 1, sy = 1, lights = [] }) => {
    const sp = new Float32Array(MAX * 4), sc = new Float32Array(MAX * 3);
    lights.forEach((l, i) => {
      const an = t * (0.9 + (i % 3) * 0.12) * (i % 2 ? -1 : 1) + i * 2.4, inc = 0.45 + i * 0.3, tr = i * 1.13, r = 1.2;
      const x = Math.cos(an) * r, y = Math.sin(an) * r * Math.sin(inc);
      sp.set([x * Math.cos(tr) - y * Math.sin(tr), x * Math.sin(tr) + y * Math.cos(tr), Math.sin(an) * Math.cos(inc), l.s], i * 4);
      sc.set(l.c, i * 3);
    });
    gl.uniform1f(L.w, size); gl.uniform1f(L.t, 40 + t); gl.uniform1f(L.e, e); gl.uniform1f(L.born, born); gl.uniform1f(L.wave, wave); gl.uniform1f(L.paper, 0);
    gl.uniform2f(L.tilt, 0, 0); gl.uniform2f(L.off, 0, 0); gl.uniform4f(L.fin, 0, 0, 0, 0); gl.uniform4fv(L.rp, new Float32Array(16));
    gl.uniformMatrix2fv(L.M, false, [1 / sx, 0, 0, 1 / sy]);
    ['a', 'b', 'c'].forEach((n, i) => gl.uniform3fv(L[n], colors[i]));
    gl.uniform4fv(L.sp, sp); gl.uniform3fv(L.sc, sc);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  };
}
const fx = $('#fx').getContext('2d');
fx.scale(2, 2);
const clearFx = () => { fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1; fx.clearRect(0, 0, 390, 844); fx.globalCompositeOperation = 'lighter'; };
/** Punto de luz con halo. */
const glow = (x, y, r, c, a) => {
  if (a <= 0.004 || r <= 0.05) return;
  const g = fx.createRadialGradient(x, y, 0, x, y, r * 4), k = c.map((v) => Math.round(v * 255)).join();
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.16, `rgba(${k},${a * 0.9})`); g.addColorStop(0.4, `rgba(${k},${a * 0.22})`); g.addColorStop(1, `rgba(${k},0)`);
  fx.fillStyle = g; fx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
};
let raf = 0;
function startDemo() {
  const paint = window.render;
  const fit = () => { const k = Math.min(innerWidth / 390, innerHeight / 844); Object.assign($('#s').style, { transform: `scale(${k})`, left: `${(innerWidth - 390 * k) / 2}px`, top: `${(innerHeight - 844 * k) / 2}px` }); };
  fit(); addEventListener('resize', fit);
  let from = 0;
  const loop = (now) => { from ||= now; paint(((now - from) / 1000) % (window.DURACION + 1.4)); raf = requestAnimationFrame(loop); };
  window.render = (t) => { cancelAnimationFrame(raf); raf = 0; paint(+t || 0); }; // al pedir un instante, deja de moverse sola
  document.fonts.ready.then(() => { if (raf === 0 && !window.quieta) raf = requestAnimationFrame(loop); });
}

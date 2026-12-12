// Piezas comunes de los vídeos de la fase 3 (voz + palabras clave + dibujos en canvas).
// Cada vídeo define: window.VOZ = { S, CUTS } y llama a setup(); luego su propio draw(v).
const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out = (k) => 1 - Math.pow(1 - k, 3);
const outBack = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const seg = (t, a, b, e = io) => e(clamp((t - a) / (b - a)));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// voz original → tiempo del vídeo (mismos cortes y velocidad que voz.py)
const m = (r) => { const { S, CUTS } = window.VOZ; let x = r; for (const [a, b] of CUTS) { if (r >= b) x -= b - a; else if (r > a) x -= r - a; } return x / S; };

let ctx, bctx, KS = [];
function setup() {
  ctx = $('cv').getContext('2d'); bctx = $('bg').getContext('2d');
  KS = [...document.querySelectorAll('.k')].map((el) => { const [a, b, top, fs] = el.dataset.t.split(',').map(Number); el.style.top = top + 'px'; el.style.fontSize = fs + 'px'; return { el, a: a === 0 ? 0 : m(a), b: m(b) }; });
}
function drawBg(t, hue = 24, a = 0.6, stars = 'warm') {
  bctx.clearRect(0, 0, 1080, 1920);
  [[540, 900, 760], [180, 480, 520], [900, 1350, 560]].forEach(([x, y, r], i) => {
    const xx = x + 90 * Math.sin(t * 0.5 + i * 2), yy = y + 70 * Math.cos(t * 0.4 + i);
    const g = bctx.createRadialGradient(xx, yy, 0, xx, yy, r);
    g.addColorStop(0, `hsla(${hue + i * 10},85%,50%,${a * (0.28 - 0.05 * i)})`); g.addColorStop(1, 'hsla(0,0%,0%,0)');
    bctx.fillStyle = g; bctx.fillRect(0, 0, 1080, 1920);
  });
  for (let i = 0; i < 70; i++) {
    const z = (hash(i) + t * 0.12) % 1;
    const sx = 540 + (hash(i + 9) - 0.5) * 2400 * z, sy = 900 + (hash(i + 19) - 0.5) * 3800 * z;
    bctx.fillStyle = stars === 'warm' ? `rgba(255,190,140,${0.4 * z})` : `rgba(200,215,255,${0.4 * z})`;
    bctx.beginPath(); bctx.arc(sx, sy, 1 + 4 * z, 0, 7); bctx.fill();
  }
}
const BURSTS = [];
const burst = (t, x, y, n = 80, hue = 28, sp = 1400) => BURSTS.push({ t, x, y, n, hue, sp, life: 1.1 });
function drawFx(v) {
  ctx.globalCompositeOperation = 'lighter';
  BURSTS.forEach((b, bi) => {
    const dt = v - b.t; if (dt < 0 || dt > b.life) return;
    for (let i = 0; i < b.n; i++) {
      const a = hash(bi * 100 + i) * Math.PI * 2, s = b.sp * (0.25 + hash(bi * 100 + i + 50));
      const f = dt * (1 - dt / (b.life * 1.6));
      const x = b.x + Math.cos(a) * s * f, y = b.y + Math.sin(a) * s * f + 150 * dt * dt, k = 1 - dt / b.life;
      ctx.fillStyle = `hsla(${b.hue + 25 * hash(i)},100%,${60 + 20 * hash(i + 3)}%,${k})`;
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, (2 + 7 * hash(i + bi)) * k), 0, 7); ctx.fill();
    }
    const k = seg(v, b.t, b.t + 0.6, out); ctx.strokeStyle = `rgba(255,170,90,${1 - k})`; ctx.lineWidth = 12 * (1 - k);
    ctx.beginPath(); ctx.arc(b.x, b.y, 80 + 480 * k, 0, 7); ctx.stroke();
  });
  ctx.globalCompositeOperation = 'source-over';
}
function drawWords(v) {
  for (const w of KS) {
    const i = w.a === 0 ? 1 : seg(v, w.a, w.a + 0.18, out), o = seg(v, w.b - 0.15, w.b, io);
    const vis = (w.a > 0 && v < w.a) || v > w.b ? 0 : i * (1 - o);
    const sc = w.a === 0 ? 1 : lerp(1.5, 1, seg(v, w.a, w.a + 0.22, outBack));
    w.el.style.opacity = vis; w.el.style.transform = `translateY(${-40 * o}px) scale(${sc * (1 - 0.08 * o)})`;
    w.el.style.filter = (1 - i) + o > 0.03 ? `blur(${14 * (1 - i) + 12 * o}px)` : 'none';
  }
}
// «Datum.» + botón final
function drawEnd(v, tMark, tCta, top = 600) {
  const dIn = seg(v, tMark - 0.1, tMark + 0.25, outBack);
  const mk = $('mark'); mk.style.top = top + 'px'; mk.style.opacity = clamp(dIn); mk.style.transform = `scale(${lerp(0.8, 1, dIn)})`;
  const ctaA = seg(v, tCta - 0.1, tCta + 0.3, outBack);
  $('cta').style.opacity = seg(v, tCta - 0.1, tCta + 0.1); $('cta').style.transform = `translateX(-50%) scale(${lerp(0.7, 1, ctaA) * (v > tCta + 0.8 ? 1 + 0.025 * Math.sin((v - tCta) * 6) : 1)})`;
}
function txt(s, x, y, font, col = '#fff', align = 'center', a = 1) { ctx.globalAlpha = a; ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.globalAlpha = 1; }
// Arranque con «golpe de cámara»: el dibujo entra cerca y se aleja de golpe, y luego se acerca despacio
// hasta `end` (para que el primer segundo nunca sea una imagen quieta).
function hookCam(v, end) {
  const snap = lerp(1.22, 1, seg(v, 0, 0.32, out));
  const drift = 0.06 * seg(v, 0.32, end, (k) => k) * (1 - seg(v, end, end + 0.35));
  const sh = v < 0.25 ? 10 * (1 - v / 0.25) * Math.sin(v * 90) : 0;
  $('cv').style.transform = v > end + 0.35 ? 'none' : `translate(${sh}px,${sh * 0.6}px) scale(${snap + drift})`;
}

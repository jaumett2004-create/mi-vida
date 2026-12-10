const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out = (k) => 1 - Math.pow(1 - k, 3);
const back = (k) => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const seg = (t, a, b, e = io) => e(clamp((t - a) / (b - a)));
const fx = (el, o, blur = 0, ty = 0, sc = 1) => { el.style.opacity = o; el.style.filter = blur > 0.05 ? `blur(${blur}px)` : 'none'; el.style.transform = `translateY(${ty}px) scale(${sc})`; };
const put = (el, x, y, size) => { el.style.width = el.style.height = size + 'px'; el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`; };
const caps = () => [...document.querySelectorAll('.cap')].map((el) => ({ el, a: +el.dataset.t.split(',')[0], b: +el.dataset.t.split(',')[1] }));
// rótulos: entran desde abajo desenfocados, salen hacia arriba. a<0 = ya visibles en el primer fotograma
function drawCaps(list, t) {
  for (const c of list) {
    const i = c.a < 0 ? 1 : seg(t, c.a, c.a + 0.55, out), o = seg(t, c.b - 0.4, c.b, io);
    const vis = (c.a >= 0 && t < c.a) || t > c.b ? 0 : i * (1 - o);
    fx(c.el, vis, 14 * (1 - i) + 14 * o, 40 * (1 - i) - 30 * o);
  }
}
function glow(el, g) { el.style.boxShadow = `0 0 ${60 * g}px ${18 * g}px rgba(255,110,40,${0.45 * g}), 0 0 ${180 * g}px ${40 * g}px rgba(255,90,31,${0.22 * g})`; }
// final común: el punto late y aparece «PRONTO»
function ending(t, T) {
  const s = seg(t, T + 0.5, T + 1.3, out);
  fx($('soon'), s * 0.9, 10 * (1 - s), 24 * (1 - s));
}

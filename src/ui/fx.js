// Efectos: sonidos generados por código (Web Audio), vibración, confeti y números animados.

// ---------- Sonidos ----------
let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

function audio() {
  if (muted) return null;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  if (!ctx) ctx = new C();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** En iPhone/iPad el audio solo se activa tras un toque: lo "despertamos" en el primero. */
export function unlockAudio() {
  const once = () => {
    audio();
    window.removeEventListener('pointerdown', once);
  };
  window.addEventListener('pointerdown', once);
}

function tone(freq, start, dur, { type = 'sine', gain = 0.14, slide = 0 } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tap: () => tone(880, 0, 0.05, { type: 'triangle', gain: 0.05 }),
  complete: () => {
    tone(784, 0, 0.12, { type: 'triangle' });
    tone(1175, 0.08, 0.22, { type: 'triangle' });
  },
  coin: () => {
    tone(1568, 0, 0.07, { type: 'square', gain: 0.05 });
    tone(2093, 0.06, 0.16, { type: 'square', gain: 0.05 });
  },
  undo: () => tone(520, 0, 0.18, { type: 'sine', slide: 0.6 }),
  levelUp: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.35, { type: 'triangle', gain: 0.12 })),
  rank: () => [392, 523, 659, 784, 1047, 1568].forEach((f, i) => tone(f, i * 0.07, 0.5, { type: 'sawtooth', gain: 0.05 })),
  achievement: () => {
    [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.25, { type: 'triangle', gain: 0.1 }));
    tone(1568, 0.28, 0.5, { type: 'sine', gain: 0.12 });
  },
  pomodoro: () => [0, 0.35, 0.7].forEach((s) => tone(988, s, 0.25, { type: 'sine', gain: 0.18 })),
  error: () => tone(220, 0, 0.2, { type: 'square', gain: 0.04 }),
};

// En iPhone, Safari no deja vibrar con navigator.vibrate; pero desde iOS 18 un interruptor
// nativo (<input type="checkbox" switch>) da un toque háptico al cambiar. Lo usamos escondido.
let hapticSwitch = null;
export function haptic(pattern = 12) {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
      return;
    }
    if (!hapticSwitch) {
      hapticSwitch = document.createElement('label');
      hapticSwitch.setAttribute('aria-hidden', 'true');
      hapticSwitch.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
      const i = document.createElement('input');
      i.type = 'checkbox';
      i.setAttribute('switch', '');
      i.tabIndex = -1;
      hapticSwitch.appendChild(i);
      document.body.appendChild(hapticSwitch);
    }
    hapticSwitch.click();
  } catch {
    /* no disponible */
  }
}

/** «Premio» al marcar algo: onda que se expande y el elemento hace un pequeño salto. */
export function pop(el, color = 'var(--accent)') {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const w = document.createElement('div');
  w.className = 'pop-ring';
  w.style.left = `${x}px`;
  w.style.top = `${y}px`;
  w.style.setProperty('--c', color);
  document.body.appendChild(w);
  setTimeout(() => w.remove(), 700);
  // tras repintar, el elemento que hay en ese punto da un saltito
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const t = document.elementFromPoint(x, y)?.closest('.th, .ch, .hab, .hb-row, .hb-card, .b3-item, .qa, .td-hab, .qk-tile, li, button');
      if (!t) return;
      t.classList.remove('pop');
      void t.offsetWidth;
      t.classList.add('pop');
      setTimeout(() => t.classList.remove('pop'), 650);
    }),
  );
}

// ---------- Confeti ----------
const COLORS = ['#ff5f57', '#a98bff', '#4fa8ff', '#ffb347', '#ff6fb5', '#34d399', '#ffc94a', '#ffffff'];
let canvas;
let cctx;
let parts = [];
let running = false;

function ensureCanvas() {
  if (canvas) return;
  canvas = document.getElementById('confetti');
  cctx = canvas.getContext('2d');
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  addEventListener('resize', fit);
}

/** Lanza confeti desde un punto (x, y en píxeles de pantalla). */
export function confetti({ x = innerWidth / 2, y = innerHeight / 3, count = 80, spread = 1, power = 1, colors = COLORS } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ensureCanvas();
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread;
    const v = (4 + Math.random() * 7) * power;
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      w: 5 + Math.random() * 6,
      h: 3 + Math.random() * 5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      c: colors[i % colors.length],
      life: 1,
      decay: 0.006 + Math.random() * 0.008,
    });
  }
  if (!running) {
    running = true;
    requestAnimationFrame(step);
  }
}

function step() {
  cctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 30);
  for (const p of parts) {
    p.vy += 0.22;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    p.life -= p.decay;
    cctx.save();
    cctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
    cctx.translate(p.x, p.y);
    cctx.rotate(p.r);
    cctx.fillStyle = p.c;
    cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
    cctx.restore();
  }
  if (parts.length) requestAnimationFrame(step);
  else {
    running = false;
    cctx.clearRect(0, 0, innerWidth, innerHeight);
  }
}

/** Confeti desde el centro de un elemento. */
export function burstFrom(el, opts = {}) {
  if (!el) return confetti(opts);
  const r = el.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 34, spread: 0.9, power: 0.75, ...opts });
}

/** Texto flotante ("+60 XP") que sube y se desvanece. */
export function floatText(el, text, color = '#ffc94a') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'float-text';
  f.textContent = text;
  f.style.left = `${r.left + r.width / 2}px`;
  f.style.top = `${r.top + r.height / 2}px`;
  f.style.color = color;
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1200);
}

// ---------- Números animados ----------
const fmt = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });

export function countUp(el, to, { duration = 700, decimals = 0, suffix = '' } = {}) {
  if (!el) return;
  const prev = parseFloat(el.dataset.v);
  const from = Number.isFinite(prev) ? prev : to;
  el.dataset.v = to;
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = fmt.format(+to.toFixed(decimals)) + suffix;
    return;
  }
  const t0 = performance.now();
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / duration);
    const e = 1 - Math.pow(1 - k, 3);
    const v = from + (to - from) * e;
    el.textContent = fmt.format(+v.toFixed(decimals)) + suffix;
    if (k < 1) requestAnimationFrame(tick);
    else if (to > from) {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }
  };
  requestAnimationFrame(tick);
}

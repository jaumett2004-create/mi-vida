// Movimiento del «Diseño nuevo»: piezas que se transforman, siguen al dedo y nunca dan saltos.
// Sale de la maqueta «botones de cristal» (docs/app/maquetas/botones-cristal.html). Guía: docs/app/diseno-movimiento.md

export const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Más allá de los bordes cuesta más arrastrar, como una goma. */
export const rubber = (v, a, b, k = 0.28) => (v < a ? a - (a - v) * k : v > b ? b + (v - b) * k : v);
export const buzz = (n) => {
  try {
    navigator.vibrate && navigator.vibrate(n);
  } catch {
    /* iPhone no vibra desde la web */
  }
};

// ---------- Interruptor «Diseño nuevo» (solo en este aparato; no toca los datos) ----------
const V2_KEY = 'datum-diseno-nuevo';
export const isV2 = () => {
  try {
    return localStorage.getItem(V2_KEY) === '1';
  } catch {
    return false;
  }
};
/** Diseño Halo (en pruebas): se guarda en la misma casilla con el valor «halo». */
export const isHalo = () => {
  try {
    return localStorage.getItem(V2_KEY) === 'halo';
  } catch {
    return false;
  }
};
/** 'clasico' | 'cristal' | 'halo' */
export const getDesign = () => (isHalo() ? 'halo' : isV2() ? 'cristal' : 'clasico');
export function setDesign(d) {
  try {
    if (d === 'halo') localStorage.setItem(V2_KEY, 'halo');
    else if (d === 'cristal') localStorage.setItem(V2_KEY, '1');
    else localStorage.removeItem(V2_KEY);
  } catch {
    /* modo privado: no se recuerda */
  }
}
export function setV2(on) {
  try {
    on ? localStorage.setItem(V2_KEY, '1') : localStorage.removeItem(V2_KEY);
  } catch {
    /* modo privado: no se recuerda */
  }
}

// Fondo del diseño nuevo (solo en este aparato): 'animado' (el de siempre) o 'cristal'
const FONDO_KEY = 'datum-fondo';
const FONDOS = ['animado', 'cristal'];
export const getFondo = () => {
  try {
    const v = localStorage.getItem(FONDO_KEY);
    return FONDOS.includes(v) ? v : 'animado';
  } catch {
    return 'animado';
  }
};
export function setFondo(v) {
  try {
    FONDOS.includes(v) && v !== 'animado' ? localStorage.setItem(FONDO_KEY, v) : localStorage.removeItem(FONDO_KEY);
  } catch {
    /* modo privado */
  }
  applyFondo();
}
export function applyFondo() {
  const f = isV2() ? getFondo() : 'animado';
  for (const k of FONDOS) document.documentElement.classList.toggle('fondo-' + k, k !== 'animado' && k === f);
  document.documentElement.classList.remove('fondo-negro'); // el «Negro» se quitó: quien lo tenía vuelve a «Animado»
}

/** Muelle que se puede redirigir a mitad de camino sin perder la velocidad. */
export class Spr {
  constructor(v, o = {}, cb = () => {}) {
    this.v = this.t = v;
    this.vel = 0;
    this.k = o.k || 240;
    this.c = o.c || 24;
    this.cb = cb;
    this.raf = 0;
    this.last = 0;
    this.step = this.step.bind(this);
  }
  to(t, o = {}) {
    this.t = t;
    if (o.k) this.k = o.k;
    if (o.c) this.c = o.c;
    if (o.v) this.vel += o.v;
    if (RM) return this.set(t);
    if (!this.raf) {
      this.last = 0;
      this.raf = requestAnimationFrame(this.step);
    }
    return this;
  }
  set(v) {
    this.v = this.t = v;
    this.vel = 0;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.cb(v, 0);
    return this;
  }
  step(ts) {
    const dt = this.last ? Math.min((ts - this.last) / 1000, 1 / 30) : 1 / 60;
    this.last = ts;
    for (let i = 0; i < 2; i++) {
      const h = dt / 2;
      this.vel += (-this.k * (this.v - this.t) - this.c * this.vel) * h;
      this.v += this.vel * h;
    }
    if (Math.abs(this.v - this.t) < 0.0015 * Math.max(1, Math.abs(this.t)) && Math.abs(this.vel) < 0.02) {
      this.v = this.t;
      this.vel = 0;
      this.raf = 0;
      this.cb(this.v, 0);
      return;
    }
    this.cb(this.v, this.vel);
    this.raf = requestAnimationFrame(this.step);
  }
}

/**
 * Lente líquida: el borde que va delante corre más que el de atrás, así se estira y se recoge.
 * `axis` es 'x' (barra horizontal) o 'y' (lista vertical); puede ser una función si cambia al girar el iPad.
 */
export function liquid(lens, axis = 'x', { soft = false } = {}) {
  const ax = () => (typeof axis === 'function' ? axis() : axis);
  let cur = ax();
  // «soft»: viaja más despacio y se aplasta un poco mientras va (como una gota que resbala)
  const paint = () => {
    const y = cur === 'y';
    const sq = soft ? Math.min(0.3, Math.abs(L.vel + R.vel) / 5200) : 0;
    const s = sq ? (y ? ` scaleX(${1 - sq})` : ` scaleY(${1 - sq})`) : '';
    lens.style.transform = (y ? `translateY(${L.v}px)` : `translateX(${L.v}px)`) + s;
    lens.style[y ? 'height' : 'width'] = Math.max(R.v - L.v, 8) + 'px';
    lens.style[y ? 'width' : 'height'] = '';
  };
  const L = new Spr(0, {}, paint);
  const R = new Spr(0, {}, paint);
  let ok = false;
  return {
    get axis() {
      return ax();
    },
    go(x, w, inst) {
      const a = ax();
      if (inst || !ok || a !== cur) {
        ok = true;
        cur = a;
        lens.dataset.axis = a;
        L.set(x);
        R.set(x + w);
        return;
      }
      const fwd = x > L.v;
      (fwd ? R : L).to(fwd ? x + w : x, soft ? { k: 150, c: 19 } : { k: 420, c: 32 });
      (fwd ? L : R).to(fwd ? x : x + w, soft ? { k: 70, c: 13.5 } : { k: 170, c: 21 });
    },
  };
}

/** Sigue al dedo: distancia desde el inicio y velocidad (px/s) para soltar con inercia. */
export function drag(el, o) {
  let id = null, lx = 0, ly = 0, lt = 0, vx = 0, vy = 0, sx = 0, sy = 0;
  el.addEventListener('pointerdown', (e) => {
    if (id !== null || (o.filter && !o.filter(e))) return;
    id = e.pointerId;
    try {
      el.setPointerCapture(id);
    } catch {
      /* sin captura también funciona */
    }
    sx = lx = e.clientX;
    sy = ly = e.clientY;
    lt = e.timeStamp;
    vx = vy = 0;
    o.start?.(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dt = Math.max(4, e.timeStamp - lt);
    vx = lerp(vx, ((e.clientX - lx) / dt) * 1000, 0.5);
    vy = lerp(vy, ((e.clientY - ly) / dt) * 1000, 0.5);
    lx = e.clientX;
    ly = e.clientY;
    lt = e.timeStamp;
    o.move?.(e, e.clientX - sx, e.clientY - sy, vx, vy);
  });
  const up = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (e.timeStamp - lt > 90) vx = vy = 0;
    o.end?.(e, e.clientX - sx, e.clientY - sy, vx, vy, e.type === 'pointercancel');
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

/**
 * Lente que se arrastra por encima de unas opciones (barra de pestañas, días…):
 * sigue al dedo y al soltar se posa en la más cercana. `items()` da los botones visibles.
 */
export function scrub(bar, items, lens, o) {
  let drg = false, hov = null;
  const Y = () => lens.axis === 'y';
  const pos = (e) => (Y() ? e.clientY : e.clientX);
  const at = (p) => items().reduce((a, b) => {
    const r = b.getBoundingClientRect();
    const d = Math.abs((Y() ? r.top + r.height / 2 : r.left + r.width / 2) - p);
    return d < a[0] ? [d, b] : a;
  }, [1e9, null])[1];
  drag(bar, {
    filter: o.filter,
    move(e, dx, dy) {
      if (!drg && Math.abs(Y() ? dy : dx) < 6) return;
      if (!drg) {
        drg = true;
        bar.classList.add('drg');
        o.start?.();
      }
      const r = bar.getBoundingClientRect();
      const b = at(pos(e));
      if (!b) return;
      const w = o.w || (Y() ? b.offsetHeight : b.offsetWidth);
      const pad = o.pad ?? 6;
      const size = Y() ? r.height : r.width;
      lens.go(rubber(pos(e) - (Y() ? r.top : r.left) - w / 2, pad, size - pad - w), w);
      if (b !== hov) {
        hov?.classList.remove('hv');
        hov = b;
        b.classList.add('hv');
        buzz(3);
        if (o.live) o.sel(b, true);
      }
    },
    end(e, dx, dy, vx, vy, cancel) {
      const b = drg ? hov : cancel ? null : at(pos(e));
      drg = false;
      bar.classList.remove('drg');
      hov?.classList.remove('hv');
      hov = null;
      if (b) o.sel(b, false);
      else o.cancel?.();
    },
  });
  // Teclado / VoiceOver: un «clic» sin dedo (detail 0) también elige
  bar.addEventListener('click', (e) => {
    if (e.detail !== 0) return;
    const b = e.target.closest('button');
    if (b && items().includes(b)) o.sel(b, false);
  });
}

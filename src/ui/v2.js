// «Diseño nuevo» (en pruebas): se enciende en Perfil → La app. Solo cambia cómo se ve y se mueve,
// nunca los datos. Cada pieza sale de la maqueta «botones de cristal» (guía: docs/app/diseno-movimiento.md).
import { isV2, setV2, setDesign, applyFondo, liquid, scrub, buzz, rubber, RM } from './motion.js';
import { mountHoy2 } from './hoy2.js';
import { mountAgenda2 } from './agenda2.js';
import { mountDinero2 } from './dinero2.js';
import { uses } from '../state/store.js';

export function initV2(app) {
  // Enlace directo: …/mi-vida/?diseno=nuevo lo enciende y ?diseno=antiguo lo apaga
  const q = new URLSearchParams(location.search);
  if (q.has('diseno')) {
    const v = q.get('diseno');
    setDesign(v === 'antiguo' ? 'clasico' : v === 'halo' ? 'halo' : 'cristal');
    q.delete('diseno');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  }
  if (!isV2()) return;
  document.body.classList.add('v2');
  applyFondo();
  hoy2(app);
  agenda2(app);
  dinero2(app);
  dock(app);
  tabbarLens(app);
  afterRender(app);
  cascade(app);
  swipeHabits();
}

const $ = (id) => document.getElementById(id);
const shown = (el) => el && !el.hidden && el.offsetParent !== null;

/** Pone la lente sobre el botón activo y la deja perseguirlo un rato (los botones cambian de ancho). */
function chaser(bar, lens, el, active) {
  let raf = 0;
  const place = (inst) => {
    const b = active();
    if (!shown(bar) || !shown(b)) return void (el.style.opacity = '0');
    const fresh = el.style.opacity === '0';
    el.style.opacity = '';
    const y = lens.axis === 'y';
    lens.go(y ? b.offsetTop : b.offsetLeft, y ? b.offsetHeight : b.offsetWidth, inst || fresh);
  };
  const follow = () => {
    cancelAnimationFrame(raf);
    const t0 = performance.now();
    const f = (now) => {
      place();
      if (now - t0 < 750) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  };
  requestAnimationFrame(() => place(true));
  addEventListener('resize', () => place(true));
  return { place, follow, stop: () => cancelAnimationFrame(raf) };
}

/** Barra del iPad (abajo o al lado): una lente que viaja estirándose y sigue al dedo (botón 23 de la maqueta). */
function tabbarLens(app) {
  const bar = $('tabbar');
  if (!bar) return;
  const el = document.createElement('i');
  el.className = 'tb-lens';
  el.setAttribute('aria-hidden', 'true');
  bar.prepend(el);
  const lens = liquid(el, () => (getComputedStyle(bar).flexDirection.startsWith('column') ? 'y' : 'x'), { soft: true });
  const ch = chaser(bar, lens, el, () => bar.querySelector('button.on'));
  new MutationObserver(ch.follow).observe(bar, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  scrub(bar, () => [...bar.querySelectorAll('button[data-tab]')].filter((b) => !b.hidden), lens, {
    filter: (e) => e.target.closest('button[data-tab]'),
    start: ch.stop,
    sel(b) {
      if (b.dataset.tab !== app.tab) {
        buzz(6);
        app.setTab(b.dataset.tab);
      }
      ch.follow();
    },
    cancel: ch.follow,
  });
}

/** iPhone: barra flotante Hoy · Agenda · ＋ · Dinero · Tú. La pestaña activa enseña su nombre; el resto, en el menú ☰. */
const DOCK = [
  ['hoy', 'Hoy'],
  ['agenda', 'Agenda'],
  ['+', ''],
  ['dinero', 'Dinero'],
  ['perfil', 'Tú'],
];
function dock(app) {
  const tb = $('tabbar');
  const nav = document.createElement('nav');
  nav.className = 'v2dock';
  nav.id = 'v2dock';
  nav.setAttribute('aria-label', 'Secciones principales');
  const icon = (tab) => tb?.querySelector(`button[data-tab="${tab}"] svg`)?.outerHTML || '';
  nav.innerHTML =
    '<i class="lens" aria-hidden="true"></i>' +
    DOCK.map(([t, n]) =>
      t === '+'
        ? '<button class="plus" aria-label="Apuntar algo"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>'
        : `<button data-tab="${t}" aria-label="${n}">${icon(t)}<span class="lw"><span>${n}</span></span></button>`,
    ).join('');
  document.getElementById('app').appendChild(nav);
  const el = nav.querySelector('.lens');
  const lens = liquid(el, 'x', { soft: true });
  const fan = makeFan(app, nav);
  const tabs = () => [...nav.querySelectorAll('button[data-tab]')];
  const ch = chaser(nav, lens, el, () => nav.querySelector('button.on'));
  // Copia el estado de la barra de siempre: qué pestaña está activa y qué partes están apagadas
  const sync = () => {
    tabs().forEach((b) => {
      const src = tb?.querySelector(`button[data-tab="${b.dataset.tab}"]`);
      b.hidden = !!src?.hidden;
      b.classList.toggle('on', b.dataset.tab === app.tab);
    });
    ch.follow();
  };
  sync();
  if (tb) new MutationObserver(sync).observe(tb, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  scrub(nav, () => [...nav.querySelectorAll('button')].filter((b) => !b.hidden), lens, {
    w: 60,
    start: ch.stop,
    sel(b) {
      if (b.classList.contains('plus')) {
        buzz(6);
        fan.toggle();
      } else if (b.dataset.tab !== app.tab) {
        buzz(6);
        app.setTab(b.dataset.tab);
      }
      ch.follow();
    },
    cancel: ch.follow,
  });
}

/** Hoy nueva (fase 2): se pinta encima de la Hoy de siempre, que se esconde con el diseño nuevo. */
function hoy2(app) {
  const h = mountHoy2(app);
  if (!h) return;
  const v = app.views.hoy;
  const base = v.render.bind(v);
  v.render = (d) => {
    base(d);
    try {
      h.render(d);
    } catch (e) {
      console.warn('hoy2', e);
    }
  };
  h.render(app.d);
}

/** Agenda nueva (fase 2): sustituye a la de siempre; abrir, editar y marcar usan sus mismas funciones. */
function agenda2(app) {
  const a = mountAgenda2(app);
  if (!a) return;
  const v = app.views.agenda;
  v.render = () => {
    try {
      a.render();
    } catch (e) {
      console.warn('agenda2', e);
    }
  };
  v.onShow = () => a.show();
}

/** Dinero nuevo (fase 3): sustituye al de siempre; las fichas para editar son las mismas. */
function dinero2(app) {
  const d = mountDinero2(app);
  if (!d) return;
  const v = app.views.dinero;
  v.render = () => {
    try {
      d.render();
    } catch (e) {
      console.warn('dinero2', e);
    }
  };
  v.onShow = () => d.show();
}

/** El ＋ de la barra: gira a ✕ y abre un abanico de atajos; lo de detrás se desenfoca. */
function makeFan(app, nav) {
  const I = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    euro: '<path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/>',
    pen: '<path d="M14.5 5.5l4 4L9 19H5v-4z"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
  };
  const items = () => {
    const st = app.state;
    return [
      ['habit', 'Hábito', 'check'],
      uses(st, 'dinero') && ['money', 'Gasto', 'euro'],
      ['event', 'Evento', 'cal'],
      uses(st, 'notas') ? ['note', 'Nota', 'pen'] : ['diary', 'Diario', 'pen'],
      uses(st, 'sueno') ? ['sleep', 'Sueño', 'moon'] : ['day', 'Mi día', 'sun'],
      [null, 'Más', 'more'],
    ].filter(Boolean);
  };
  const shade = document.createElement('div');
  shade.className = 'v2shade';
  const box = document.createElement('div');
  box.className = 'v2fan';
  box.setAttribute('aria-hidden', 'true');
  document.getElementById('app').append(shade, box);
  const plus = nav.querySelector('.plus');
  let open = false;
  const set = (v) => {
    open = v;
    if (v) {
      const its = items();
      const n = its.length;
      box.innerHTML = its
        .map(([k, name, i], j) => {
          const a = ((-168 + (j * 156) / Math.max(1, n - 1)) * Math.PI) / 180;
          return `<button data-k="${k || ''}" style="--x:${(Math.cos(a) * 132).toFixed(1)}px;--y:${(Math.sin(a) * 132).toFixed(1)}px" aria-label="${name}"><svg viewBox="0 0 24 24">${I[i]}</svg><span>${name}</span></button>`;
        })
        .join('');
      const r = plus.getBoundingClientRect();
      box.style.left = r.left + r.width / 2 + 'px';
      box.style.top = r.top + r.height / 2 - 30 + 'px';
      void box.offsetWidth;
    }
    [...box.children].forEach((b, j, all) => (b.style.transitionDelay = (v ? j : all.length - 1 - j) * 55 + 'ms'));
    document.body.classList.toggle('v2fan-on', v);
    plus.setAttribute('aria-expanded', v);
    box.setAttribute('aria-hidden', !v);
  };
  shade.addEventListener('click', () => set(false));
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    set(false);
    buzz(8);
    setTimeout(() => app.views.hoy.entry(b.dataset.k || undefined), 120);
  });
  addEventListener('keydown', (e) => e.key === 'Escape' && open && set(false));
  return { toggle: () => set(!open) };
}

// ---------- Fase 1 · Hoy ----------

/**
 * Al tocar el círculo de un hábito apuntamos cómo estaba su fila; en cuanto la app la repinta
 * (en Hábitos, en Por hacer o en el botón rápido) la comparamos y animamos solo esa fila.
 */
function rowState(hid) {
  const r = document.querySelector(`.hr[data-hid="${CSS.escape(hid)}"]`);
  return r && { done: r.classList.contains('done'), n: r.querySelector('.hr-check b')?.firstChild?.textContent, arc: r.querySelector('.hr-ring .rf')?.style.strokeDasharray || null };
}
function onCheck(e) {
  const b = e.target.closest?.('[data-hcheck]');
  const hid = b?.closest('[data-hid]')?.dataset.hid;
  if (!hid) return;
  const was = rowState(hid);
  const pos = places();
  if (was) setTimeout(() => (animateRow(hid, was), slide(pos)), 0);
}
/** Dónde está cada fila ahora (respecto a su lista), para luego deslizarlas a su sitio nuevo. */
function places() {
  const m = new Map();
  document.querySelectorAll('.hr[data-hid]').forEach((r) => {
    if (r.offsetParent === null) return;
    const box = r.parentElement.closest('[id]');
    m.set((box?.id || '') + '|' + r.dataset.hid, r.getBoundingClientRect().top - (box ? box.getBoundingClientRect().top : 0));
  });
  return m;
}
/**
 * Los hechos bajan al final de la lista. En vez de saltar, cada fila se desliza desde donde estaba
 * (técnica FLIP: medir antes, medir después y animar la diferencia). Espera un momento para que
 * veas primero cómo se llena y se tacha.
 */
function slide(before) {
  if (RM) return;
  const now = places();
  document.querySelectorAll('.hr[data-hid]').forEach((r) => {
    if (r.offsetParent === null) return;
    const box = r.parentElement.closest('[id]');
    const k = (box?.id || '') + '|' + r.dataset.hid;
    if (!before.has(k)) return;
    const dy = before.get(k) - now.get(k);
    if (Math.abs(dy) < 2) return;
    r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
      duration: 650,
      delay: 420,
      easing: 'cubic-bezier(.3,1.15,.4,1)',
      fill: 'backwards',
    });
    if (dy < 0) r.style.zIndex = '2';
  });
}
function animateRow(hid, was) {
  document.querySelectorAll(`.hr[data-hid="${CSS.escape(hid)}"]`).forEach((r) => {
    r.querySelectorAll('.hr-tick path').forEach((p) => p.setAttribute('pathLength', '1'));
    grow(r.querySelector('.hr-ring .rf'), was.arc, r.querySelector('.hr-ring .rb'));
    const done = r.classList.contains('done');
    r.classList.remove('just-done', 'just-undone', 'just-bump');
    void r.offsetWidth;
    if (done && !was.done) r.classList.add('just-done');
    else if (!done && was.done) r.classList.add('just-undone');
    else if (r.querySelector('.hr-check b')?.firstChild?.textContent !== was.n) r.classList.add('just-bump');
  });
}

/**
 * La app repinta cada pantalla entera cuando cambia algo. Aquí miramos cómo estaba justo antes
 * y lo hacemos fluir hasta cómo queda: nada salta de golpe (regla 3, «nunca un corte»).
 */
function afterRender(app) {
  document.addEventListener('click', onCheck, true);
  const base = app.render.bind(app);
  app.render = (...a) => {
    const before = snapshot();
    base(...a);
    try {
      flow(before);
    } catch (e) {
      console.warn('v2', e);
    }
  };
}

function snapshot() {
  const s = { arcs: new Map(), score: null, parts: [] };
  const sc = $('score-card');
  if (sc) {
    s.score = sc.querySelector('.hero-num')?.textContent;
    sc.querySelectorAll('.rg-bg').forEach((c) => s.arcs.set(c.getAttribute('r'), c.nextElementSibling?.classList.contains('rg-fg') ? c.nextElementSibling.style.strokeDasharray : null));
    s.parts = [...sc.querySelectorAll('.sc-p b')].map((b) => parseInt(b.textContent, 10));
  }
  return s;
}

let pending = null; // cambios de la nota que pasaron con Hoy escondido: se animan al volver

function flow(s) {
  const sc = $('score-card');
  if (!sc || s.score == null) return;
  if (sc.offsetParent === null) {
    if (!pending && s.score !== sc.querySelector('.hero-num')?.textContent) pending = s;
    return;
  }
  const from = pending || s;
  pending = null;
  sc.querySelectorAll('.rg-bg').forEach((c) => {
    const k = c.getAttribute('r');
    const fg = c.nextElementSibling?.classList.contains('rg-fg') ? c.nextElementSibling : null;
    if (from.arcs.has(k)) grow(fg, from.arcs.get(k), c);
  });
  const hn = sc.querySelector('.hero-num');
  if (hn && from.score !== hn.textContent) roll(hn, from.score, hn.textContent);
  sc.querySelectorAll('.sc-p b').forEach((b, i) => {
    const f = from.parts[i];
    const to = parseInt(b.textContent, 10);
    if (Number.isFinite(f) && f !== to) tween(b.firstChild, f, to);
  });
}
/** Al volver a Hoy, si la nota cambió mientras estabas en otra pantalla, ahora la ves rodar. */
function flushScore() {
  if (!pending) return;
  setTimeout(() => {
    const sc = $('score-card');
    if (!pending || !sc || sc.offsetParent === null) return;
    const s = pending;
    pending = null;
    // Pinta el estado de antes y deja que fluya al de ahora
    const now = snapshot();
    if (now.score === s.score) return;
    flow(s);
  }, 260);
}

/** Un aro que pasa de su trazo anterior al nuevo deslizándose (y si antes no estaba, sale de cero). */
function grow(fg, prev, bg) {
  if (RM || !fg) return;
  const now = fg.style.strokeDasharray;
  if (prev === now) return;
  const c = 2 * Math.PI * +bg.getAttribute('r');
  fg.style.transition = 'none';
  fg.style.strokeDasharray = prev || `0 ${c.toFixed(1)}`;
  fg.getBoundingClientRect();
  fg.style.transition = 'stroke-dasharray .75s cubic-bezier(.2,1.15,.3,1)';
  fg.style.strokeDasharray = now;
}

/** Un número que cuenta del valor viejo al nuevo (las cifras pequeñas). */
function tween(node, from, to) {
  if (RM || !node) return;
  const t0 = performance.now();
  const f = (now) => {
    const k = Math.min(1, (now - t0) / 600);
    node.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(f);
  };
  node.textContent = from;
  requestAnimationFrame(f);
}

/** Cuentakilómetros: cada cifra es una tira de 0-9 que rueda hasta su sitio (botones 10 y 32). */
function roll(el, from, to) {
  if (RM) return;
  const n = Math.max(from.length, to.length);
  const a = from.padStart(n, ' ');
  const b = to.padStart(n, ' ');
  const idx = (ch) => (/\d/.test(ch) ? +ch : 10);
  el.style.setProperty('--hg', getComputedStyle(el).backgroundImage);
  el.classList.add('odo');
  el.setAttribute('aria-label', to);
  el.innerHTML = [...b]
    .map((ch, i) => `<span class="oc${ch === ' ' ? ' gone' : ''}" aria-hidden="true"><span class="ocol" style="--y:${idx(a[i])};--d:${(n - 1 - i) * 60}ms">${'0123456789 '.split('').map((d) => `<span>${d}</span>`).join('')}</span></span>`)
    .join('');
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.querySelectorAll('.ocol').forEach((c, i) => c.style.setProperty('--y', idx(b[i])));
    }),
  );
  clearTimeout(el._odo);
  el._odo = setTimeout(() => {
    if (!el.isConnected) return;
    el.classList.remove('odo');
    el.removeAttribute('aria-label');
    el.textContent = to;
  }, 1100);
}

/** Al entrar en una pantalla, sus bloques llegan en cascada, uno detrás de otro (regla 5). */
function cascade(app) {
  const go = (tab) => {
    if (RM) return;
    const v = $('view-' + tab);
    if (!v) return;
    let i = 0;
    [...v.children].forEach((c) => c.offsetParent !== null && i < 12 && c.style.setProperty('--i', i++));
    v.querySelectorAll('.hr').forEach((r, k) => {
      if (k < 14) {
        r.classList.add('v2i');
        r.style.setProperty('--j', k);
      }
    });
    v.classList.remove('v2-in');
    void v.offsetWidth;
    v.classList.add('v2-in');
    clearTimeout(v._in);
    v._in = setTimeout(() => {
      v.classList.remove('v2-in');
      v.querySelectorAll('.hr.v2i').forEach((r) => r.classList.remove('v2i'));
    }, 1100);
  };
  const base = app.setTab.bind(app);
  app.setTab = (tab) => {
    const changed = tab !== app.tab;
    base(tab);
    if (changed) go(tab);
    if (tab === 'hoy') flushScore();
  };
  go(app.tab);
}

/**
 * Desliza una fila de hábito hacia la derecha para marcarla (botón 39): la fila sigue al dedo,
 * el color del hábito la va llenando y, pasado el punto, se marca sola. Tocar sigue funcionando igual.
 */
function swipeHabits() {
  const MAX = 96;
  let g = null;
  let swallow = 0;
  document.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || g) return;
    const row = e.target.closest?.('.hr[data-hid]');
    if (!row || row.classList.contains('quit') || e.target.closest('button, .ch-tools, .editing')) return;
    const chk = row.querySelector('.hr-check[data-hcheck]:not(.is-count)');
    if (!chk || row.classList.contains('skip')) return;
    g = { row, chk, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, dx: 0, hit: false };
  });
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      if (!g.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return void (g = null);
        if (dx < 12 || dx < Math.abs(dy) * 1.4) return;
        g.on = true;
        g.row.classList.add('v2sw');
      }
      e.preventDefault();
      g.dx = rubber(dx, 0, MAX, 0.25);
      const hit = g.dx >= MAX * 0.85;
      if (hit !== g.hit) {
        g.hit = hit;
        buzz(hit ? 10 : 4);
        g.row.classList.toggle('v2sw-hit', hit);
      }
      g.row.style.setProperty('--sx', g.dx.toFixed(1) + 'px');
      g.row.style.setProperty('--sp', Math.min(1, g.dx / MAX).toFixed(3));
    },
    { passive: false },
  );
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const { row, chk, on, hit } = g;
    g = null;
    if (!on) return;
    swallow = performance.now();
    row.classList.add('v2sw-back');
    row.classList.remove('v2sw', 'v2sw-hit');
    row.style.setProperty('--sx', '0px');
    row.style.setProperty('--sp', '0');
    setTimeout(() => row.classList.remove('v2sw-back'), 450);
    if (hit && e.type !== 'pointercancel') chk.click();
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  // Tras deslizar, el «clic» de soltar no debe abrir la ficha del hábito
  document.addEventListener(
    'click',
    (e) => {
      if (performance.now() - swallow < 400 && e.detail !== 0) {
        e.stopPropagation();
        e.preventDefault();
        swallow = 0;
      }
    },
    true,
  );
}

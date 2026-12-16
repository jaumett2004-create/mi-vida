// «Hoy» nueva (Diseño nuevo, fase 2). Sale de la maqueta «Datum · Hoy nueva» (docs/app/maquetas/hoy-nueva.html).
// Solo cambia cómo se ve y se mueve: todo lo que marca usa las mismas funciones de siempre
// (toggleHabit, bumpHabit…), así que los datos son los mismos con el diseño nuevo o el antiguo.
// Todo vive dentro de #hoy2 y sus clases empiezan por «hz» para no chocar con las de siempre.
import * as G from '../state/game.js';
import { habitLook } from '../state/stats.js';
import { habitStats } from '../state/habits.js';
import { noteOfDay, PARTS } from '../state/dayscore.js';
import { itemsInRange } from '../state/agenda.js';
import { addDays, weekStart } from '../state/dates.js';
import { canMarkOn } from '../state/habitplus.js';
import * as M from '../state/money.js';
import { uses } from '../state/store.js';
import { toggleHabit, bumpHabit, openHabitCard } from './habitrow.js';
import { openPastDay } from './pastday.js';
import { esc, fmt, toast, openSheet } from './dom.js';
import { ic } from './icons.js';
import { Spr, RM, buzz, clamp, lerp, rubber } from './motion.js';

const $ = (id) => document.getElementById(id);
const DIAS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
const FULL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const SEGC = { habitos: '#ff453a', foco: '#2f7bf6', entreno: '#30d158', sueno: '#8a5cf6' };
const MIN = 48; // ancho del cuadrado de color en reposo
const RH = 74; // alto de una fila + hueco
const svg = (p, cls = '') => `<svg class="hzi ${cls}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const FLAME = svg('<path d="M12 2.8c.9 3.3 5.4 5.5 5.4 10.4a5.4 5.4 0 0 1-10.8 0c0-2.7 1.4-4.3 2.7-5.6.2 1.9.9 3 2 3.5-.2-3 .2-5.6.7-8.3z"/>');
const STRIKE = '<svg class="hz-st" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M1 5.2C14 3.6 27 4.8 41 3.9S69 3.1 83 4.2 95 3.6 99 3.2"/></svg>';
const hm = (h) => {
  const m = Math.round((+h || 0) * 60);
  return [Math.floor(m / 60), String(m % 60).padStart(2, '0')];
};

/** Cuentakilómetros: cada cifra es una tira 0-9 que rueda hasta su sitio. */
export function odo(el, val) {
  if (!el) return;
  val = String(val);
  const prev = el.dataset.v;
  if (prev === val) return;
  el.dataset.v = val;
  el.setAttribute('aria-label', val);
  const shape = [...val].map((c) => (/\d/.test(c) ? 'd' : c)).join('');
  if (el.dataset.s !== shape) {
    el.dataset.s = shape;
    const p = (prev || '').replace(/\D/g, '').padStart(val.replace(/\D/g, '').length, '0');
    let k = 0;
    el.innerHTML = [...val]
      .map((c) => (/\d/.test(c) ? `<span class="hzc" aria-hidden="true"><span class="hzl" style="transform:translateY(${-(prev ? +p[k++] || 0 : 0) * 1.15}em)">${[...'0123456789'].map((d) => `<span>${d}</span>`).join('')}</span></span>` : `<span aria-hidden="true">${c}</span>`))
      .join('');
    el.offsetWidth;
  }
  const cols = [...el.querySelectorAll('.hzl')];
  const ds = val.replace(/\D/g, '');
  const go = () =>
    cols.forEach((c, i) => {
      c.style.transitionDelay = (cols.length - 1 - i) * 70 + 'ms';
      c.style.transform = `translateY(${-ds[i] * 1.15}em)`;
    });
  if (RM || !prev) go();
  else requestAnimationFrame(go);
}

/** Aro de la nota: un arco por parte (su largo = su peso), con brillo y moneda en medio. */
const GAP = 4;
function segsOf(nd) {
  const ps = PARTS.filter((p) => nd.parts[p.key].max > 0);
  const arc = 100 - GAP * ps.length;
  let s = GAP / 2;
  return ps.map((p) => {
    const L = (nd.parts[p.key].max / 100) * arc;
    const o = { key: p.key, L, s, f: clamp(nd.parts[p.key].frac, 0, 1) };
    s += L + GAP;
    return o;
  });
}
const circ = (cls, L, s, c) => `<circle class="${cls}" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${L} 100" stroke-dashoffset="${-s}" style="--sc:${c}"/>`;
function ringHtml(segs, id, big = false) {
  const fl = segs.map((g) => circ('fl', 0, g.s, SEGC[g.key])).join('');
  return `<span class="hz-ring${big ? ' big' : ''}" data-sig="${segs.map((g) => g.key + g.L.toFixed(1)).join()}"><svg class="gw" viewBox="0 0 100 100" aria-hidden="true">${fl}</svg><svg viewBox="0 0 100 100" aria-hidden="true">${segs.map((g) => circ('tk', g.L, g.s, SEGC[g.key])).join('')}${fl}</svg><span class="disc"><span class="n" id="${id}"></span><small>nota</small></span></span>`;
}
const backOut = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
function arcs(ring, segs, from0 = false) {
  segs.forEach((g, k) => {
    const els = [...ring.querySelectorAll('.fl')].filter((_, i) => i % segs.length === k);
    const from = from0 ? 0 : +(ring.dataset['f' + k] || 0);
    const to = g.f;
    ring.dataset['f' + k] = to;
    const set = (v) =>
      els.forEach((c) => {
        const l = Math.max(0, v * g.L);
        c.setAttribute('stroke-dasharray', l + ' 100');
        c.style.opacity = l > 0.3 ? 1 : 0;
      });
    if (RM || from === to) return set(to);
    const t0 = performance.now() + k * 90;
    const f = (n) => {
      const t = clamp((n - t0) / 1100, 0, 1);
      set(lerp(from, to, backOut(t)));
      if (t < 1) requestAnimationFrame(f);
    };
    set(from);
    requestAnimationFrame(f);
  });
}

export function mountHoy2(app) {
  const side = document.querySelector('#view-hoy .hoy-side');
  if (!side || $('hoy2')) return null;
  const root = document.createElement('div');
  root.id = 'hoy2';
  side.prepend(root);
  let built = '';
  let lastPt = null;
  let collapsed = (() => {
    try {
      return localStorage.getItem('datum-v2-habitos') === '0';
    } catch {
      return false;
    }
  })();

  const visible = () => root.offsetParent !== null && app.tab === 'hoy';

  // ---------- esqueleto (se monta una vez; luego solo se actualiza, para que todo pueda fluir) ----------
  function build() {
    root.innerHTML = `
      <nav class="hz-week" aria-label="Esta semana"><i class="hz-tile" aria-hidden="true"><i class="pg"></i><i class="tg"></i></i></nav>
      <div class="hz-head"><h2 class="hz-title"></h2><button class="hz-ringbtn" aria-label="Nota del día"></button></div>
      <p class="hz-sum"></p>
      <section class="hz-card hz-hab" aria-label="Hábitos">
        <button class="hz-ch" aria-expanded="true">${ic('checkCircle')}<span>Hábitos</span><span class="r"><span class="lv"><span>Llevas&nbsp;</span></span><span class="hzo" data-hn></span><span class="de"><span>&nbsp;de&nbsp;</span></span><span class="sl"><span>/</span></span><span data-ht></span></span>${svg('<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>', 'chev')}</button>
        <div class="hz-seg" aria-hidden="true"><div></div></div>
        <div class="hz-list"></div>
        <p class="hz-hint">${svg('<path d="M4 12h14M13 7l5 5-5 5"/>')}Toca la fila o arrastra el color · mantén pulsado para ver el hábito</p>
      </section>
      <div class="hz-tiles"></div>`;
    root.querySelector('.hz-ringbtn').addEventListener('click', openScore);
    root.querySelector('.hz-ch').addEventListener('click', () => setOpen(collapsed));
    root.querySelector('.hz-week').addEventListener('click', onWeek);
    root.querySelector('.hz-tiles').addEventListener('click', onTile);
    bindRows(root.querySelector('.hz-list'));
  }

  // ---------- semana: hojita de calendario en el día de hoy ----------
  function paintWeek() {
    const nav = root.querySelector('.hz-week');
    const ws = weekStart(app.day);
    const idx = G.doneIndex(app.state);
    const html = DIAS.map((n, i) => {
      const d = addDays(ws, i);
      const ok = d < app.day && G.dayOk(app.state, d, idx);
      return `<button class="hz-day${d === app.day ? ' on' : ''}" data-d="${d}" aria-label="${FULL[i]} ${+d.slice(8)}"${d === app.day ? ' aria-current="date"' : ''}><small>${n}</small><b>${+d.slice(8)}</b><i class="${ok ? 'ok' : ''}"></i></button>`;
    }).join('');
    if (nav.dataset.k !== ws + app.day + html.length) {
      nav.dataset.k = ws + app.day + html.length;
      nav.querySelectorAll('.hz-day').forEach((b) => b.remove());
      nav.insertAdjacentHTML('beforeend', html);
      requestAnimationFrame(placeTile);
    }
  }
  function placeTile() {
    const b = root.querySelector('.hz-day.on');
    const t = root.querySelector('.hz-tile');
    if (!b || !t) return;
    t.style.transform = `translateX(${b.offsetLeft + 3}px)`;
    t.style.width = b.offsetWidth - 6 + 'px';
  }
  addEventListener('resize', placeTile);
  function onWeek(e) {
    const b = e.target.closest('.hz-day');
    if (!b) return;
    const d = b.dataset.d;
    if (d === app.day) return;
    if (d > app.day) {
      b.classList.remove('no');
      void b.offsetWidth;
      b.classList.add('no');
      buzz([10, 40, 10]);
      return toast('Este día aún no ha llegado');
    }
    if (canMarkOn(app.state, d, app.day)) return openPastDay(app, d);
    toast('Ese día ya queda lejos para cambiarlo.');
  }

  // ---------- cabecera, nota y resumen ----------
  function paintHead(d) {
    const st = app.state;
    const day = app.day;
    const dl = G.dailiesOn(st, day);
    const done = dl.filter((c) => G.isDone(st, c, day)).length;
    const left = dl.length - done;
    const h = new Date().getHours();
    const name = (st.settings.name || '').trim().split(' ')[0];
    const greet = `${h < 6 || h >= 21 ? 'Buenas noches' : h < 13 ? 'Buenos días' : 'Buenas tardes'}${name ? `, ${esc(name)}` : ''}.`;
    const t = root.querySelector('.hz-title');
    if (!dl.length) t.innerHTML = `${greet}<br><em>Hoy, a tu ritmo.</em>`;
    else if (!left) t.innerHTML = `${greet}<br><em>Día completo.</em>`;
    else {
      if (!t.querySelector('[data-left]') || t.dataset.g !== greet) {
        t.dataset.g = greet;
        t.innerHTML = `${greet}<br>Te quedan <em><span class="hzo" data-left></span> <span data-lw></span></em>`;
      }
      odo(t.querySelector('[data-left]'), left);
      t.querySelector('[data-lw]').textContent = left === 1 ? 'hábito.' : 'hábitos.';
    }
    // nota
    const nd = noteOfDay(st, day);
    const segs = segsOf(nd);
    const btn = root.querySelector('.hz-ringbtn');
    const sig = segs.map((g) => g.key + g.L.toFixed(1)).join();
    if (btn.firstElementChild?.dataset.sig !== sig) btn.innerHTML = ringHtml(segs, 'hz-score');
    odo($('hz-score'), nd.score);
    arcs(btn.firstElementChild, segs);
    btn.setAttribute('aria-label', `Nota del día: ${nd.score} de 100. Ver cómo sale`);
    // resumen
    const log = st.log[day] || {};
    const ag = itemsInRange(st, day, day).filter((i) => i.date === day && i.source !== 'exam');
    const bits = [];
    if (log.sleep) {
      const [a, b] = hm(log.sleep);
      bits.push(`dormiste <b>${a} h ${b}</b>`);
    }
    if (dl.length) bits.push(`llevas <b>${done} de ${dl.length}</b> hábitos`);
    if (ag.length) bits.push(`<b>${ag.filter((i) => i.done).length} de ${ag.length}</b> planes`);
    const s = bits.length ? bits.join(', ').replace(/, ([^,]*)$/, ' y $1') : 'Apunta algo con el ＋ y aquí verás tu día.';
    root.querySelector('.hz-sum').innerHTML = s.charAt(0).toUpperCase() + s.slice(1) + (bits.length ? '.' : '');
    return { dl, done };
  }

  function openScore() {
    buzz(6);
    const nd = noteOfDay(app.state, app.day);
    const segs = segsOf(nd);
    const dl = G.dailiesOn(app.state, app.day);
    const left = dl.filter((c) => !G.isDone(app.state, c, app.day)).length;
    const per = dl.length ? Math.round(nd.parts.habitos.max / dl.length) : 0;
    const tip = left && per ? `Marca ${left === 1 ? 'el hábito que queda' : `los ${left} hábitos que quedan`} y subes a ${Math.min(100, nd.score + left * per)}.` : nd.score >= 100 ? '¡Nota redonda! Hoy no se puede pedir más.' : 'Los hábitos ya están. Para subir más: foco, entreno y dormir bien.';
    const box = openSheet({
      title: 'Cómo sale tu nota',
      footer: false,
      body: `<div class="hz-sbig">${ringHtml(segs, 'hz-score2', true)}<div class="hz-leg">${PARTS.filter((p) => nd.parts[p.key].max > 0)
        .map((p) => `<div class="hz-lg" style="--c:${SEGC[p.key]}"><i></i><span>${p.name.split(' / ')[0]}<small>${esc(nd.parts[p.key].detail)}</small></span><b>${Math.round(nd.parts[p.key].pts)}<u> / ${Math.round(nd.parts[p.key].max)}</u></b></div>`)
        .join('')}</div></div>
        <p class="hz-tip">${ic('bulb')}<span>${esc(tip)}</span></p>
        <button type="button" class="btn small" data-hzw>Cambiar pesos y objetivos</button>`,
    });
    const ring = box.querySelector('.hz-ring');
    odo($('hz-score2'), 0);
    setTimeout(() => {
      odo($('hz-score2'), nd.score);
      arcs(ring, segs, true);
    }, 220);
    box.querySelector('[data-hzw]').addEventListener('click', () => app.views.hoy.openScore?.());
  }

  // ---------- hábitos (botón 39): el color llena la fila y luego se recoge en una pastilla con la racha ----------
  const list = () => root.querySelector('.hz-list');
  const rows = () => [...list().querySelectorAll('.hz-r')];

  function rowHtml(ch) {
    const look = habitLook(ch);
    return `<button class="hz-r" data-id="${ch.id}" style="--c:${look.color}" aria-pressed="false">
      <i class="hz-bl" aria-hidden="true"></i><span class="hz-ic" aria-hidden="true">${esc(ch.icon || look.icon || '•')}</span>
      <span class="hz-tx" aria-hidden="true"><span class="hz-t">${esc(ch.title)}${STRIKE}</span><span class="hz-m"></span></span>
      <span class="hz-tw" aria-hidden="true"><span class="hz-t">${esc(ch.title)}${STRIKE}</span><span class="hz-m"></span></span>
      <span class="hz-hn" aria-hidden="true"><b>›</b><b>›</b><b>›</b></span><span class="hz-ck" aria-hidden="true">${CHECK}</span>
      <span class="hz-pm" aria-hidden="true"><span class="hz-pc"></span></span></button>`;
  }

  function setupRow(r) {
    const bl = r.querySelector('.hz-bl');
    const tw = r.querySelector('.hz-tw');
    const ck = r.querySelector('.hz-ck');
    const hn = r.querySelector('.hz-hn');
    r._pm = r.querySelector('.hz-pm');
    r._full = () => r.offsetWidth - 18;
    r._W = new Spr(MIN, { k: 200, c: 22 }, (w) => {
      const full = r._full();
      const p = clamp((w - MIN) / Math.max(1, full - MIN), 0, 1);
      bl.style.width = w + 'px';
      tw.style.clipPath = `inset(0 ${Math.max(0, r.offsetWidth - 9 - w)}px 0 0)`;
      const o = clamp((p - 0.55) / 0.35, 0, 1);
      ck.style.opacity = r._done ? o : 0;
      ck.style.transform = `scale(${0.4 + 0.6 * o}) rotate(${-30 * (1 - o)}deg)`;
      hn.style.opacity = r._rest || r._kind === 'count' ? 0 : clamp(1 - p * 2.4, 0, 1);
      if (r._goal && !r._quiet && p > 0.97 && !r._burst) {
        r._burst = 1;
        burst(r);
        clearTimeout(r._rt);
        r._rt = setTimeout(() => rest(r), 1000);
      }
      if (p < 0.9) r._burst = 0;
      const half = p > 0.5;
      if (half !== r._half) {
        r._half = half;
        if (r._drag) buzz(half ? 10 : 4);
      }
    });
    r._P = new Spr(0, { k: 150, c: 15 }, (t) => {
      if (!r._rest) return;
      const W = r.offsetWidth;
      const pw = r._pw || 30;
      const pm = r._pm;
      pm.style.left = lerp(9, W - 14 - pw, t) + 'px';
      pm.style.top = lerp(9, 18, t) + 'px';
      pm.style.width = Math.max(20, lerp(W - 18, pw, t)) + 'px';
      pm.style.height = lerp(48, 30, t) + 'px';
      pm.style.borderRadius = lerp(16, 15, t) + 'px';
      pm.firstChild.style.opacity = clamp((t - 0.55) / 0.35, 0, 1);
    });
  }

  function burst(r) {
    if (RM) return;
    r.classList.remove('burst');
    void r.offsetWidth;
    r.classList.add('burst');
    buzz([8, 30, 14]);
    const R = r.getBoundingClientRect();
    const P = list().getBoundingClientRect();
    const w = document.createElement('i');
    w.className = 'hz-wave';
    w.style.cssText = `left:${R.left - P.left}px;top:${R.top - P.top}px;width:${R.width}px;height:${R.height}px;--c:${r.style.getPropertyValue('--c')}`;
    list().appendChild(w);
    setTimeout(() => w.remove(), 1200);
  }

  function rest(r, now) {
    clearTimeout(r._rt);
    if (!r._done) return;
    const pc = r._pm.firstChild;
    pc.innerHTML = r._streak > 0 ? `${FLAME}${r._streak} ${r._streak === 1 ? 'día' : 'días'}` : CHECK;
    pc.classList.toggle('o', !(r._streak > 0));
    r._pm.style.display = 'flex';
    r._pw = r._streak > 0 ? Math.ceil(pc.scrollWidth) : 30;
    r._rest = 1;
    r.classList.add('rs');
    r._W.set(MIN);
    if (now || RM) return r._P.set(1);
    r._P.set(0);
    r._P.to(1);
    setTimeout(() => {
      r.classList.remove('pop');
      void r.offsetWidth;
      r.classList.add('pop');
    }, 420);
  }
  function unrest(r) {
    clearTimeout(r._rt);
    if (!r._rest) return;
    r._rest = 0;
    r.classList.remove('rs', 'pop');
    const pm = r._pm;
    if (RM) pm.style.display = 'none';
    else
      pm.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.4 }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => {
        if (!r._rest) pm.style.display = 'none';
      };
  }
  /** Lleva la fila a su estado: con animación lenta si lo acabas de marcar, al momento si no. */
  function fill(r, { anim, v = 0 } = {}) {
    const full = r._full();
    r._goal = r._done;
    r._quiet = !anim;
    if (r._done) {
      if (r._rest) return;
      if (!anim || RM) return rest(r, true);
      r._W.to(full, { k: 48, c: 10.5, v });
      return;
    }
    unrest(r);
    const target = MIN + (full - MIN) * clamp(r._frac, 0, 1);
    if (!anim || RM) return r._W.set(target);
    r._W.to(target, { k: 90, c: 17, v });
  }

  function paintRows(dl) {
    const st = app.state;
    const day = app.day;
    const sig = dl.map((c) => [c.id, c.title, habitLook(c).color, c.icon || '', c.goal?.amount || ''].join('|')).join('/');
    const box = list();
    if (box.dataset.sig !== sig) {
      box.dataset.sig = sig;
      box.innerHTML = dl.length ? dl.map(rowHtml).join('') : '<p class="hz-empty">Aún no tienes hábitos diarios. Crea uno con el ＋.</p>';
      rows().forEach(setupRow);
      root.querySelector('.hz-seg').firstChild.innerHTML = dl.map((c, k) => `<i style="--c:${habitLook(c).color};--k:${k}"></i>`).join('');
    }
    const anim = visible();
    rows().forEach((r, k) => {
      const ch = dl[k];
      const done = G.isDone(st, ch, day);
      const p = G.progressOf(st, ch, day);
      const kind = ch.goal?.amount > 0 ? 'count' : 'check';
      const frac = done ? 1 : p ? Math.min(1, p.done / p.goal) : 0;
      const skip = G.skipped(st, ch.id, day);
      const streak = done ? habitStats(st, ch, day).streak : 0;
      const was = r._done;
      const changed = r._init && (was !== done || r._frac !== frac);
      r._done = done;
      r._frac = frac;
      r._kind = kind;
      r._streak = streak;
      r.classList.toggle('skip', skip);
      r.setAttribute('aria-pressed', done);
      r.setAttribute('aria-label', `${ch.title}: ${done ? 'completado' : kind === 'count' ? `${fmt(p?.done || 0)} de ${fmt(p?.goal || 0)}` : 'sin hacer'}`);
      const unit = ch.goal?.unit || '';
      const meta = skip ? 'Saltado hoy · día libre' : kind === 'count' && !done ? `${fmt(p?.done || 0)} de ${fmt(p?.goal || 0)} ${esc(unit)} · toca +${fmt(G.stepOf(ch))}` : ch.cue && !done ? esc(ch.cue) : esc(habitLook(ch).name || '');
      r.querySelector('.hz-tx .hz-m').innerHTML = done ? 'Completado' : meta;
      r.querySelector('.hz-tw .hz-m').innerHTML = done ? `Completado${streak > 0 ? ` · ${FLAME} ${streak} ${streak === 1 ? 'día' : 'días'}` : ''}` : meta;
      if (!r._init) {
        r._init = 1;
        fill(r, { anim: false });
      } else if (changed) fill(r, { anim: anim && r._tapped });
      else if (done && r._rest) rest(r, true); // racha al día
      r._tapped = 0;
      root.querySelector(`.hz-seg i:nth-child(${k + 1})`)?.classList.toggle('ok', done);
    });
    odo(root.querySelector('[data-hn]'), rows().filter((r) => r._done).length);
    odo(root.querySelector('[data-ht]'), dl.length);
    stack();
  }

  // tocar = marcar; arrastrar = el color sigue al dedo; mantener = abrir el hábito
  function bindRows(box) {
    let g = null;
    let press = 0;
    const commit = (r, pt, v = 0) => {
      const id = r.dataset.id;
      lastPt = pt;
      r._tapped = 1;
      if (r._kind === 'count' && !r._done) return bumpHabit(app, id, r);
      toggleHabit(app, id, r);
      void v;
    };
    box.addEventListener('pointerdown', (e) => {
      const r = e.target.closest('.hz-r');
      if (!r || e.button > 0 || collapsed) return;
      g = { r, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, base: r._W.v, lt: e.timeStamp, lx: e.clientX, vx: 0 };
      clearTimeout(press);
      press = setTimeout(() => {
        if (!g || g.on) return;
        g = null;
        buzz(12);
        openHabitCard(app, r.dataset.id);
      }, 520);
    });
    box.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      if (!g.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return void ((g = null), clearTimeout(press));
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        if (g.r._rest || g.r._kind === 'count' || g.r.classList.contains('skip')) return void ((g = null), clearTimeout(press));
        clearTimeout(press);
        g.on = true;
        g.r._drag = 1;
        g.r._goal = false;
        try {
          g.r.setPointerCapture(e.pointerId);
        } catch {
          /* nada */
        }
      }
      const dt = Math.max(4, e.timeStamp - g.lt);
      g.vx = lerp(g.vx, ((e.clientX - g.lx) / dt) * 1000, 0.5);
      g.lx = e.clientX;
      g.lt = e.timeStamp;
      g.r._W.set(rubber(g.base + dx, MIN, g.r._full(), 0.18));
    });
    const up = (e) => {
      clearTimeout(press);
      if (!g || e.pointerId !== g.id) return;
      const { r, on, vx } = g;
      g = null;
      r._drag = 0;
      const c = r.querySelector('.hz-bl').getBoundingClientRect();
      const pt = { x: c.left + 24, y: c.top + 24 };
      if (!on) {
        if (e.type === 'pointercancel') return;
        if (r.classList.contains('skip')) return openHabitCard(app, r.dataset.id);
        return commit(r, pt);
      }
      const p = (r._W.v - MIN) / (r._full() - MIN);
      const want = vx > 450 ? true : vx < -450 ? false : p > 0.5;
      if (e.type === 'pointercancel' || want === r._done) return fill(r, { anim: true, v: vx });
      commit(r, pt, vx);
    };
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    // teclado / lector de pantalla: el «clic» sin dedo también marca
    box.addEventListener('click', (e) => {
      const r = e.target.closest('.hz-r');
      if (!r) return;
      if (collapsed) {
        e.stopPropagation();
        return setOpen(true);
      }
      if (e.detail === 0) {
        const c = r.getBoundingClientRect();
        commit(r, { x: c.left + 30, y: c.top + 33 });
      }
    });
  }

  // ---------- desplegable: recogido, las filas se esconden detrás de la primera ----------
  const deckS = new Spr(collapsed ? 0 : 1, { k: 105, c: 18.5 }, (t) => deck(t));
  function deck(t) {
    const rs = rows();
    const n = rs.length;
    const u = 1 - t;
    if (!n) return void (list().style.height = '');
    list().style.height = Math.max(0, lerp(66 + 22, n * RH - 8, t)) + 'px';
    rs.forEach((r, i) => {
      if (t === 1) {
        r.style.transform = '';
        r.style.opacity = '';
        r.style.zIndex = '';
        return;
      }
      r.style.transform = `translateY(${(i * 11 - i * RH) * u}px) scale(${1 - i * 0.055 * u})`;
      r.style.opacity = i < 3 ? lerp(1 - i * 0.18, 1, clamp(t, 0, 1)) : clamp(t * 1.8, 0, 1);
      r.style.zIndex = 10 - Math.min(i, 9);
    });
  }
  function stack() {
    deck(deckS.v);
  }
  function setOpen(open, now = false) {
    collapsed = !open;
    const card = root.querySelector('.hz-hab');
    card.classList.toggle('cl', collapsed);
    card.querySelector('.hz-ch').setAttribute('aria-expanded', open);
    try {
      localStorage.setItem('datum-v2-habitos', open ? '1' : '0');
    } catch {
      /* modo privado */
    }
    if (!now) buzz(8);
    if (now) deckS.set(open ? 1 : 0);
    else deckS.to(open ? 1 : 0);
  }

  // ---------- mosaicos: sueño, dinero, agenda, foco/entreno y racha ----------
  function paintTiles(d) {
    const st = app.state;
    const day = app.day;
    const tiles = [];
    if (uses(st, 'sueno')) {
      const log = st.log[day] || {};
      const [a, b] = hm(log.sleep);
      const nights = Array.from({ length: 7 }, (_, i) => +st.log[addDays(day, i - 6)]?.sleep || 0);
      tiles.push(`<button class="hz-card hz-t" data-go="sueno"><span class="hz-k">${ic('moon')}Sueño</span>${log.sleep ? `<b class="hz-big">${a}<small>h</small>${b}</b><span class="hz-sub">${log.bed && log.wake ? `${esc(log.bed)} → ${esc(log.wake)}` : 'anoche'}</span>` : '<b class="hz-big hz-none">—</b><span class="hz-sub">Toca para apuntar</span>'}<span class="hz-bars">${nights.map((h, i) => `<i class="${i === 6 ? 't' : ''}" style="height:${Math.max(3, ((h - 4) / 5) * 22)}px"></i>`).join('')}</span></button>`);
    }
    if (uses(st, 'dinero')) {
      const b = M.budgetSummary(st, M.monthOf(day), day);
      const eur = (n) => fmt(Math.round(n));
      tiles.push(
        b.budget
          ? `<button class="hz-card hz-t" data-go="dinero"><span class="hz-k">${ic('euro')}Dinero</span><b class="hz-big${b.left < 0 ? ' hz-bad' : ''}">${eur(b.left)}<small>€</small></b><span class="hz-sub">${b.left < 0 ? 'te has pasado' : `te quedan de ${eur(b.budget)} €`}</span><span class="hz-pace"><i style="width:${clamp(b.total / b.budget, 0, 1) * 100}%"></i><u style="left:${clamp(b.dayN / b.days, 0, 1) * 100}%"></u></span></button>`
          : `<button class="hz-card hz-t" data-go="dinero"><span class="hz-k">${ic('euro')}Dinero</span><b class="hz-big">${eur(b.total)}<small>€</small></b><span class="hz-sub">gastado este mes</span></button>`,
      );
    }
    // agenda de hoy: barra de 8 a 24 h
    const items = itemsInRange(st, day, day).filter((i) => i.date === day && i.source !== 'exam');
    const toMin = (s) => (s ? +s.slice(0, 2) * 60 + +s.slice(3, 5) : null);
    const now = new Date();
    const nm = now.getHours() * 60 + now.getMinutes();
    const timed = items.filter((i) => !i.allDay && i.start).sort((a, b) => a.start.localeCompare(b.start));
    const pos = (m) => clamp((m - 480) / 960, 0, 1) * 100;
    const cur = timed.find((i) => toMin(i.start) <= nm && (toMin(i.end) ?? toMin(i.start) + 60) > nm);
    const next = timed.find((i) => toMin(i.start) > nm);
    tiles.push(`<button class="hz-card hz-t hz-ag" data-go="agenda"><span class="hz-k">${ic('calendar')}Agenda<span class="r">${items.length ? `${items.filter((i) => i.done).length} de ${items.length} hechos` : 'Día libre'}</span></span>
      <span class="hz-bar">${timed.map((i) => {
        const s = toMin(i.start);
        const e = toMin(i.end) ?? s + 60;
        return `<i class="${i.done ? 'p' : i === cur ? 'n' : 'f'}" style="left:${pos(s)}%;width:${Math.max(1.5, pos(e) - pos(s))}%;--c:${i.color || 'var(--accent)'}"></i>`;
      }).join('')}${nm >= 480 ? `<u style="left:${pos(nm)}%"></u>` : ''}</span>
      <span class="hz-hours"><span>8</span><span>12</span><span>16</span><span>20</span><span>24</span></span>
      ${cur || next ? `<span class="hz-nl">${cur ? `<span><em>Ahora</em><b>${esc(cur.title)}${cur.end ? ` · hasta ${esc(cur.end)}` : ''}</b></span>` : ''}${next ? `<span><em class="m">Luego</em><b>${esc(next.start)} ${esc(next.title)}</b></span>` : ''}</span>` : ''}</button>`);
    // foco (si estudias) o entreno
    const nd = noteOfDay(st, day);
    const fk = uses(st, 'estudios') ? 'foco' : uses(st, 'entreno') ? 'entreno' : null;
    if (fk) {
      const x = nd.parts[fk];
      const [m1] = x.detail.split(' de ');
      tiles.push(`<button class="hz-card hz-t" data-go="${fk === 'foco' ? 'atpl' : 'entreno'}"><span class="hz-k">${ic(fk === 'foco' ? 'book' : 'dumbbell')}${fk === 'foco' ? 'Foco' : 'Entreno'}</span><b class="hz-big">${esc(m1)}<small>min</small></b><span class="hz-sub">de ${esc(x.detail.split(' de ')[1] || '')}</span><span class="hz-pb" style="--c:${SEGC[fk]}"><i style="width:${clamp(x.frac, 0, 1) * 100}%"></i></span></button>`);
    }
    const idx = G.doneIndex(st);
    const dots = Array.from({ length: 7 }, (_, i) => G.dayOk(st, addDays(day, i - 6), idx));
    tiles.push(`<button class="hz-card hz-t" data-go="streak"><span class="hz-k">${FLAME}Racha</span><b class="hz-big">${d.streak}<small>${d.streak === 1 ? 'día' : 'días'}</small>${d.streak > 0 ? `<span class="hz-fl">${FLAME}</span>` : ''}</b><span class="hz-sub">${d.freezes ? `${d.freezes} 🧊 de reserva` : 'cada día cuenta'}</span><span class="hz-dots">${dots.map((ok, i) => `<i class="${ok ? 'ok' : ''}${i === 6 ? ' t' : ''}"></i>`).join('')}</span></button>`);
    // en parejas; la agenda ocupa una fila entera
    const box = root.querySelector('.hz-tiles');
    const html = tiles.join('');
    if (box.dataset.h !== html) {
      box.dataset.h = html;
      box.innerHTML = html;
    }
  }
  function onTile(e) {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const k = b.dataset.go;
    buzz(6);
    if (k === 'streak') return import('./streak.js').then((m) => m.openStreak(app));
    app.setTab(k);
  }

  // ---------- día completo: rojo que se abre en círculo desde el dedo ----------
  function complete(n, streak) {
    let el = $('hz-done');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hz-done';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Día completo');
      document.body.appendChild(el);
      el.addEventListener('click', () => el.classList.remove('on'));
    }
    el.innerHTML = `<div><b>Día completo</b><span>${n === 1 ? 'Tu hábito, hecho.' : `Los ${n} hábitos, hechos.`}${streak > 0 ? `<br>Racha: ${streak} ${streak === 1 ? 'día' : 'días'}.` : ''}</span><div class="dd">${'<i></i>'.repeat(7)}</div><small>Toca para volver</small></div>`;
    el.style.setProperty('--x', (lastPt ? lastPt.x : innerWidth / 2) + 'px');
    el.style.setProperty('--y', (lastPt ? lastPt.y : innerHeight / 2) + 'px');
    el.classList.remove('on');
    void el.offsetWidth;
    el.classList.add('on');
    buzz([20, 60, 30]);
  }

  function render(d) {
    if (!built) {
      build();
      built = '1';
      setOpen(!collapsed, true);
    }
    paintWeek();
    const { dl } = paintHead(d);
    paintRows(dl);
    paintTiles(d);
  }

  // Día perfecto: en el diseño nuevo, la pantalla roja sustituye al confeti
  app.onPerfect = (sc) => {
    if (!visible()) return false;
    setTimeout(() => complete(sc.total, app.d.streak), 1600);
    return true;
  };

  return { render };
}

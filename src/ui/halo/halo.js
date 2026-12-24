// Diseño Halo, el único de la app, en noche o papel. Pinta las pantallas; guardar y editar
// usan las funciones de src/ui/views.
// Maqueta: docs/app/maquetas/halo.html
import { ic } from '../icons.js';
import { openParts, partsOff } from './parts.js';
import { buzz, RM } from '../motion.js';
import { mountHoyH } from './hoyh.js';
import { mountAgendaH } from './agh.js';
import { mountDineroH } from './dnh.js';
import { mountSuenoH } from './slh.js';
import { mountTareasH } from './tkh.js';
import { mountEstudiosH } from './sth.js';
import { mountHabitosH } from './hbh.js';
import { mountEntrenoH } from './enh.js';
import { mountNotasH } from './nth.js';
import { mountPerfilH, mountAjustesH } from './pfh.js';
import { haloMode, setHaloMode } from './mode.js';
import { mountOrbDock } from './orbdock.js';
import { mountSwipe, enter } from './swipe.js';

export { haloMode, setHaloMode };

// Cinco ámbitos. Dentro de cada uno, sus pantallas hacen de título arriba (y se pasa de una a otra deslizando).
// Perfil no sale ahí: se entra por tu inicial, en Hoy.
const BAR = [
  ['Hoy', 'lime', '<path d="M4.5 10.5L12 4.5l7.5 6V19a1 1 0 01-1 1H15v-5.5H9V20H5.5a1 1 0 01-1-1z"/>', [['hoy', 'Hoy'], ['habitos', 'Hábitos'], ['tareas', 'Tareas'], ['perfil', 'Perfil']]],
  ['Agenda', 'fire', '<rect x="4.5" y="5" width="15" height="15" rx="4"/><path d="M9 3.5v3M15 3.5v3M4.5 10h15"/>', [['agenda', 'Agenda']]],
  ['Cuerpo', 'ice', '<path d="M12 19.5S4.5 15 4.5 9.6A4.1 4.1 0 0112 7.3a4.1 4.1 0 017.5 2.3c0 5.4-7.5 9.9-7.5 9.9z"/>', [['sueno', 'Sueño'], ['entreno', 'Entreno']]],
  ['Mente', 'plum', '<path d="M4 6.2c2.6-1 5.4-.9 8 .8 2.6-1.7 5.4-1.8 8-.8v12c-2.6-1-5.4-.9-8 .8-2.6-1.7-5.4-1.8-8-.8z"/><path d="M12 7v12"/>', [['atpl', 'Estudios'], ['notas', 'Notas']]],
  ['Dinero', 'mint', '<rect x="4" y="6" width="16" height="13" rx="3.5"/><path d="M15 12.5h5M4 9.5h12"/>', [['dinero', 'Dinero']]],
];

// Si de un ámbito solo usas una pantalla, el botón lleva su nombre y su dibujo: «Sueño» se entiende, «Cuerpo» hay que adivinarlo.
const SOLO = { sueno: 'moon', entreno: 'dumbbell', atpl: 'book', notas: 'journal' };

export function initHalo(app) {
  // restos de cuando se podía elegir diseño
  for (const k of ['datum-diseno-nuevo', 'datum-fondo']) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* modo privado */
    }
  }
  setHaloMode(haloMode());
  const nav = bar(app);
  const h = mountHoyH(app);
  const v = app.views.hoy;
  const base = v.render.bind(v);
  v.render = (d) => {
    base(d);
    try {
      h.render();
    } catch (e) {
      console.warn('halo hoy', e);
    }
  };
  h.render();
  // Estas sustituyen a las de siempre; guardar y editar usan sus mismas funciones
  swap(app, 'agenda', mountAgendaH);
  swap(app, 'dinero', mountDineroH);
  swap(app, 'sueno', mountSuenoH);
  swap(app, 'tareas', mountTareasH);
  swap(app, 'atpl', mountEstudiosH);
  swap(app, 'habitos', mountHabitosH);
  swap(app, 'entreno', mountEntrenoH);
  swap(app, 'notas', mountNotasH);
  swap(app, 'perfil', mountPerfilH);
  swap(app, 'ajustes', mountAjustesH);
  pcCols();
  nav.tabs();
  mountOrbDock(app, document.getElementById('hbar'), nav.sync, h.orb, document.querySelector('#hoyh [data-orb]'));
}

/** Vista de ordenador: reparte cada pantalla en dos columnas (pc.css). En el móvil se leen seguidas, igual que siempre. */
function pcCols() {
  const cols = (sel, stop, end) => {
    const root = document.querySelector(sel);
    const kids = [...root.children].filter((x) => !x.matches('.ax-top, .hx-top, .sd-cs, [data-none]'));
    const at = kids.findIndex((x) => x.matches(stop));
    const to = end ? kids.findIndex((x) => x.matches(end)) : kids.length;
    if (at < 1) return;
    const put = (c, l) => {
      const d = document.createElement('div');
      d.className = c;
      l[0].before(d);
      d.append(...l);
    };
    root.classList.add('pc-2');
    put('pc-a', kids.slice(0, at));
    put('pc-b', kids.slice(at, to));
    if (to < kids.length) put('pc-all', kids.slice(to));
  };
  cols('#hoyh', '.hx-sec');
  cols('#hbh', '[data-past]', '.bh-sec');
  cols('#tkh', '[data-list]');
  cols('#slh', '[data-wh]');
  cols('#enh', '[data-tb]');
  cols('#sth [data-main]', '[data-week]');
  cols('#pfh', '.pq-g');
}

function swap(app, tab, mount) {
  const x = mount(app);
  const v = app.views[tab];
  v.render = () => {
    try {
      x.render();
    } catch (e) {
      console.warn('halo ' + tab, e);
    }
  };
  v.onShow = () => x.show();
  v.render();
  if (app.tab === tab) x.show();
}

function bar(app) {
  const tb = document.getElementById('tabbar');
  const face = (i) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">${BAR[i][2]}</svg><span>${BAR[i][0]}</span>`;
  const nav = document.createElement('nav');
  nav.id = 'hbar';
  nav.setAttribute('aria-label', 'Ámbitos');
  nav.innerHTML =
    '<i class="blob" aria-hidden="true"></i>' +
    BAR.map((_, i) => `<button data-g="${i}">${face(i)}</button>`).join('');
  // en ordenador, un menú a la izquierda con todas las pantallas a la vista (pc.css)
  const pc = document.createElement('nav');
  pc.id = 'pcnav';
  pc.setAttribute('aria-label', 'Menú');
  pc.innerHTML =
    '<div class="lg"><img src="./icons/konsta-icon-192.png" alt="">Konsta</div><button class="ap" data-entry>Apuntar</button>' +
    BAR.map(([n, c, , l], i) => `${l.length > 1 && i ? `<span class="g">${n}</span>` : i === 1 || i === 4 ? '<span class="g"></span>' : ''}${l.map(([t, name]) => `<button class="${c}" data-tab="${t}"><i></i>${name}</button>`).join('')}`).join('') +
    '<button class="more" data-parts>＋ Añadir más</button><span class="sp"></span><button class="sand" data-tab="ajustes"><i></i>Ajustes</button>';
  document.body.append(pc, nav);
  const blob = nav.querySelector('.blob');
  // las partes que apagas en Ajustes las esconde la barra de siempre: aquí se copia
  const off = (t) => !!tb?.querySelector(`button[data-tab="${t}"]`)?.hidden;
  const open = (g) => BAR[g][3].filter(([t]) => !off(t));
  const now = () => (app.tab === 'ajustes' ? 'perfil' : app.tab);
  /** Pestañas de arriba: cada pantalla lleva las suyas en su cabecera, en el sitio del título. */
  const mates = (t) => {
    const g = BAR.findIndex((b) => b[3].some(([x]) => x === t));
    return g < 0 || t === 'perfil' ? [] : open(g).filter(([x]) => x !== 'perfil');
  };
  function tabs() {
    for (const [, , , l] of BAR)
      for (const [t] of l) {
        const top = document.querySelector(`#view-${t} :is(.ax-top, .hx-top):not(.sd-back)`);
        if (!top || t === 'perfil') continue;
        let el = top.querySelector('.htabs');
        if (!el) {
          el = document.createElement('nav');
          el.className = 'htabs';
          el.setAttribute('aria-label', 'Pantallas de este ámbito');
          top.prepend(el);
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            const b = e.target.closest('button[data-tab]');
            if (b) go(b.dataset.tab);
          });
          mountSwipe(document.getElementById('view-' + t), {
            next: (d) => {
              const m = mates(t);
              return m[m.findIndex(([x]) => x === t) + d]?.[0];
            },
            go: (x, dir) => {
              app.setTab(x);
              enter(document.getElementById('view-' + x), dir);
            },
          });
        }
        const m = mates(t);
        top.classList.toggle('tabs', m.length > 1);
        const html = m.map(([x, name]) => `<button data-tab="${x}"${x === t ? ' class="on" aria-current="page"' : ''}>${name}</button>`).join('');
        if (el.dataset.k !== html) el.innerHTML = el.dataset.k = html;
      }
  }
  const sync = () => {
    pc.querySelectorAll('[data-tab]').forEach((b) => {
      const on = b.dataset.tab === app.tab;
      b.hidden = off(b.dataset.tab) && b.dataset.tab !== 'ajustes';
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    const cur = BAR.findIndex((b) => b[3].some(([t]) => t === now()));
    pc.querySelector('[data-parts]').hidden = !partsOff(app.state).length;
    let k = -1;
    let n = 0;
    nav.querySelectorAll('button').forEach((b, i) => {
      const l = open(i);
      b.hidden = !l.length;
      const one = l.length === 1 && SOLO[l[0][0]] ? l[0] : null;
      const key = one ? one[0] : '';
      if ((b.dataset.solo || '') !== key) {
        b.dataset.solo = key;
        b.innerHTML = one ? `${ic(SOLO[key])}<span>${one[1]}</span>` : face(i);
      }
      b.classList.toggle('on', i === cur);
      if (i === cur) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
      if (i === cur) k = n;
      if (!b.hidden) n++;
    });
    if (k >= 0) {
      blob.className = `blob ${BAR[cur][1]}`;
      blob.style.setProperty('--k', k);
    } else blob.className = 'blob off';
    tabs();
  };
  sync();
  if (tb) new MutationObserver(sync).observe(tb, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  const go = (t) => {
    buzz(5);
    if (t !== app.tab) app.setTab(t);
    else document.getElementById('view-' + t)?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  pc.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.tab) go(b.dataset.tab);
    else if (b?.dataset.parts !== undefined) openParts(app);
    else if (b) app.views.hoy.entry();
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-g]');
    if (b) go(open(+b.dataset.g)[0][0]);
  });
  return { tabs, sync };
}

// Diseño Halo (en pruebas): se elige en Ajustes → La app → Diseño. Solo cambia cómo se ve:
// todo lo que marcas usa las mismas funciones de siempre, así que los datos son los mismos.
// Maqueta: docs/app/maquetas/halo.html
import { isHalo, buzz } from '../motion.js';
import { mountHoyH } from './hoyh.js';
import { mountAgendaH } from './agh.js';
import { mountDineroH } from './dnh.js';
import { mountSuenoH } from './slh.js';
import { mountTareasH } from './tkh.js';
import { haloMode, setHaloMode } from './mode.js';

export { haloMode, setHaloMode };

const BAR = [
  ['hoy', 'Hoy', 'lime', '<path d="M4.5 10.5L12 4.5l7.5 6V19a1 1 0 01-1 1H15v-5.5H9V20H5.5a1 1 0 01-1-1z"/>'],
  ['agenda', 'Agenda', 'fire', '<rect x="4.5" y="5" width="15" height="15" rx="4"/><path d="M9 3.5v3M15 3.5v3M4.5 10h15"/>'],
  ['dinero', 'Dinero', 'mint', '<rect x="4" y="6" width="16" height="13" rx="3.5"/><path d="M15 12.5h5M4 9.5h12"/>'],
  ['sueno', 'Sueño', 'ice', '<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>'],
];

export async function initHalo(app) {
  if (!isHalo()) return false;
  await import('./fonts.js');
  setHaloMode(haloMode());
  document.body.classList.add('halo');
  bar(app);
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
  return true;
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
  const nav = document.createElement('nav');
  nav.id = 'hbar';
  nav.setAttribute('aria-label', 'Apartados');
  nav.innerHTML =
    '<i class="blob" aria-hidden="true"></i>' +
    BAR.map(([t, n, k, d]) => `<button data-tab="${t}" data-k="${k}" aria-label="${n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">${d}</svg></button>`).join('');
  document.body.appendChild(nav);
  const blob = nav.querySelector('.blob');
  const sync = () => {
    const bs = [...nav.querySelectorAll('button')];
    bs.forEach((b) => {
      b.hidden = !!tb?.querySelector(`button[data-tab="${b.dataset.tab}"]`)?.hidden;
      b.classList.toggle('on', b.dataset.tab === app.tab);
    });
    const vis = bs.filter((b) => !b.hidden);
    const k = vis.findIndex((b) => b.dataset.tab === app.tab);
    blob.classList.toggle('off', k < 0);
    if (k >= 0) {
      const c = vis[k].dataset.k;
      blob.className = `blob ${c}`;
      blob.style.transform = `translateX(${k * 64}px)`;
    }
  };
  sync();
  if (tb) new MutationObserver(sync).observe(tb, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    buzz(5);
    if (b.dataset.tab !== app.tab) app.setTab(b.dataset.tab);
    else document.getElementById('view-' + b.dataset.tab)?.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

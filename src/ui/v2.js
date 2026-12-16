// «Diseño nuevo» (en pruebas): se enciende en Perfil → La app. Solo cambia cómo se ve y se mueve,
// nunca los datos. Cada pieza sale de la maqueta «botones de cristal» (guía: docs/app/diseno-movimiento.md).
import { isV2, setV2, liquid, scrub, buzz } from './motion.js';

export function initV2(app) {
  // Enlace directo: …/mi-vida/?diseno=nuevo lo enciende y ?diseno=antiguo lo apaga
  const q = new URLSearchParams(location.search);
  if (q.has('diseno')) {
    setV2(q.get('diseno') !== 'antiguo');
    q.delete('diseno');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  }
  if (!isV2()) return;
  document.body.classList.add('v2');
  dock(app);
  tabbarLens(app);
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
  const lens = liquid(el, () => (getComputedStyle(bar).flexDirection.startsWith('column') ? 'y' : 'x'));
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
  const lens = liquid(el, 'x');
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
        $('fab')?.click();
      } else if (b.dataset.tab !== app.tab) {
        buzz(6);
        app.setTab(b.dataset.tab);
      }
      ch.follow();
    },
    cancel: ch.follow,
  });
}

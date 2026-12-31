// Bienvenida guiada: primero la pantalla de inicio (con dibujos), luego los avisos. Después siguen elegir
// hábitos (onboarding.js) y el tutorial (tour.js), que salen solos. Maqueta: docs/app/maquetas/bienvenida.
import { showOverlay, hideOverlay, esc } from './dom.js';
import { mountOrb } from './halo/orb.js';
import { buzz } from './motion.js';
import { isIOS, installed, inApp, installPrompt } from './install.js';
import { canAskNotify, quickNotify } from './notify.js';

const KEY = 'datum-bienvenida'; // solo en este aparato: 'abrir' = ya la añadió; 'avisos' = ya se le preguntó
const seen = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
const remember = (k) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...seen(), [k]: true }));
  } catch {
    /* se volverá a enseñar */
  }
};

const S = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const SHARE = S('<path d="M12 15V3.5M8 7.2l4-3.9 4 3.9"/><path d="M7.5 10.5H6A1.5 1.5 0 004.5 12v7A1.5 1.5 0 006 20.5h12a1.5 1.5 0 001.5-1.5v-7a1.5 1.5 0 00-1.5-1.5h-1.5"/>');
const PLUS = S('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>');
const DOTS = S('<path d="M6 12v.01M12 12v.01M18 12v.01" stroke-width="3"/>');
const DOTSV = S('<path d="M12 6v.01M12 12v.01M12 18v.01" stroke-width="3"/>');
const BACK = S('<path d="M15 5l-7 7 7 7"/>');
const FWD = S('<path d="M9 5l7 7-7 7"/>');
const TABS = S('<rect x="4" y="8" width="12" height="12" rx="3"/><path d="M9 4h8a3 3 0 013 3v8"/>');
const BOOK = S('<path d="M12 6.5C10 5 7 5 4 5.5v13c3-.5 6-.5 8 1 2-1.5 5-1.5 8-1v-13c-3-.5-6-.5-8 1zM12 6.5v13"/>');
const COMPASS = S('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>');
const ICON = './icons/konsta-icon-192.png';

/** Qué navegador es: cada uno tiene el botón en un sitio. */
export function browserKind(ua = navigator.userAgent, ios = isIOS(), other = inApp()) {
  if (!ios) return /Android/i.test(ua) ? 'android' : '';
  if (other) return 'otra'; // dentro de Instagram, TikTok…: desde ahí no se puede
  if (!/iPhone|iPod/.test(ua)) return 'ipad';
  if (/CriOS|FxiOS|EdgiOS/.test(ua)) return 'chrome';
  return +(ua.match(/Version\/(\d+)/)?.[1] || 0) >= 26 ? 'safari26' : 'safari';
}

const URLBAR = 'konsta-app.pages.dev';
const page = (top = 70) => `<div class="wl-g" style="top:${top}px;right:120px"></div><div class="wl-g" style="top:${top + 26}px;right:60px"></div><div class="wl-g" style="top:${top + 52}px;right:90px"></div>`;
const blank = (n) => '<div class="wl-row"><i></i><span class="wl-g2"></span></div>'.repeat(n);
const hit = (icon, text) => `<div class="wl-row hit">${icon}<span>${text}</span></div>`;
const bar26 = (on) => `<div class="wl-bar"><span class="r">${BACK}</span><span class="url">${URLBAR}</span><span class="r ${on ? 'hit' : ''}">${DOTS}</span></div>`;
const topbar = (icon) => `<div class="wl-bar up"><span class="url">${URLBAR}</span><span class="r hit">${icon}</span></div>`;
const list = (more) => ['Elige «Añadir a pantalla de inicio»', more, 'low', `${page()}<div class="wl-sheet"><div class="wl-apps"><i></i><i></i><i></i><i></i></div><div class="wl-list">${blank(2)}${hit(PLUS, 'Añadir a pantalla de inicio')}${blank(2)}</div></div>`];
const add = (word = 'Añadir') => [`Toca «${word}»`, 'Arriba a la derecha. No cambies nada más.', 'top', `<div class="wl-dlg"><div class="h"><span>Cancelar</span><b>Añadir a inicio</b><span class="hit">${word}</span></div><div class="k"><img src="${ICON}" alt=""><span>Konsta<small>${URLBAR}</small></span></div></div>`];

/** Los pasos con dibujo de cada navegador: [título, ayuda, qué parte del móvil se ve, dibujo]. */
export const STEPS = {
  safari26: [
    ['Toca los tres puntos', 'Abajo a la derecha, en Safari.', 'low', page() + bar26(true)],
    ['Toca «Compartir»', 'Sale al tocar los tres puntos.', 'low', `${page()}<div class="wl-pop">${hit(SHARE, 'Compartir')}${blank(3)}</div>${bar26(false)}`],
    list('Si no lo ves, toca «Ver más» y baja por la lista.'),
    add(),
  ],
  safari: [
    ['Toca «Compartir»', 'Abajo, en el centro.', 'low', `${page()}<div class="wl-oldurl">${URLBAR}</div><div class="wl-bar old"><span>${BACK}</span><span>${FWD}</span><span class="hit">${SHARE}</span><span>${BOOK}</span><span>${TABS}</span></div>`],
    list('Baja un poco por la lista.'),
    add(),
  ],
  ipad: [['Toca «Compartir»', 'Arriba a la derecha.', 'top', topbar(SHARE) + page(120)], list('Si no lo ves, baja por la lista.'), add()],
  chrome: [['Toca «Compartir»', 'Arriba a la derecha, junto a la dirección.', 'top', topbar(SHARE) + page(120)], list('Si no lo ves, baja por la lista.'), add()],
  otra: [['Ábreme en Safari', 'Desde esta app no se puede. Busca «Abrir en el navegador» en su menú, o copia mi dirección y pégala en Safari.', 'top', `${topbar(DOTS)}<div class="wl-pop up">${blank(1)}${hit(COMPASS, 'Abrir en el navegador')}${blank(1)}</div>`]],
  android: [
    ['Toca los tres puntos', 'Arriba a la derecha.', 'top', topbar(DOTSV) + page(120)],
    ['Elige «Añadir a pantalla de inicio»', 'En algunos móviles pone «Instalar aplicación».', 'top', `${topbar(DOTSV)}<div class="wl-pop up">${blank(3)}${hit(PLUS, 'Añadir a inicio')}${blank(1)}</div>`],
  ],
};

/**
 * Enseña a ponerla en la pantalla de inicio. `again`: abierta desde Ajustes (se puede cerrar y no guarda nada).
 * `onSkip` se llama si prefiere seguir aquí.
 */
export function showInstall({ again = false, confirmed = false, onSkip = () => {} } = {}) {
  const kind = browserKind();
  const steps = STEPS[kind];
  if (!steps) return false;
  const o = showOverlay('<div class="wl" data-step="0"><div class="wl-sky" aria-hidden="true"><div class="wl-orb" data-orb></div></div><div class="wl-in" data-in></div></div>', null, 'onboarding');
  const w = o.querySelector('.wl');
  const box = o.querySelector('[data-in]');
  const orbEl = o.querySelector('[data-orb]');
  const orb = mountOrb(orbEl, { poke: () => buzz(8) });
  if (orbEl.querySelector('canvas')) orbEl.classList.add('gl');
  orb.set({ score: 84, colors: ['#7b6bff', '#ff5fd0', '#ff8a3d'], sparks: [] });
  const last = steps.length + 1; // «ábreme desde mi icono»
  let n = !again && seen().abrir ? last : 0;
  const stay = again ? 'Cerrar' : 'Seguir en el navegador';

  const paint = () => {
    w.dataset.step = n === 0 ? '0' : n === last ? 'abrir' : 'p';
    const back = `<header><button type="button" class="wl-back" data-back aria-label="Volver">${BACK}</button></header>`;
    if (n === 0)
      box.innerHTML = `<header><span class="gt-logo">Konsta<i aria-hidden="true"></i></span></header><div class="wl-sp"></div>${confirmed ? '<p class="wl-ok">Correo confirmado.</p>' : ''}<h1>${again ? 'Ponme' : 'Lo primero: ponme'} en tu pantalla de inicio</h1><p>Así puedo avisarte y tienes todo en un solo sitio. Es menos de un minuto y te lo enseño con dibujos.</p><button type="button" class="wl-go" data-next>${installPrompt() ? 'Instalar' : 'Enséñame'}</button><button type="button" class="wl-alt" data-skip>${again ? 'Cerrar' : 'Ahora no'}</button>`;
    else if (n < last) {
      const [h, p, where, art] = steps[n - 1];
      const end = n === steps.length;
      box.innerHTML = `${back}<h2>${h}</h2><p>${steps.length > 1 ? `${n} de ${steps.length}. ` : ''}${p}</p><div class="wl-draw ${where}"><div class="wl-ip" role="img" aria-label="Dibujo del móvil con el sitio marcado">${art}</div></div>${kind === 'otra' ? `<button type="button" class="wl-go" data-copy>Copiar mi dirección</button><button type="button" class="wl-alt" data-skip>${stay}</button>` : `<button type="button" class="wl-go" data-next>${end ? 'La he añadido' : 'Ya está, sigue'}</button>`}`;
    } else
      box.innerHTML = `${back}<h2>Ahora ábreme desde mi icono</h2><p>Sal del navegador y búscame en tu pantalla. Entra con el mismo correo y la misma contraseña: lo tuyo ya está ahí.</p><div class="wl-draw top"><div class="wl-ip" role="img" aria-label="Dibujo de la pantalla de inicio con el icono de Konsta"><div class="wl-home">${'<i></i>'.repeat(5)}<span class="kon"><img src="${ICON}" alt=""><small>Konsta</small></span>${'<i></i>'.repeat(6)}</div></div></div><button type="button" class="wl-alt" data-skip>${stay}</button>`;
    if (n === last) {
      // el orbe vuela hasta el icono y se queda dentro
      const r = box.querySelector('.kon').getBoundingClientRect();
      const f = w.getBoundingClientRect();
      w.style.setProperty('--ix', `${r.left - f.left + r.width / 2 - f.width / 2}px`);
      w.style.setProperty('--iy', `${r.top - f.top + r.height / 2 - 180}px`);
    }
    w.scrollTop = 0;
  };
  o.onsubmit = null;
  o.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b || !w.isConnected) return;
    buzz(6);
    const d = b.dataset;
    if (d.skip !== undefined) {
      hideOverlay();
      return void setTimeout(onSkip, 320);
    }
    if (d.copy !== undefined) {
      const url = location.origin + location.pathname;
      try {
        await navigator.clipboard.writeText(url);
        b.textContent = 'Copiada. Pégala en Safari';
      } catch {
        b.textContent = esc(url.replace(/^https?:\/\/|\/$/g, ''));
      }
      return;
    }
    if (d.next !== undefined) {
      const native = n === 0 && installPrompt();
      if (native) {
        native.prompt();
        if ((await native.userChoice)?.outcome !== 'accepted') return;
        n = last;
      } else n++;
    } else if (d.back !== undefined) n = n === last && !again && seen().abrir ? 0 : n - 1;
    if (n === last && !again) remember('abrir');
    paint();
  };
  paint();
  return true;
}

/** «¿Te aviso?», con lo que llega cada día. Llama a `done` al acabar, diga lo que diga. */
export function showNotifyAsk(app, done) {
  remember('avisos');
  const row = ([t, x]) => `<div class="wl-not"><img src="${ICON}" alt=""><span><b>${t}</b><small>${x}</small></span></div>`;
  const o = showOverlay(
    `<div class="wl" data-step="avisos"><div class="wl-sky" aria-hidden="true"><div class="wl-orb" data-orb></div></div><div class="wl-in"><div class="wl-nots" aria-hidden="true">${[['Tu día, 7:00', 'Clase a las 9 y dos hábitos.'], ['Racha en peligro, 20:30', 'Solo si hoy te falta algo para mantenerla.'], ['Mañana, 22:00', 'Lo que te espera al levantarte.']].map(row).join('')}</div><div class="wl-sp"></div><h2>¿Te aviso?</h2><p data-msg role="status">También antes de tus eventos y de tu hora de dormir. Lo cambias cuando quieras en Ajustes.</p><button type="button" class="wl-go" data-yes>Sí, avísame</button><button type="button" class="wl-alt" data-no>Ahora no</button></div></div>`,
    null,
    'onboarding',
  );
  const orbEl = o.querySelector('[data-orb]');
  const orb = mountOrb(orbEl, { poke: () => buzz(8) });
  if (orbEl.querySelector('canvas')) orbEl.classList.add('gl');
  orb.set({ score: 70, colors: ['#7b6bff', '#ff5fd0', '#ff8a3d'], sparks: [] });
  const end = () => {
    hideOverlay();
    setTimeout(done, 320);
  };
  o.onsubmit = null;
  o.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !o.querySelector('[data-yes], [data-ok]')) return;
    buzz(6);
    if (b.dataset.yes === undefined) return end();
    b.disabled = true;
    b.textContent = 'Un momento…';
    try {
      await quickNotify(app);
      end();
    } catch (err) {
      o.querySelector('[data-msg]').textContent = err.message;
      o.querySelector('[data-no]').remove();
      b.disabled = false;
      b.textContent = 'Seguir';
      delete b.dataset.yes;
      b.dataset.ok = '';
    }
  };
}

/** Toda la entrada, en orden: pantalla de inicio → avisos → `next` (elegir hábitos). */
export function startWelcome(app, next, { confirmed = false } = {}) {
  const then = () => (canAskNotify(app) && !seen().avisos ? showNotifyAsk(app, next) : next());
  if (installed() || !showInstall({ confirmed, onSkip: then })) then();
}

/** Hizo la bienvenida en el navegador y ahora abre desde el icono: aquí sí se le puede preguntar por los avisos. */
export const wantsNotifyAsk = (app) => installed() && !!app.state.settings.guided && !seen().avisos && canAskNotify(app);

// Tutorial por apartado: la primera vez que entras en cada pestaña, unos pasos cortos
// iluminan lo importante. Se puede saltar, apagar del todo y volver a ver desde Ajustes.
import { ic } from './icons.js';
import { sheetOpen, overlayOpen, closeSheet } from './dom.js';
import { activeParts } from '../state/dayscore.js';

const UPS = { habitos: 'marcar hábitos', sueno: 'dormir bien', foco: 'estudiar', entreno: 'entrenar' };
/** Qué hace subir la nota, solo con las partes que usa esta persona. */
export function noteTip(state) {
  const on = activeParts(state).map((p) => p.key);
  const v = Object.keys(UPS).filter((k) => on.includes(k)).map((k) => UPS[k]);
  return `De 0 a 100. Sube al ${v.length > 1 ? `${v.slice(0, -1).join(', ')} y ${v.at(-1)}` : v[0] || UPS.habitos}.`;
}

/** Pasos de cada apartado. `sel` puede ser una lista: se usa el primero que se vea. */
export const TOURS = {
  hoy: {
    name: 'Hoy',
    steps: [
      { sel: ['#hoyh .hx-orb'], ic: 'sparkle', title: 'Tu nota del día', text: noteTip, round: true },
      { sel: ['#hoyh [data-plus]'], ic: 'pencil', title: 'Apunta desde aquí', text: 'Un hábito, un gasto, un evento… Y mira cómo cambia tu nota.' },
      { sel: ['#view-hoy .htabs', '#hbar'], ic: 'repeat', title: 'Cambia de pantalla', text: 'Toca un nombre o <b>desliza</b> el dedo hacia los lados.' },
      { sel: ['#hoyh .hx-add'], ic: 'sparkle', title: 'Añade más ámbitos', text: 'Tareas, Estudios, Entreno, Sueño o Dinero. Empiezas con lo justo y enciendes lo que quieras.', next: 'Enséñamelos' },
      { sel: ['#sheet .pts'], when: ['#hoyh .hx-add'], open: (app) => import('./halo/parts.js').then((m) => m.openParts(app)), ic: 'sparkle', title: 'Enciende el que quieras', text: 'Tócalo y aparece en tu menú. Si lo apagas en Ajustes, tus datos no se borran.', high: true },
    ],
  },
  habitos: {
    name: 'Hábitos',
    steps: [
      { sel: ['#hbh [data-list]'], ic: 'checkCircle', title: 'Tus hábitos', text: 'Toca el dibujo para marcarlo y el nombre para ver cómo vas.' },
      { sel: ['#hbh [data-new]'], ic: 'pencil', title: 'Crea los tuyos', text: 'De cada día, de cada semana o con una cantidad: 20 páginas, 2 litros…' },
    ],
  },
  agenda: {
    name: 'Agenda',
    steps: [
      { sel: ['#agh .ax-seg'], ic: 'calendar', title: 'Día, semana o mes', text: 'Mira tu tiempo de cerca o de lejos.' },
      { sel: ['#agh [data-add]'], ic: 'pencil', title: 'Añade un evento', text: 'Aquí, o tocando un hueco libre del día.' },
    ],
  },
  tareas: {
    name: 'Tareas',
    steps: [{ sel: ['#tkh .tz-add'], ic: 'list', title: 'Apunta y te busco un hueco', text: 'Escribe la tarea y cuánto dura. Te propongo huecos libres de tu agenda y tú eliges.' }],
  },
  notas: {
    name: 'Notas',
    steps: [{ sel: ['#nth .ax-top [data-new]'], ic: 'journal', title: 'Tus notas', text: 'Ideas, listas, regalos… Se guardan solas.' }],
  },
  entreno: {
    name: 'Entreno',
    steps: [{ sel: ['#enh .eh-sp'], ic: 'dumbbell', title: 'Registra una sesión', text: 'Toca tu deporte. En Gimnasio apuntas series y ves lo que hiciste la última vez.' }],
  },
  sueno: {
    name: 'Sueño',
    steps: [
      { sel: ['#slh .mo-moon'], ic: 'moon', title: 'Tu noche', text: 'La luna se llena con las horas que duermes. Tócala para apuntarlas.' },
      { sel: ['#slh .mo-ends'], ic: 'clock', title: 'Tu despertar', text: 'Dime a qué hora te levantas y te digo a qué hora acostarte.' },
    ],
  },
  atpl: {
    name: 'Estudios',
    steps: [{ sel: ['#sth .bo-sh', '#sth [data-quick]'], ic: 'book', title: 'Tu estantería', text: 'Cada asignatura es un libro. Elige uno y dale a estudiar: el tiempo se apunta solo.' }],
  },
  dinero: {
    name: 'Dinero',
    steps: [
      { sel: ['#dnh [data-plus]'], ic: 'euro', title: 'Apunta un gasto', text: 'Escribe cuánto, elige en qué y guarda.' },
      { sel: ['#dnh .ax-seg'], ic: 'piggy', title: 'Todo en su sitio', text: 'El mes, tus cuentas, tus huchas y lo que pagas siempre.' },
    ],
  },
  perfil: {
    name: 'Perfil',
    steps: [{ sel: ['#pfh [data-weekly]'], ic: 'trend', title: 'Tu semana', text: 'Un resumen de lo que has hecho, día a día.' }],
  },
  ajustes: {
    name: 'Ajustes',
    steps: [{ sel: ['#ajh [data-tours]'], ic: 'gear', title: 'Ajustes', text: 'Tu cuenta, avisos, copias y qué partes usas. Desde aquí puedes volver a ver estas ayudas.' }],
  },
};

let active = null;

const visible = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
};
const find = (sel) => sel.map((s) => document.querySelector(s)).find(visible) || null;

/** ¿Toca enseñar el tutorial de este apartado? */
export function wantsTour(state, tab) {
  const s = state.settings || {};
  return !!TOURS[tab] && s.onboarded && !s.toursOff && !s.tours?.[tab];
}

/** Lo intenta cuando entras en un apartado (espera a que no haya ventanas abiertas). */
export function maybeTour(app, tab = app.tab) {
  if (!wantsTour(app.state, tab) || active) return;
  setTimeout(() => {
    if (app.tab !== tab || active || !wantsTour(app.state, tab)) return;
    if (sheetOpen() || overlayOpen()) {
      addEventListener('sheet:closed', () => maybeTour(app, tab), { once: true });
      return;
    }
    startTour(app, tab);
  }, 600);
}

const markSeen = (app, tab, off = false) =>
  app.act(
    (s) => {
      s.settings.tours = { ...(s.settings.tours || {}), [tab]: true };
      if (off) s.settings.toursOff = true;
    },
    { undoable: false, silent: true },
  );

/** Enseña el tutorial de un apartado ahora mismo. */
export function startTour(app, tab) {
  const t = TOURS[tab];
  if (!t) return;
  endTour();
  const steps = t.steps.filter((s) => find(s.when || s.sel));
  if (!steps.length) steps.push({ sel: [], title: `${t.name}`, text: t.steps[0].text });
  let i = 0;
  const wrap = document.createElement('div');
  wrap.className = 'tour';
  wrap.innerHTML = '<div class="tour-spot"></div><div class="tour-tip" role="dialog" aria-live="polite"></div>';
  document.body.appendChild(wrap);
  const spot = wrap.querySelector('.tour-spot');
  const tip = wrap.querySelector('.tour-tip');

  const place = () => {
    const s = steps[i];
    const el = find(s.sel);
    const pad = 8;
    if (el) {
      const r = el.getBoundingClientRect();
      const top = Math.max(4, r.top - pad);
      const h = Math.min(r.height + pad * 2, innerHeight * 0.55);
      Object.assign(spot.style, { display: 'block', borderRadius: s.round ? '50%' : '', left: `${Math.max(4, r.left - pad)}px`, top: `${top}px`, width: `${Math.min(innerWidth - 8, r.width + pad * 2)}px`, height: `${h}px` });
      const below = top + h + 12;
      const tipH = tip.offsetHeight || 180;
      if (s.high) Object.assign(tip.style, { top: 'calc(env(safe-area-inset-top) + 12px)', bottom: 'auto' });
      else if (below + tipH < innerHeight - 8) Object.assign(tip.style, { top: `${below}px`, bottom: 'auto' });
      else if (top - tipH - 12 > 8) Object.assign(tip.style, { top: `${top - tipH - 12}px`, bottom: 'auto' });
      else Object.assign(tip.style, { top: 'auto', bottom: '16px' });
      wrap.classList.remove('center');
    } else {
      spot.style.display = 'none';
      Object.assign(tip.style, { top: '50%', bottom: 'auto' });
      wrap.classList.add('center');
    }
  };

  const show = async () => {
    const s = steps[i];
    if (s.open) {
      await s.open(app);
      await new Promise((r) => setTimeout(r, 420)); // la hoja termina de subir
      if (!wrap.isConnected) return;
    } else if (sheetOpen()) closeSheet();
    const el = find(s.sel);
    if (!s.open) el?.scrollIntoView({ block: 'center', behavior: 'instant' });
    const last = i === steps.length - 1;
    tip.innerHTML = `<div class="tour-n">${t.name} · ${i + 1} de ${steps.length}</div><b>${ic(s.ic)} ${s.title}</b><p>${typeof s.text === 'function' ? s.text(app.state) : s.text}</p>
      <div class="tour-btns"><button type="button" class="link" data-skip>Saltar</button>${i > 0 ? '<button type="button" class="btn small ghost" data-prev>Atrás</button>' : ''}<button type="button" class="btn small primary" data-next>${last ? 'Entendido' : s.next || 'Siguiente'}</button></div>
      ${i === 0 ? '<button type="button" class="link tour-off" data-off>No enseñar más tutoriales</button>' : ''}`;
    requestAnimationFrame(place);
  };

  const finish = (off = false, skip = false) => {
    if (skip && steps[i]?.open && sheetOpen()) closeSheet(); // con «Entendido» se queda abierta, para elegir ya
    endTour();
    markSeen(app, tab, off);
  };
  wrap.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.next !== undefined) {
      if (i >= steps.length - 1) return finish();
      i++;
      show();
    } else if (b.dataset.prev !== undefined) {
      i = Math.max(0, i - 1);
      show();
    } else if (b.dataset.skip !== undefined) finish(false, true);
    else if (b.dataset.off !== undefined) finish(true);
  });
  const onResize = () => place();
  addEventListener('resize', onResize);
  active = { wrap, onResize };
  show();
}

export function endTour() {
  if (!active) return;
  removeEventListener('resize', active.onResize);
  active.wrap.remove();
  active = null;
}

/** Desde Ajustes: todos los tutoriales vuelven a salir al entrar en cada apartado. */
export function resetTours(app) {
  app.act(
    (s) => {
      s.settings.tours = {};
      s.settings.toursOff = false;
    },
    { undoable: false, silent: true },
  );
}

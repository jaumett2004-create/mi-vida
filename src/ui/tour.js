// Tutorial por apartado: la primera vez que entras en cada pestaña, unos pasos cortos
// iluminan lo importante. Se puede saltar, apagar del todo y volver a ver desde Ajustes.
import { ic } from './icons.js';
import { sheetOpen } from './dom.js';

/** Pasos de cada apartado. `sel` puede ser una lista: se usa el primero que se vea. */
export const TOURS = {
  hoy: {
    name: 'Hoy',
    steps: [
      { sel: ['#hoy-hello'], ic: 'sun', title: 'Tu día de un vistazo', text: 'Esto es <b>Hoy</b>: lo que toca hoy, en un solo sitio. Cada mañana empieza aquí.' },
      { sel: ['#score-card'], ic: 'star', title: 'La nota del día', text: 'Mezcla hábitos, foco, entreno y sueño. Sube sola a medida que haces cosas.' },
      { sel: ['#big3'], ic: 'target', title: 'Tus 3 prioridades', text: 'Las tres cosas que, si las haces, harán que el día haya valido la pena.' },
      { sel: ['#entry'], ic: 'pencil', title: 'Apuntar', text: 'Toca un icono y apunta: un gasto, un hábito, un evento, lo que has estudiado…' },
    ],
  },
  habitos: {
    name: 'Hábitos',
    steps: [
      { sel: ['#hbh [data-list]', '#ch-list'], ic: 'checkCircle', title: 'Tus hábitos', text: 'Toca un hábito para marcarlo como hecho. Cada día cuenta para tu racha.' },
      { sel: ['#hbh [data-new]', '#ch-new'], title: '＋ Crea los tuyos', text: 'Diarios, semanales o con una cantidad (20 páginas, 2 litros…).' },
      { sel: ['#hbh [data-past]', '#hb-past'], ic: 'repeat', title: '¿Se te olvidó ayer?', text: 'Desde aquí puedes marcar lo que hiciste ayer (y hasta 3 días atrás) aunque no lo apuntaras.' },
      { sel: ['#hbh .bh-g', '#hb-seg'], ic: 'calendar', title: 'Semana, mes y año', text: 'Mira tu progreso: el mes por colores (días perfectos, 80 %, 50 %…) y el año entero.' },
    ],
  },
  agenda: {
    name: 'Agenda',
    steps: [
      { sel: ['#view-agenda .seg'], ic: 'calendar', title: 'Tu agenda', text: 'Día, semana o mes. Aquí ves tus citas, entrenos planificados y bloques de estudio.' },
      { sel: ['#view-agenda [data-new]'], title: '＋ Añadir un evento', text: 'Toca aquí, o toca una hora libre directamente en el calendario.' },
    ],
  },
  tareas: {
    name: 'Tareas',
    steps: [
      { sel: ['.tq-new', '#tkh .tz-add'], ic: 'list', title: 'Apunta lo que tengas que hacer', text: 'Escribe la tarea, elige cuánto te va a llevar y pulsa <b>＋</b> o <b>Añadir</b>.' },
      { sel: ['.tq-card', '.tq-how', '#tkh .tz-tk', '#tkh .tz-lead'], ic: 'chat', title: 'Yo busco el hueco, tú decides', text: 'Miro tu agenda y tu horario y te propongo huecos libres. Nada se pone solo: tú eliges cuál.' },
    ],
  },
  notas: {
    name: 'Notas',
    steps: [
      { sel: ['#view-notas [data-new]'], ic: 'journal', title: 'Tus notas', text: 'Ideas, listas, regalos… Toca <b>＋</b> y escribe. Se guarda solo al cerrar.' },
      { sel: ['.nt-search', '.nt-grid', '#nth .nq-l > div', '#view-notas [data-new]'], ic: 'pin', title: 'Fija y busca', text: 'Fija arriba las importantes y, cuando tengas muchas, búscalas por cualquier palabra.' },
    ],
  },
  entreno: {
    name: 'Entreno',
    steps: [
      { sel: ['#enh .eh-wk', '#view-entreno .hero-row'], ic: 'dumbbell', title: 'Tu semana de entreno', text: 'Sesiones, tiempo y calorías de esta semana.' },
      { sel: ['#enh .eh-sp', '#view-entreno .sports'], ic: 'hand', title: 'Registra una sesión', text: 'Toca tu deporte. Con <b>＋</b> añades natación, yoga, bici… con calorías reales. Si llevas reloj, puedes poner sus calorías.' },
      { sel: ['[data-log="gimnasio"]', '#enh .eh-sp', '#view-entreno .sports'], ic: 'dumbbell', title: 'Gimnasio', text: 'Apunta series de kg × repeticiones. Ves lo que hiciste la última vez, marcas cada serie con ✓ y arranca el descanso.' },
      { sel: ['#view-entreno .seg', '#enh .eh-tip'], ic: 'trend', title: 'Historial, récords y plan', text: 'Tus récords salen solos. Deja tus entrenos fijos de cada semana y aparecen en la Agenda.' },
    ],
  },
  sueno: {
    name: 'Sueño',
    steps: [
      { sel: ['.sl-hero', '#slh .nh-moon'], ic: 'moon', title: 'Tu noche', text: 'Apunta a qué hora te acostaste y te levantaste y cómo dormiste. Un minuto por la mañana.' },
      { sel: ['.sl-kpis'], ic: 'scale', title: 'Deuda y regularidad', text: '<b>Deuda</b>: horas que te faltan esta semana. <b>Regularidad</b>: si te acuestas a horas parecidas (importa tanto como dormir mucho).' },
      { sel: ['.sl-chart'], ic: 'trend', title: 'Tus 14 noches', text: 'Cada barra va de cuando te acuestas a cuando te levantas. Morado: objetivo cumplido.' },
      { sel: ['.sl-plan', '#slh .nh-wake'], ic: 'clock', title: 'Tu plan para esta noche', text: 'A qué hora dejar el café, cenar, soltar el móvil y acostarte para dormir lo que necesitas.' },
    ],
  },
  atpl: {
    name: 'Estudios',
    steps: [
      { sel: ['#sth .sd-tools', '#view-atpl .seg'], ic: 'book', title: 'Tus estudios', text: 'Asignaturas, plan, test y tarjetas de repaso, cada cosa en su pestaña.' },
      { sel: ['#sth .sd-tmr', '#view-atpl .hz-hero', '#view-atpl .page-head'], ic: 'clock', title: 'Estudia con pomodoro', text: 'Bloques de foco con descansos. El tiempo se apunta solo y suma a tu nota del día.' },
    ],
  },
  dinero: {
    name: 'Dinero',
    steps: [
      { sel: ['#view-dinero .hero-row', '#view-dinero .hero'], ic: 'euro', title: 'Tu mes', text: 'Lo que has gastado, lo que entra y cuánto te queda.' },
      { sel: ['#view-dinero .seg'], ic: 'ant', title: 'Todo ordenado', text: 'Gastos, presupuesto, huchas, suscripciones y <b>gastos hormiga</b>: el café de cada día, cuánto suma al año.' },
    ],
  },
  perfil: {
    name: 'Perfil',
    steps: [
      { sel: ['#pfh [data-wk]'], ic: 'trend', title: 'Tu semana', text: 'Hábitos, estudio, entrenos, sueño y gasto de esta semana. Toca uno para ir a su apartado.' },
      { sel: ['#pfh [data-more]'], ic: 'wheel', title: 'Rueda e historial', text: 'Una vez al mes puntúas cada área de tu vida, y en Historial ves la nota de tus últimos 30 días.' },
    ],
  },
  ajustes: {
    name: 'Ajustes',
    steps: [{ sel: ['#ajh [data-tours]', '#aj-panel [data-tours]', '#aj-panel'], ic: 'gear', title: 'Ajustes', text: 'Tu cuenta, avisos, copias de seguridad, qué partes de la app usas… y aquí puedes <b>volver a ver estos tutoriales</b> cuando quieras.' }],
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
    if (sheetOpen() || document.querySelector('#overlay.in, .ob')) {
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
  const steps = t.steps.filter((s) => find(s.sel));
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
      Object.assign(spot.style, { display: 'block', left: `${Math.max(4, r.left - pad)}px`, top: `${top}px`, width: `${Math.min(innerWidth - 8, r.width + pad * 2)}px`, height: `${h}px` });
      const below = top + h + 12;
      const tipH = tip.offsetHeight || 180;
      if (below + tipH < innerHeight - 8) Object.assign(tip.style, { top: `${below}px`, bottom: 'auto' });
      else if (top - tipH - 12 > 8) Object.assign(tip.style, { top: `${top - tipH - 12}px`, bottom: 'auto' });
      else Object.assign(tip.style, { top: 'auto', bottom: '16px' });
      wrap.classList.remove('center');
    } else {
      spot.style.display = 'none';
      Object.assign(tip.style, { top: '50%', bottom: 'auto' });
      wrap.classList.add('center');
    }
  };

  const show = () => {
    const s = steps[i];
    const el = find(s.sel);
    el?.scrollIntoView({ block: 'center', behavior: 'instant' });
    const last = i === steps.length - 1;
    tip.innerHTML = `<div class="tour-n">${t.name} · ${i + 1} de ${steps.length}</div><b>${ic(s.ic)} ${s.title}</b><p>${s.text}</p>
      <div class="tour-btns"><button type="button" class="link" data-skip>Saltar</button>${i > 0 ? '<button type="button" class="btn small ghost" data-prev>Atrás</button>' : ''}<button type="button" class="btn small primary" data-next>${last ? '¡Entendido!' : 'Siguiente'}</button></div>
      ${i === 0 ? '<button type="button" class="link tour-off" data-off>No enseñar más tutoriales</button>' : ''}`;
    requestAnimationFrame(place);
  };

  const finish = (off = false) => {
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
    } else if (b.dataset.skip !== undefined) finish();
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

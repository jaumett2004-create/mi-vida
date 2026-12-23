// ✍️ APUNTAR: un solo botón en Hoy para apuntar cualquier cosa.
// Toca → eliges el ámbito (Hábitos, Dinero, Evento, Tarea…) → se abre su ficha de siempre,
// con todas sus opciones (un evento: tipo, título, si es movible…). Sustituye a los 6 botones
// rápidos, al «Registro rápido del día» y al botón del Diario, que había en Hoy por separado.
import { ic, moodIc } from './icons.js';
import * as G from '../state/game.js';
import { uses } from '../state/store.js';
import { healthOk } from '../state/health.js';
import { fmt, openSheet, toast } from './dom.js';
import { sfx } from './fx.js';
import { quickMoney, quickStudy, quickTrain } from './quick.js';
import { openTaskEditor } from './planner.js';
import { openDiary } from './diary.js';
import { openNote } from './views/notas.js';

// Tocar una pastilla de «Hoy llevas» te lleva a su sitio: [pestaña, parte que tiene que estar encendida]
const CHIP_GO = { hab: ['habitos'], money: ['dinero', 'dinero'], study: ['atpl', 'estudios'], train: ['entreno', 'entreno'], sleep: ['sueno', 'sueno'] };

const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);

/** Lo apuntado hoy, en pastillas (para el botón de Hoy). */
export function todayChips(app) {
  const st = app.state, day = app.day, log = st.log[day] || {};
  const hab = G.dailiesOn(st, day); // los hábitos que tocan hoy (como el anillo de antes)
  const done = hab.filter((c) => G.isDone(st, c, day)).length;
  const out = [];
  if (hab.length) out.push(['hab', `${ic('checkCircle')} ${done}/${hab.length}`]);
  if (log.spend !== undefined && log.spend !== null && log.spend !== '') out.push(['money', `${ic('euro')} ${fmt(log.spend, 2)} €`]);
  const studied = (st.atpl?.sessions || []).filter((s) => s.date === day).reduce((a, s) => a + s.minutes, 0);
  if (uses(st, 'estudios') && studied) out.push(['study', `${ic('book')} ${hm(studied)}`]);
  if (uses(st, 'entreno') && st.workouts.some((w) => w.date === day)) out.push(['train', `${ic('dumbbell')} ✓`]);
  if (log.sleep) out.push(['sleep', `${ic('moon')} ${fmt(log.sleep, 1)} h`]);
  if (log.mood) out.push(['mood', moodIc(log.mood)]);
  if (log.water) out.push(['water', `${ic('drop')} ${log.water}`]);
  return out;
}

/** El botón grande de Hoy. */
export function entryButtonHtml(app) {
  const chips = todayChips(app);
  return `<span class="en-orb" aria-hidden="true"><i></i><b>＋</b></span>
    <span class="en-txt"><b>Apuntar</b>${chips.length ? '' : '<small>¿Qué has hecho hoy?</small>'}
      ${chips.length ? `<span class="en-chips">${chips.map(([k, t]) => `<em data-chip="${k}">${t}</em>`).join('')}</span>` : ''}</span>
    <span class="en-go" aria-hidden="true">›</span>`;
}

// Iconos de Hoy (diseño B): todos los ámbitos a la vista, en dos filas (5 + 5)
const ROW = [
  ['habit', ic('checkCircle'), 'Hábito', '#34d399'],
  ['money', ic('euro'), 'Dinero', '#fbbf24', 'dinero'],
  ['event', ic('calendar'), 'Evento', '#60a5fa'],
  ['task', ic('list'), 'Tarea', '#a78bfa', 'tareas'],
  ['study', ic('book'), 'Estudio', '#f472b6', 'estudios'],
  ['train', ic('dumbbell'), 'Entreno', '#fb7185', 'entreno'],
  ['sleep', ic('moon'), 'Sueño', '#818cf8', 'sueno'],
  ['day', ic('cloudSun'), 'Mi día', '#2dd4bf'],
  ['diary', ic('pencil'), 'Diario', '#fb923c'],
  ['note', ic('journal'), 'Nota', '#a3e635', 'notas'],
];
export function entryRowHtml(app) {
  const st = app.state, day = app.day;
  const pend = G.dailiesOn(st, day).filter((c) => !G.isDone(st, c, day)).length;
  const btn = (k, e, name, c, badge = '') => `<button type="button" class="er-btn" data-en="${k}" style="--c:${c}" aria-label="Apuntar: ${name}"><span class="er-ic">${e}${badge ? `<em>${badge}</em>` : ''}</span><small>${name}</small></button>`;
  return ROW.filter((r) => !r[4] || uses(st, r[4]))
    .map(([k, e, name, c]) => btn(k, e, name, c, k === 'habit' && pend ? pend : ''))
    .join('');
}

/**
 * ¿Han tocado una pastilla? Lleva a su pestaña (o al registro del día si no tiene).
 * Devuelve true si se encargó del toque (así no se abre el menú).
 */
export function chipTap(app, e, dayLog) {
  const k = e.target.closest?.('[data-chip]')?.dataset.chip;
  if (!k) return false;
  const [tab, mod] = CHIP_GO[k] || [];
  if (tab && (!mod || uses(app.state, mod))) app.setTab(tab);
  else dayLog();
  return true;
}

// ---------- 🎉 al guardar: un ✓ que salta y los números de «Hoy llevas» que se iluminan ----------
const snap = (app) => {
  const st = app.state;
  return JSON.stringify([st.log[app.day], st.events, st.tasks, st.workouts?.length, st.atpl?.sessions?.length, st.completions?.length, st.challenges?.length, st.money, st.notes]);
};

/** Vigila la ficha que se abre desde Apuntar: si al cerrarla se guardó algo, celebración. */
function watchSave(app) {
  const before = snap(app);
  const chipsBefore = Object.fromEntries(todayChips(app));
  removeEventListener('sheet:closed', app._entryWatch || (() => {}));
  app._entryWatch = () => {
    removeEventListener('sheet:closed', app._entryWatch);
    app._entryWatch = null;
    if (snap(app) !== before) savedPop(chipsBefore, app);
  };
  addEventListener('sheet:closed', app._entryWatch);
}

export function savedPop(chipsBefore = {}, app) {
  sfx.complete?.();
  const el = document.createElement('div');
  el.className = 'saved-pop';
  el.setAttribute('role', 'status');
  el.innerHTML = '<span class="sp-ring"></span><span class="sp-check">✓</span><b>¡Apuntado!</b>';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
  // en Hoy, las pastillas que han cambiado (o son nuevas) dan un saltito
  if (!app) return;
  const now = Object.fromEntries(todayChips(app));
  document.querySelectorAll('#entry [data-chip]').forEach((c) => {
    const k = c.dataset.chip;
    if (chipsBefore[k] !== now[k]) {
      c.classList.remove('bump');
      void c.offsetWidth;
      c.classList.add('bump');
    }
  });
}

// cuántas veces has apuntado cada cosa: solo en este aparato
const USE = 'datum-apuntar';
function usage() {
  try {
    return JSON.parse(localStorage.getItem(USE)) || {};
  } catch {
    return {};
  }
}
function countUse(k) {
  const u = usage();
  u[k] = (u[k] || 0) + 1;
  try {
    localStorage.setItem(USE, JSON.stringify(u));
  } catch {
    /* sin sitio: da igual */
  }
}

/**
 * Abre el menú de ámbitos. «more» trae lo que solo sabe hacer Hoy:
 * { habits() marcar hábitos, dayLog() registro del día }.
 */
export function openEntry(app, more, only) {
  const st = app.state, day = app.day;
  const hab = G.dailiesOn(st, day);
  const pend = hab.filter((c) => !G.isDone(st, c, day)).length;
  const log = st.log[day] || {};
  const evToday = st.events.filter((e) => e.date === day && !e.deleted).length;
  const tasks = (st.tasks || []).filter((t) => !t.done).length;
  // [clave, emoji, nombre, qué es, color, ¿se usa?]
  const AREAS = [
    ['habit', ic('checkCircle'), 'Hábito', pend ? `${pend} por hacer` : hab.length ? '¡Todo hecho!' : 'Marcar hecho', '#34d399', true],
    ['money', ic('euro'), 'Dinero', 'Gasto, ingreso o hucha', '#fbbf24', uses(st, 'dinero')],
    ['event', ic('calendar'), 'Evento', evToday ? `${evToday} hoy` : 'Cita, clase, plan…', '#60a5fa', true],
    ['task', ic('list'), 'Tarea', tasks ? `${tasks} pendientes` : 'Algo que hacer', '#a78bfa', uses(st, 'tareas')],
    ['study', ic('book'), 'Estudio', st.atpl.timer ? '● Pomodoro en marcha' : 'Lo estudiado o pomodoro', '#f472b6', uses(st, 'estudios')],
    ['train', ic('dumbbell'), 'Entreno', st.workouts.some((w) => w.date === day) ? '✓ Hecho hoy' : 'Gimnasio, correr…', '#fb7185', uses(st, 'entreno')],
    ['sleep', ic('moon'), 'Sueño', log.sleep ? `${fmt(log.sleep, 1)} h anoche` : 'Cómo has dormido', '#818cf8', uses(st, 'sueno')],
    ['day', ic('cloudSun'), 'Mi día', log.mood ? `Ánimo ${moodIc(log.mood)}` : healthOk(st) ? 'Ánimo, agua, peso' : 'Cómo ha ido', '#2dd4bf', true],
    ['diary', ic('pencil'), 'Diario', log.note ? '✓ Escrito hoy' : 'Una línea sobre hoy', '#fb923c', true],
    ['note', ic('journal'), 'Nota', 'Una idea, una lista…', '#a3e635', uses(st, 'notas')],
  ].filter((a) => a[5]);
  const used = usage();
  const top = AREAS.map((a) => a[0]).filter((k) => used[k] >= 3).sort((a, b) => used[b] - used[a]).slice(0, 3);
  AREAS.sort((a, b) => (top.indexOf(a[0]) + 1 || 9) - (top.indexOf(b[0]) + 1 || 9)); // tus tres de siempre, delante; el resto no se mueve

  // desde la fila de iconos de Hoy: directo a su ficha, sin pasar por el menú
  if (only) {
    watchSave(app);
    return go(only);
  }

  const box = openSheet({
    title: `${ic('pencil')} Apuntar`,
    footer: false,
    body: `<p class="en-ask">¿Qué quieres apuntar?</p>
      <div class="en-grid">${AREAS.map(([k, e, name, sub, color], i) => `<button type="button" class="en-tile" data-en="${k}" style="--c:${color};--i:${i}">
        <span class="en-ic">${e}</span><b>${name}</b><small>${sub}</small></button>`).join('')}</div>`,
  });
  box.querySelector('.en-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-en]');
    if (!b) return;
    sfx.tap?.();
    watchSave(app);
    go(b.dataset.en);
  });

  function go(k) {
    countUse(k);
    if (k === 'habit') return more.habits(); // crear hábitos, desde la pestaña Hábitos
    if (k === 'money') return quickMoney(app);
    if (k === 'event') return app.views.agenda.quickEvent();
    if (k === 'task') return openTaskEditor(app, null, () => toast(`${ic('search')} ¿Le busco un hueco en tu agenda?`, { action: { label: 'Ver huecos', onClick: () => app.setTab('tareas') }, duration: 6000 }));
    if (k === 'study') return app.state.atpl.timer ? app.views.atpl.quickPomodoro() : quickStudy(app);
    if (k === 'train') return quickTrain(app);
    if (k === 'sleep') return app.views.sueno.openNight();
    if (k === 'day') return more.dayLog();
    if (k === 'diary') return openDiary(app, { onWrite: more.dayLog });
    if (k === 'note') return openNote(app);
  }
}

// "Planifícame el día": coloca lo que te toca hoy (estudio, prioridades, entreno y hábitos
// con duración) en los huecos libres de tu agenda, respetando tus horarios y las comidas.
// No es inteligencia artificial: es un reparto ordenado, rápido y sin coste.
import { today } from './dates.js';
import { itemsInRange, toMin, fromMin } from './agenda.js';
import { todayPlan } from './studyplan.js';
import { isDone, toggleChallenge } from './game.js';

export const DEFAULT_DAY = { start: '08:00', end: '22:00', lunch: '14:00', lunchMin: 60, dinner: '21:00', dinnerMin: 45, gap: 10, blocked: [], weekend: { on: false, start: '09:30', end: '23:30' } };
export const dayCfg = (state) => {
  const d = state.settings?.day || {};
  return { ...DEFAULT_DAY, ...d, weekend: { ...DEFAULT_DAY.weekend, ...(d.weekend || {}) } };
};

const MAX_BLOCK = 90; // nadie estudia bien más de hora y media seguida

/** Duración que se deduce del nombre de un hábito: "Entrenar 45 min", "2 h de estudio"… */
export function durationFromTitle(title) {
  const t = String(title).toLowerCase();
  let m = /(\d+(?:[.,]\d+)?)\s*(?:h|horas?)\b/.exec(t);
  if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 60);
  m = /(\d+)\s*(?:min|minutos?)\b/.exec(t);
  if (m) return +m[1];
  return null;
}

// hábitos que no se "ponen en el calendario" (dormir, pasos, no hacer algo…)
const NOT_SCHEDULABLE = /dormir|pasos|sin redes|levantarme|no fumar|agua|apuntar gastos|hablar con/i;

/** Lo que hay que colocar hoy, por orden de importancia. */
export function tasksFor(state, date = today()) {
  const tasks = [];
  // 1) estudio del plan automático (lo que falta de hoy), en bloques de hora y media como mucho
  const tp = todayPlan(state, date);
  for (const b of tp.blocks) {
    let left = b.minutes - b.done;
    const s = state.atpl.subjects.find((x) => x.id === b.subjectId);
    while (left >= 15) {
      const m = Math.min(MAX_BLOCK, left);
      tasks.push({ key: `est-${b.subjectId}-${left}`, title: `📚 ${s?.name ?? 'Estudio'}`, minutes: m, type: 'estudio', ref: { subjectId: b.subjectId } });
      left -= m;
    }
  }
  // 2) tus 3 prioridades del día
  (state.big3?.[date] || []).forEach((p, i) => {
    if (!p.done) tasks.push({ key: `p${i}`, title: `🎯 ${p.text}`, minutes: 30, type: 'personal', ref: { big3: i } });
  });
  // 3) hábitos de hoy con duración (o que suelen llevar rato), si no están hechos
  const linked = new Set(state.events.filter((e) => e.date === date && e.challengeId && !e.deleted).map((e) => e.challengeId));
  for (const c of state.challenges) {
    if (c.type !== 'diario' || isDone(state, c, date) || linked.has(c.id) || NOT_SCHEDULABLE.test(c.title)) continue;
    const studyCovered = c.stat === 'intelecto' && /estudi/i.test(c.title) && tasks.some((t) => t.type === 'estudio');
    if (studyCovered) continue; // "2 h de estudio" ya va dentro de los bloques del plan
    let min = durationFromTitle(c.title);
    if (!min && c.goal?.unit && /p[aá]gina/i.test(c.goal.unit)) min = 30;
    if (!min && /leer|meditar|repasar|tarjetas|planificar|estirar/i.test(c.title)) min = /planificar/i.test(c.title) ? 10 : 20;
    if (!min) continue;
    const type = c.stat === 'fisico' ? 'entreno' : c.stat === 'intelecto' ? 'estudio' : c.stat === 'social' ? 'social' : 'personal';
    tasks.push({ key: `h-${c.id}`, title: c.title, minutes: Math.min(min, 180), type, ref: { challengeId: c.id } });
  }
  return tasks;
}

/** Huecos libres del día [{from, to}] en minutos, quitando lo ocupado y las comidas. */
/** Día de la semana ISO (1 = lunes … 7 = domingo). */
export const isoDow = (date) => ((new Date(`${date}T12:00`).getDay() + 6) % 7) + 1;

/** Horas despierto de ese día (el fin de semana pueden ser otras). */
export function wakeHours(cfg, date) {
  const we = cfg.weekend?.on && isoDow(date) >= 6;
  return { start: we ? cfg.weekend.start : cfg.start, end: we ? cfg.weekend.end : cfg.end };
}

/**
 * Tramos fijos de tu horario base para un día de la semana (1-7), para dibujarlos:
 * [{ kind: 'sueno'|'comida'|'bloque', label, from, to }] en minutos, ordenados.
 */
export function baseBands(cfg, dow) {
  const date = `2026-01-${String(4 + dow).padStart(2, '0')}`; // 5 de enero de 2026 es lunes
  const wh = wakeHours(cfg, date);
  const out = [
    { kind: 'sueno', label: 'Dormir', from: 0, to: toMin(wh.start) },
    { kind: 'sueno', label: 'Dormir', from: toMin(wh.end), to: 24 * 60 },
  ];
  if (cfg.lunchMin > 0) out.push({ kind: 'comida', label: 'Comida', from: toMin(cfg.lunch), to: toMin(cfg.lunch) + cfg.lunchMin });
  if (cfg.dinnerMin > 0) out.push({ kind: 'comida', label: 'Cena', from: toMin(cfg.dinner), to: toMin(cfg.dinner) + cfg.dinnerMin });
  for (const b of cfg.blocked || []) if (!b.days?.length || b.days.includes(dow)) out.push({ kind: 'bloque', label: b.label || 'Bloqueado', from: toMin(b.from), to: toMin(b.to) });
  return out.filter((b) => b.to > b.from).sort((a, b) => a.from - b.from);
}

/** Minutos libres de un día de la semana según tu horario base. */
export function baseFreeMin(cfg, dow) {
  let t = 0;
  let free = 0;
  for (const b of baseBands(cfg, dow)) {
    if (b.from > t) free += b.from - t;
    t = Math.max(t, b.to);
  }
  return free + Math.max(0, 24 * 60 - t);
}

export function freeSlots(state, date = today(), nowMin = null) {
  const cfg = dayCfg(state);
  const wh = wakeHours(cfg, date);
  let start = toMin(wh.start);
  if (nowMin !== null) start = Math.max(start, Math.ceil((nowMin + 5) / 15) * 15);
  const end = toMin(wh.end);
  const busy = itemsInRange(state, date, date)
    .filter((i) => !i.allDay && i.source !== 'study' && !(i.source === 'app' && i.ref?.planned && !i.done))
    .map((i) => [toMin(i.start), toMin(i.end)]);
  busy.push([toMin(cfg.lunch), toMin(cfg.lunch) + cfg.lunchMin], [toMin(cfg.dinner), toMin(cfg.dinner) + cfg.dinnerMin]);
  // franjas bloqueadas (trabajo, clases, gimnasio fijo…): { label, days: [1..7], from, to }
  const wd = isoDow(date);
  for (const b of cfg.blocked || []) if (!b.days?.length || b.days.includes(wd)) busy.push([toMin(b.from), toMin(b.to)]);
  busy.sort((a, b) => a[0] - b[0]);
  const out = [];
  let t = start;
  for (const [a, b] of busy) {
    if (b <= t) continue;
    if (a > t) out.push({ from: t, to: Math.min(a, end) });
    t = Math.max(t, b);
    if (t >= end) break;
  }
  if (t < end) out.push({ from: t, to: end });
  return out.filter((s) => s.to - s.from >= 15);
}

/**
 * Propone el día: coloca cada tarea en el primer hueco donde cabe (con un respiro entre bloques).
 * Si una tarea no cabe entera, se recorta al hueco (mínimo 15 min). Devuelve { blocks, left }.
 */
export function planDay(state, date = today(), nowMin = null) {
  const cfg = dayCfg(state);
  const slots = freeSlots(state, date, nowMin).map((s) => ({ ...s }));
  const blocks = [];
  const left = [];
  for (const t of tasksFor(state, date)) {
    let placed = false;
    // leer o planificar mañana, al final del día; el entreno, mejor por la tarde; el estudio, cuanto antes
    const late = /planificar|leer|lectura|diario|meditar/i.test(t.title);
    const order = late
      ? [...slots].sort((a, b) => b.to - a.to)
      : t.type === 'entreno'
        ? [...slots].sort((a, b) => (a.from >= 16 * 60 ? 0 : 1) - (b.from >= 16 * 60 ? 0 : 1) || a.from - b.from)
        : slots;
    for (const s of order) {
      const room = s.to - s.from;
      if (room < Math.min(t.minutes, 15)) continue;
      const m = Math.min(t.minutes, room);
      if (m < t.minutes && m < 25) continue; // trocitos demasiado pequeños, no
      if (late) {
        blocks.push({ ...t, minutes: m, start: fromMin(s.to - m), end: fromMin(s.to) });
        s.to -= m + cfg.gap;
      } else {
        blocks.push({ ...t, minutes: m, start: fromMin(s.from), end: fromMin(s.from + m) });
        s.from += m + cfg.gap;
      }
      placed = true;
      break;
    }
    if (!placed) left.push(t);
  }
  blocks.sort((a, b) => toMin(a.start) - toMin(b.start));
  return { blocks, left };
}

/** Acepta la propuesta: se crean eventos en tu agenda (los del plan anterior sin hacer se sustituyen). */
export function acceptPlan(state, date, blocks, uid) {
  state.events = state.events.filter((e) => !(e.planned && e.date === date && !e.done && !e.googleId));
  for (const b of blocks) {
    state.events.push({
      id: uid('ev'),
      title: b.title,
      type: b.type,
      date,
      start: b.start,
      end: b.end,
      allDay: false,
      done: false,
      planned: true,
      challengeId: b.ref?.challengeId || null,
      subjectId: b.ref?.subjectId || null,
      big3: b.ref?.big3 ?? null,
    });
  }
}

/** ¿Hay un plan aceptado para ese día? */
export const hasPlan = (state, date) => state.events.some((e) => e.planned && e.date === date && !e.deleted);

/** Marca hecho un bloque del plan: si va unido a un hábito o a una prioridad, también los completa. */
export function completeBlock(state, id, date) {
  const e = state.events.find((x) => x.id === id);
  if (!e || e.done) return null;
  e.done = true;
  e.doneDate = date;
  e.dirty = true;
  let completed = null;
  if (e.challengeId) {
    const ch = state.challenges.find((c) => c.id === e.challengeId);
    if (ch && !isDone(state, ch, date) && toggleChallenge(state, ch.id, date).done) completed = ch;
  }
  if (e.big3 !== null && e.big3 !== undefined && state.big3?.[e.date]?.[e.big3]) state.big3[e.date][e.big3].done = true;
  // una tarea tuya: avanza (y se cierra si ya está completa)
  if (e.taskId) {
    const t = (state.tasks || []).find((x) => x.id === e.taskId);
    if (t && !t.done) {
      const [a1, b1] = e.start.split(':').map(Number);
      const [a2, b2] = e.end.split(':').map(Number);
      t.doneMin = (t.doneMin || 0) + Math.max(0, a2 * 60 + b2 - (a1 * 60 + b1));
      if (t.doneMin >= t.minutes - 1) {
        t.done = true;
        t.doneDate = date;
      }
    }
  }
  // un bloque de estudio hecho cuenta como tiempo estudiado (como si usaras el temporizador)
  if (e.subjectId && state.atpl.subjects.some((x) => x.id === e.subjectId)) {
    const [h1, m1] = e.start.split(':').map(Number);
    const [h2, m2] = e.end.split(':').map(Number);
    const minutes = h2 * 60 + m2 - (h1 * 60 + m1);
    if (minutes > 0) state.atpl.sessions.push({ id: `${e.id}-s`, subjectId: e.subjectId, date, minutes, mode: 'plan' });
  }
  return { event: e, completed };
}

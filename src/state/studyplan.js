// Plan de estudio automático del ATPL.
// Reparte las horas que te faltan de cada asignatura entre los días que quedan
// hasta su examen, según el tiempo que tienes cada día de la semana.
// Se recalcula solo: cada vez que estudias, lo que falta baja y el plan se ajusta.
import { addDays, diffDays, parseDay, today } from './dates.js';
import { examOf, MIN_PER_QUESTION } from './courses.js';

/** Horas de estudio orientativas por asignatura (se pueden cambiar en la app). */
export const DEFAULT_HOURS = { '010': 40, '021': 80, '022': 50, '031': 20, '032': 40, '033': 50, '040': 30, '050': 60, '061': 50, '062': 60, '070': 30, '081': 50, '090': 20 };
export const BLOCK = 30; // minutos: el plan reparte en bloques de media hora
export const MAX_PER_DAY = 2; // asignaturas distintas como mucho al día (para no saltar de una a otra)

/** Minutos disponibles de lunes (0) a domingo (6). */
export const DEFAULT_AVAIL = [120, 120, 120, 120, 120, 180, 60];

export function defaultPlanSettings() {
  return { avail: [...DEFAULT_AVAIL], start: '09:00', hours: {}, agenda: true };
}

const wd0 = (date) => (parseDay(date).getDay() + 6) % 7; // 0 = lunes

export const hoursOf = (state, s) =>
  state.atpl.plan?.hours?.[s.id] ??
  (s.kind === 'temas' && s.topics?.length ? s.topics.length * 2 : s.kind === 'preguntas' ? 20 : DEFAULT_HOURS[s.code] ?? 40);

/** Cuánto llevas hecho (en minutos equivalentes) antes de `now`, según el tipo de asignatura. */
function doneBefore(state, s, now, sessionMin, total) {
  if (s.kind === 'temas' && s.topics?.length) {
    const studied = s.topics.filter((t) => (t.log || []).some((l) => l.date < now)).length;
    return Math.max(sessionMin, Math.round((total * studied) / s.topics.length));
  }
  if (s.kind === 'preguntas') {
    const answered = (state.atpl.tests || []).filter((t) => t.subjectId === s.id && t.date < now).reduce((a, t) => a + t.total, 0);
    return sessionMin + Math.round(answered * MIN_PER_QUESTION);
  }
  return sessionMin;
}

/**
 * Construye el plan desde `now`. Devuelve:
 *  - days: { fecha: [{ subjectId, minutes }] }
 *  - subjects: [{ subject, total, studied, remaining, planned, short, finish, exam }]
 *  - warnings: asignaturas a las que no les da tiempo
 */
export function buildPlan(state, now = today()) {
  const cfg = { ...defaultPlanSettings(), ...(state.atpl.plan || {}) };
  const studied = {};
  // lo estudiado ANTES de hoy: así el plan de hoy no cambia mientras estudias
  for (const s of state.atpl.sessions) if (s.date < now) studied[s.subjectId] = (studied[s.subjectId] || 0) + s.minutes;
  const targets = state.atpl.subjects
    .filter((s) => s.status !== 'aprobada' && examOf(state, s) > now)
    .map((s) => {
      const total = Math.round(hoursOf(state, s) * 60);
      const done = Math.min(total, doneBefore(state, s, now, studied[s.id] || 0, total));
      return { subject: s, total, studied: done, remaining: Math.max(0, total - done), left: Math.max(0, total - done), planned: 0, finish: null, exam: examOf(state, s) };
    });
  const days = {};
  const last = targets.reduce((m, t) => (t.exam > m ? t.exam : m), now);
  for (let d = now; d < last; d = addDays(d, 1)) {
    let cap = Math.max(0, +cfg.avail[wd0(d)] || 0);
    const open = targets.filter((t) => t.left > 0 && t.exam > d);
    if (!cap || !open.length) continue;
    // prioridad: la que más minutos al día necesita para llegar a tiempo
    const rate = (t) => t.left / Math.max(1, diffDays(d, t.exam));
    const pick = open.sort((a, b) => rate(b) - rate(a) || a.exam.localeCompare(b.exam)).slice(0, MAX_PER_DAY);
    const give = {};
    const assign = (t, m) => {
      m = Math.min(m, cap, t.left);
      if (m <= 0) return;
      t.left -= m;
      t.planned += m;
      cap -= m;
      give[t.subject.id] = (give[t.subject.id] || 0) + m;
      if (t.left === 0) t.finish = d;
    };
    // 1) a cada una, lo mínimo que necesita hoy para llegar a tiempo (primero el examen más cercano)
    for (const t of [...pick].sort((a, b) => a.exam.localeCompare(b.exam))) assign(t, Math.ceil(rate(t) / BLOCK) * BLOCK);
    // 2) el tiempo que sobre, en bloques, a la que más lo necesite
    while (cap > 0) {
      let live = pick.filter((t) => t.left > 0);
      if (!live.length) live = open.filter((t) => t.left > 0); // si esas ya están, aprovecha con otra
      if (!live.length) break;
      assign(live.sort((a, b) => rate(b) - rate(a))[0], BLOCK);
    }
    days[d] = Object.entries(give).map(([subjectId, minutes]) => ({ subjectId, minutes }));
  }
  const subjects = targets.map((t) => ({ ...t, short: t.left }));
  const warnings = subjects.filter((t) => t.short > 0);
  return { days, subjects, warnings, cfg };
}

/** Lo que te toca hoy, con lo que ya llevas estudiado de cada cosa. */
export function todayPlan(state, now = today()) {
  const plan = buildPlan(state, now);
  const blocks = (plan.days[now] || []).map((b) => {
    const subj = state.atpl.subjects.find((x) => x.id === b.subjectId);
    let done = state.atpl.sessions.filter((s) => s.date === now && s.subjectId === b.subjectId).reduce((a, s) => a + s.minutes, 0);
    if (subj?.kind === 'preguntas') done += Math.round((state.atpl.tests || []).filter((t) => t.subjectId === subj.id && t.date === now).reduce((a, t) => a + t.total, 0) * MIN_PER_QUESTION);
    if (subj?.kind === 'temas' && subj.topics?.length) {
      const per = (hoursOf(state, subj) * 60) / subj.topics.length;
      done = Math.max(done, Math.round(subj.topics.filter((t) => (t.log || []).some((l) => l.date === now) && !(t.log || []).some((l) => l.date < now)).length * per));
    }
    return { ...b, done: Math.min(done, b.minutes), complete: done >= b.minutes };
  });
  return { blocks, total: blocks.reduce((a, b) => a + b.minutes, 0), doneMin: blocks.reduce((a, b) => a + b.done, 0), plan };
}

/** Bloques del plan como elementos de la agenda (desde hoy hasta `to`). */
export function planAgendaItems(state, from, to, now = today()) {
  const cfg = { ...defaultPlanSettings(), ...(state.atpl.plan || {}) };
  if (!cfg.agenda || !state.atpl.subjects.some((s) => examOf(state, s) && s.status !== 'aprobada')) return [];
  const plan = buildPlan(state, now);
  const out = [];
  const [h, m] = String(cfg.start || '09:00').split(':').map(Number);
  for (const [date, blocks] of Object.entries(plan.days)) {
    if (date < from || date > to || date < now) continue;
    if (state.events?.some((e) => e.planned && e.date === date && !e.deleted)) continue; // ya colocado con «Planifícame el día»
    let t = h * 60 + (m || 0);
    for (const b of blocks) {
      const s = state.atpl.subjects.find((x) => x.id === b.subjectId);
      const done = date === now && state.atpl.sessions.filter((x) => x.date === now && x.subjectId === b.subjectId).reduce((a, x) => a + x.minutes, 0) >= b.minutes;
      out.push({ date, start: t, end: Math.min(t + b.minutes, 24 * 60 - 1), subject: s, minutes: b.minutes, done });
      t += b.minutes + 15; // un descanso de 15 min entre asignaturas
    }
  }
  return out;
}

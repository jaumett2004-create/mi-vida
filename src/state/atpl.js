// ATPL (Airline Transport Pilot Licence): asignaturas, horas de estudio y temporizador.
import { today, addDays, weekStart, diffDays } from './dates.js';

/**
 * Asignaturas teóricas del ATPL(A) de EASA (European Union Aviation Safety Agency),
 * plan de estudios de 2020. Son editables desde la app.
 */
export const EASA_SUBJECTS = [
  ['010', 'Derecho aéreo'],
  ['021', 'Célula, sistemas y motores'],
  ['022', 'Instrumentación'],
  ['031', 'Masa y centrado'],
  ['032', 'Performance'],
  ['033', 'Planificación y seguimiento del vuelo'],
  ['040', 'Factores humanos'],
  ['050', 'Meteorología'],
  ['061', 'Navegación general'],
  ['062', 'Radionavegación'],
  ['070', 'Procedimientos operacionales'],
  ['081', 'Principios de vuelo'],
  ['090', 'Comunicaciones'],
];

export const SUBJECT_STATUS = [
  { key: 'pendiente', name: 'Pendiente', icon: '⏳' },
  { key: 'estudiando', name: 'Estudiando', icon: '📖' },
  { key: 'aprobada', name: 'Aprobada', icon: '✅' },
];

export const XP_PER_MINUTE = 0.3; // 2 h de estudio = 36 XP (el desafío diario de estudio ya da su propia XP)
export const POMODORO_MIN = 25;
export const POMO_DEFAULT = { work: 25, rest: 5 };
/** Tiempos del pomodoro de esta persona (estudio y descanso, en minutos). */
export const pomoOf = (state) => ({ ...POMO_DEFAULT, ...(state.atpl.pomo || {}) });
/** Minutos que dura el temporizador en curso (pomodoro o descanso); null si es libre. */
export const timerLen = (state, t) => (t?.mode === 'pomodoro' ? t.len ?? pomoOf(state).work : t?.mode === 'descanso' ? t.len ?? pomoOf(state).rest : null);

let n = 0;
export function defaultSubjects() {
  return EASA_SUBJECTS.map(([code, name]) => ({
    id: `s${code}_${(n++).toString(36)}`,
    code,
    name,
    status: 'pendiente',
    examDate: null,
    grade: null,
  }));
}

export const studyXp = (minutes) => Math.round(minutes * XP_PER_MINUTE);

// ---------- Temporizador (sobrevive aunque cierres la app) ----------

/** Minutos que lleva el temporizador. */
export function timerElapsedMs(timer, nowMs = Date.now()) {
  if (!timer) return 0;
  const running = timer.pausedAt ? 0 : nowMs - timer.startedAt;
  return Math.max(0, (timer.accMs || 0) + running);
}

export function startTimer(state, subjectId, mode = 'libre', nowMs = Date.now()) {
  const p = pomoOf(state);
  state.atpl.timer = { subjectId, mode, t0: nowMs, startedAt: nowMs, accMs: 0, pausedAt: null, len: mode === 'pomodoro' ? p.work : mode === 'descanso' ? p.rest : null };
  return state.atpl.timer;
}

export function pauseTimer(state, nowMs = Date.now()) {
  const t = state.atpl.timer;
  if (!t || t.pausedAt) return;
  t.accMs = timerElapsedMs(t, nowMs);
  t.pausedAt = nowMs;
}

export function resumeTimer(state, nowMs = Date.now()) {
  const t = state.atpl.timer;
  if (!t || !t.pausedAt) return;
  t.startedAt = nowMs;
  t.pausedAt = null;
}

/** Para el temporizador y guarda la sesión (si ha durado al menos 1 minuto). */
export function stopTimer(state, uid, nowMs = Date.now(), date = today()) {
  const t = state.atpl.timer;
  if (!t) return null;
  let minutes = Math.floor(timerElapsedMs(t, nowMs) / 60000);
  if (t.mode === 'descanso') {
    state.atpl.timer = null; // el descanso no es estudio: no se guarda
    return null;
  }
  if (t.mode === 'pomodoro') minutes = Math.min(minutes, t.len ?? POMODORO_MIN);
  minutes = Math.min(minutes, 6 * 60); // por si se quedó encendido toda la noche
  state.atpl.timer = null;
  if (minutes < 1) return null;
  const session = { id: uid('e'), subjectId: t.subjectId, date, minutes, mode: t.mode, t0: t.t0 ?? t.startedAt };
  state.atpl.sessions.push(session);
  return session;
}

// ---------- Estadísticas ----------

export function minutesBetween(state, from, to) {
  return state.atpl.sessions.filter((s) => s.date >= from && s.date <= to).reduce((a, s) => a + s.minutes, 0);
}

export function weekMinutes(state, now = today()) {
  const ws = weekStart(now);
  return minutesBetween(state, ws, addDays(ws, 6));
}

/** Horas de las últimas n semanas (la última es la actual). */
export function weeklyHours(state, weeks = 8, now = today()) {
  const out = [];
  let ws = weekStart(now);
  for (let i = 0; i < weeks; i++) {
    out.unshift({ week: ws, hours: minutesBetween(state, ws, addDays(ws, 6)) / 60 });
    ws = addDays(ws, -7);
  }
  return out;
}

export function minutesBySubject(state) {
  const m = {};
  for (const s of state.atpl.sessions) m[s.subjectId] = (m[s.subjectId] || 0) + s.minutes;
  return m;
}

/** Próximo examen (hoy o futuro) entre las asignaturas no aprobadas (de un curso, si se indica). */
export function nextExam(state, now = today(), courseId = null) {
  const exam = (s) => s.examDate || state.atpl.courses?.find((c) => c.id === s.courseId)?.examDate || null;
  const list = state.atpl.subjects
    .filter((s) => (!courseId || s.courseId === courseId) && exam(s) && exam(s) >= now && s.status !== 'aprobada')
    .sort((a, b) => exam(a).localeCompare(exam(b)));
  if (!list.length) return null;
  const d = exam(list[0]);
  return { subject: list[0], date: d, days: diffDays(now, d), sameDay: list.filter((s) => exam(s) === d) };
}

export function lastStudyDate(state, subjectId) {
  let last = null;
  for (const s of state.atpl.sessions) if (s.subjectId === subjectId && (!last || s.date > last)) last = s.date;
  return last;
}

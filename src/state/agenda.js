// Agenda: eventos propios, entrenos planificados, exámenes del ATPL y plan de estudio.
import { addDays, parseDay } from './dates.js';
import { planAgendaItems } from './studyplan.js';

export const EVENT_TYPES = [
  { key: 'estudio', name: 'Estudio', color: '#00a888', stat: 'intelecto' },
  { key: 'entreno', name: 'Entreno', color: '#e76624', stat: 'fisico' },
  { key: 'social', name: 'Social', color: '#e24d8b', stat: 'social' },
  { key: 'personal', name: 'Personal', color: '#d28e05', stat: 'disciplina' },
];
/**
 * Ámbitos: los 4 de serie (con tus cambios de nombre, color y emoji, en state.typeEdits)
 * + los que crees tú (trabajo, carrera, inglés, voluntariado…).
 */
export const typesOf = (state) => [
  ...EVENT_TYPES.map((t) => {
    const e = state?.typeEdits?.[t.key] || {};
    return { ...t, ...(e.name ? { name: e.name } : {}), ...(e.color ? { color: e.color } : {}), emoji: e.emoji || '', noXp: !!e.noXp, builtIn: true };
  }),
  ...(state?.eventTypes || []),
];
export const typeOf = (k, state = null) => {
  const all = typesOf(state);
  return all.find((t) => t.key === k) ?? all[3];
};
/** Paleta de colores para los ámbitos, ordenada como un arcoíris. */
export const TYPE_COLORS = [
  '#ff453a', '#e0796c', '#e76624', '#ff9f0a', '#d28e05', '#ffd60a', '#c4876a', '#a3d95b',
  '#3fb950', '#30d158', '#00a888', '#2dd4bf', '#64d2ff', '#5ab0ff', '#338ced', '#0a84ff',
  '#5e5ce6', '#9887ef', '#b77cff', '#bf5af2', '#e24d8b', '#ff375f', '#f472b6', '#8b8fa8',
];
export const DEFAULT_TYPE_COLOR = '#5e5ce6';
export const EMOJI_SUGG = ['📚', '🏋️', '🎉', '🏠', '💼', '🎓', '❤️', '👨‍👩‍👧', '🐶', '🍽️', '✈️', '🎵', '🧘', '🩺', '💰', '🛒', '🎮', '🧹'];
/** Más emojis para elegir al editar un ámbito (además del teclado, que deja poner cualquiera). */
export const EMOJI_MORE = ['⚽', '🏀', '🎾', '🏊', '🚴', '🏃', '🥊', '⛰️', '🧠', '📖', '✍️', '💻', '🗣️', '🌍', '🎨', '📷', '🎬', '🎸', '☕', '🍻', '🎂', '💊', '🚗', '🛠️', '🌱', '🙏', '💤', '📞', '🧾', '⭐'];
/** Último emoji (o carácter) de un texto: al escribir en el hueco, gana el que acabas de poner. */
export function lastGrapheme(text) {
  const t = String(text || '').trim();
  if (!t) return '';
  try {
    return [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(t)].pop()?.segment || '';
  } catch {
    return Array.from(t).pop() || '';
  }
}
/** ¿Este evento sube stats al marcarlo hecho? No si el evento o su ámbito dicen «nada». */
export const eventGivesXp = (ev, state) => !ev.noXp && !typeOf(ev.type, state).noXp;

/** Primer emoji (o carácter) de un texto: lo que cabe en el hueco del emoji. */
export function firstGrapheme(text) {
  const t = String(text || '').trim();
  if (!t) return '';
  try {
    return new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(t)[Symbol.iterator]().next().value?.segment || '';
  } catch {
    return Array.from(t)[0] || '';
  }
}

/** Título con el emoji del ámbito delante (sin repetirlo si ya lo lleva). */
export const withEmoji = (title, emoji) => (emoji && !String(title).startsWith(emoji) ? `${emoji} ${title}` : title);

export const toMin = (hhmm) => {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return h * 60 + (m || 0);
};
export const fromMin = (min) => {
  const m = Math.max(0, Math.min(24 * 60 - 1, Math.round(min)));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
export const durationMin = (ev) => (ev.allDay ? 0 : Math.max(0, toMin(ev.end) - toMin(ev.start)));

/** Día de la semana 1 (lunes) … 7 (domingo). */
export const isoWeekday = (date) => ((parseDay(date).getDay() + 6) % 7) + 1;

/** XP de un evento propio marcado como hecho (sin desafío vinculado). */
export const eventXp = (ev) => Math.min(60, 10 + Math.round(durationMin(ev) * 0.3));

/**
 * Todo lo que hay que pintar entre dos fechas (incluidas).
 * Cada elemento: { key, source, title, type, color, date, start, end, allDay, done, ref }
 */
export function itemsInRange(state, from, to) {
  const out = [];
  // eventos propios
  for (const ev of state.events) {
    if (ev.deleted || ev.date < from || ev.date > to) continue;
    const ty = typeOf(ev.type, state);
    out.push({ key: ev.id, source: 'app', title: withEmoji(ev.title, ty.emoji), type: ev.type, color: ty.color, date: ev.date, start: ev.start, end: ev.end, allDay: !!ev.allDay, done: !!ev.done, ref: ev });
  }
  // entrenos planificados (se repiten cada semana)
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const wd = isoWeekday(d);
    for (const p of state.trainingPlan) {
      if (p.weekday !== wd) continue;
      const sport = state.sports.find((s) => s.id === p.sportId);
      const key = `${p.id}|${d}`;
      out.push({
        key,
        source: 'plan',
        title: `${sport?.icon ?? '🏅'} ${sport?.name ?? 'Entreno'}`,
        type: 'entreno',
        color: sport?.color ?? typeOf('entreno').color,
        date: d,
        start: p.time,
        end: fromMin(toMin(p.time) + p.minutes),
        allDay: false,
        done: !!state.planDone[key],
        ref: p,
      });
    }
  }
  // exámenes del ATPL
  for (const s of state.atpl.subjects) {
    if (s.examDate && s.examDate >= from && s.examDate <= to) {
      const c = state.atpl.courses?.find((x) => x.id === s.courseId);
      out.push({ key: `exam_${s.id}`, source: 'exam', title: `${c?.icon ?? '📝'} Examen ${s.code ? `${s.code} ` : ''}${s.name}`, type: 'estudio', color: '#9887ef', date: s.examDate, allDay: true, done: s.status === 'aprobada', ref: s });
    }
  }
  for (const c of state.atpl.courses || []) {
    if (c.examDate && c.examDate >= from && c.examDate <= to) {
      out.push({ key: `exam_${c.id}`, source: 'exam', title: `${c.icon} Examen: ${c.name}`, type: 'estudio', color: '#9887ef', date: c.examDate, allDay: true, done: false, ref: c });
    }
  }
  // bloques del plan de estudio automático
  for (const b of planAgendaItems(state, from, to)) {
    out.push({ key: `study_${b.date}_${b.subject.id}`, source: 'study', title: `📖 ${b.subject.code} ${b.subject.name}`, type: 'estudio', color: '#00a888', date: b.date, start: fromMin(b.start), end: fromMin(b.end), allDay: false, done: b.done, ref: b });
  }
  return out.sort((a, b) => (a.date + (a.allDay ? '00:00' : a.start)).localeCompare(b.date + (b.allDay ? '00:00' : b.start)));
}

/** Coloca los eventos de un día en columnas para que no se pisen. */
export function layoutDay(items) {
  const timed = items.filter((i) => !i.allDay).map((i) => ({ ...i, s: toMin(i.start), e: Math.max(toMin(i.end), toMin(i.start) + 20) }));
  timed.sort((a, b) => a.s - b.s || b.e - a.e);
  const groups = [];
  let cur = null;
  for (const ev of timed) {
    if (!cur || ev.s >= cur.end) {
      cur = { end: ev.e, cols: [] };
      groups.push(cur);
    }
    let col = cur.cols.findIndex((c) => c <= ev.s);
    if (col < 0) {
      col = cur.cols.length;
      cur.cols.push(ev.e);
    } else cur.cols[col] = ev.e;
    ev.col = col;
    ev.group = cur;
    cur.end = Math.max(cur.end, ev.e);
  }
  return timed.map((ev) => ({ ...ev, ncols: ev.group.cols.length, group: undefined }));
}

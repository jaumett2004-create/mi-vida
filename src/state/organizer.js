// Organizador automático (estilo Motion, con un algoritmo propio y sin IA de pago).
//
// · Eventos FIJOS: lo que ya está en tu agenda (citas, entrenos planificados, Google…),
//   las comidas y tus franjas bloqueadas. No se mueven.
// · Tareas FLEXIBLES: las tuyas (state.tasks) + lo que toca ese día (estudio del plan,
//   tus 3 prioridades y hábitos con duración).
//
// Orden: fecha límite más cercana → prioridad (alta, media, baja) → las más largas antes.
// Cada tarea va al primer hueco donde cabe, mejor dentro de su franja preferida; si se
// puede partir, se reparte en bloques (de 30 min como mínimo). En "mi semana", las tareas
// sin fecha límite y largas van a los días más libres; las cortas, cuanto antes. Lo que no cabe se explica.
import { addDays, today, diffDays, shortDate } from './dates.js';
import { toMin, fromMin } from './agenda.js';
import { freeSlots, tasksFor, dayCfg } from './planner.js';

export const PRIORITIES = [
  { key: 'alta', name: 'Alta', icon: '🔴' },
  { key: 'media', name: 'Media', icon: '🟠' },
  { key: 'baja', name: 'Baja', icon: '⚪' },
];
export const FRANJAS = [
  { key: 'manana', name: 'Mañana', icon: '🌅', from: '00:00', to: '14:00' },
  { key: 'tarde', name: 'Tarde', icon: '🌇', from: '14:00', to: '20:00' },
  { key: 'noche', name: 'Noche', icon: '🌙', from: '20:00', to: '23:59' },
];
const PRIO = { alta: 0, media: 1, baja: 2 };
export const MIN_CHUNK = 30;
const MAX_CHUNK = 120;

const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);

/** Crea una tarea flexible. */
export function newTask(uid, d = {}) {
  return {
    id: uid('tk'),
    title: String(d.title || '').trim().slice(0, 80),
    minutes: Math.max(5, Math.min(720, Math.round(+d.minutes || 30))),
    priority: PRIO[d.priority] !== undefined ? d.priority : 'media',
    deadline: d.deadline || null,
    pref: FRANJAS.some((f) => f.key === d.pref) ? d.pref : null,
    split: !!d.split,
    done: false,
    doneMin: 0,
    created: d.created || today(),
  };
}

/** Lo que queda de una tarea tuya. */
export const remainingOf = (t) => Math.max(0, t.minutes - (t.doneMin || 0));

/** Tareas a colocar en esas fechas. */
export function flexTasks(state, dates) {
  const out = [];
  for (const t of state.tasks || []) {
    if (t.done || remainingOf(t) <= 0) continue;
    out.push({ key: `t:${t.id}`, title: t.title, minutes: remainingOf(t), priority: t.priority, deadline: t.deadline, pref: t.pref, split: t.split, type: 'personal', ref: { taskId: t.id }, own: true });
  }
  // eventos de tu agenda marcados como "se puede mover": se recolocan ese mismo día (mejor a su hora)
  for (const e of state.events) {
    if (!e.movable || e.done || e.deleted || e.allDay || e.planned || !dates.includes(e.date)) continue;
    const m = Math.max(5, toMin(e.end) - toMin(e.start));
    out.push({ key: `ev:${e.id}`, title: e.title, minutes: m, priority: 'alta', deadline: e.date, onDate: e.date, at: toMin(e.start), pref: null, split: false, type: e.type, ref: { eventId: e.id }, movable: true });
  }
  for (const d of dates) {
    for (const a of tasksFor(state, d)) {
      const late = /planificar|leer|lectura|diario|meditar/i.test(a.title);
      out.push({
        key: `${a.key}@${d}`,
        title: a.title,
        minutes: a.minutes,
        priority: a.ref?.big3 !== undefined || a.type === 'estudio' ? 'alta' : 'media',
        deadline: d,
        onDate: d,
        pref: late ? 'noche' : a.type === 'entreno' ? 'tarde' : null,
        split: false, // el estudio ya viene en bloques de hora y media
        type: a.type,
        ref: a.ref,
      });
    }
  }
  return out;
}

/** Ventana de la franja preferida, en minutos. */
const prefWindow = (pref) => {
  const f = FRANJAS.find((x) => x.key === pref);
  return f ? [toMin(f.from), toMin(f.to)] : null;
};

/** Coloca m minutos dentro de un hueco, respetando la franja si se puede. Devuelve [inicio, fin] o null. */
function fit(slot, m, pref) {
  const w = prefWindow(pref);
  if (w) {
    const a = Math.max(slot.from, w[0]);
    const b = Math.min(slot.to, w[1]);
    if (b - a >= m) return pref === 'noche' ? [b - m, b] : [a, a + m];
  }
  if (slot.to - slot.from >= m) return [slot.from, slot.from + m];
  return null;
}

/** Quita [a, b] (más el respiro) de la lista de huecos de un día. */
function take(slots, i, a, b, gap) {
  const s = slots[i];
  const pieces = [];
  if (a - s.from >= 15) pieces.push({ from: s.from, to: a - gap > s.from ? a - gap : a });
  if (s.to - (b + gap) >= 15) pieces.push({ from: b + gap, to: s.to });
  slots.splice(i, 1, ...pieces.filter((p) => p.to - p.from >= 15));
}

/** Huecos de un día ordenados: primero los de la franja preferida. */
function ordered(slots, pref) {
  const w = prefWindow(pref);
  const idx = slots.map((s, i) => i);
  if (!w) return idx;
  const inW = (s) => Math.min(s.to, w[1]) - Math.max(s.from, w[0]) > 0;
  return idx.sort((x, y) => (inW(slots[y]) ? 1 : 0) - (inW(slots[x]) ? 1 : 0) || (pref === 'noche' ? slots[y].from - slots[x].from : slots[x].from - slots[y].from));
}

/**
 * Organiza: { from, days, nowMin } → { plan: { fecha: [bloques] }, left: [{ title, reason }] }.
 * No cambia nada: es una propuesta para aceptar o descartar.
 */
export function organize(state, { from = today(), days = 1, nowMin = null } = {}) {
  const cfg = dayCfg(state);
  const dates = Array.from({ length: days }, (_, i) => addDays(from, i));
  const slots = Object.fromEntries(dates.map((d) => [d, freeSlots(state, d, d === from ? nowMin : null).map((s) => ({ ...s }))]));
  const free = (d) => slots[d].reduce((a, s) => a + (s.to - s.from), 0);
  const plan = Object.fromEntries(dates.map((d) => [d, []]));
  const left = [];
  const tasks = flexTasks(state, dates).sort(
    (a, b) => (b.movable ? 1 : 0) - (a.movable ? 1 : 0) || (a.deadline || '9999').localeCompare(b.deadline || '9999') || PRIO[a.priority] - PRIO[b.priority] || b.minutes - a.minutes,
  );
  for (const t of tasks) {
    const overdue = t.deadline && t.deadline < from;
    let cands = t.onDate ? dates.filter((d) => d === t.onDate) : dates.filter((d) => overdue || !t.deadline || d <= t.deadline);
    // en la semana, las tareas largas sin fecha van al día más libre (repartir la carga); las cortas, cuanto antes
    if (!t.deadline && !t.onDate && days > 1 && t.minutes >= 60) cands = [...cands].sort((a, b) => free(b) - free(a) || a.localeCompare(b));
    let rest = t.minutes;
    const placed = [];
    for (const d of cands) {
      if (rest <= 0) break;
      let guard = 0;
      // un evento movible se queda a su hora si ese hueco sigue libre
      if (t.at !== undefined && rest > 0) {
        const i = slots[d].findIndex((sl) => sl.from <= t.at && sl.to >= t.at + rest);
        if (i >= 0) {
          take(slots[d], i, t.at, t.at + rest, cfg.gap);
          placed.push({ date: d, start: fromMin(t.at), end: fromMin(t.at + rest), minutes: rest });
          rest = 0;
        }
      }
      while (rest > 0 && guard++ < 20) {
        let done = false;
        for (const i of ordered(slots[d], t.pref)) {
          const s = slots[d][i];
          const need = t.split ? Math.min(rest, MAX_CHUNK, s.to - s.from) : rest;
          if (t.split && need < Math.min(MIN_CHUNK, rest)) continue;
          const r = fit(s, need, t.pref);
          if (!r) continue;
          take(slots[d], i, r[0], r[1], cfg.gap);
          placed.push({ date: d, start: fromMin(r[0]), end: fromMin(r[1]), minutes: need });
          rest -= need;
          done = true;
          break;
        }
        if (!done || !t.split) break;
      }
    }
    for (const p of placed) plan[p.date].push({ ...p, key: t.key, title: t.title, type: t.type, priority: t.priority, ref: t.ref, own: !!t.own, part: placed.length > 1, movable: !!t.movable, moved: t.at !== undefined && toMin(p.start) !== t.at });
    if (rest > 0) {
      const maxSlot = Math.max(0, ...cands.flatMap((d) => slots[d].map((s) => s.to - s.from)));
      const totalFree = cands.reduce((a, d) => a + free(d), 0) + (t.minutes - rest);
      let reason;
      if (!cands.length) reason = `Su fecha límite (${shortDate(t.deadline)}) queda fuera de los días que estás organizando`;
      else if (placed.length) reason = `Solo han cabido ${hm(t.minutes - rest)} de ${hm(t.minutes)}${t.deadline && !t.onDate ? ` antes del ${shortDate(t.deadline)}` : ''}`;
      else if (!t.split && totalFree >= t.minutes) reason = `No hay un hueco de ${hm(t.minutes)} seguidos y no se puede partir`;
      else if (t.onDate) reason = `Ese día ya no queda hueco (quedan ${hm(Math.max(0, totalFree))} libres)`;
      else if (t.deadline) reason = `No cabe antes de su fecha límite (${shortDate(t.deadline)}): necesita ${hm(t.minutes)} y quedan ${hm(Math.max(0, totalFree))} libres`;
      else reason = `No queda hueco libre (necesita ${hm(rest)}; el más grande es de ${hm(maxSlot)})`;
      if (t.movable) reason = `No hay otro hueco libre ese día: se queda a su hora (${fromMin(t.at)})`;
      left.push({ key: t.key, title: t.title, minutes: rest, reason, own: !!t.own, movable: !!t.movable });
    }
  }
  for (const d of dates) plan[d].sort((a, b) => toMin(a.start) - toMin(b.start));
  return { plan, left, dates };
}

/** Acepta la propuesta: pasa a tu agenda (lo planificado y sin hacer de esos días se sustituye). */
export function acceptOrganized(state, result, uid) {
  const ds = new Set(result.dates);
  state.events = state.events.filter((e) => !(e.planned && ds.has(e.date) && !e.done && !e.googleId));
  for (const d of result.dates) {
    for (const b of result.plan[d]) {
      // un evento tuyo que se puede mover: se cambia su hora, no se crea otro
      if (b.ref?.eventId) {
        const e = state.events.find((x) => x.id === b.ref.eventId);
        if (e) Object.assign(e, { start: b.start, end: b.end, dirty: true });
        continue;
      }
      state.events.push({
        id: uid('ev'),
        title: b.title,
        type: b.type || 'personal',
        date: d,
        start: b.start,
        end: b.end,
        allDay: false,
        done: false,
        planned: true,
        challengeId: b.ref?.challengeId || null,
        subjectId: b.ref?.subjectId || null,
        big3: b.ref?.big3 ?? null,
        taskId: b.ref?.taskId || null,
      });
    }
  }
}

/** Suma minutos hechos a una tarea tuya (y la cierra si ya está completa). */
export function progressTask(state, taskId, minutes, date) {
  const t = (state.tasks || []).find((x) => x.id === taskId);
  if (!t || t.done) return null;
  t.doneMin = (t.doneMin || 0) + Math.max(0, minutes);
  if (t.doneMin >= t.minutes - 1) {
    t.done = true;
    t.doneDate = date;
  }
  return t;
}

/** Bloques de tareas tuyas que quedaron sin hacer en días anteriores (para proponer recolocarlas). */
export function leftovers(state, now = today()) {
  const open = new Set((state.tasks || []).filter((t) => !t.done).map((t) => t.id));
  const seen = new Set();
  return state.events.filter((e) => e.planned && e.taskId && !e.done && !e.deleted && e.date < now && diffDays(e.date, now) <= 7 && open.has(e.taskId) && !seen.has(e.taskId) && seen.add(e.taskId));
}

/**
 * Tareas pendientes que conviene hacer pronto (para "Por hacer" y el organizador).
 * Orden: las que vencen antes → prioridad → las que llevan más tiempo esperando.
 * Cada una trae un motivo corto ("vence mañana", "esperando desde hace 9 días"…).
 */
export function suggestTasks(state, day = today(), n = 3) {
  const planned = new Map();
  for (const e of state.events) if (e.planned && e.taskId && e.date === day && !e.deleted) planned.set(e.taskId, e.start);
  const score = (t) => {
    const left = t.deadline ? diffDays(day, t.deadline) : 99;
    return [Math.max(-1, Math.min(left, 99)), PRIO[t.priority] ?? 1, -(diffDays(t.created || day, day) || 0)];
  };
  const cmp = (a, b) => {
    const [x, y] = [score(a), score(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  };
  return (state.tasks || [])
    .filter((t) => !t.done && remainingOf(t) > 0)
    .sort(cmp)
    .slice(0, n)
    .map((t) => {
      const left = t.deadline ? diffDays(day, t.deadline) : null;
      const waited = diffDays(t.created || day, day) || 0;
      const why =
        left === null
          ? waited >= 3
            ? `esperando desde hace ${waited} días`
            : 'sin fecha: cuando tengas un hueco'
          : left < 0
            ? `se pasó la fecha (${shortDate(t.deadline)})`
            : left === 0
              ? 'vence hoy'
              : left === 1
                ? 'vence mañana'
                : `vence en ${left} días`;
      return { task: t, why, urgent: left !== null && left <= 1, at: planned.get(t.id) || null, minutes: remainingOf(t) };
    });
}

// ---------- Apartado Tareas: proponer huecos y PREGUNTAR (no se coloca nada solo) ----------

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const franjaOf = (m) => (m < 14 * 60 ? 'manana' : m < 20 * 60 ? 'tarde' : 'noche');

/** Cómo se llama ese día visto desde hoy: «hoy», «mañana», «el jueves», «el 23 dic». */
export function dayName(date, now) {
  const n = diffDays(now, date);
  if (n === 0) return 'hoy';
  if (n === 1) return 'mañana';
  if (n > 1 && n < 7) return `el ${DIAS[new Date(`${date}T12:00`).getDay()]}`;
  return `el ${shortDate(date)}`;
}

/** Bloque de agenda (sin hacer) que ya tiene esta tarea de hoy en adelante. */
export function scheduledBlock(state, taskId, now = today(), nowMin = null) {
  return (
    state.events
      .filter((e) => e.taskId === taskId && !e.deleted && !e.done && (e.date > now || (e.date === now && (nowMin == null || toMin(e.end) > nowMin))))
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0] || null
  );
}

/** Bloque que se quedó sin hacer en días pasados (para decir «se te quedó sin hacer el lunes»). */
export const missedBlock = (state, taskId, now = today()) =>
  state.events.filter((e) => e.taskId === taskId && !e.deleted && !e.done && e.date < now).sort((a, b) => b.date.localeCompare(a.date))[0] || null;

/** Quita de los huecos los bloques ya planificados de ese día (freeSlots los da por movibles). */
function withoutPlanned(state, date, slots) {
  const gap = dayCfg(state).gap || 0;
  const busy = state.events.filter((e) => e.date === date && e.planned && !e.deleted && !e.allDay).map((e) => [toMin(e.start) - gap, toMin(e.end) + gap]);
  let out = slots.map((x) => ({ ...x }));
  for (const [a, b] of busy) {
    out = out.flatMap((x) => (b <= x.from || a >= x.to ? [x] : [{ from: x.from, to: a }, { from: b, to: x.to }]));
  }
  return out.filter((x) => x.to - x.from >= 15);
}

/**
 * Huecos donde encaja una tarea en los próximos `days` días (antes de su fecha límite):
 * como mucho `max`, uno o dos por día, mejor en su franja preferida. No cambia nada.
 * Devuelve [{ date, start, end, minutes, label, inPref }].
 */
export function slotsForTask(state, task, { from = today(), days = 7, nowMin = null, max = 5, peak = null } = {}) {
  const hard = task.priority === 'alta' || remainingOf(task) >= 45; // lo difícil, a tu hora de más energía
  const rest = remainingOf(task);
  if (!(rest > 0)) return [];
  const need = task.split ? Math.min(rest, MAX_CHUNK) : rest;
  const minNeed = task.split ? Math.min(MIN_CHUNK, rest) : rest;
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    if (task.deadline && d > task.deadline && i > 0) break;
    const slots = withoutPlanned(state, d, freeSlots(state, d, i === 0 ? nowMin : null)).filter((s) => s.to - s.from >= minNeed);
    let perDay = 0;
    for (const s of ordered(slots, task.pref).map((k) => slots[k])) {
      const m = Math.min(need, s.to - s.from);
      const r = fit(s, m, task.pref);
      if (!r) continue;
      // empieza en una hora "redonda" (en punto, y cuarto, y media…) si se puede
      let a = Math.ceil(r[0] / 15) * 15;
      if (a + m > s.to) a = r[0];
      const pk = hard && peak ? peak(d) : null;
      if (pk) {
        const b = Math.ceil(Math.max(s.from, pk[0]) / 15) * 15;
        const inPrefB = !task.pref || franjaOf(b) === task.pref;
        if (b + m <= Math.min(s.to, pk[1] + 30) && inPrefB) a = b;
      }
      const isPeak = !!pk && a >= pk[0] && a < pk[1];
      const fr = FRANJAS.find((f) => f.key === franjaOf(a));
      out.push({ date: d, start: fromMin(a), end: fromMin(a + m), minutes: m, inPref: !task.pref || franjaOf(a) === task.pref, peak: isPeak, label: `${dayName(d, from)} ${fr.icon} ${fromMin(a)}` });
      if (++perDay >= 2) break;
    }
  }
  // primero los de su franja; dentro, por fecha
  const sorted = out.sort((a, b) => (b.inPref ? 1 : 0) - (a.inPref ? 1 : 0) || (a.date + a.start).localeCompare(b.date + b.start));
  // ⚡ una ayudita, no más: el primer hueco en tu hora de energía pasa delante; el resto, por fecha
  const i = sorted.findIndex((x) => x.peak && x.inPref);
  if (i > 0) sorted.unshift(...sorted.splice(i, 1));
  return sorted.slice(0, max);
}

/** Pone la tarea en ese hueco de tu agenda (lo que contestas «sí, ahí»). */
export function scheduleTask(state, taskId, slot, uid) {
  const t = (state.tasks || []).find((x) => x.id === taskId);
  if (!t) return null;
  const ev = { id: uid('ev'), title: t.title, type: 'personal', date: slot.date, start: slot.start, end: slot.end, allDay: false, done: false, planned: true, taskId: t.id, challengeId: null, subjectId: null, big3: null };
  state.events.push(ev);
  return ev;
}

/** Tareas pendientes SIN hueco en la agenda, por orden de urgencia (las que hay que preguntar). */
export function unscheduled(state, now = today(), nowMin = null) {
  const order = suggestTasks(state, now, 999);
  return order.filter((x) => !scheduledBlock(state, x.task.id, now, nowMin)).map((x) => ({ ...x, missed: missedBlock(state, x.task.id, now) }));
}

// Briefing de la mañana: todo lo de tu día en una notificación (sin dejarse nada importante).
// La app lo prepara para hoy y los próximos días y lo guarda con tus datos en la nube;
// el robot de Supabase solo tiene que enviarlo a la hora que elijas.
import { evParts } from '../ui/evart.js';
import { addDays, today } from './dates.js';
import { itemsInRange, toMin } from './agenda.js';
import { todayPlan } from './studyplan.js';
import { streakOf, isDone, dayOk, neutral, dailiesOn } from './game.js';
import { budgetSummary, upcomingCharges, monthOf } from './money.js';
import { examOf } from './courses.js';

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
const eur = (n) => `${(Math.round(n * 100) / 100).toLocaleString('es-ES', { useGrouping: 'always' })} €`;

/** Título sin el emoji que pone la app sola (en un aviso solo cabe texto); el que eligió la persona se queda. */
const plain = (i, state) => evParts(i, state)[1];

export function computeBriefing(state, date = today()) {
  const d = new Date(`${date}T12:00`);
  const lines = [];
  // 1) agenda del día (o el plan aceptado)
  const items = itemsInRange(state, date, date)
    .filter((i) => !i.done && i.source !== 'study')
    .sort((a, b) => (a.allDay ? -1 : toMin(a.start)) - (b.allDay ? -1 : toMin(b.start)));
  if (items.length) {
    const first = items.slice(0, 3).map((i) => `${i.allDay ? '' : `${i.start} `}${plain(i, state)}`);
    lines.push(`Agenda, ${items.length === 1 ? '1 cosa' : `${items.length} cosas`}: ${first.join(' · ')}${items.length > 3 ? '…' : ''}`);
  }
  // 2) estudio que toca
  const tp = todayPlan(state, date);
  if (tp.total) {
    const subj = tp.blocks.map((b) => state.atpl.subjects.find((x) => x.id === b.subjectId)?.name).filter(Boolean);
    lines.push(`Estudio: ${hm(tp.total)} (${subj.slice(0, 2).join(', ')})`);
  }
  // 3) hábitos y racha
  const dailies = dailiesOn(state, date);
  const pend = dailies.filter((c) => !isDone(state, c, date)).length;
  // la racha que llega viva a ese día: si la víspera no está cumplida, ya se ha roto (no se avisa de una racha muerta)
  const eve = addDays(date, -1);
  const streak = dayOk(state, eve) || neutral(state, eve) ? streakOf(state, eve) : 0;
  if (dailies.length) lines.push(`Hábitos por hacer: ${pend}${streak ? ` · racha de ${streak} ${streak === 1 ? 'día' : 'días'}` : ''}`);
  // 4) tus prioridades
  const b3 = (state.big3?.[date] || []).filter((x) => !x.done);
  if (b3.length) lines.push(`Prioridades: ${b3.map((x) => x.text).join(' · ')}`);
  // 5) examen cerca
  const ex = state.atpl.subjects
    .filter((s) => s.status !== 'aprobada' && examOf(state, s) >= date)
    .map((s) => ({ s, d: Math.round((new Date(`${examOf(state, s)}T12:00`) - d) / 86400000) }))
    .sort((a, b) => a.d - b.d)[0];
  if (ex && ex.d <= 14) lines.push(ex.d === 0 ? `¡Hoy es el examen de ${ex.s.name}! Mucha suerte` : `Examen de ${ex.s.name} en ${ex.d} ${ex.d === 1 ? 'día' : 'días'}`);
  // 6) dinero: cobros de hoy y lo que puedes gastar
  const charges = upcomingCharges(state, date, 0).filter((c) => c.date === date);
  if (charges.length) lines.push(`Hoy se cobra: ${charges.map((c) => `${c.sub.name} (${eur(c.sub.amount)})`).join(', ')}`);
  const b = budgetSummary(state, monthOf(date), date);
  if (b.budget && b.perDay > 0) lines.push(`Hoy puedes gastar unos ${eur(b.perDay)}`);
  const title = `Buenos días · ${DIAS[d.getDay()]} ${d.getDate()}`;
  return { title, body: lines.join('\n') || 'Día libre: aprovecha para adelantar algo o descansar', streak };
}

/**
 * Briefing de la noche: SOBRE TODO la agenda de mañana, hora a hora (lo de hoy ya es agua pasada).
 * `date` es la noche en que se manda; habla de date + 1.
 * Devuelve { title, body, agenda: [{ start, end, ic, title, allDay }], extras: [{ ic, text }], empty }.
 */
export function computeNightBriefing(state, date = today()) {
  const t = addDays(date, 1);
  const d = new Date(`${t}T12:00`);
  // 1) la agenda completa de mañana (eventos, entrenos, bloques de estudio y exámenes), en orden
  const agenda = itemsInRange(state, t, t)
    .filter((i) => i.date === t && !i.done)
    .map((i) => ({ start: i.allDay ? '' : i.start || '', end: i.allDay ? '' : i.end || '', ic: evParts(i, state)[0], title: plain(i, state), allDay: !!i.allDay || !i.start }))
    .sort((x, y) => (x.allDay ? -1 : y.allDay ? 1 : toMin(x.start) - toMin(y.start)));
  // 2) lo poco que no está en la agenda pero conviene saber esta noche
  const extras = [];
  const b3 = (state.big3?.[t] || []).filter((x) => x.text && !x.done);
  if (b3.length) extras.push({ ic: 'bolt', text: `Prioridades: ${b3.map((x) => x.text).join(' · ')}` });
  const ex = state.atpl.subjects
    .filter((s) => s.status !== 'aprobada' && examOf(state, s) > t)
    .map((s) => ({ s, n: Math.round((new Date(`${examOf(state, s)}T12:00`) - d) / 86400000) }))
    .sort((x, y) => x.n - y.n)[0];
  if (ex && ex.n <= 7) extras.push({ ic: 'journal', text: `Examen de ${ex.s.name} en ${ex.n} ${ex.n === 1 ? 'día' : 'días'}` });
  const timed = agenda.filter((x) => !x.allDay);
  const n = agenda.length;
  const title = `Mañana, ${DIAS[d.getDay()]} ${d.getDate()}${n ? ` · ${timed.length ? `empiezas a las ${timed[0].start}` : `${n} ${n === 1 ? 'cosa' : 'cosas'}`}` : ''}`;
  const empty = !n && !extras.length;
  const rows = agenda.map((x) => `${x.allDay ? 'Todo el día' : x.start} · ${x.title}`);
  const body = empty
    ? 'Mañana no tienes nada en la agenda: día libre o para organizar con calma'
    : [...(n ? rows : ['Nada en la agenda']), ...extras.map((e) => e.text)].join('\n');
  return { title, body, agenda, extras, empty };
}

/** Briefings nocturnos de esta noche y las próximas (clave = la noche en que se manda). */
export function computeNightBriefings(state, from = today(), days = 7) {
  const out = {};
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    const { title, body } = computeNightBriefing(state, d);
    out[d] = { title, body };
  }
  return out;
}

/** Briefings de hoy y los próximos días (por si no abres la app). */
export function computeBriefings(state, from = today(), days = 3) {
  const out = {};
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    out[d] = computeBriefing(state, d);
  }
  return out;
}

/**
 * Avisos de tus eventos para los próximos días, ya con la antelación aplicada.
 * El robot solo tiene que mandar los que tocan en cada vuelta de 5 minutos.
 * at: hora local "AAAA-MM-DDTHH:MM" del aviso.
 */
/** Domingo a las 20:00: tu resumen de la semana (solo si lo pides en Avisos). */
export function weeklyReminders(from, days = 7) {
  return Array.from({ length: days }, (_, i) => addDays(from, i))
    .filter((d) => new Date(`${d}T12:00`).getDay() === 0)
    .map((d) => ({ at: `${d}T20:00`, title: 'Tu semana, lista', body: 'Mira cómo te ha ido. Es un minuto.', tag: `semana-${d}` }));
}

export function computePushQueue(state, from = today(), { days = 3, lead = 15, now = null, ownOnly = false } = {}) {
  const pad = (n) => String(n).padStart(2, '0');
  const out = [];
  for (const it of itemsInRange(state, from, addDays(from, days - 1))) {
    if (it.allDay || it.done || !it.start) continue;
    // aviso propio del evento (la campanita de la Agenda nueva): 5, 15 o 60 min antes
    const own = it.source === 'app' && it.ref?.remindMin > 0 ? +it.ref.remindMin : 0;
    if (!own && (ownOnly || (it.source === 'app' && it.ref?.planned))) continue; // bloques del organizador: demasiados avisos
    if (it.source !== 'app' && it.source !== 'plan') continue;
    const ld = own || lead;
    let m = toMin(it.start) - ld;
    let date = it.date;
    if (m < 0) {
      m += 1440;
      date = addDays(date, -1);
    }
    const at = `${date}T${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    if (now && at <= now) continue;
    out.push({ at, title: plain(it, state), body: `A las ${it.start}${ld ? ` · en ${ld === 60 ? '1 h' : `${ld} min`}` : ''}`, tag: `ev-${it.key}` });
  }
  return out.sort((a, b) => a.at.localeCompare(b.at)).slice(0, 40);
}

/** Huella de lo que el robot necesita para avisarte (para saber si hay que subirlo a la nube). */
export const notifySig = (st) => JSON.stringify([st?.pushQueue ?? null, st?.briefings ?? null, st?.nightBriefings ?? null]);

// Briefing de la mañana: todo lo de tu día en una notificación (sin dejarse nada importante).
// La app lo prepara para hoy y los próximos días y lo guarda con tus datos en la nube;
// el robot de Supabase solo tiene que enviarlo a la hora que elijas.
import { addDays, today } from './dates.js';
import { itemsInRange, toMin } from './agenda.js';
import { todayPlan } from './studyplan.js';
import { streakOf, isDone } from './game.js';
import { budgetSummary, upcomingCharges, monthOf } from './money.js';
import { examOf } from './courses.js';

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
const eur = (n) => `${(Math.round(n * 100) / 100).toLocaleString('es-ES', { useGrouping: 'always' })} €`;

export function computeBriefing(state, date = today()) {
  const d = new Date(`${date}T12:00`);
  const lines = [];
  // 1) agenda del día (o el plan aceptado)
  const items = itemsInRange(state, date, date)
    .filter((i) => !i.done && i.source !== 'study')
    .sort((a, b) => (a.allDay ? -1 : toMin(a.start)) - (b.allDay ? -1 : toMin(b.start)));
  if (items.length) {
    const first = items.slice(0, 3).map((i) => `${i.allDay ? '' : `${i.start} `}${i.title}`);
    lines.push(`📅 ${items.length === 1 ? '1 cosa' : `${items.length} cosas`}: ${first.join(' · ')}${items.length > 3 ? '…' : ''}`);
  }
  // 2) estudio que toca
  const tp = todayPlan(state, date);
  if (tp.total) {
    const subj = tp.blocks.map((b) => state.atpl.subjects.find((x) => x.id === b.subjectId)?.name).filter(Boolean);
    lines.push(`📚 Estudio: ${hm(tp.total)} (${subj.slice(0, 2).join(', ')})`);
  }
  // 3) hábitos y racha
  const dailies = state.challenges.filter((c) => c.type === 'diario');
  const pend = dailies.filter((c) => !isDone(state, c, date)).length;
  const streak = streakOf(state, addDays(date, -1));
  if (dailies.length) lines.push(`✅ ${pend} hábitos por hacer${streak ? ` · 🔥 racha de ${streak} ${streak === 1 ? 'día' : 'días'}` : ''}`);
  // 4) tus prioridades
  const b3 = (state.big3?.[date] || []).filter((x) => !x.done);
  if (b3.length) lines.push(`🎯 ${b3.map((x) => x.text).join(' · ')}`);
  // 5) examen cerca
  const ex = state.atpl.subjects
    .filter((s) => s.status !== 'aprobada' && examOf(state, s) >= date)
    .map((s) => ({ s, d: Math.round((new Date(`${examOf(state, s)}T12:00`) - d) / 86400000) }))
    .sort((a, b) => a.d - b.d)[0];
  if (ex && ex.d <= 14) lines.push(ex.d === 0 ? `📝 ¡Hoy es el examen de ${ex.s.name}! Mucha suerte` : `📝 Examen de ${ex.s.name} en ${ex.d} ${ex.d === 1 ? 'día' : 'días'}`);
  // 6) dinero: cobros de hoy y lo que puedes gastar
  const charges = upcomingCharges(state, date, 0).filter((c) => c.date === date);
  if (charges.length) lines.push(`💳 Hoy se cobra: ${charges.map((c) => `${c.sub.name} (${eur(c.sub.amount)})`).join(', ')}`);
  const b = budgetSummary(state, monthOf(date), date);
  if (b.budget && b.perDay > 0) lines.push(`💶 Hoy puedes gastar unos ${eur(b.perDay)}`);
  const title = `☀️ Buenos días · ${DIAS[d.getDay()]} ${d.getDate()}`;
  return { title, body: lines.join('\n') || 'Día libre: aprovecha para adelantar algo o descansar 😌', streak };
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

// Diario de una línea y "descubrimientos": comparamos tus días para ver
// qué cosas van de la mano con un mejor ánimo (o con estudiar más).
// No es ciencia: son pistas sacadas de TUS datos, con un mínimo de días.
import { addDays, today } from './dates.js';
import { pauseOn } from './game.js';

export const NOTE_MAX = 280;
export const MIN_DAYS = 7; // días con ánimo apuntado para empezar a sacar conclusiones
export const MIN_GROUP = 3; // días mínimos en cada lado de la comparación
export const MIN_DIFF = 0.4; // diferencia de ánimo (de 1 a 5) para que valga la pena contarlo

const studyMin = (state, d) => state.atpl.sessions.filter((s) => s.date === d).reduce((a, s) => a + s.minutes, 0);
const trained = (state, d) => state.workouts.some((w) => w.date === d);

/** Entradas del diario con nota, de la más nueva a la más antigua. */
export function diaryEntries(state) {
  return Object.entries(state.log)
    .filter(([, e]) => e?.note && String(e.note).trim())
    .map(([date, e]) => ({ date, note: String(e.note).trim(), mood: e.mood || null, sleep: e.sleep ?? null, trained: trained(state, date), study: studyMin(state, date) }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Cosas que pueden influir en tu día. Cada una dice si ese día "sí" o "no" (o null si no se sabe). */
function factors(state) {
  const list = [
    { key: 'sueno', yes: 'duermes 7 h o más', no: 'duermes menos', icon: '😴', test: (d, e) => (e?.sleep > 0 ? e.sleep >= 7 : null) },
    { key: 'entreno', yes: 'entrenas', no: 'no entrenas', icon: '🏋️', test: (d) => trained(state, d) },
    { key: 'agua', yes: 'bebes 8 vasos de agua', no: 'bebes menos agua', icon: '💧', test: (d, e) => (e && e.water !== undefined ? (+e.water || 0) >= 8 : null) },
    { key: 'estudio', yes: 'estudias 1 h o más', no: 'estudias menos', icon: '✈️', test: (d) => studyMin(state, d) >= 60 },
    { key: 'gasto', yes: 'no gastas nada', no: 'gastas algo', icon: '💶', test: (d, e) => (e && e.spend !== null && e.spend !== undefined && e.spend !== '' ? +e.spend === 0 : null) },
  ];
  for (const r of state.routines || []) {
    list.push({ key: `rt-${r.id}`, yes: `completas la rutina «${r.name}»`, no: 'no la completas', icon: r.icon || '⏰', test: (d) => !!state.routineDone?.[d]?.[r.id] });
  }
  for (const c of state.challenges.filter((x) => x.type === 'diario')) {
    list.push({ key: `ch-${c.id}`, yes: `cumples «${c.title}»`, no: 'no lo cumples', icon: '🎯', test: (d) => state.completions.some((x) => x.challengeId === c.id && x.date === d) });
  }
  return list;
}

const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/**
 * Descubrimientos: compara tu ánimo (y tus minutos de estudio) en los días que
 * haces algo frente a los que no. Devuelve { ready, moodDays, need, items }.
 */
export function discoveries(state, now = today(), days = 90) {
  const from = addDays(now, -(days - 1));
  const rows = [];
  for (let d = from > state.createdAt ? from : state.createdAt; d <= now; d = addDays(d, 1)) {
    if (pauseOn(state, d)) continue;
    rows.push({ d, e: state.log[d] || null });
  }
  const moodRows = rows.filter((r) => r.e?.mood);
  const items = [];
  if (moodRows.length >= MIN_DAYS) {
    for (const f of factors(state)) {
      const yes = [];
      const no = [];
      for (const r of moodRows) {
        const t = f.test(r.d, r.e);
        if (t === true) yes.push(r.e.mood);
        else if (t === false) no.push(r.e.mood);
      }
      if (yes.length < MIN_GROUP || no.length < MIN_GROUP) continue;
      const a = avg(yes);
      const b = avg(no);
      if (Math.abs(a - b) < MIN_DIFF) continue;
      items.push({ key: f.key, kind: 'animo', icon: f.icon, good: a > b, yes: f.yes, no: f.no, a, b, diff: a - b, n: yes.length + no.length });
    }
  }
  // Una más: ¿estudias más los días que duermes bien?
  const sleepRows = rows.filter((r) => r.e?.sleep > 0 && r.d < now);
  const s7 = sleepRows.filter((r) => r.e.sleep >= 7).map((r) => studyMin(state, r.d));
  const s6 = sleepRows.filter((r) => r.e.sleep < 7).map((r) => studyMin(state, r.d));
  if (s7.length >= MIN_GROUP && s6.length >= MIN_GROUP) {
    const a = avg(s7);
    const b = avg(s6);
    if (Math.abs(a - b) >= 15) items.push({ key: 'sueno-estudio', kind: 'estudio', icon: '😴', good: a > b, yes: 'duermes 7 h o más', no: 'duermes menos', a, b, diff: a - b, n: s7.length + s6.length });
  }
  items.sort((x, y) => Math.abs(y.kind === 'estudio' ? y.diff / 30 : y.diff) - Math.abs(x.kind === 'estudio' ? x.diff / 30 : x.diff));
  return { ready: moodRows.length >= MIN_DAYS, moodDays: moodRows.length, need: Math.max(0, MIN_DAYS - moodRows.length), items };
}

/** Lo que escribiste tal día como hoy hace 1 semana, 1 mes o 1 año (si hay). */
export function memories(state, now = today()) {
  const back = [
    ['Hace una semana', addDays(now, -7)],
    ['Hace un mes', (() => {
      const d = new Date(`${now}T12:00`);
      d.setMonth(d.getMonth() - 1);
      return d.toISOString().slice(0, 10);
    })()],
    ['Hace un año', `${+now.slice(0, 4) - 1}${now.slice(4)}`],
  ];
  return back.map(([label, date]) => ({ label, date, note: state.log[date]?.note?.trim() })).filter((m) => m.note);
}

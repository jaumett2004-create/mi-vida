// Rueda de la vida: una vez al mes puntúas del 1 al 10 cada área de tu vida.
// Se compara con el mes anterior y con tus stats reales (si te das un 8 en deporte
// pero Físico apenas ha subido, te lo señala).
import { addDays, today } from './dates.js';
import { snapAt } from './game.js';
import { statOf } from './stats.js';

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const monthName = (m) => `${MESES[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const monthOf = (d) => d.slice(0, 7);
const shift = (m, n) => {
  const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const lastDay = (m) => addDays(`${shift(m, 1)}-01`, -1);

export function defaultAreas(state) {
  const atpl = (state?.atpl?.courses || []).some((c) => c.template === 'atpl');
  return [
    { key: 'salud', name: 'Salud', icon: '❤️', stats: ['social', 'fisico'] },
    { key: 'deporte', name: 'Deporte', icon: '🏃', stats: ['fisico'] },
    { key: 'estudio', name: atpl ? 'Estudio ATPL' : 'Estudios', icon: atpl ? '✈️' : '📚', stats: ['intelecto'] },
    { key: 'dinero', name: 'Dinero', icon: '💶', stats: ['finanzas'] },
    { key: 'pareja', name: 'Pareja', icon: '💞', stats: [] },
    { key: 'amigos', name: 'Amigos y familia', icon: '👨‍👩‍👧', stats: [] },
    { key: 'ocio', name: 'Ocio', icon: '🎮', stats: [] },
    { key: 'crecimiento', name: 'Crecimiento personal', icon: '🌱', stats: ['mente', 'disciplina'] },
  ];
}

export const areasOf = (state) => (state.wheel?.areas?.length ? state.wheel.areas : defaultAreas(state));
export const scoresOf = (state, month) => state.wheel?.scores?.[month] || null;

/** ¿Toca puntuar? Desde el día 25 se puntúa el mes en curso; hasta el día 5, el anterior. */
export function dueMonth(state, now = today()) {
  const day = +now.slice(8, 10);
  const m = day >= 25 ? monthOf(now) : day <= 5 ? shift(monthOf(now), -1) : null;
  if (!m || scoresOf(state, m)) return null;
  if (state.createdAt > lastDay(m)) return null; // la app aún no existía
  return m;
}

/** Cuánto ha cambiado cada stat durante el mes. */
export function monthStatDelta(state, month, now = today()) {
  const start = snapAt(state, addDays(`${month}-01`, -1)) || snapAt(state, `${month}-01`);
  const endDay = lastDay(month) < now ? lastDay(month) : now;
  const end = snapAt(state, endDay);
  if (!start || !end) return null;
  const out = {};
  for (const k of Object.keys(end.values)) out[k] = (end.values[k] ?? 0) - (start.values[k] ?? 0);
  return out;
}

const fmt1 = (n) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toLocaleString('es-ES', { maximumFractionDigits: 1 })}`;

/** Comparación con tus stats reales y con el mes anterior: [{ kind, icon, text }]. */
export function wheelInsights(state, month, now = today()) {
  const sc = scoresOf(state, month);
  if (!sc) return [];
  const out = [];
  const delta = monthStatDelta(state, month, now);
  const prev = scoresOf(state, shift(month, -1));
  for (const a of areasOf(state)) {
    const v = sc[a.key];
    if (!v) continue;
    if (delta && a.stats?.length) {
      const d = a.stats.reduce((s, k) => s + (delta[k] ?? 0), 0) / a.stats.length;
      const names = a.stats.map((k) => statOf(k).name).join(' y ');
      if (v >= 7 && d < 0.5) out.push({ kind: 'warn', icon: '🤔', area: a.key, text: `Te das un ${v} en ${a.name}, pero ${names} apenas ${a.stats.length > 1 ? 'han' : 'ha'} subido (${fmt1(d)}). ¿Lo estás registrando, o te estás poniendo nota de más?` });
      else if (v <= 4 && d >= 2) out.push({ kind: 'good', icon: '💪', area: a.key, text: `Te das un ${v} en ${a.name}, pero ${names} ${a.stats.length > 1 ? 'han' : 'ha'} subido ${fmt1(d)}. Lo estás haciendo mejor de lo que crees.` });
    }
    if (prev?.[a.key]) {
      const c = v - prev[a.key];
      if (c >= 2) out.push({ kind: 'up', icon: '📈', area: a.key, text: `${a.name}: de ${prev[a.key]} a ${v}. ¡Gran mes!` });
      else if (c <= -2) out.push({ kind: 'down', icon: '📉', area: a.key, text: `${a.name}: de ${prev[a.key]} a ${v}. ¿Qué ha pasado este mes?` });
    }
  }
  const low = areasOf(state)
    .filter((a) => sc[a.key])
    .sort((x, y) => sc[x.key] - sc[y.key])[0];
  if (low && sc[low.key] <= 6) out.push({ kind: 'tip', icon: '🎯', area: low.key, text: `Tu área más baja es ${low.name} (${sc[low.key]}). Elige una cosa pequeña para mejorarla este mes.` });
  return out;
}

export { shift as shiftMonth, monthOf as monthKey };

// Rueda de la vida: una vez al mes puntúas del 1 al 10 cada área de tu vida y ves cómo cambia de un mes a otro.
import { addDays, today } from './dates.js';

/** A qué dedicas el día: estudio, trabajo o las dos cosas (ajuste antiguo; hoy el área se renombra en la rueda). */
const FOCUS = { estudio: ['Estudios', '📚'], trabajo: ['Trabajo', '💼'], ambos: ['Estudio y trabajo', '🎯'] };

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const monthName = (m) => `${MESES[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const monthOf = (d) => d.slice(0, 7);
const shift = (m, n) => {
  const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const lastDay = (m) => addDays(`${shift(m, 1)}-01`, -1);

export function defaultAreas(state) {
  const [area, icon] = FOCUS[state?.settings?.focusArea] || FOCUS.estudio;
  return [
    { key: 'salud', name: 'Salud', icon: '❤️' },
    { key: 'deporte', name: 'Deporte', icon: '🏃' },
    { key: 'estudio', name: area, icon },
    { key: 'dinero', name: 'Dinero', icon: '💶' },
    { key: 'pareja', name: 'Pareja', icon: '💞' },
    { key: 'amigos', name: 'Amigos y familia', icon: '👨‍👩‍👧' },
    { key: 'ocio', name: 'Ocio', icon: '🎮' },
    { key: 'crecimiento', name: 'Crecimiento personal', icon: '🌱' },
  ];
}

const AUTO = new Set(['⭐', ...Object.values(FOCUS).map((f) => f[1]), ...defaultAreas().map((a) => a.icon)]);
/** ¿El emoji del área lo puso la persona? */
export const ownArea = (a) => !!a.icon && !AUTO.has(a.icon);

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

/** Qué ha cambiado respecto al mes anterior: [{ kind, icon, text }]. */
export function wheelInsights(state, month, now = today()) {
  const sc = scoresOf(state, month);
  if (!sc) return [];
  const out = [];
  const prev = scoresOf(state, shift(month, -1));
  for (const a of areasOf(state)) {
    const v = sc[a.key];
    if (!v) continue;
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

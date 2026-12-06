// Hábitos enlazados: se completan solos con lo que ya apuntas.
//   link: { kind: 'estudio' | 'entreno', minutes }
//   · estudio → suma todos los minutos de estudio del día (cualquier asignatura o curso)
//   · entreno → suma todos los minutos de entreno del día (cualquier deporte)
// Si el hábito tiene meta con cantidad en minutos, se rellena la cantidad; si no, se marca
// como hecho al llegar a los minutos. Si luego borras sesiones y ya no llegas, se desmarca
// (solo lo que marcó la app, nunca lo que marcaste tú a mano).
import { toggleChallenge, setAmount, completionFor } from './game.js';

export const LINKS = [
  { key: 'estudio', name: 'Estudio', icon: '📚' },
  { key: 'entreno', name: 'Entreno', icon: '🏋️' },
];

/** Minutos de ese tipo hechos ese día. */
export function linkedMinutes(state, kind, date) {
  if (kind === 'estudio') return state.atpl.sessions.filter((s) => s.date === date).reduce((a, s) => a + (+s.minutes || 0), 0);
  if (kind === 'entreno') return state.workouts.filter((w) => w.date === date).reduce((a, w) => a + (+w.minutes || 0), 0);
  return 0;
}

export { guessLink } from './linkguess.js';

const goalInMinutes = (ch) => ch.goal?.amount > 0 && /^min/i.test(ch.goal.unit || '');

/** Revisa los hábitos enlazados de ese día. Devuelve los que acaba de completar. */
export function syncLinked(state, date) {
  const done = [];
  for (const ch of state.challenges) {
    const l = ch.link;
    if (!l?.kind || ch.type !== 'diario') continue;
    const mins = linkedMinutes(state, l.kind, date);
    if (goalInMinutes(ch)) {
      const cur = state.completions.find((c) => c.challengeId === ch.id && c.date === date);
      const target = Math.min(mins, ch.goal.amount * 5);
      // solo sube (si apuntaste a mano más minutos, se respetan)
      if (mins > 0 && (!cur || (cur.auto && cur.amount !== target) || (!cur.auto && cur.amount < target))) {
        const before = cur?.amount || 0;
        const r = setAmount(state, ch.id, target, date);
        if (r?.completion) r.completion.auto = true;
        if (r?.done && before < ch.goal.amount) done.push(ch);
      } else if (!mins && cur?.auto) state.completions = state.completions.filter((c) => c !== cur);
      continue;
    }
    if (ch.goal?.amount > 0) continue; // meta en otra unidad: no se puede deducir
    const need = Math.max(1, +l.minutes || 1);
    const cur = completionFor(state, ch, date);
    if (mins >= need && !cur) {
      const r = toggleChallenge(state, ch.id, date);
      if (r.completion) {
        r.completion.auto = true;
        done.push(ch);
      }
    } else if (mins < need && cur?.auto && cur.date === date) state.completions = state.completions.filter((c) => c !== cur);
  }
  return done;
}

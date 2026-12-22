// Dibujo de lo que pone la app sola en la agenda (entreno fijo, examen, plan de estudio y bloques del organizador).
// Los datos no cambian: el emoji automático sigue en el título guardado y aquí se enseña un dibujo en su lugar.
// Los emojis que eligió la persona (en el título, en el ámbito o en su curso) se respetan.
import { esc } from './dom.js';
import { ic, sportIcName } from './icons.js';
import { TEMPLATES } from '../state/courses.js';

const AUTO = [['📚 ', 'book'], ['🎯 ', 'target']]; // lo que añade el organizador (src/state/planner.js)

/** [dibujo o '', título sin el emoji automático] de un elemento de la agenda o de un bloque del organizador. */
export function evParts(e, state) {
  const t = String(e.title ?? '');
  const cut = (p, n) => (t.startsWith(p) ? [n, t.slice(p.length)] : ['', t]);
  if (e.source === 'study') return cut('📖 ', 'book');
  if (e.source === 'plan') {
    const s = state.sports.find((x) => x.id === e.ref?.sportId);
    return cut(`${s?.icon ?? '🏅'} `, sportIcName(s?.name));
  }
  if (e.source === 'exam') {
    const c = e.ref?.courseId ? state.atpl.courses?.find((x) => x.id === e.ref.courseId) : e.ref?.template ? e.ref : null;
    if (c && c.icon !== TEMPLATES.find((x) => x.key === c.template)?.icon) return ['', t]; // icono elegido por la persona
    return cut(`${c?.icon ?? '📝'} `, 'cap');
  }
  const auto = e.ref?.planned || e.planned || /^(est-|p\d)/.test(e.key || '');
  if (auto) for (const [p, n] of AUTO) if (t.startsWith(p)) return [n, t.slice(p.length)];
  return ['', t];
}
export const evTitle = (e, state) => (([n, t]) => `${n ? `${ic(n)} ` : ''}${esc(t)}`)(evParts(e, state));
/** Solo el texto, para frases. */
export const evName = (e, state) => esc(evParts(e, state)[1]);

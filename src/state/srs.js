// Tarjetas de repaso con repetición espaciada (estilo Anki).
// Cada tarjeta vuelve justo cuando estás a punto de olvidarla: cuanto mejor la sabes,
// más días tarda en volver.
import { addDays, today } from './dates.js';

export const GRADES = [
  { key: 'otra', name: 'Otra vez', color: '#ff5f57' },
  { key: 'dificil', name: 'Difícil', color: '#ffb347' },
  { key: 'bien', name: 'Bien', color: '#34d399' },
  { key: 'facil', name: 'Fácil', color: '#4fa8ff' },
];

const MIN_EASE = 1.3;
const MAX_INTERVAL = 365;

export function newCard(uid, subjectId, front, back, now = today()) {
  return { id: uid('k'), subjectId, front, back, created: now, due: now, interval: 0, ease: 2.5, reps: 0, lapses: 0 };
}

/**
 * Calcula cómo queda la tarjeta tras responder (sin modificarla).
 *  - Otra vez: vuelve hoy mismo (al final de la sesión) y baja la facilidad.
 *  - Difícil: el intervalo crece poco.
 *  - Bien: el intervalo se multiplica por la facilidad (≈ 2,5).
 *  - Fácil: crece más y sube la facilidad.
 */
export function schedule(card, grade, now = today()) {
  let { interval, ease, reps, lapses } = card;
  if (grade === 'otra') {
    lapses += reps > 0 ? 1 : 0;
    ease = Math.max(MIN_EASE, ease - 0.2);
    interval = 0;
    reps = 0;
  } else if (reps === 0) {
    // tarjeta nueva o recién fallada
    interval = { dificil: 1, bien: 1, facil: 4 }[grade];
    if (grade === 'facil') ease += 0.15;
    if (grade === 'dificil') ease = Math.max(MIN_EASE, ease - 0.15);
    reps = 1;
  } else {
    const base = Math.max(1, interval);
    if (grade === 'dificil') {
      interval = Math.max(base + 1, Math.round(base * 1.2));
      ease = Math.max(MIN_EASE, ease - 0.15);
    } else if (grade === 'bien') {
      interval = Math.max(base + 1, Math.round(base * ease));
    } else {
      interval = Math.max(base + 2, Math.round(base * ease * 1.3));
      ease += 0.15;
    }
    reps++;
  }
  interval = Math.min(MAX_INTERVAL, interval);
  return { ...card, interval, ease: Math.round(ease * 100) / 100, reps, lapses, due: addDays(now, interval) };
}

/** Texto corto con el próximo intervalo de cada botón ("10 min", "1 d", "4 d"…). */
export function previewIntervals(card, now = today()) {
  const out = {};
  for (const g of GRADES) {
    const c = schedule(card, g.key, now);
    out[g.key] = c.interval === 0 ? '<1 d' : c.interval < 30 ? `${c.interval} d` : `${Math.round(c.interval / 30)} m`;
  }
  return out;
}

export const dueCards = (cards, now = today(), subjectId = null) =>
  cards.filter((c) => c.due <= now && (!subjectId || c.subjectId === subjectId));

/** Aplica una respuesta: actualiza la tarjeta y cuenta el repaso del día. */
export function review(state, cardId, grade, now = today()) {
  const i = state.cards.findIndex((c) => c.id === cardId);
  if (i < 0) return null;
  state.cards[i] = schedule(state.cards[i], grade, now);
  state.reviews[now] = (state.reviews[now] || 0) + 1;
  return state.cards[i];
}

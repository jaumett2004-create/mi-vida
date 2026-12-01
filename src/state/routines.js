// Rutinas encadenadas (apilar hábitos): una secuencia de pasos que se hace de corrido,
// por ejemplo «☀️ mañana: levantarme → tarjetas → estudio». Completarla entera da un bonus.
import { today } from './dates.js';
import { logComplete } from './daylog.js';

export const ROUTINE_BONUS = 20; // XP de Disciplina (y monedas) por completar una rutina entera
export const ROUTINE_ICONS = ['☀️', '🌙', '🏋️', '📚', '🧘', '⚡'];

/** Rutinas de ejemplo, con los desafíos que encuentre por su título. */
export function defaultRoutines(challenges, uid) {
  const find = (...titles) => titles.map((t) => challenges.find((c) => c.type === 'diario' && c.title === t)?.id).filter(Boolean);
  return [
    { id: uid('rt'), name: 'Rutina de mañana', icon: '☀️', steps: find('Levantarme a mi hora', 'Repasar tarjetas', '2 h de estudio', '2 h de estudio del ATPL').map((id) => ({ kind: 'challenge', id })) },
    {
      id: uid('rt'),
      name: 'Rutina de noche',
      icon: '🌙',
      steps: [...find('Apuntar gastos', 'Planificar el día siguiente', 'Leer').map((id) => ({ kind: 'challenge', id })), { kind: 'registro' }],
    },
  ].filter((r) => r.steps.length);
}

/** ¿Está hecho un paso hoy? (isDone viene de game.js para no crear dependencias circulares) */
export function stepDone(state, step, isDone, now = today()) {
  if (step.kind === 'registro') return logComplete(state.log[now]);
  const ch = state.challenges.find((c) => c.id === step.id);
  return ch ? isDone(state, ch, now) : true; // un desafío borrado no bloquea la rutina
}

export function validSteps(state, routine) {
  return routine.steps.filter((s) => s.kind === 'registro' || state.challenges.some((c) => c.id === s.id));
}

export function routineProgress(state, routine, isDone, now = today()) {
  const steps = validSteps(state, routine);
  const done = steps.filter((s) => stepDone(state, s, isDone, now)).length;
  return { done, total: steps.length, complete: steps.length > 0 && done === steps.length };
}

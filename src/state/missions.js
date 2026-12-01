// Misiones sorpresa: cada día una misión extra al azar con recompensa doble.
// Algunas se completan solas (la app lo detecta); otras las marcas tú.
import { dayOfYear } from './dates.js';
import { WATER_GOAL, logComplete } from './daylog.js';

export const MISSION_MULTIPLIER = 2;

export const MISSIONS = [
  { id: 'estudio50', text: 'Estudia ATPL 50 minutos (dos bloques de 25)', stat: 'intelecto', xp: 45, goal: (c) => [c.studyMinutes, 50] },
  { id: 'estudio60', text: 'Dedica 1 h a una asignatura del ATPL', stat: 'intelecto', xp: 50, goal: (c) => [c.studyMinutes, 60] },
  { id: 'tarjetas20', text: 'Repasa 20 tarjetas', stat: 'intelecto', xp: 35, goal: (c) => [c.reviews, 20] },
  { id: 'agua', text: `Bebe ${WATER_GOAL} vasos de agua y apúntalo`, stat: 'fisico', xp: 30, goal: (c) => [c.water, WATER_GOAL] },
  { id: 'registro', text: 'Completa el registro del día (sueño, ánimo, gastos y agua)', stat: 'disciplina', xp: 30, goal: (c) => [c.logComplete ? 1 : 0, 1] },
  { id: 'cinco', text: 'Completa 5 desafíos diarios', stat: 'disciplina', xp: 40, goal: (c) => [c.dailiesDone, 5] },
  { id: 'ocho', text: 'Completa 8 desafíos diarios', stat: 'disciplina', xp: 55, goal: (c) => [c.dailiesDone, 8] },
  { id: 'entreno30', text: 'Entrena al menos 30 minutos y regístralo', stat: 'fisico', xp: 45, goal: (c) => [c.workoutMinutes, 30] },
  { id: 'amigo', text: 'Escribe a alguien con quien hace tiempo que no hablas', stat: 'social', xp: 35 },
  { id: 'familia', text: 'Llama a tu familia, aunque sean 10 minutos', stat: 'social', xp: 35 },
  { id: 'sinGastos', text: 'Pasa el día sin gastos innecesarios', stat: 'finanzas', xp: 35 },
  { id: 'presupuesto', text: 'Revisa los gastos de la semana', stat: 'finanzas', xp: 35 },
  { id: 'lectura', text: 'Lee 30 minutos sin móvil cerca', stat: 'mente', xp: 35 },
  { id: 'paseo', text: 'Sal a caminar 20 minutos sin auriculares', stat: 'mente', xp: 30 },
  { id: 'gratitud', text: 'Escribe 3 cosas que te han salido bien hoy', stat: 'mente', xp: 25 },
  { id: 'madrugar', text: 'Empieza a estudiar antes de las 9:00', stat: 'disciplina', xp: 35 },
  { id: 'planifica', text: 'Planifica los próximos 3 días en la agenda', stat: 'disciplina', xp: 35 },
  { id: 'cocina', text: 'Cocina algo sano en casa', stat: 'fisico', xp: 30 },
];

/** Misión del día: siempre la misma para la misma fecha. */
export function missionOfDay(date) {
  const n = dayOfYear(date) * 13 + Number(date.slice(0, 4)) * 7;
  return MISSIONS[n % MISSIONS.length];
}

export const missionReward = (m) => m.xp * MISSION_MULTIPLIER;

/** Progreso automático [hecho, objetivo] o null si es manual. */
export function missionProgress(m, ctx) {
  if (!m.goal) return null;
  const [done, goal] = m.goal(ctx);
  return { done: Math.min(done, goal), goal, complete: done >= goal };
}

/** Datos del día que usan las misiones automáticas. */
export function missionContext(state, date, dailiesDone) {
  const log = state.log[date];
  return {
    studyMinutes: state.atpl.sessions.filter((s) => s.date === date).reduce((a, s) => a + s.minutes, 0),
    reviews: state.reviews[date] || 0,
    water: +log?.water || 0,
    logComplete: logComplete(log),
    dailiesDone,
    workoutMinutes: state.workouts.filter((w) => w.date === date).reduce((a, w) => a + w.minutes, 0),
  };
}

/** Segundos que quedan hasta medianoche. */
export function secondsToMidnight(now = new Date()) {
  const m = new Date(now);
  m.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((m - now) / 1000));
}

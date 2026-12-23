// Cómo empieza alguien nuevo: una sola parte encendida y de 1 a 3 hábitos elegidos por esa persona.
import { MODULES, defaultState } from './store.js';
import { guessKind } from './habitlook.js';
import { guessLink, guessWhen } from './linkguess.js';

/** Lo que se puede querer mejorar primero: qué parte enciende y qué hábitos pequeños propone. */
export const AREAS = [
  { key: 'dia', mod: 'tareas', icon: 'list', name: 'Ordenar mi día', habits: ['Hacer lo importante primero', 'Planificar el día siguiente', 'Ordenar 10 minutos', 'Levantarme a mi hora'] },
  { key: 'estudio', mod: 'estudios', icon: 'book', name: 'Estudiar mejor', habits: ['Estudiar 25 minutos', 'Repasar 10 minutos', 'Móvil lejos al estudiar', 'Planificar el día siguiente'] },
  { key: 'cuerpo', mod: 'entreno', icon: 'dumbbell', name: 'Moverme más', habits: ['Entrenar 20 minutos', 'Andar 30 minutos', 'Estirar 5 minutos', 'Fruta o verdura en cada comida'] },
  { key: 'sueno', mod: 'sueno', icon: 'moon', name: 'Dormir mejor', habits: ['Acostarme a mi hora', 'Móvil fuera de la cama', 'Sin café por la tarde', 'Levantarme a mi hora'] },
  { key: 'calma', mod: 'notas', icon: 'leaf', name: 'Sentirme mejor', habits: ['Salir a la calle 10 minutos', 'Leer 10 páginas', 'Hablar con un amigo o familiar', 'Escribir una línea en el diario'] },
  { key: 'dinero', mod: 'dinero', icon: 'euro', name: 'Gastar mejor', habits: ['Apuntar gastos', 'No comprar por impulso', 'Llevar comida de casa', 'Café en casa'] },
];
export const MAX_FIRST = 3;

/** ¿Se puede haber hecho ya a esta hora? «Acostarme a mi hora» o «Sin café por la tarde» solo se saben por la noche. */
export function canBeDone(title, hour) {
  const t = String(title).toLowerCase();
  const late = guessWhen(t) === 'noche' || /fuera de la cama|^(sin|no) /.test(t);
  return !late || hour >= 20 || hour < 4;
}

/** ¿Está recién estrenada? Nada apuntado y los hábitos son justo los que venían de ejemplo. */
export function isFresh(state) {
  if (state.settings?.onboarded || Object.keys(state.log || {}).length || state.completions?.length || state.events?.length || state.tasks?.length || state.notes?.length || state.workouts?.length || state.money?.expenses?.length) return false;
  const sig = (s) => s.challenges.map((c) => `${c.type}|${c.title}`).sort().join('\n');
  return !state.challenges?.length || sig(state) === sig(defaultState(state.createdAt));
}

/** Deja la app lista para esa persona. Solo se usa con isFresh(): nunca quita nada de quien ya la usa. */
export function applyStart(state, { area = null, habits = [], sleepOk = false } = {}, uid) {
  if (!isFresh(state)) return false;
  const a = AREAS.find((x) => x.key === area);
  state.challenges = [...new Set(habits.map((t) => String(t).trim().slice(0, 60)).filter(Boolean))].slice(0, MAX_FIRST).map((title) => ({ id: uid('d'), title, stat: guessKind(title), type: 'diario', when: guessWhen(title), link: guessLink(title) }));
  const on = a ? a.mod : 'tareas';
  state.settings.modules = Object.fromEntries(MODULES.map((m) => [m.key, m.key === on && (on !== 'sueno' || sleepOk)]));
  state.freezes = Math.max(1, state.freezes || 0); // un comodín de regalo: fallar un día al empezar no rompe la racha
  state.settings.onboarded = true;
  return true;
}

// Sincronización entre dispositivos: decide qué hacer comparando lo de este
// aparato con lo guardado en la nube. Sin red ni librerías: así se puede probar.
//
// meta (se guarda en este dispositivo):
//   syncedAt  → fecha (de la nube) de la última versión que este aparato conoce
//   dirty     → hay cambios aquí que aún no se han subido
//   changedAt → cuándo fue el último cambio hecho aquí
// remote: { updated_at } o null si en la nube aún no hay nada.

/** ¿Tiene datos de verdad (no es una app recién instalada)? */
export function hasData(state) {
  if (!state) return false;
  // Cualquier cosa que haya apuntado la persona cuenta (antes solo miraba hábitos, estudio,
  // registro y entrenos: un aparato con solo gastos o eventos parecía vacío y se sobrescribía).
  const n = (x) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0);
  const m = state.money || {};
  const lists = [
    state.completions, state.atpl?.sessions, state.atpl?.tests, state.log, state.workouts,
    state.events, state.cards, state.reminders, state.redemptions, state.purchases,
    state.big3, state.trainingPlan, state.eventTypes, state.customExercises, state.gymRoutines, state.diary,
    m.expenses, m.incomes, m.goals, m.subs, m.accounts, m.transfers, m.budgets, m.ants,
  ];
  return lists.some((x) => n(x) > 0);
}

/**
 * Devuelve qué hacer: 'push' (subir lo de aquí), 'pull' (traer lo de la nube),
 * 'merge' (los dos aparatos cambiaron cosas: se juntan, no se pierde ninguna),
 * 'ask' (preguntar: la primera vez y ambos tienen datos) o 'none'.
 */
export function decide(meta, remote, localHasData) {
  const first = !meta?.syncedAt;
  if (!remote) return 'push';
  if (first) return localHasData ? 'ask' : 'pull';
  const remoteNewer = remote.updated_at > meta.syncedAt;
  if (remoteNewer && !meta.dirty) return 'pull';
  // antes aquí ganaba uno entero y lo del otro se perdía; ahora se juntan
  if (remoteNewer && meta.dirty) return 'merge';
  return meta.dirty ? 'push' : 'none';
}

/** Pequeño resumen para enseñar al elegir qué datos conservar. */
export function summary(state) {
  const days = Object.keys(state?.history || {}).length;
  const level = state?.history ? Object.values(state.history).slice(-1)[0]?.level : null;
  return { level: level ?? 1, days, completions: state?.completions?.length || 0 };
}

/**
 * Al traer datos de la nube, un pomodoro que está corriendo en ESTE aparato no se pierde.
 * (Antes: el iPad guardaba algo mientras estudiabas en el iPhone, y al volver el iPhone
 * traía lo del iPad, que no tenía reloj → el reloj se borraba y no se apuntaba el tiempo.)
 * Solo gana el de la nube si es un reloj empezado después que el de aquí.
 * Devuelve { state, kept } (kept = se ha conservado el reloj de aquí).
 */
export function keepLocalTimer(local, remote) {
  const mine = local?.atpl?.timer;
  if (!mine || !remote?.atpl) return { state: remote, kept: false };
  const t0 = (t) => t.t0 ?? t.startedAt;
  const theirs = remote.atpl.timer;
  if (theirs && t0(theirs) >= t0(mine)) return { state: remote, kept: false };
  // si lo paraste en el otro aparato, allí ya se guardó la sesión: no se resucita
  if ((remote.atpl.sessions || []).some((x) => x.t0 != null && x.t0 === t0(mine))) return { state: remote, kept: false };
  return { state: { ...remote, atpl: { ...remote.atpl, timer: mine } }, kept: true };
}

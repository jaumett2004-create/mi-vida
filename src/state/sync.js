// Sincronización entre dispositivos: decide qué hacer comparando lo de este
// aparato con lo guardado en la nube. Sin red ni librerías: así se puede probar.
//
// meta (se guarda en este dispositivo):
//   syncedAt  → fecha (de la nube) de la última versión que este aparato conoce
//   dirty     → hay cambios aquí que aún no se han subido
//   changedAt → cuándo fue el último cambio hecho aquí
//   rev       → cuenta los cambios hechos aquí (para saber si se tocó algo mientras se subía)
//   owner     → de qué cuenta son los datos de este aparato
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
    m.expenses, m.incomes, m.goals, m.subs, m.accounts, m.transfers, m.budgets, m.ants, m.cats,
  ];
  // haber hecho la bienvenida (y elegido hábitos), una tarea o una nota también son datos: antes se pisaban sin avisar
  if (+m.limit > 0 || state.settings?.onboarded || n(state.tasks) || n(state.notes)) return true;
  return lists.some((x) => n(x) > 0);
}

/**
 * Devuelve qué hacer: 'push' (subir lo de aquí), 'pull' (traer lo de la nube),
 * 'merge' (los dos tienen cosas: se juntan, no se pierde ninguna) o 'none'.
 * (Antes la primera vez se preguntaba «¿con cuáles te quedas?»: había que tirar unos. Ahora se juntan.)
 */
export function decide(meta, remote, localHasData) {
  const first = !meta?.syncedAt;
  if (!remote) return localHasData || !first ? 'push' : 'none'; // una app sin estrenar no tiene nada que subir
  if (first) return localHasData ? 'merge' : 'pull';
  // «distinta», no «más reciente»: el reloj del otro aparato puede ir atrasado
  const remoteNewer = Date.parse(remote.updated_at) !== Date.parse(meta.syncedAt);
  if (remoteNewer && !meta.dirty) return 'pull';
  // antes aquí ganaba uno entero y lo del otro se perdía; ahora se juntan
  if (remoteNewer && meta.dirty) return 'merge';
  return meta.dirty ? 'push' : 'none';
}

/**
 * Hasta el 31/12/2026, lo que tocabas mientras se estaba subiendo lo anterior se daba por subido sin estarlo.
 * Se reconoce porque el último cambio es posterior a la última subida: hay que volver a subirlo.
 */
export const wasMissed = (meta) => !!(meta?.syncedAt && !meta.dirty && meta.changedAt && meta.changedAt > meta.syncedAt);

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

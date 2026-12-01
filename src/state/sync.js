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
  return !!state && ((state.completions?.length || 0) + (state.atpl?.sessions?.length || 0) + Object.keys(state.log || {}).length + (state.workouts?.length || 0) > 0);
}

/**
 * Devuelve qué hacer: 'push' (subir lo de aquí), 'pull' (traer lo de la nube),
 * 'ask' (preguntar: la primera vez y ambos tienen datos) o 'none'.
 */
export function decide(meta, remote, localHasData) {
  const first = !meta?.syncedAt;
  if (!remote) return 'push';
  if (first) return localHasData ? 'ask' : 'pull';
  const remoteNewer = remote.updated_at > meta.syncedAt;
  if (remoteNewer && !meta.dirty) return 'pull';
  if (remoteNewer && meta.dirty) return (meta.changedAt || '') > remote.updated_at ? 'push' : 'pull'; // gana el cambio más reciente
  return meta.dirty ? 'push' : 'none';
}

/** Pequeño resumen para enseñar al elegir qué datos conservar. */
export function summary(state) {
  const days = Object.keys(state?.history || {}).length;
  const level = state?.history ? Object.values(state.history).slice(-1)[0]?.level : null;
  return { level: level ?? 1, days, completions: state?.completions?.length || 0 };
}

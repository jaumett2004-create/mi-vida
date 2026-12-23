// Datos de bienestar dentro del registro de cada día (state.log).
export const HEALTH_KEYS = ['sleep', 'bed', 'wake', 'sq', 'sf', 'mood', 'water', 'weight'];

/** ¿Ha dicho que sí a apuntar bienestar? (sin respuesta = no) */
export const healthOk = (state) => state?.settings?.health === true;

/** ¿Hay algo de bienestar apuntado? */
export const hasHealth = (state) => Object.values(state?.log || {}).some((d) => HEALTH_KEYS.some((k) => (Array.isArray(d?.[k]) ? d[k].length : d?.[k])));

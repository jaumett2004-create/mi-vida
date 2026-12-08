// Cuando algo falla en la app de alguien, se apunta (sin datos personales: solo qué falló y dónde)
// para poder arreglarlo. Lo recibe el robot y lo guarda en Supabase → Table Editor → mi_vida_errors.
import { CLOUD } from '../config.js';

const MAX = 5; // como mucho 5 avisos por sesión: si algo falla en bucle, no inunda
const seen = new Set();
let sent = 0;

const token = () => {
  try {
    const k = Object.keys(localStorage).find((x) => /^sb-.+-auth-token$/.test(x));
    return k ? JSON.parse(localStorage.getItem(k))?.access_token : null;
  } catch {
    return null;
  }
};

/** Apunta un fallo. place: dónde estaba (pestaña). Nunca rompe nada si no puede enviarlo. */
export function reportError(err, place = '') {
  try {
    if (!CLOUD.url || !navigator.onLine || sent >= MAX) return;
    const message = String(err?.message || err || 'Error desconocido').slice(0, 500);
    // ruido del navegador o de extensiones que no es de la app
    if (/ResizeObserver loop|Script error\.?$|Load failed|NetworkError|Failed to fetch/i.test(message)) return;
    if (seen.has(message)) return;
    seen.add(message);
    sent++;
    const t = token();
    fetch(`${CLOUD.url}/functions/v1/mi-vida/error`, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: CLOUD.key, ...(t ? { Authorization: `Bearer ${t}` } : {}) },
      body: JSON.stringify({
        message,
        stack: String(err?.stack || '').slice(0, 2000),
        place: String(place || document.getElementById('app')?.dataset.tab || '').slice(0, 200),
        version: document.querySelector('script[type=module][src*="assets/"]')?.getAttribute('src')?.match(/index-([\w-]+)\.js/)?.[1] || 'dev',
        device: navigator.userAgent.slice(0, 200),
      }),
    }).catch(() => {});
  } catch {
    /* apuntar un fallo nunca debe causar otro */
  }
}

export function watchErrors() {
  if (!import.meta.env?.PROD) return; // mientras se programa no hace falta
  addEventListener('error', (e) => reportError(e.error || e.message));
  addEventListener('unhandledrejection', (e) => reportError(e.reason));
}

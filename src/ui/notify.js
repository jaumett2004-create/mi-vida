// 🔔 Avisos en el iPhone: briefing de la mañana, racha en peligro y tus eventos de la agenda
import { CLOUD } from '../config.js';
import { esc, toast, openSheet, closeSheet } from './dom.js';

const FUNC = () => `${CLOUD.url}/functions/v1/mi-vida`;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && 'ontouchend' in document);
const installed = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

function b64ToBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

const NOTIFY_DEFAULT = { on: false, briefing: '07:00', briefing_on: true, evening: '20:30', evening_on: true, events_on: true, events_min: 15 };
const LEADS = [5, 10, 15, 30, 60];
export const notifyCfg = (state) => ({ ...NOTIFY_DEFAULT, ...(state.settings.notify || {}) });

export function notifyStatusText(app) {
  const c = notifyCfg(app.state);
  if (!c.on) return 'Desactivados';
  return [c.briefing_on ? `☀️ ${c.briefing}` : '', c.evening_on ? `🔥 ${c.evening}` : '', c.events_on ? `⏰ ${c.events_min} min antes` : ''].filter(Boolean).join(' · ') || 'Activados';
}

async function currentSub() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 3000))]);
  return (await reg?.pushManager?.getSubscription()) || null;
}

/** Al cerrar sesión: este aparato deja de recibir los avisos de esa cuenta. */
export async function forgetThisDevice(app) {
  try {
    const sub = await currentSub();
    if (!sub) return;
    await app.cloud.client.from('mi_vida_push').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
  } catch {
    /* sin red: el robot lo olvidará cuando Apple diga que ya no existe */
  }
}

async function saveRow(app, sub, cfg) {
  const row = {
    endpoint: sub.endpoint,
    user_id: app.cloud.user.id,
    sub: sub.toJSON(),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid',
    briefing: cfg.briefing,
    briefing_on: cfg.briefing_on,
    evening: cfg.evening,
    evening_on: cfg.evening_on,
    updated_at: new Date().toISOString(),
  };
  const { error } = await app.cloud.client.from('mi_vida_push').upsert(row);
  if (error) throw error;
  // las horas son tuyas, no del aparato: se aplican también a tu otro iPhone o iPad
  const { endpoint, sub: _s, tz: _t, ...times } = row;
  await app.cloud.client.from('mi_vida_push').update(times).eq('user_id', row.user_id);
}

/** Activa los avisos en este aparato (tiene que ser al tocar un botón). */
async function enable(app, cfg) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) throw new Error(isIOS() && !installed() ? 'instalar' : 'nosoporta');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('permiso');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const r = await fetch(`${FUNC()}/key`);
    if (!r.ok) throw new Error('robot');
    const { key } = await r.json();
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key) });
  }
  await saveRow(app, sub, cfg);
  return sub;
}

const WHY = {
  instalar: 'En el iPhone, los avisos solo funcionan con la app instalada: abre la web en Safari → botón Compartir → «Añadir a pantalla de inicio», y actívalos desde ahí.',
  nosoporta: 'Este navegador no admite avisos. En iPhone o iPad hace falta iOS 16.4 o más reciente y la app instalada en la pantalla de inicio.',
  permiso: 'Has dicho que no a los avisos. Para activarlos: Ajustes del iPhone → Notificaciones → Datum → Permitir.',
  robot: 'El servicio de avisos no responde ahora mismo. Prueba en un rato.',
};

export async function openNotify(app) {
  const saved = notifyCfg(app.state);
  if (!app.cloud?.user) {
    return openSheet({ title: '🔔 Avisos', footer: false, body: '<p>Para recibir avisos tienes que haber entrado con tu cuenta. Así el aviso sabe qué contarte aunque tengas la app cerrada.</p>' });
  }
  // "activados" es de cada aparato: puede que en el iPhone sí y en el iPad todavía no
  const here = !!(await currentSub());
  const c = { ...saved, on: saved.on && here };
  openSheet({
    title: '🔔 Avisos en tu iPhone',
    body: `
      <div class="nt-row"><span><b>☀️ Briefing de la mañana</b><small>Tu día en un mensaje: agenda, estudio, hábitos, prioridades, examen y dinero</small></span><input type="time" name="briefing" value="${c.briefing}" /><label class="nt-sw"><input type="checkbox" name="briefing_on" ${c.briefing_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>🔥 Racha en peligro</b><small>Solo si a esa hora aún no has llegado al mínimo de hábitos</small></span><input type="time" name="evening" value="${c.evening}" /><label class="nt-sw"><input type="checkbox" name="evening_on" ${c.evening_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>⏰ Tus eventos</b><small>Minutos antes de cada evento de la agenda</small></span><select name="events_min" aria-label="Cuánto antes">${LEADS.map((m) => `<option value="${m}" ${+c.events_min === m ? 'selected' : ''}>${m} min</option>`).join('')}</select><label class="nt-sw"><input type="checkbox" name="events_on" ${c.events_on ? 'checked' : ''} /><i></i></label></div>
      <p class="note" data-msg>${c.on ? '✅ Avisos activados en este aparato.' : saved.on ? 'Ya los tienes en otro aparato. Pulsa «Activar» para recibirlos también en este.' : 'Pulsa «Activar» y di que sí cuando el iPhone pregunte.'}</p>
      ${c.on ? '<button type="button" class="btn" data-test>📨 Mandarme un aviso de prueba</button>' : ''}`,
    submitLabel: c.on ? 'Guardar' : '🔔 Activar avisos',
    onDelete: c.on
      ? async () => {
          try {
            const sub = await currentSub();
            if (sub) {
              await app.cloud.client.from('mi_vida_push').delete().eq('endpoint', sub.endpoint);
              await sub.unsubscribe();
            }
          } catch {
            /* nada */
          }
          // si tu otro aparato sigue con avisos, se siguen preparando para él
          let others = 0;
          try {
            const { count } = await app.cloud.client.from('mi_vida_push').select('endpoint', { count: 'exact', head: true }).eq('user_id', app.cloud.user.id);
            others = count || 0;
          } catch {
            /* sin red */
          }
          app.act((st) => void (st.settings.notify = { ...notifyCfg(st), on: others > 0 }), { undoable: false, label: '🔕 Avisos desactivados en este aparato' });
        }
      : null,
    onMount: (box) =>
      box.querySelector('[data-test]')?.addEventListener('click', async () => {
        const msg = box.querySelector('[data-msg]');
        msg.textContent = 'Enviando…';
        try {
          const sub = await currentSub();
          if (!sub) {
            msg.textContent = '⚠️ Este aparato no tiene la suscripción de avisos. Pulsa «Borrar» y vuelve a activarlos.';
            return;
          }
          const r = await fetch(`${FUNC()}/test`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
          let j = {};
          try {
            j = await r.json();
          } catch {
            /* sin cuerpo */
          }
          if (r.ok && j.ok) msg.textContent = '📨 Enviado: te llegará en unos segundos. Si estás dentro de la app puede no verse: sal a la pantalla de inicio.';
          else if (r.status === 404) msg.textContent = `⚠️ El robot no encuentra este aparato (404). Pulsa «Borrar», vuelve a activar y prueba otra vez. [${(sub.endpoint || '').slice(8, 30)}…]`;
          else msg.textContent = `⚠️ El robot respondió ${r.status}${j.error ? `: ${j.error}` : j.ok === false ? ': no pudo entregar el aviso' : ''}. Mándale una captura a Claude.`;
        } catch (err) {
          msg.textContent = `⚠️ Sin conexión con el robot (${err.message}).`;
        }
      }),
    onSubmit: (f, form) => {
      const cfg = { on: true, briefing: f.get('briefing') || '07:00', briefing_on: !!f.get('briefing_on'), evening: f.get('evening') || '20:30', evening_on: !!f.get('evening_on'), events_on: !!f.get('events_on'), events_min: +f.get('events_min') || 15 };
      const msg = form.querySelector('[data-msg]');
      msg.textContent = 'Activando…';
      enable(app, cfg)
        .then(() => {
          app.act((st) => void (st.settings.notify = cfg), { undoable: false, label: c.on ? '🔔 Avisos guardados' : `🔔 Avisos activados${cfg.briefing_on ? ` · briefing a las ${cfg.briefing}` : ''}` });
          closeSheet();
        })
        .catch((e) => (msg.textContent = WHY[e.message] || `No se ha podido: ${e.message}`));
      return false;
    },
  });
}

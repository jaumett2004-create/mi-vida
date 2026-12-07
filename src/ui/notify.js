// 🔔 Avisos en el iPhone (briefing de la mañana y racha en peligro)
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

const NOTIFY_DEFAULT = { on: false, briefing: '07:00', briefing_on: true, evening: '20:30', evening_on: true };
export const notifyCfg = (state) => ({ ...NOTIFY_DEFAULT, ...(state.settings.notify || {}) });

export function notifyStatusText(app) {
  const c = notifyCfg(app.state);
  if (!c.on) return 'Desactivados';
  return [c.briefing_on ? `☀️ ${c.briefing}` : '', c.evening_on ? `🔥 ${c.evening}` : ''].filter(Boolean).join(' · ') || 'Activados';
}

async function currentSub() {
  if (!('serviceWorker' in navigator)) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager?.getSubscription();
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
  robot: 'El robot de avisos aún no está instalado en tu Supabase. Mira los pasos en «⚡ Automatizaciones → Instalar el robot».',
};

export function openNotify(app) {
  const c = notifyCfg(app.state);
  if (!app.cloud?.user) {
    return openSheet({ title: '🔔 Avisos', footer: false, body: '<p>Para recibir avisos necesitas entrar con tu cuenta (Perfil → Ajustes → ☁️ Entrar). Así el aviso sabe qué contarte aunque tengas la app cerrada.</p>' });
  }
  openSheet({
    title: '🔔 Avisos en tu iPhone',
    body: `
      <div class="nt-row"><span><b>☀️ Briefing de la mañana</b><small>Tu día en un mensaje: agenda, estudio, hábitos, prioridades, examen y dinero</small></span><input type="time" name="briefing" value="${c.briefing}" /><label class="nt-sw"><input type="checkbox" name="briefing_on" ${c.briefing_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>🔥 Racha en peligro</b><small>Solo si a esa hora aún no has marcado nada</small></span><input type="time" name="evening" value="${c.evening}" /><label class="nt-sw"><input type="checkbox" name="evening_on" ${c.evening_on ? 'checked' : ''} /><i></i></label></div>
      <p class="note" data-msg>${c.on ? '✅ Avisos activados en este aparato.' : 'Pulsa «Activar» y di que sí cuando el iPhone pregunte.'}</p>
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
          app.act((st) => void (st.settings.notify = { ...notifyCfg(st), on: false }), { undoable: false, label: '🔕 Avisos desactivados' });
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
      const cfg = { on: true, briefing: f.get('briefing') || '07:00', briefing_on: !!f.get('briefing_on'), evening: f.get('evening') || '20:30', evening_on: !!f.get('evening_on') };
      const msg = form.querySelector('[data-msg]');
      msg.textContent = 'Activando…';
      enable(app, cfg)
        .then(() => {
          app.act((st) => void (st.settings.notify = cfg), { undoable: false, label: `🔔 Avisos activados${cfg.briefing_on ? ` · briefing a las ${cfg.briefing}` : ''}` });
          closeSheet();
        })
        .catch((e) => (msg.textContent = WHY[e.message] || `No se ha podido: ${e.message}`));
      return false;
    },
  });
}

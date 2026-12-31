// 🔔 Avisos en el iPhone: briefing de la mañana, briefing de la noche (lo de mañana), racha en peligro y tus eventos
import { ic } from './icons.js';
import { CLOUD } from '../config.js';
import { esc, toast, openSheet, closeSheet } from './dom.js';
import { WIND_DOWN } from '../state/sleepplus.js';
import { isIOS, installed, openInstall } from './install.js';

const FUNC = () => `${CLOUD.url}/functions/v1/mi-vida`;

function b64ToBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

const NOTIFY_DEFAULT = { on: false, briefing: '07:00', briefing_on: true, night: '22:00', night_on: true, evening: '20:30', evening_on: true, events_on: true, events_min: 15, bed_on: true, bed_min: 60 };
const LEADS = [5, 10, 15, 30, 60];
export const notifyCfg = (state) => ({ ...NOTIFY_DEFAULT, ...(state.settings.notify || {}) });

export function notifyStatusText(app) {
  const c = notifyCfg(app.state);
  if (!c.on) return 'Desactivados';
  return [c.briefing_on ? `Mañana ${c.briefing}` : '', c.night_on ? `Noche ${c.night}` : '', c.evening_on ? `Racha ${c.evening}` : '', c.events_on ? `Eventos ${c.events_min} min antes` : '', c.bed_on ? `Dormir ${c.bed_min} min antes` : ''].filter(Boolean).join(' · ') || 'Activados';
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
    night: cfg.night,
    night_on: cfg.night_on,
    evening: cfg.evening,
    evening_on: cfg.evening_on,
    updated_at: new Date().toISOString(),
  };
  let { error } = await app.cloud.client.from('mi_vida_push').upsert(row);
  // si en Supabase aún no está la columna del briefing nocturno, se guarda lo demás (y avisamos)
  if (error && /night/.test(error.message || '')) {
    delete row.night;
    delete row.night_on;
    ({ error } = await app.cloud.client.from('mi_vida_push').upsert(row));
    if (!error) toast(`${ic('moon')} Para el briefing nocturno falta un paso en Supabase (docs/app/avisos.md).`, { kind: 'bad' });
  }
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
  const r = await fetch(`${FUNC()}/key`).catch(() => null);
  if (!r?.ok) throw new Error('robot');
  const key = b64ToBytes((await r.json()).key);
  let sub = await reg.pushManager.getSubscription();
  // si este aparato se apuntó con otra llave (p. ej. una que el robot no llegó a guardar), se vuelve a apuntar
  if (sub && !sameKey(sub.options?.applicationServerKey, key)) {
    await sub.unsubscribe().catch(() => {});
    sub = null;
  }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await saveRow(app, sub, cfg);
  return sub;
}

function sameKey(buf, bytes) {
  if (!buf) return true; // el navegador no la enseña: no se puede comparar
  const a = new Uint8Array(buf);
  return a.length === bytes.length && a.every((x, i) => x === bytes[i]);
}

/** ¿Se le puede preguntar aquí por los avisos? (con cuenta, en un aparato que puede y sin haber contestado ya) */
export function canAskNotify(app) {
  return !!app.cloud?.user && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Notification.permission === 'default' && (installed() || /Android/i.test(navigator.userAgent));
}

/** Desde la bienvenida: los activa con las horas de siempre (o las que ya tuviera). Si falla, el error dice por qué. */
export async function quickNotify(app) {
  const cfg = { ...notifyCfg(app.state), on: true };
  if (cfg.weekly_on === undefined) cfg.weekly_on = true;
  try {
    await Promise.race([enable(app, cfg), new Promise((_, no) => setTimeout(() => Notification.permission === 'granted' && no(new Error('robot')), 25000))]);
  } catch (e) {
    throw new Error(WHY[e.message] ? `${WHY[e.message]} Puedes seguir sin ellos.` : 'No se han podido activar. Prueba más tarde en Ajustes, Avisos.');
  }
  app.act((st) => void (st.settings.notify = cfg), { undoable: false, silent: true });
}

const WHY = {
  instalar: 'En el iPhone, los avisos solo funcionan con la app instalada: abre la web en Safari → botón Compartir → «Añadir a pantalla de inicio», y actívalos desde ahí.',
  nosoporta: 'Este navegador no admite avisos. En iPhone o iPad hace falta iOS 16.4 o más reciente y la app instalada en la pantalla de inicio.',
  permiso: 'Has dicho que no a los avisos. Para activarlos: Ajustes del iPhone → Notificaciones → Konsta → Permitir.',
  robot: 'El servicio de avisos no responde ahora mismo. Prueba en un rato.',
};

export async function openNotify(app) {
  const saved = notifyCfg(app.state);
  if (!app.cloud?.user) {
    return openSheet({ title: `${ic('bell')} Avisos`, footer: false, body: '<p>Para recibir avisos tienes que haber entrado con tu cuenta. Así el aviso sabe qué contarte aunque tengas la app cerrada.</p>' });
  }
  // "activados" es de cada aparato: puede que en el iPhone sí y en el iPad todavía no
  const here = !!(await currentSub());
  const c = { ...saved, on: saved.on && here };
  openSheet({
    title: `${ic('bell')} Avisos en tu iPhone`,
    body: `
      <div class="nt-row"><span><b>${ic('sun')} Tu día, por la mañana</b><small>Tu día en un mensaje: agenda, estudio, hábitos, prioridades, examen y dinero</small></span><input type="time" name="briefing" value="${c.briefing}" /><label class="nt-sw"><input type="checkbox" name="briefing_on" ${c.briefing_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>${ic('moon')} Mañana, por la noche</b><small>Solo lo de mañana: a qué hora empiezas, estudio, prioridades, examen y cobros</small></span><input type="time" name="night" value="${c.night}" /><label class="nt-sw"><input type="checkbox" name="night_on" ${c.night_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>${ic('flame')} Racha en peligro</b><small>Solo si a esa hora aún no has llegado al mínimo de hábitos</small></span><input type="time" name="evening" value="${c.evening}" /><label class="nt-sw"><input type="checkbox" name="evening_on" ${c.evening_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>${ic('moon')} Hora de dormir</b><small>«Deja el móvil»: antes de tu hora de acostarte (la calcula Sueño con tu objetivo y tu hora de levantarte)</small></span><select name="bed_min" aria-label="Cuánto antes de dormir">${WIND_DOWN.map((m) => `<option value="${m}" ${+c.bed_min === m ? 'selected' : ''}>${m} min</option>`).join('')}</select><label class="nt-sw"><input type="checkbox" name="bed_on" ${c.bed_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>${ic('clock')} Tus eventos</b><small>Minutos antes de cada evento de la agenda</small></span><select name="events_min" aria-label="Cuánto antes">${LEADS.map((m) => `<option value="${m}" ${+c.events_min === m ? 'selected' : ''}>${m} min</option>`).join('')}</select><label class="nt-sw"><input type="checkbox" name="events_on" ${c.events_on ? 'checked' : ''} /><i></i></label></div>
      <div class="nt-row"><span><b>${ic('calendar')} Resumen de la semana</b><small>El domingo a las 20:00</small></span><label class="nt-sw"><input type="checkbox" name="weekly_on" ${!c.on || c.weekly_on === true ? 'checked' : ''} /><i></i></label></div>
      ${isIOS() && !installed() ? '<button type="button" class="btn" data-ins>Antes, ponla en tu pantalla de inicio</button>' : ''}
      <p class="note" data-msg>${c.on ? `${ic('checkCircle')} Avisos activados en este aparato.` : saved.on ? 'Ya los tienes en otro aparato. Pulsa «Activar» para recibirlos también en este.' : 'Pulsa «Activar» y di que sí cuando el iPhone pregunte.'}</p>
      ${c.on ? `<button type="button" class="btn" data-test>${ic('send')} Mandarme un aviso de prueba</button>` : ''}`,
    submitLabel: c.on ? 'Guardar' : 'Activar avisos',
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
          app.act((st) => void (st.settings.notify = { ...notifyCfg(st), on: others > 0 }), { undoable: false, label: `${ic('mute')} Avisos desactivados en este aparato` });
        }
      : null,
    onMount: (box) => {
      box.querySelector('[data-ins]')?.addEventListener('click', openInstall);
      box.querySelector('[data-test]')?.addEventListener('click', async () => {
        const msg = box.querySelector('[data-msg]');
        msg.textContent = 'Enviando…';
        try {
          const sub = await currentSub();
          if (!sub) {
            msg.textContent = 'Este aparato no tiene la suscripción de avisos. Pulsa «Borrar» y vuelve a activarlos.';
            return;
          }
          const r = await fetch(`${FUNC()}/test`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
          let j = {};
          try {
            j = await r.json();
          } catch {
            /* sin cuerpo */
          }
          if (r.ok && j.ok) msg.textContent = 'Enviado: te llegará en unos segundos. Si estás dentro de la app puede no verse: sal a la pantalla de inicio.';
          else if (j.code === 'no-device') msg.textContent = 'Este aparato no está en la lista de avisos. Pulsa «Borrar» y vuelve a activarlos.';
          else msg.textContent = `El servicio de avisos respondió ${r.status}${j.error ? `: ${j.error}` : ''}. Mándale una captura a Claude.`;
        } catch (err) {
          msg.textContent = `Sin conexión con el robot (${err.message}).`;
        }
      });
    },
    onSubmit: (f, form) => {
      const cfg = { on: true, weekly_on: !!f.get('weekly_on'), briefing: f.get('briefing') || '07:00', briefing_on: !!f.get('briefing_on'), night: f.get('night') || '22:00', night_on: !!f.get('night_on'), evening: f.get('evening') || '20:30', evening_on: !!f.get('evening_on'), events_on: !!f.get('events_on'), events_min: +f.get('events_min') || 15, bed_on: !!f.get('bed_on'), bed_min: +f.get('bed_min') || 60 };
      const msg = form.querySelector('[data-msg]');
      msg.textContent = 'Activando…';
      enable(app, cfg)
        .then(() => {
          app.act((st) => void (st.settings.notify = cfg), { undoable: false, label: c.on ? `${ic('bell')} Avisos guardados` : `${ic('bell')} Avisos activados${cfg.briefing_on ? ` · briefing a las ${cfg.briefing}` : ''}` });
          closeSheet();
        })
        .catch((e) => (msg.textContent = WHY[e.message] || `No se ha podido: ${e.message}`));
      return false;
    },
  });
}

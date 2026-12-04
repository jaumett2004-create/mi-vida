// 🔔 Avisos en el iPhone (briefing de la mañana y racha en peligro)
// ⚡ Automatizaciones con Atajos de Apple (Apple Pay, Salud y "Oye Siri, apunta…")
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
  permiso: 'Has dicho que no a los avisos. Para activarlos: Ajustes del iPhone → Notificaciones → Mi vida → Permitir.',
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

// ---------------- ⚡ Automatizaciones ----------------

async function ensureToken(app) {
  const c = app.cloud.client;
  const { data } = await c.from('mi_vida_tokens').select('token').eq('user_id', app.cloud.user.id).maybeSingle();
  if (data?.token) return data.token;
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const token = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const { error } = await c.from('mi_vida_tokens').upsert({ user_id: app.cloud.user.id, token });
  if (error) throw error;
  return token;
}

const copyBtn = (text, label = 'Copiar') => `<button type="button" class="btn small au-copy" data-copy="${esc(text)}">📋 ${label}</button>`;

export async function openAutomations(app) {
  if (!app.cloud?.user) {
    return openSheet({ title: '⚡ Automatizaciones', footer: false, body: '<p>Primero entra con tu cuenta (Perfil → Ajustes → ☁️ Entrar): lo que apunten los Atajos llega a tu cuenta y aparece en todos tus aparatos.</p>' });
  }
  const box = openSheet({ title: '⚡ Que se apunte solo', footer: false, wide: true, body: '<p class="note">Preparando tu código…</p>' });
  let token;
  try {
    token = await ensureToken(app);
  } catch {
    box.querySelector('.sheet-body').innerHTML = `<p>Falta instalar el robot en tu Supabase (2 pasos de copiar y pegar). Mira los pasos en <a href="https://github.com/jaumett2004-create/mi-vida/blob/main/docs/atajos.md" target="_blank" rel="noopener">esta guía</a>.</p>`;
    return;
  }
  const url = `${FUNC()}/apunta?t=${token}`;
  box.querySelector('.sheet-body').innerHTML = `
    <p class="au-intro">Con la app <b>Atajos</b> del iPhone, estas cosas se apuntan <b>sin abrir Mi vida</b>. Cada atajo usa tu dirección personal:</p>
    <div class="au-url"><code>${esc(url)}</code>${copyBtn(url, 'Copiar dirección')}</div>
    <p class="note">Es como una llave: no la compartas. Si alguna vez la compartes por error, avísame y la cambiamos.</p>

    <details class="au-card" open><summary>💳 <b>Pago con Apple Pay → gasto apuntado</b></summary>
      <ol>
        <li>Abre <b>Atajos</b> → pestaña <b>Automatización</b> → <b>＋</b> → <b>Cartera</b> (o «Transacción»).</li>
        <li>Elige tus tarjetas y marca <b>Ejecutar inmediatamente</b>. Siguiente.</li>
        <li>Nueva automatización en blanco → añade la acción <b>Obtener contenido de URL</b>.</li>
        <li>En URL pega tu dirección ${copyBtn(url)}</li>
        <li>Toca la flechita ▸ : <b>Método: POST</b>, <b>Cuerpo: JSON</b>, y añade 3 campos de texto:<br/>
          <code>tipo</code> = <code>gasto</code> ${copyBtn('gasto')}<br/>
          <code>importe</code> = variable <b>Importe</b> (de la transacción)<br/>
          <code>concepto</code> = variable <b>Comercio</b></li>
        <li>Listo. La próxima vez que pagues, aparecerá en Dinero con su categoría (Mercadona → Súper, Repsol → Transporte…).</li>
      </ol></details>

    <details class="au-card"><summary>🎙️ <b>«Oye Siri, apunta…» → va solo a su sitio</b></summary>
      <ol>
        <li>Atajos → pestaña <b>Atajos</b> → <b>＋</b>. Ponle de nombre <b>Apunta</b> (es lo que dirás a Siri).</li>
        <li>Añade <b>Dictar texto</b> (idioma: español).</li>
        <li>Añade <b>Obtener contenido de URL</b> con tu dirección ${copyBtn(url)} · <b>POST</b> · <b>JSON</b> con:<br/>
          <code>tipo</code> = <code>texto</code> ${copyBtn('texto')}<br/>
          <code>texto</code> = variable <b>Texto dictado</b></li>
        <li>Prueba: <i>«Oye Siri, apunta»</i> y luego dices, por ejemplo:</li>
      </ol>
      <ul class="au-ex">
        <li>«12 euros en el súper» → 💸 Dinero (Súper)</li>
        <li>«me han pagado 50 euros» → 💰 Ingreso</li>
        <li>«he estudiado 45 minutos de derecho» → 📚 Estudio</li>
        <li>«he corrido media hora» → 🏃 Entreno</li>
        <li>«he leído» → ✅ marca tu hábito «Leer»</li>
        <li>cualquier otra cosa → 📓 a tu diario de hoy (no se pierde)</li>
      </ul></details>

    <details class="au-card"><summary>❤️ <b>Salud: pasos y sueño → hábitos marcados solos</b></summary>
      <ol>
        <li>Atajos → <b>Automatización</b> → <b>＋</b> → <b>Hora del día</b>: 22:00, diariamente, <b>Ejecutar inmediatamente</b>.</li>
        <li>Acción <b>Buscar muestras de salud</b>: tipo <b>Pasos</b>, fecha de inicio <b>hoy</b>. Luego <b>Calcular estadísticas → Suma</b>.</li>
        <li>Acción <b>Buscar muestras de salud</b>: tipo <b>Análisis del sueño</b>, inicio <b>en las últimas 24 horas</b>, valor <b>Dormido</b>. Luego <b>Calcular estadísticas → Suma</b> y <b>Convertir a horas</b>.</li>
        <li><b>Obtener contenido de URL</b> con tu dirección ${copyBtn(url)} · <b>POST</b> · <b>JSON</b>:<br/>
          <code>tipo</code> = <code>salud</code> ${copyBtn('salud')}<br/>
          <code>pasos</code> = la suma de pasos · <code>sueno</code> = las horas de sueño</li>
        <li>Si llegas a tus 10.000 pasos o a las horas de «Dormir 7 h», se marcan solos ✅ y el sueño se apunta en tu registro.</li>
      </ol></details>

    <div class="au-test"><button type="button" class="btn primary" data-try>⚡ Probar ahora</button><small data-try-msg>Manda «he leído 20 minutos» como si fuera Siri.</small></div>`;
  box.querySelector('.sheet-body').addEventListener('click', async (e) => {
    const c = e.target.closest('[data-copy]');
    if (c) {
      try {
        await navigator.clipboard.writeText(c.dataset.copy);
        toast('📋 Copiado');
      } catch {
        prompt('Copia esto:', c.dataset.copy);
      }
      return;
    }
    if (e.target.closest('[data-try]')) {
      const m = box.querySelector('[data-try-msg]');
      m.textContent = 'Enviando…';
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'texto', texto: 'he leído 20 minutos' }) });
        if (!r.ok) throw new Error(r.status);
        m.textContent = '✅ Recibido por el robot. Ahora la app lo recoge…';
        setTimeout(() => app.cloud.sync(), 800);
      } catch (err) {
        m.textContent = `No llega al robot (${err.message}). ¿Está instalado y con «Verify JWT» desactivado?`;
      }
    }
  });
}

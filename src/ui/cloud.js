// Cuenta y sincronización (iPhone ⇄ iPad) con Supabase, un servicio gratuito.
// Cada usuario solo puede leer y escribir SU fila (lo garantiza la base de datos).
// Si no hay internet, la app sigue funcionando igual y sube los cambios al volver.
import { CLOUD } from '../config.js';
import { decide, hasData, summary } from '../state/sync.js';
import { normalize } from '../state/store.js';
import { esc, toast, openSheet, closeSheet, showOverlay, hideOverlay } from './dom.js';

const META_KEY = 'mi-vida-nube';
const BACKUP_KEY = 'mi-vida-antes-de-nube'; // lo que había antes de traer datos de la nube
const TABLE = 'mi_vida';
export const cloudReady = () => !!(CLOUD.url && CLOUD.key);

const readMeta = () => {
  try {
    return JSON.parse(localStorage.getItem(META_KEY)) || {};
  } catch {
    return {};
  }
};
const writeMeta = (m) => {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m));
  } catch {
    /* nada */
  }
};
const deviceName = () => (/iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document ? 'iPad' : /iPhone/.test(navigator.userAgent) ? 'iPhone' : 'Navegador');

export class Cloud {
  constructor(app, { client = null } = {}) {
    this.app = app;
    this.client = client; // en las pruebas se pasa uno falso
    this.user = null;
    this.meta = readMeta();
    this.status = 'off'; // off | idle | syncing | error | offline
    this.lastError = null;
    this._timer = null;
    this._busy = false;
  }

  async init() {
    if (!this.client) {
      if (!cloudReady()) return;
      const { createClient } = await import('@supabase/supabase-js');
      this.client = createClient(CLOUD.url, CLOUD.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    }
    const { data } = await this.client.auth.getSession();
    this.user = data?.session?.user ?? null;
    this.client.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setTimeout(() => this._newPassword(), 300);
      const was = this.user?.id;
      this.user = session?.user ?? null;
      if (this.user && this.user.id !== was) this.sync();
      this.app.render?.();
    });
    if (this.user) await this.sync();
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && this.sync());
    addEventListener('online', () => this.sync());
    setInterval(() => document.visibilityState === 'visible' && this.sync(), 45000);
  }

  /** Se llama cada vez que se guarda algo en este dispositivo. */
  changed() {
    if (this._applying) return;
    this.meta = { ...this.meta, dirty: true, changedAt: new Date().toISOString() };
    writeMeta(this.meta);
    if (!this.user) return;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.sync(), 2500);
  }

  async _remote() {
    const { data, error } = await this.client.from(TABLE).select('updated_at, device').eq('user_id', this.user.id).maybeSingle();
    if (error) throw error;
    return data;
  }

  async _push() {
    const updated_at = new Date().toISOString();
    const { error } = await this.client.from(TABLE).upsert({ user_id: this.user.id, data: this.app.state, updated_at, device: deviceName() });
    if (error) throw error;
    this.meta = { ...this.meta, syncedAt: updated_at, dirty: false };
    writeMeta(this.meta);
  }

  async _pull() {
    const { data, error } = await this.client.from(TABLE).select('data, updated_at').eq('user_id', this.user.id).single();
    if (error) throw error;
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(this.app.state));
    } catch {
      /* sin espacio: seguimos */
    }
    this._applying = true;
    this.app.replaceState(normalize(data.data));
    this._applying = false;
    this.meta = { ...this.meta, syncedAt: data.updated_at, dirty: false };
    writeMeta(this.meta);
  }

  /** Compara y sube o baja lo que toque. */
  async sync({ force = null } = {}) {
    if (!this.user || this._busy) return;
    if (!navigator.onLine) {
      this.status = 'offline';
      return;
    }
    this._busy = true;
    this.status = 'syncing';
    try {
      const remote = await this._remote();
      const what = force || decide(this.meta, remote, hasData(this.app.state));
      if (what === 'push') await this._push();
      else if (what === 'pull') await this._pull();
      else if (what === 'ask') {
        this._busy = false;
        return this._askWhich();
      }
      this.status = 'idle';
      this.lastError = null;
      await this._inbox();
    } catch (e) {
      this.status = 'error';
      this.lastError = e?.message || String(e);
      console.warn('Nube:', e);
    } finally {
      this._busy = false;
      this.app.views?.perfil?.refreshCloud?.();
    }
  }

  /** Bandeja: lo que ha llegado de los Atajos (Apple Pay, Salud, Siri) se coloca en su sitio. */
  async _inbox() {
    try {
      const { data, error } = await this.client.from('mi_vida_inbox').select('id, payload, created_at').eq('user_id', this.user.id).order('id').limit(100);
      if (error || !data?.length) return;
      this.app.applyInbox(data);
      await this.client.from('mi_vida_inbox').delete().in('id', data.map((r) => r.id));
    } catch (e) {
      console.warn('Bandeja:', e); // si aún no existe la tabla, no pasa nada
    }
  }

  /** La primera vez, si este aparato y la nube tienen datos distintos: ¿con cuáles te quedas? */
  async _askWhich() {
    const { data } = await this.client.from(TABLE).select('data, updated_at, device').eq('user_id', this.user.id).single();
    const here = summary(this.app.state);
    const there = summary(data.data);
    const when = new Date(data.updated_at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    showOverlay(
      `<div class="ob"><div class="ob-card cl-pick">
        <div class="ob-art"><span class="ob-big">☁️</span></div>
        <h2>¿Con qué datos te quedas?</h2>
        <p>Tu cuenta ya tiene datos guardados y este ${deviceName()} también. Elige cuáles usar en los dos aparatos.</p>
        <button class="cl-opt" data-keep="cloud"><b>☁️ Los de la nube</b><small>Del ${esc(data.device || 'otro aparato')} · ${when} · nivel ${there.level} · ${there.completions} desafíos hechos</small></button>
        <button class="cl-opt" data-keep="here"><b>📱 Los de este ${deviceName()}</b><small>Nivel ${here.level} · ${here.completions} desafíos hechos</small></button>
        <p class="note">Lo que no elijas se guarda como copia en este aparato por si acaso.</p>
      </div></div>`,
      (o) =>
        o.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-keep]');
          if (!b) return;
          hideOverlay();
          if (b.dataset.keep === 'here') {
            try {
              localStorage.setItem(BACKUP_KEY, JSON.stringify(data.data));
            } catch {
              /* nada */
            }
          }
          await this.sync({ force: b.dataset.keep === 'cloud' ? 'pull' : 'push' });
          toast(b.dataset.keep === 'cloud' ? '☁️ Datos de la nube cargados' : '☁️ Datos de este aparato subidos', { kind: 'ok' });
        }),
      'cloud',
    );
  }

  _newPassword() {
    openSheet({
      title: '🔑 Nueva contraseña',
      body: '<label class="field">Escribe tu nueva contraseña<input name="password" type="password" autocomplete="new-password" minlength="6" required /></label>',
      submitLabel: 'Guardar',
      onSubmit: (f) => {
        this.client.auth
          .updateUser({ password: String(f.get('password') || '') })
          .then(({ error }) => toast(error ? niceError(error) : '🔑 Contraseña cambiada', { kind: error ? 'bad' : 'ok' }));
      },
    });
  }

  async signIn(email, password) {
    const { error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signUp(email, password) {
    const { data, error } = await this.client.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
    return { needsConfirm: !data.session };
  }

  async reset(email) {
    const { error } = await this.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw error;
  }

  async signOut() {
    await this.client.auth.signOut();
    this.user = null;
    this.meta = {};
    writeMeta(this.meta);
    this.status = 'off';
  }

  /** Borra tus datos de la nube (los de este aparato se quedan). */
  async deleteCloudData() {
    const { error } = await this.client.from(TABLE).delete().eq('user_id', this.user.id);
    if (error) throw error;
    this.meta = {};
    writeMeta(this.meta);
  }
}

const ERRORS = [
  [/invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [/email not confirmed/i, 'Aún no has confirmado el correo: busca el email de confirmación (mira también en spam).'],
  [/already registered|already been registered/i, 'Ese correo ya tiene cuenta: usa «Entrar».'],
  [/password should be at least|weak password/i, 'La contraseña debe tener al menos 6 caracteres.'],
  [/rate limit|too many/i, 'Demasiados intentos. Espera un minuto y vuelve a probar.'],
  [/fetch|network/i, 'Sin conexión con la nube. Revisa internet.'],
];
const niceError = (e) => ERRORS.find(([re]) => re.test(e?.message || ''))?.[1] || `No se ha podido: ${e?.message || e}`;

/** Texto corto del estado, para Ajustes. */
export function cloudStatusText(cloud) {
  if (!cloudReady() && !cloud?.client) return 'Pendiente de activar';
  if (!cloud?.user) return 'Sin cuenta: tus datos solo están en este aparato';
  const t = cloud.meta.syncedAt ? new Date(cloud.meta.syncedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : null;
  const st = { syncing: 'sincronizando…', error: '⚠️ error al sincronizar', offline: 'sin conexión (se subirá al volver)' }[cloud.status];
  return `${esc(cloud.user.email)} · ${st || (t ? `al día (${t})` : 'conectado')}`;
}

/** Hoja de la cuenta: entrar, crear cuenta, estado y cerrar sesión. */
export function openAccount(app) {
  const cloud = app.cloud;
  if (!cloud?.client) {
    return openSheet({
      title: '☁️ iPhone y iPad sincronizados',
      footer: false,
      body: '<p>La sincronización aún no está activada en esta versión de la app. En cuanto se active, podrás entrar con tu correo y contraseña y tener lo mismo en todos tus aparatos.</p>',
    });
  }
  if (cloud.user) {
    return openSheet({
      title: '☁️ Tu cuenta',
      footer: false,
      body: `
        <p><b>${esc(cloud.user.email)}</b></p>
        <p class="note">${cloudStatusText(cloud)}${cloud.lastError ? `<br/>Detalle: ${esc(cloud.lastError)}` : ''}</p>
        <p class="note">Entra con esta misma cuenta en tu otro aparato y tendrás lo mismo en los dos. Los cambios se suben solos en unos segundos.</p>
        <div class="stack"><button class="btn primary" data-now>🔄 Sincronizar ahora</button><button class="btn" data-out>Cerrar sesión en este aparato</button><button class="btn danger" data-wipe>Borrar mis datos de la nube</button></div>`,
      onMount: (box) =>
        box.addEventListener('click', async (e) => {
          if (e.target.closest('[data-now]')) {
            await cloud.sync();
            toast(cloud.status === 'error' ? niceError({ message: cloud.lastError }) : '☁️ Al día', { kind: cloud.status === 'error' ? 'bad' : 'ok' });
            closeSheet();
          } else if (e.target.closest('[data-out]')) {
            await cloud.signOut();
            closeSheet();
            toast('Sesión cerrada. Tus datos siguen en este aparato.');
            app.render();
          } else if (e.target.closest('[data-wipe]')) {
            if (!confirm('¿Borrar tus datos de la nube? Los de este aparato no se tocan.')) return;
            try {
              await cloud.deleteCloudData();
              toast('Datos de la nube borrados.', { kind: 'ok' });
              closeSheet();
            } catch (err) {
              toast(niceError(err), { kind: 'bad' });
            }
          }
        }),
    });
  }
  openSheet({
    title: '☁️ Entrar o crear cuenta',
    body: `
      <p class="note">Con una cuenta tendrás lo mismo en tu iPhone y tu iPad (y si cambias de móvil, no pierdes nada).</p>
      <label class="field">Correo<input name="email" type="email" autocomplete="email" inputmode="email" required /></label>
      <label class="field">Contraseña<input name="password" type="password" autocomplete="current-password" minlength="6" required /></label>
      <div class="stack"><button type="button" class="btn" data-signup>Crear cuenta nueva</button><button type="button" class="link" data-reset>He olvidado la contraseña</button></div>
      <p class="note" data-msg></p>`,
    submitLabel: 'Entrar',
    onMount: (box) => {
      const get = () => ({ email: box.querySelector('[name=email]').value.trim(), password: box.querySelector('[name=password]').value });
      const msg = (t) => (box.querySelector('[data-msg]').textContent = t);
      box.querySelector('[data-signup]').addEventListener('click', async () => {
        const { email, password } = get();
        if (!email || password.length < 6) return msg('Escribe tu correo y una contraseña de al menos 6 caracteres.');
        msg('Creando la cuenta…');
        try {
          const r = await cloud.signUp(email, password);
          if (r.needsConfirm) msg('✉️ Te hemos enviado un correo. Ábrelo y toca el enlace para confirmar; después vuelve aquí y pulsa «Entrar».');
          else {
            closeSheet();
            toast('☁️ Cuenta creada. Ya se sincroniza.', { kind: 'ok' });
          }
        } catch (e) {
          msg(niceError(e));
        }
      });
      box.querySelector('[data-reset]').addEventListener('click', async () => {
        const { email } = get();
        if (!email) return msg('Escribe primero tu correo.');
        try {
          await cloud.reset(email);
          msg('✉️ Te hemos enviado un enlace para cambiar la contraseña.');
        } catch (e) {
          msg(niceError(e));
        }
      });
    },
    onSubmit: (f, form) => {
      const email = String(f.get('email') || '').trim();
      const password = String(f.get('password') || '');
      const msg = (t) => (form.querySelector('[data-msg]').textContent = t);
      msg('Entrando…');
      cloud
        .signIn(email, password)
        .then(() => {
          closeSheet();
          toast('☁️ Sesión iniciada. Sincronizando…', { kind: 'ok' });
        })
        .catch((e) => msg(niceError(e)));
      return false; // la hoja se cierra cuando entre de verdad
    },
  });
}

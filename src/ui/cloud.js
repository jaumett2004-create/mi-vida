// Cuenta y sincronización (iPhone ⇄ iPad) con Supabase, un servicio gratuito.
// Cada usuario solo puede leer y escribir SU fila (lo garantiza la base de datos).
// Si no hay internet, la app sigue funcionando igual y sube los cambios al volver.
import { ic } from './icons.js';
import { CLOUD } from '../config.js';
import { decide, hasData, summary, keepLocalTimer } from '../state/sync.js';
import { mergeStates, merge2 } from '../state/merge.js';
import { normalize, myDataPayload } from '../state/store.js';
import { today } from '../state/dates.js';
import { notifySig } from '../state/briefing.js';
import { esc, toast, openSheet, closeSheet, showOverlay, hideOverlay, shareFile, ask } from './dom.js';
import { showAuthGate, hideAuthGate, niceAuthError } from './auth.js';
import { forgetThisDevice } from './notify.js';

const META_KEY = 'mi-vida-nube';
const BACKUP_KEY = 'mi-vida-antes-de-nube'; // (antiguo) una sola copia de antes de traer datos de la nube
const SNAP_KEY = 'mi-vida-copias'; // las últimas copias de este aparato antes de juntar o traer datos
const BASE_KEY = 'mi-vida-base'; // cómo estaban los datos la última vez que este aparato y la nube coincidían
const MAX_SNAPS = 6;
class Conflict extends Error {} // otro aparato ha guardado justo a la vez: se vuelve a intentar

const readJSON = (k, def) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? def;
  } catch {
    return def;
  }
};
const saveBase = (state) => {
  try {
    localStorage.setItem(BASE_KEY, JSON.stringify(state));
  } catch {
    localStorage.removeItem(BASE_KEY); // sin espacio: sin base se junta sin borrar nada, que es lo seguro
  }
};
/** Guarda una copia de lo de este aparato (las 6 últimas) por si algo sale mal. */
export function addSnapshot(state, why) {
  try {
    const list = readJSON(SNAP_KEY, []);
    const json = JSON.stringify(state);
    if (list[0] && JSON.stringify(list[0].state) === json) return;
    list.unshift({ at: new Date().toISOString(), why, state });
    let n = Math.min(list.length, MAX_SNAPS);
    for (;;) {
      try {
        localStorage.setItem(SNAP_KEY, JSON.stringify(list.slice(0, n)));
        return;
      } catch {
        if (--n < 1) return; // sin espacio: se guardan menos copias
      }
    }
  } catch {
    /* una copia nunca debe romper la sincronización */
  }
}
export function snapshots() {
  const list = readJSON(SNAP_KEY, []);
  const old = readJSON(BACKUP_KEY, null);
  if (old && !list.some((x) => JSON.stringify(x.state) === JSON.stringify(old))) list.push({ at: null, why: 'copia anterior', state: old });
  return list;
}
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
      if (this.user && this.user.id !== was && !this._gateLogin) this.sync();
      if (this.user && this.user.id !== was) this._linkFounder();
      if (event === 'SIGNED_OUT' && was) showAuthGate(this.app, { mode: 'signin' });
      this.app.render?.();
    });
    // al abrir se han preparado los avisos de hoy: si han cambiado, se suben (y si no, solo se mira la nube)
    if (this.user && this.app.notifyChanged) {
      this.app.notifyChanged = false;
      this.changed();
    } else if (this.user) this.sync(); // en segundo plano: la app ya se puede usar
    this._linkFounder();
    // al volver a la app se mira la nube; al salir de ella se sube lo pendiente YA (si no, iOS
    // congela la app y lo apuntado se queda solo en este aparato hasta la próxima vez)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.sync();
      else if (this.meta.dirty) {
        clearTimeout(this._timer);
        this.sync();
      }
    });
    addEventListener('pagehide', () => this.meta.dirty && this.sync());
    addEventListener('online', () => this.sync());
    setInterval(() => document.visibilityState === 'visible' && this.sync(), 45000);
  }

  /**
   * ¿Lo que tiene preparado el robot (avisos de los próximos 7 días) es distinto de lo de aquí?
   * Solo se sube una vez por cada versión distinta, para que dos aparatos nunca se pasen la pelota.
   */
  _notifyStale(remoteSig) {
    const sig = notifySig(this.app.state);
    if (!this.app.state.settings?.notify?.on || sig === remoteSig) return false;
    let h = 0;
    for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
    const mark = `${today()}:${h}`;
    if (this.meta.notifySent === mark) return false;
    this.meta = { ...this.meta, notifySent: mark };
    writeMeta(this.meta);
    return true;
  }

  /** Se llama cada vez que se guarda algo en este dispositivo. */
  changed() {
    if (this._applying) return;
    this.meta = { ...this.meta, dirty: true, changedAt: new Date().toISOString() };
    writeMeta(this.meta);
    if (!this.user) return;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.sync(), 1500);
  }

  async _remote() {
    const { data, error } = await this.client.from(TABLE).select('updated_at, device').eq('user_id', this.user.id).maybeSingle();
    if (error) throw error;
    return data;
  }

  /**
   * Sube lo de aquí. Solo si la nube sigue como la vimos (remote): si otro aparato guardó
   * justo entre medias, no se pisa (Conflict) y se vuelve a empezar juntando.
   */
  async _push(remote, { blind = false } = {}) {
    const updated_at = new Date().toISOString();
    const state = this.app.state;
    const row = { user_id: this.user.id, data: state, updated_at, device: deviceName() };
    if (!remote || blind) {
      const { error } = await (blind ? this.client.from(TABLE).upsert(row) : this.client.from(TABLE).insert(row));
      if (error) throw error.code === '23505' ? new Conflict() : error; // 23505 = ya existía (otro aparato fue antes)
    } else {
      const { data, error } = await this.client.from(TABLE).update(row).eq('user_id', this.user.id).eq('updated_at', remote.updated_at).select('updated_at');
      if (error) throw error;
      if (!data?.length) throw new Conflict();
    }
    saveBase(state);
    this.meta = { ...this.meta, syncedAt: updated_at, dirty: false };
    writeMeta(this.meta);
  }

  /** Los dos aparatos han cambiado cosas: se juntan (no se pierde ninguna) y se sube el resultado. */
  async _merge() {
    const { data, error } = await this.client.from(TABLE).select('data, updated_at').eq('user_id', this.user.id).single();
    if (error) throw error;
    const local = this.app.state;
    addSnapshot(local, 'antes de juntar con la nube');
    const prefer = (this.meta.changedAt || '') > data.updated_at ? 'local' : 'remote';
    const merged = normalize(mergeStates(readJSON(BASE_KEY, undefined), local, normalize(data.data), prefer));
    this._applying = true;
    this.app.replaceState(merged);
    this._applying = false;
    await this._push({ updated_at: data.updated_at });
  }

  async _pull() {
    const before = this.meta.changedAt;
    const { data, error } = await this.client.from(TABLE).select('data, updated_at').eq('user_id', this.user.id).single();
    if (error) throw error;
    // Si mientras llegaba la nube tocaste algo aquí, no se pisa: se juntan las dos cosas.
    if (this.meta.dirty && this.meta.changedAt !== before) return this._merge();
    const base = readJSON(BASE_KEY, null);
    if (hasData(this.app.state) && (!base || JSON.stringify(base) !== JSON.stringify(this.app.state))) addSnapshot(this.app.state, 'antes de traer de la nube');
    const remoteState = normalize(data.data);
    const remoteSig = notifySig(remoteState); // antes de usarlos: al aplicarlos se preparan los avisos encima
    saveBase(remoteState);
    const { state: next, kept } = keepLocalTimer(this.app.state, remoteState);
    this._applying = true;
    this.app.replaceState(next);
    this._applying = false;
    this.meta = { ...this.meta, syncedAt: data.updated_at, dirty: false };
    writeMeta(this.meta);
    // el reloj de aquí sigue en marcha: se sube para que el otro aparato también lo vea.
    // Y si los avisos de la nube estaban viejos (los dejó otro aparato hace días), se suben los de hoy.
    if (kept || this._notifyStale(remoteSig)) this.changed();
  }

  /** Compara y sube o baja lo que toque. */
  async sync({ force = null } = {}) {
    if (!this.user || this._busy || this._asking) return; // si está la pregunta abierta, no se abre otra
    if (!navigator.onLine) {
      this.status = 'offline';
      return;
    }
    this._busy = true;
    this.status = 'syncing';
    try {
      for (let attempt = 0; ; attempt++) {
        const remote = await this._remote();
        const what = force || decide(this.meta, remote, hasData(this.app.state));
        try {
          if (what === 'push') await this._push(remote);
          else if (what === 'pull') await this._pull();
          else if (what === 'merge') await this._merge();
          else if (what === 'ask') {
            this._busy = false;
            this._asking = true;
            return await this._askWhich().catch((e) => {
              this._asking = false; // si falla al preguntar, que se pueda volver a intentar
              throw e;
            });
          }
          break;
        } catch (e) {
          if (!(e instanceof Conflict)) throw e;
          force = null; // se vuelve a mirar qué hay en la nube y se junta
          this.meta = { ...this.meta, dirty: true };
          writeMeta(this.meta);
          // si la nube no ha cambiado y aun así no encaja, la comprobación es la que falla: se sube sin ella
          const again = await this._remote();
          if (again && remote && again.updated_at === remote.updated_at) {
            await this._push(again, { blind: true });
            break;
          }
          // el otro aparato sigue guardando: no se pisa lo suyo; se queda pendiente y se reintenta luego
          if (attempt >= 2) throw new Error('El otro aparato está guardando a la vez. Se reintentará en un momento.');
        }
      }
      this.status = 'idle';
      this.lastError = null;
    } catch (e) {
      this.status = 'error';
      this.lastError = e?.message || String(e);
      console.warn('Nube:', e);
    } finally {
      this._busy = false;
      this.app.views?.perfil?.refreshCloud?.();
    }
  }

  /** La primera vez, si este aparato y la nube tienen datos distintos: ¿con cuáles te quedas? */
  async _askWhich() {
    const { data } = await this.client.from(TABLE).select('data, updated_at, device').eq('user_id', this.user.id).single();
    let chosen;
    const done = new Promise((r) => (chosen = r));
    const here = summary(this.app.state);
    const there = summary(data.data);
    const when = new Date(data.updated_at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    showOverlay(
      `<div class="ob"><div class="ob-card cl-pick">
        <div class="ob-art"><span class="ob-big">${ic('cloud')}</span></div>
        <h2>¿Con qué datos te quedas?</h2>
        <p>Tu cuenta ya tiene datos guardados y este ${deviceName()} también. Elige cuáles usar en los dos aparatos.</p>
        <button class="cl-opt" data-keep="cloud"><b>${ic('cloud')} Los de la nube</b><small>Del ${esc(data.device || 'otro aparato')} · ${when} · ${there.days} días de uso · ${there.completions} hábitos hechos</small></button>
        <button class="cl-opt" data-keep="here"><b>${ic('phone')} Los de este ${deviceName()}</b><small>${here.days} días de uso · ${here.completions} hábitos hechos</small></button>
        <p class="note">Lo que no elijas se guarda como copia en este aparato por si acaso.</p>
      </div></div>`,
      (o) =>
        o.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-keep]');
          if (!b) return;
          hideOverlay();
          this._asking = false;
          if (b.dataset.keep === 'here') addSnapshot(normalize(data.data), `lo que había en la nube (${data.device || 'otro aparato'})`);
          await this.sync({ force: b.dataset.keep === 'cloud' ? 'pull' : 'push' });
          toast(b.dataset.keep === 'cloud' ? `${ic('cloud')} Datos de la nube cargados` : `${ic('cloud')} Datos de este aparato subidos`, { kind: 'ok' });
          chosen();
        }),
      'cloud',
    );
    return done;
  }

  _newPassword() {
    openSheet({
      title: `${ic('key')} Nueva contraseña`,
      body: '<label class="field">Escribe tu nueva contraseña<input name="password" type="password" autocomplete="new-password" minlength="6" required /></label>',
      submitLabel: 'Guardar',
      onSubmit: (f) => {
        // si falla (p. ej. es muy corta), la hoja sigue abierta para volver a probar
        return this.client.auth.updateUser({ password: String(f.get('password') || '') }).then(({ error }) => {
          toast(error ? niceError(error) : `${ic('key')} Contraseña cambiada`, { kind: error ? 'bad' : 'ok' });
          return !error;
        });
      },
    });
  }

  /** Nombre de usuario (se guarda en la cuenta, al crearla). */
  get username() {
    return this.user?.user_metadata?.username || '';
  }

  async signIn(email, password) {
    this._gateLogin = true;
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) {
      this._gateLogin = false;
      throw error;
    }
    this.user = data.user;
  }

  async signUp(email, password, username) {
    this._gateLogin = true;
    const { data, error } = await this.client.auth.signUp({ email, password, options: { data: { username }, emailRedirectTo: location.origin + location.pathname } });
    if (error || !data.session) this._gateLogin = false;
    if (error) throw error;
    // Supabase no avisa si el correo ya existía (por privacidad): devuelve un usuario sin identidades
    if (data.user && !data.user.identities?.length) throw new Error('already registered');
    if (data.session) this.user = data.user;
    return { needsConfirm: !data.session };
  }

  /** Justo después de entrar o crear la cuenta: trae o sube los datos y abre la app. */
  async signedIn({ username = '' } = {}) {
    if (!this.user) this.user = (await this.client.auth.getSession()).data?.session?.user ?? null;
    hideAuthGate();
    try {
      await this.sync();
    } finally {
      this._gateLogin = false;
    }
    const name = username || this.username;
    if (name && !String(this.app.state.settings.name || '').trim()) this.app.act((st) => void (st.settings.name = name), { undoable: false, silent: true });
    this.app.afterLogin?.();
  }

  async setUsername(username) {
    const { data, error } = await this.client.auth.updateUser({ data: { username } });
    if (error) throw error;
    this.user = data.user;
  }

  /** Vuelve a mandar el correo para confirmar la cuenta. */
  async resend(email) {
    const { error } = await this.client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
  }

  async reset(email) {
    const { error } = await this.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw error;
  }

  /**
   * Cierra la sesión y deja este aparato limpio para otra cuenta.
   * Antes sube lo pendiente; si no puede, avisa (para no perder nada).
   */
  async signOut({ force = false } = {}) {
    if (this.meta.dirty && !force) {
      await this.sync();
      if (this.meta.dirty) return false;
    }
    await forgetThisDevice(this.app);
    try {
      await this.client.auth.signOut();
    } catch {
      /* sin red: se borra la sesión de este aparato igualmente */
    }
    this._wipeHere();
    return true;
  }

  /** Deja este aparato limpio (sin datos ni sesión) y vuelve a la pantalla de entrar. */
  _wipeHere() {
    this.user = null;
    this.meta = {};
    try {
      localStorage.removeItem(META_KEY);
      localStorage.removeItem('mi-vida');
      localStorage.removeItem('mi-vida-v1'); // la copia del formato antiguo también: si no, pasaría a la siguiente cuenta
      localStorage.removeItem(BACKUP_KEY);
      localStorage.removeItem(SNAP_KEY);
      localStorage.removeItem(BASE_KEY);
      for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token$/.test(k)) localStorage.removeItem(k);
    } catch {
      /* nada */
    }
    location.reload();
  }

  /** ¿Es Fundador? (Nº 1–50 de la lista de espera). Lo dice el robot, que además apunta para
   *  siempre en la nube que esa persona ya tiene cuenta. Devuelve { founder, no, joined_at }. */
  async founderInfo() {
    const { data } = await this.client.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error('Vuelve a iniciar sesión y prueba otra vez.');
    const r = await fetch(`${CLOUD.url}/functions/v1/mi-vida/founder`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: '{}' });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.ok) throw new Error(res.error || `No se pudo comprobar (error ${r.status}).`);
    this.founder = res;
    return res;
  }

  /** Una vez por sesión, en segundo plano: así su Nº de Fundador queda unido a su cuenta. */
  _linkFounder() {
    const id = this.user?.id;
    if (!id || this._founderFor === id) return;
    this._founderFor = id;
    this.founderInfo().catch(() => (this._founderFor = null));
  }

  /** Borra la cuenta entera: datos en la nube, avisos, la cuenta y lo de este aparato. No se puede deshacer. */
  async deleteAccount() {
    const { data } = await this.client.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw new Error('Vuelve a iniciar sesión y prueba otra vez.');
    await forgetThisDevice(this.app);
    const r = await fetch(`${CLOUD.url}/functions/v1/mi-vida/delete-me`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: '{}' });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.ok) throw new Error(res.error || `No se pudo borrar (error ${r.status}). Prueba con internet.`);
    try {
      await this.client.auth.signOut({ scope: 'local' });
    } catch {
      /* la cuenta ya no existe */
    }
    this._wipeHere();
  }
}

const niceError = niceAuthError;

/** Texto corto del estado, para Ajustes. */
export function cloudStatusText(cloud) {
  if (!cloudReady() && !cloud?.client) return 'Pendiente de activar';
  if (!cloud?.user) return 'Sin sesión';
  const t = cloud.meta.syncedAt ? new Date(cloud.meta.syncedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : null;
  const st = { syncing: 'sincronizando…', error: 'error al sincronizar', offline: 'sin conexión (se subirá al volver)' }[cloud.status];
  return `${cloud.username ? `${esc(cloud.username)} · ` : ''}${st || (t ? `guardado en tu cuenta (${t})` : 'conectado')}`;
}

/** Hoja de la cuenta: quién eres, cambiar nombre o contraseña, cerrar sesión. */
export function openAccount(app) {
  const cloud = app.cloud;
  if (!cloud?.client) return toast('La cuenta aún no está disponible. Revisa internet.', { kind: 'bad' });
  if (!cloud.user) return showAuthGate(app, { mode: 'signin' });
  const u = cloud.username;
  return openSheet({
    title: `${ic('user')} Tu cuenta`,
    footer: false,
    body: `
      <div class="acct-card"><span class="acct-av">${esc((u || cloud.user.email || '?').trim()[0].toUpperCase())}</span><span><b>${esc(u || 'Sin nombre de usuario')}</b><small>${esc(cloud.user.email)}</small></span></div>
      <p class="acct-founder" data-founder ${cloud.founder?.founder ? '' : 'hidden'}>${ic('star')} Fundador Nº <b>${esc(cloud.founder?.no ?? '')}</b> · Konsta gratis para ti mientras exista</p>
      <p class="note">${cloudStatusText(cloud)}${cloud.lastError ? `<br/>Detalle: ${esc(cloud.lastError)}` : ''}</p>
      <p class="note">Entra con esta cuenta en tu iPhone y en tu iPad y tendrás lo mismo en los dos. Todo se guarda solo.</p>
      <div class="stack">
        <button class="btn" data-now>${ic('refresh')} Guardar ahora</button>
        <button class="btn" data-mydata>${ic('down')} Descargar mis datos</button>
        <button class="btn" data-rescue>${ic('buoy')} Recuperar datos de este aparato</button>
        <button class="btn" data-user>${ic('pencil')} Cambiar nombre de usuario</button>
        <button class="btn" data-pass>${ic('key')} Cambiar contraseña</button>
        <button class="btn" data-out>${ic('exit')} Cerrar sesión</button>
        <button class="btn danger" data-wipe>${ic('trash')} Borrar mi cuenta</button>
      </div>`,
    onMount: (box) => {
      // ⭐ si es Fundador, se enseña su Nº (se pregunta en segundo plano; sin internet, no pasa nada)
      cloud
        .founderInfo()
        .then((f) => {
          const el = box.querySelector('[data-founder]');
          if (!el || !f?.founder) return;
          el.querySelector('b').textContent = f.no;
          el.hidden = false;
        })
        .catch(() => {});
      box.addEventListener('click', async (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.now !== undefined) {
          await cloud.sync();
          toast(cloud.status === 'error' ? niceError({ message: cloud.lastError }) : `${ic('cloud')} Todo guardado en tu cuenta`, { kind: cloud.status === 'error' ? 'bad' : 'ok' });
          closeSheet();
        } else if (b.dataset.mydata !== undefined) {
          // derecho a llevarte tus datos (términos, punto 11): todo lo apuntado + tu cuenta, en un archivo.
          // Sin esperas antes de compartir: el iPhone solo deja abrir «Compartir» justo después del toque.
          const account = { email: cloud.user?.email, username: cloud.username, createdAt: cloud.user?.created_at, founder: cloud.founder };
          const json = JSON.stringify(myDataPayload(app.state, account), null, 2);
          const r = await shareFile(`konsta-mis-datos-${today()}.json`, json, 'application/json');
          if (r !== 'cancelled') toast(r === 'shared' ? `${ic('down')} Tus datos, listos. Guárdalos en Archivos o iCloud.` : `${ic('down')} Tus datos se han descargado.`, { kind: 'ok' });
        } else if (b.dataset.rescue !== undefined) {
          openRescue(app);
        } else if (b.dataset.user !== undefined) {
          const name = ((await ask('Nombre de usuario', { input: u || '', ok: 'Guardar', max: 24 })) || '').trim().replace(/\s+/g, ' ');
          if (!name || name === u) return;
          if (!/^[\p{L}\p{N}._ -]{2,24}$/u.test(name)) return toast('De 2 a 24 letras o números.', { kind: 'bad' });
          try {
            await cloud.setUsername(name);
            app.act((st) => void (st.settings.name = name), { undoable: false, silent: true });
            toast(`${ic('pencil')} Ahora eres <b>${esc(name)}</b>`, { kind: 'ok' });
            closeSheet();
          } catch (err) {
            toast(niceError(err), { kind: 'bad' });
          }
        } else if (b.dataset.pass !== undefined) {
          cloud._newPassword();
        } else if (b.dataset.out !== undefined) {
          if (!(await ask('¿Cerrar sesión?', { text: 'Solo en este aparato. Tus datos se quedan guardados en tu cuenta.', ok: 'Cerrar sesión' }))) return;
          const ok = await cloud.signOut();
          if (!ok && (await ask('Hay cambios sin guardar', { text: 'No se han podido guardar los últimos cambios (¿sin internet?). Si cierras ahora, se perderán los de este aparato.', ok: 'Cerrar igualmente', danger: true }))) await cloud.signOut({ force: true });
        } else if (b.dataset.wipe !== undefined) {
          // norma 4 de los Fundadores: avisar antes de nada (docs/legal/fundadores.md)
          let f = cloud.founder;
          try {
            f = await cloud.founderInfo();
          } catch {
            if (!f) return toast('Necesitas internet para borrar tu cuenta. Prueba otra vez con conexión.', { kind: 'bad' });
          }
          if (f?.founder && !(await ask(`Eres Fundador Nº ${f.no}`, { text: 'Si borras tu cuenta dejarás de ser Fundador y no se puede recuperar. ¿Quieres seguir?', ok: 'Seguir', danger: true }))) return toast('No se ha borrado nada.');
          if (!(await ask('¿Borrar tu cuenta?', { text: 'Se borran tu cuenta, todos tus datos (en la nube y en este aparato) y tus avisos. No se puede deshacer.', ok: 'Seguir', danger: true }))) return;
          if ((await ask('¿Guardas antes una copia?', { text: 'Es un archivo con todos tus datos, por si algún día quieres volver.', ok: 'Guardar copia', cancel: 'No hace falta' }))) await app.exportBackup();
          if (((await ask('Último paso', { text: 'Escribe BORRAR para borrar tu cuenta.', input: '', placeholder: 'BORRAR', ok: 'Borrar mi cuenta', danger: true })) || '').trim().toUpperCase() !== 'BORRAR') return toast('No se ha borrado nada.');
          b.disabled = true;
          b.textContent = 'Borrando…';
          try {
            await cloud.deleteAccount();
          } catch (err) {
            b.disabled = false;
            b.innerHTML = `${ic('trash')} Borrar mi cuenta`;
            toast(esc(err.message || String(err)), { kind: 'bad' });
          }
        }
      });
    },
  });
}

/** ¿Qué tiene la copia que no tengas ahora? (para enseñarlo antes de recuperar) */
function whatsNew(now, snap) {
  const ids = (a) => new Set((a || []).map((x) => x.id));
  const extra = (a, b) => (b || []).filter((x) => x?.id != null && !ids(a).has(x.id)).length;
  const logs = Object.entries(snap.log || {}).reduce((n, [d, v]) => n + Object.keys(v || {}).filter((k) => now.log?.[d]?.[k] === undefined).length, 0);
  const parts = [
    [extra(now.completions, snap.completions), 'hábito o desafío hecho', 'hábitos o desafíos hechos'],
    [extra(now.money?.expenses, snap.money?.expenses), 'gasto', 'gastos'],
    [extra(now.money?.incomes, snap.money?.incomes), 'ingreso', 'ingresos'],
    [extra(now.events, snap.events), 'evento', 'eventos'],
    [extra(now.workouts, snap.workouts), 'entreno', 'entrenos'],
    [extra(now.atpl?.sessions, snap.atpl?.sessions), 'sesión de estudio', 'sesiones de estudio'],
    [logs, 'dato del día (sueño, ánimo, notas…)', 'datos del día (sueño, ánimo, notas…)'],
  ].filter(([n]) => n > 0);
  return parts.map(([n, one, many]) => [n, n === 1 ? one : many]);
}

/** Recuperar lo que se apuntó en este aparato y se perdió al sincronizar: se AÑADE, no se borra nada. */
export function openRescue(app) {
  const list = snapshots();
  const rows = list
    .map((x, i) => {
      const parts = whatsNew(app.state, x.state);
      const when = x.at ? new Date(x.at).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Copia anterior';
      return `<div class="set-row"><span><b>${esc(when)}</b><small>${parts.length ? 'Tiene ' + parts.map(([n, l]) => `${n} ${l}`).join(', ') + (parts.length === 1 && parts[0][0] === 1 ? ' que ahora no está' : ' que ahora no están') : 'No tiene nada que no tengas ya'}</small></span>${parts.length ? `<button class="btn small primary" data-snap="${i}">Recuperar</button>` : ''}</div>`;
    })
    .join('');
  openSheet({
    title: `${ic('buoy')} Recuperar datos`,
    footer: false,
    body: `<p class="note">Copias que este aparato guardó antes de juntarse con la nube. Al recuperar, lo que falta se <b>añade</b> a lo que tienes ahora: no se borra nada.</p>
      ${rows || '<p class="note">Este aparato aún no tiene copias guardadas.</p>'}`,
    onMount: (box) =>
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-snap]');
        if (!b) return;
        const snap = list[+b.dataset.snap];
        const merged = normalize(merge2(app.state, normalize(snap.state), 'local'));
        app.replaceState(merged);
        app.cloud?.changed();
        closeSheet();
        toast(`${ic('buoy')} Datos recuperados y guardados en tu cuenta`, { kind: 'ok' });
      }),
  });
}

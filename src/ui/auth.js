// Pantalla de entrada: cada persona tiene su cuenta (usuario, correo y contraseña).
// Sin cuenta no se entra: así los datos de cada uno van a su sitio y no se pierden
// al cambiar de móvil. Las cuentas las gestiona Supabase (la contraseña nunca pasa por aquí guardada).
import { ic } from './icons.js';
import { esc } from './dom.js';

const GATE_ID = 'auth-gate';

/** ¿Hay una sesión guardada en este aparato? (para no enseñar la pantalla ni un instante si ya entraste) */
export function hasStoredSession() {
  try {
    for (let i = 0; i < localStorage.length; i++) if (/^sb-.+-auth-token$/.test(localStorage.key(i))) return true;
  } catch {
    /* sin acceso: se comprueba luego con la nube */
  }
  return false;
}

/** ¿Se ha abierto la app desde un enlace del correo? 'recovery' (contraseña), 'signup' (confirmar), 'expired' o ''. */
export function mailLink(hash = '') {
  const q = new URLSearchParams(String(hash).replace(/^#/, ''));
  if (q.get('error') || q.get('error_code')) return 'expired';
  return q.get('access_token') && ['recovery', 'signup'].includes(q.get('type')) ? q.get('type') : '';
}
export const LINK_EXPIRED = 'Ese enlace ya no vale: ha caducado o ya se usó. Prueba a entrar con tu correo y tu contraseña. Si no la recuerdas, toca «He olvidado la contraseña».';
const RESEND = '<button type="button" class="link auth-resend" data-resend>Volver a mandar el correo</button>';

export const authGateOpen = () => !!document.getElementById(GATE_ID);

export function hideAuthGate() {
  const g = document.getElementById(GATE_ID);
  if (!g) return;
  g.classList.remove('in');
  setTimeout(() => g.remove(), 300);
}

// Por ahora solo crea cuenta quien tiene plaza de Fundador. Lo decide la nube (mi_vida_door, en docs/app/nube-errores.sql);
// aquí solo se explica. Al abrir a todos, se quitan estos dos textos.
const WEB = '<a href="https://usadatum.pages.dev/?src=app" target="_blank" rel="noopener">Apúntate en la web</a>';
const ONLY_FOUNDERS = `Ahora entran los Fundadores. Usa <b>el mismo correo</b> con el que te apuntaste. ¿Aún no? ${WEB}.`;
const NO_SEAT = `Ese correo no tiene plaza de Fundador. Si te apuntaste con otro, usa ese. Si no te has apuntado, hazlo primero: ${WEB}. Si ya estás en la lista de espera, te escribiremos cuando abramos.`;
/** La nube solo dice «Database error saving new user» cuando el portero no deja crear la cuenta. */
export const isNoSeat = (e) => /saving new user|sin plaza de fundador/i.test(e?.message || '');

const USER_RE = /^[\p{L}\p{N}._ -]{2,24}$/u;

export function showAuthGate(app, { mode = 'signup', note = '' } = {}) {
  if (authGateOpen()) return;
  const cloud = app.cloud;
  const g = document.createElement('div');
  g.id = GATE_ID;
  g.className = 'auth';
  document.body.appendChild(g);
  requestAnimationFrame(() => g.classList.add('in'));

  let tab = mode;
  const paint = (msg = note, kind = '') => {
    const up = tab === 'signup';
    g.innerHTML = `<div class="auth-box">
      <div class="auth-brand"><img src="./icons/konsta-icon-192.png" alt="" /><h1>Konsta<i class="bdot" aria-hidden="true">.</i></h1><p>Tus hábitos, tu agenda, tu sueño y tu dinero, en un solo sitio.</p></div>
      <div class="seg auth-tabs" role="tablist">
        <button type="button" role="tab" data-tab="signup" class="${up ? 'on' : ''}" aria-selected="${up}">Crear cuenta</button>
        <button type="button" role="tab" data-tab="signin" class="${up ? '' : 'on'}" aria-selected="${!up}">Entrar</button>
      </div>
      <form class="auth-form" novalidate>
        ${up ? `<p class="auth-note">${ONLY_FOUNDERS}</p>` : ''}
        ${up ? `<label class="field">Nombre de usuario<input name="username" autocomplete="username" autocapitalize="words" maxlength="24" placeholder="Ej.: Laura" required /></label>` : ''}
        <label class="field">Correo<input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="tucorreo@ejemplo.com" required /></label>
        <label class="field">Contraseña<span class="auth-pass"><input name="password" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="6" placeholder="${up ? 'Mínimo 6 caracteres' : ''}" required /><button type="button" class="auth-eye" data-eye aria-label="Ver la contraseña">${ic('eye')}</button></span></label>
        ${up ? '<label class="auth-age"><input type="checkbox" name="age14" required /><span>Tengo 14 años o más</span></label>' : ''}
        <p class="auth-msg ${kind}" data-msg role="status">${msg}</p>
        <button class="btn primary auth-go" type="submit">${up ? 'Crear mi cuenta' : 'Entrar'}</button>
        ${up ? '' : '<button type="button" class="link auth-forgot" data-forgot>He olvidado la contraseña</button>'}
      </form>
      <p class="auth-foot">${up ? 'Con tu cuenta tendrás lo mismo en el iPhone y el iPad, y no pierdes nada si cambias de móvil.<br/>Al crear tu cuenta aceptas los <a href="./terminos.html" target="_blank" rel="noopener">Términos</a> y la <a href="./privacidad.html" target="_blank" rel="noopener">Privacidad</a>.' : '¿Primera vez? Toca «Crear cuenta».'}</p>
    </div>`;
  };
  const msg = (t, kind = '') => {
    const m = g.querySelector('[data-msg]');
    m.innerHTML = t;
    m.className = `auth-msg ${kind}`;
  };
  const busy = (on) => {
    const b = g.querySelector('.auth-go');
    b.disabled = on;
    b.classList.toggle('loading', on);
  };
  paint();

  g.addEventListener('click', async (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.tab && t.dataset.tab !== tab) {
      const email = g.querySelector('[name=email]').value;
      tab = t.dataset.tab;
      paint('');
      g.querySelector('[name=email]').value = email;
    } else if (t.dataset.eye !== undefined) {
      const i = g.querySelector('[name=password]');
      i.type = i.type === 'password' ? 'text' : 'password';
      t.innerHTML = ic(i.type === 'password' ? 'eye' : 'eyeOff');
      t.setAttribute('aria-label', i.type === 'password' ? 'Ver la contraseña' : 'Ocultar la contraseña');
    } else if (t.dataset.resend !== undefined) {
      const email = g.querySelector('[name=email]').value.trim();
      if (!email) return msg(`Escribe tu correo y vuelve a tocar.${RESEND}`, 'bad');
      t.disabled = true;
      try {
        await cloud.resend(email);
        msg(`Te lo hemos vuelto a mandar a <b>${esc(email)}</b>. Mira también en spam.`, 'ok');
      } catch (err) {
        msg(esc(niceAuthError(err)) + RESEND, 'bad');
      }
    } else if (t.dataset.forgot !== undefined) {
      const email = g.querySelector('[name=email]').value.trim();
      if (!email) return msg('Escribe primero tu correo y vuelve a tocar «He olvidado la contraseña».', 'bad');
      try {
        await cloud.reset(email);
        msg('Te hemos enviado un enlace para poner una contraseña nueva. Mira también en spam.', 'ok');
      } catch (err) {
        msg(esc(niceAuthError(err)), 'bad');
      }
    }
  });

  // al marcar la edad, se va el aviso rojo que la pedía
  g.addEventListener('change', (e) => e.target.name === 'age14' && e.target.checked && msg(''));

  g.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const email = String(f.get('email') || '').trim();
    const password = String(f.get('password') || '');
    const username = String(f.get('username') || '').trim().replace(/\s+/g, ' ');
    if (!navigator.onLine) return msg('Necesitas internet para entrar la primera vez.', 'bad');
    if (tab === 'signup' && !USER_RE.test(username)) return msg('Elige un nombre de usuario de 2 a 24 letras o números.', 'bad');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return msg('Ese correo no parece correcto.', 'bad');
    if (password.length < 6) return msg('La contraseña debe tener al menos 6 caracteres.', 'bad');
    // Konsta es solo para 14 años o más (docs/legal/vender.md, punto 2)
    if (tab === 'signup' && !f.has('age14')) return msg('Marca «Tengo 14 años o más» para crear tu cuenta.', 'bad');
    busy(true);
    try {
      if (tab === 'signup') {
        const r = await cloud.signUp(email, password, username);
        if (r.needsConfirm) {
          tab = 'signin';
          paint(`<b>¡Casi está!</b> Te hemos enviado un correo a <b>${esc(email)}</b>. Toca el botón del correo para confirmar y después entra aquí. ¿No lo ves? Mira en spam.${RESEND}`, 'ok');
          g.querySelector('[name=email]').value = email;
          return;
        }
        await cloud.signedIn({ username });
      } else {
        await cloud.signIn(email, password);
        await cloud.signedIn();
      }
    } catch (err) {
      msg(isNoSeat(err) ? NO_SEAT : esc(niceAuthError(err)) + (/not confirmed/i.test(err?.message) ? RESEND : ''), 'bad');
      g.querySelector('[data-msg]').scrollIntoView({ block: 'center', behavior: 'smooth' });
    } finally {
      if (authGateOpen()) busy(false);
    }
  });
}

const ERRORS = [
  [/invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [/email not confirmed/i, 'Aún no has confirmado el correo: busca el email de confirmación (mira también en spam).'],
  [/already registered|already been registered|user already exists/i, 'Ese correo ya tiene cuenta: toca «Entrar».'],
  [/password should be at least|weak password/i, 'La contraseña debe tener al menos 6 caracteres.'],
  [/invalid.*email|unable to validate email/i, 'Ese correo no parece correcto.'],
  [/rate limit|too many/i, 'Demasiados intentos. Espera un minuto y vuelve a probar.'],
  [/fetch|network|load failed/i, 'Sin conexión. Revisa internet y vuelve a probar.'],
];
export const niceAuthError = (e) => ERRORS.find(([re]) => re.test(e?.message || ''))?.[1] || `No se ha podido: ${e?.message || e}`;

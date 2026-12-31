// Pantalla de entrada: cada persona tiene su cuenta (usuario, correo y contraseña).
// Sin cuenta no se entra: así los datos de cada uno van a su sitio y no se pierden
// al cambiar de móvil. Las cuentas las gestiona Supabase (la contraseña nunca pasa por aquí guardada).
// El orbe manda y se pregunta una cosa cada vez; cada respuesta enciende una luz (gate.css).
import { esc } from './dom.js';
import { buzz } from './motion.js';
import { mountOrb } from './halo/orb.js';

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
const RESEND = '<button type="button" class="gt-link" data-resend>Volver a mandar el correo</button>';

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

// Pasos: 0 portada · 1 nombre · 2 correo · 3 contraseña · 4 mira tu correo · 5 entrar
const LIGHTS = ['#8fa2ff', '#ff5fd0', '#ff8a3d'];
const FULL = ['#7b6bff', '#ff8a3d', '#5fe1ff'];
const LOOK = [
  [84, FULL],
  [24, ['#4a3fd6', '#8a4dff', '#5aa8ff']],
  [48, ['#5a4dff', '#ff5fd0', '#5aa8ff']],
  [70, ['#6b5bff', '#ff5fd0', '#ff8a3d']],
  [100, FULL],
  [84, FULL],
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mailInput = (auto) => `<input name="email" type="email" aria-label="Correo" inputmode="email" autocomplete="${auto}" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="tucorreo@ejemplo.com" />`;
const passInput = (auto, hint) => `<span class="gt-pw"><input name="password" type="password" aria-label="Contraseña" autocomplete="${auto}" placeholder="${hint}" /><button type="button" data-eye aria-label="Ver la contraseña">Ver</button></span>`;
const MSG = '<p class="gt-msg" data-msg role="status"></p>';
const GATE = `<div class="gt-bg"><div class="gt-orb" data-orb aria-hidden="true"></div></div>
  <div class="gt-in">
    <header><button type="button" class="gt-back" data-back aria-label="Volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button><span class="gt-logo">Konsta<i aria-hidden="true"></i></span></header>
    <section data-s="0"><h1>Tus hábitos, tu agenda, tu sueño y tu dinero, en un solo sitio.</h1><button type="button" class="gt-go" data-to="1">Crear mi cuenta</button><button type="button" class="gt-alt" data-to="5">Ya tengo cuenta</button></section>
    <form novalidate data-f="signup">
      <section data-s="1"><h2>¿Cómo te llamas?</h2><p>Tu nombre o un apodo.</p><input name="username" aria-label="Nombre de usuario" autocomplete="nickname" autocapitalize="words" maxlength="24" placeholder="Laura" enterkeyhint="next" />${MSG}<button class="gt-go">Seguir</button></section>
      <section data-s="2"><h2><span data-hi></span>¿Cuál es tu correo?</h2><p>${ONLY_FOUNDERS}</p>${mailInput('email')}${MSG}<button class="gt-go">Seguir</button></section>
      <section data-s="3"><h2>Elige una contraseña</h2><p>Mínimo 6 caracteres.</p>${passInput('new-password', '••••••')}<label class="gt-age"><input type="checkbox" name="age14" /><span>Tengo 14 años o más</span></label>${MSG}<button class="gt-go">Crear mi cuenta</button><p class="gt-small">Al crear tu cuenta aceptas los <a href="./terminos.html" target="_blank" rel="noopener">Términos</a> y la <a href="./privacidad.html" target="_blank" rel="noopener">Privacidad</a>.</p></section>
    </form>
    <section data-s="4"><h1>Mira tu correo</h1><p>Te hemos enviado un mensaje a <b data-mail></b>. Toca el botón que lleva dentro y vuelve aquí para entrar.</p>${MSG}<button type="button" class="gt-go" data-confirmed>Ya lo he confirmado</button><button type="button" class="gt-alt" data-resend>Volver a mandar el correo</button><p class="gt-small">¿No lo ves? Mira en spam.</p></section>
    <form novalidate data-f="signin">
      <section data-s="5"><h2>Hola de nuevo</h2>${mailInput('username')}${passInput('current-password', 'Contraseña')}${MSG}<button class="gt-go">Entrar</button><button type="button" class="gt-alt" data-forgot>He olvidado la contraseña</button></section>
    </form>
  </div>`;

export function showAuthGate(app, { mode = 'signup', note = '' } = {}) {
  if (authGateOpen()) return;
  const cloud = app.cloud;
  const g = document.createElement('div');
  g.id = GATE_ID;
  g.className = 'gate';
  g.innerHTML = GATE;
  document.body.appendChild(g);
  requestAnimationFrame(() => g.classList.add('in'));

  const $ = (s) => g.querySelector(s);
  const up = $('[data-f=signup]').elements;
  const inn = $('[data-f=signin]').elements;
  const orbEl = $('[data-orb]');
  FULL.forEach((c, i) => orbEl.style.setProperty(`--o${i + 1}`, c)); // por si el aparato no puede con el orbe vivo
  const orb = mountOrb(orbEl, { poke: () => buzz(8) });
  let step = 0;
  let working = false;

  const msg = (t, kind = '') => {
    const m = $('section.on [data-msg]');
    if (!m) return;
    m.innerHTML = t;
    m.className = `gt-msg ${kind}`;
  };
  const go = (n, focus = true) => {
    step = n;
    g.dataset.step = n;
    g.querySelectorAll('section').forEach((s) => s.classList.toggle('on', +s.dataset.s === n));
    g.scrollTop = 0;
    orb.set({ score: LOOK[n][0], colors: LOOK[n][1], sparks: n < 5 ? LIGHTS.slice(0, Math.max(0, n - 1)) : [] });
    msg('');
    const first = [...g.querySelectorAll('section.on input')].find((i) => !i.value) || $('section.on input');
    if (first && focus) first.focus({ preventScroll: true });
    else document.activeElement?.blur?.();
  };
  const busy = (on) => {
    working = on;
    g.querySelectorAll('.gt-go').forEach((b) => {
      b.disabled = on;
      b.classList.toggle('loading', on);
    });
  };
  /** Hace algo con la nube: con el botón en espera y, si falla, el aviso debajo. */
  const run = async (fn) => {
    if (working) return;
    if (!navigator.onLine) return msg('Necesitas internet para entrar la primera vez.', 'bad');
    busy(true);
    try {
      await fn();
    } catch (err) {
      if (/already registered|already been registered|user already exists/i.test(err?.message)) {
        inn.email.value = up.email.value.trim();
        go(5);
        msg('Ese correo ya tiene cuenta. Pon tu contraseña para entrar.');
      } else if (isNoSeat(err)) {
        go(2, false);
        msg(NO_SEAT, 'bad');
      } else {
        const wait = /not confirmed/i.test(err?.message || '');
        msg(esc(niceAuthError(err)) + (wait && step === 5 ? RESEND : ''), 'bad');
      }
      $('section.on [data-msg]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } finally {
      if (authGateOpen()) busy(false);
    }
  };
  const enter = (email, password) =>
    run(async () => {
      await cloud.signIn(email, password);
      await cloud.signedIn();
    });

  g.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || working) return;
    const d = t.dataset;
    if (d.to) go(+d.to);
    else if (d.back !== undefined) go(step === 5 ? 0 : step - 1);
    else if (d.eye !== undefined) {
      const i = t.previousElementSibling;
      const hidden = i.type === 'password';
      i.type = hidden ? 'text' : 'password';
      t.textContent = hidden ? 'Ocultar' : 'Ver';
      t.setAttribute('aria-label', hidden ? 'Ocultar la contraseña' : 'Ver la contraseña');
    } else if (d.confirmed !== undefined) enter(up.email.value.trim(), up.password.value); // la contraseña sigue escrita en esta pantalla
    else if (d.resend !== undefined) {
      const email = (step === 4 ? up : inn).email.value.trim();
      if (!email) return msg(`Escribe tu correo y vuelve a tocar.${RESEND}`, 'bad');
      run(async () => {
        await cloud.resend(email);
        msg(`Te lo hemos vuelto a mandar a <b>${esc(email)}</b>. Mira también en spam.`, 'ok');
      });
    } else if (d.forgot !== undefined) {
      const email = inn.email.value.trim();
      if (!email) return msg('Escribe primero tu correo y vuelve a tocar «He olvidado la contraseña».', 'bad');
      run(async () => {
        await cloud.reset(email);
        msg('Te hemos enviado un enlace para poner una contraseña nueva. Mira también en spam.', 'ok');
      });
    }
  });

  // al corregir, se va el aviso rojo
  g.addEventListener('input', () => $('section.on .gt-msg.bad') && msg(''));

  g.addEventListener('submit', (e) => {
    e.preventDefault();
    if (working) return;
    if (step === 5) {
      const email = inn.email.value.trim();
      if (!EMAIL_RE.test(email)) return msg('Ese correo no parece correcto.', 'bad');
      if (inn.password.value.length < 6) return msg('La contraseña debe tener al menos 6 caracteres.', 'bad');
      return void enter(email, inn.password.value);
    }
    const username = up.username.value.trim().replace(/\s+/g, ' ');
    const email = up.email.value.trim();
    if (step === 1) {
      if (!USER_RE.test(username)) return msg('Escribe de 2 a 24 letras o números.', 'bad');
      $('[data-hi]').textContent = `Hola, ${username}.`;
      return go(2);
    }
    if (step === 2) return EMAIL_RE.test(email) ? go(3) : msg('Ese correo no parece correcto.', 'bad');
    if (step !== 3) return;
    if (up.password.value.length < 6) return msg('La contraseña debe tener al menos 6 caracteres.', 'bad');
    // Konsta es solo para 14 años o más (docs/legal/vender.md, punto 2)
    if (!up.age14.checked) return msg('Marca «Tengo 14 años o más» para crear tu cuenta.', 'bad');
    run(async () => {
      const r = await cloud.signUp(email, up.password.value, username);
      if (!r.needsConfirm) return cloud.signedIn({ username });
      $('[data-mail]').textContent = email;
      go(4);
    });
  });

  go(mode === 'signin' ? 5 : 0, false);
  if (note) msg(note);
}

const ERRORS = [
  [/invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [/email not confirmed/i, 'Aún no has confirmado el correo: busca el email de confirmación (mira también en spam).'],
  [/already registered|already been registered|user already exists/i, 'Ese correo ya tiene cuenta: toca «Ya tengo cuenta».'],
  [/password should be at least|weak password/i, 'La contraseña debe tener al menos 6 caracteres.'],
  [/invalid.*email|unable to validate email/i, 'Ese correo no parece correcto.'],
  [/rate limit|too many/i, 'Demasiados intentos. Espera un minuto y vuelve a probar.'],
  [/fetch|network|load failed/i, 'Sin conexión. Revisa internet y vuelve a probar.'],
];
export const niceAuthError = (e) => ERRORS.find(([re]) => re.test(e?.message || ''))?.[1] || `No se ha podido: ${e?.message || e}`;

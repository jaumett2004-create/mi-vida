// «Konsta se ha mudado»: solo sale en la dirección vieja y cuando MOVED está encendido (config.js).
// No borra nada de este aparato: antes de abrir la nueva, comprueba que todo está en la cuenta.
import { HOME, MOVED, isOldHome } from '../config.js';
import { showOverlay, hideOverlay } from './dom.js';
import { forgetThisDevice } from './notify.js';

export const wantsMove = () => MOVED && isOldHome(location.hostname);

export function showMove(app) {
  const o = showOverlay(`<div class="mv hc"><img src="./icons/konsta-icon-192.png" alt=""><h2>Konsta se ha mudado</h2>
    <p>Ahora vive en <b>${new URL(HOME).host}</b>. Entra allí con tu mismo correo y contraseña y tendrás tus datos.</p>
    <p class="note" data-msg role="status">Comprobando que todo está guardado en tu cuenta…</p>
    <a class="btn primary" data-open href="${HOME}" target="_blank" rel="noopener" hidden>Abrir la nueva</a>
    <button type="button" class="btn" data-retry hidden>Volver a probar</button>
    <button type="button" class="btn" data-copy>Guardar una copia por si acaso</button>
    <button type="button" class="btn" data-off hidden>Ya uso la nueva: quitar los avisos de aquí</button>
    <button type="button" class="btn" data-later>Seguir aquí por ahora</button></div>`, null, 'onboarding');
  const q = (s) => o.querySelector(s);
  async function check() {
    q('[data-retry]').hidden = true;
    q('[data-msg]').textContent = 'Comprobando que todo está guardado en tu cuenta…';
    await app.cloud?.sync();
    if (!q('.mv')) return;
    const ok = !!app.cloud?.user && app.cloud.status === 'idle' && !app.cloud.meta.dirty;
    q('[data-msg]').textContent = ok ? 'Todo está guardado en tu cuenta. Después, pon el icono nuevo en tu pantalla de inicio y activa otra vez los avisos.' : 'Aún falta algo por guardar en tu cuenta. Mira que tengas internet y vuelve a probar.';
    q('[data-open]').hidden = !ok;
    q('[data-off]').hidden = !ok;
    q('[data-retry]').hidden = ok;
  }
  o.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b || !q('.mv')) return;
    const d = b.dataset;
    if (d.retry !== undefined) return check();
    if (d.copy !== undefined) return app.exportBackup();
    if (d.off !== undefined) {
      b.disabled = true;
      await forgetThisDevice(app);
      b.textContent = 'Avisos quitados de aquí';
      return;
    }
    if (d.later !== undefined) {
      hideOverlay();
      app.maybeMorning();
    }
  };
  check();
}

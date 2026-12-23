// Bienestar (sueño, ánimo, agua y peso): son datos de salud, así que hace falta un sí claro.
// Está apagado hasta que la persona lo enciende y se puede retirar cuando quiera, en Ajustes.
import { uses } from '../state/store.js';
import { ic } from './icons.js';
import { openSheet, closeSheet, toast } from './dom.js';
import { today } from '../state/dates.js';
import { HEALTH_KEYS, healthOk, hasHealth } from '../state/health.js';

export { healthOk, hasHealth };

export const HEALTH_TEXT = 'Se guardan en este aparato y en tu cuenta, para enseñártelos a ti. Es opcional: puedes quitarlo cuando quieras en Ajustes.';

export function setHealth(app, on, { silent = true } = {}) {
  app.act((s) => {
    s.settings.health = on;
    s.settings.healthAt = today();
  }, { undoable: false, silent });
}

/** Si ya dijo que sí, sigue. Si no, lo pregunta. `no` se llama con «Ahora no». */
export function askHealth(app, yes, no) {
  if (healthOk(app.state)) return yes?.();
  const box = openSheet({
    title: '¿Quieres apuntar tu bienestar?',
    footer: false,
    body: `<div class="hc"><p>Son tu <b>sueño, ánimo, agua y peso</b>. Son datos de salud, por eso te lo pregunto antes.</p>
      <p>${HEALTH_TEXT}</p>
      <p class="note">Konsta no es una app médica ni da diagnósticos. <a href="./privacidad.html" target="_blank" rel="noopener">Privacidad</a></p>
      <button type="button" class="btn primary" data-yes>Sí, quiero apuntarlo</button>
      <button type="button" class="btn" data-no>Ahora no</button></div>`,
  });
  box.querySelector('.hc').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ok = b.dataset.yes !== undefined;
    closeSheet();
    if (ok) {
      setHealth(app, true);
      app.act((s) => void (s.settings.modules = { ...(s.settings.modules || {}), sueno: true }), { undoable: false, silent: true });
      setTimeout(() => yes?.(), 350);
    } else {
      if (app.state.settings.health === undefined) setHealth(app, false);
      setTimeout(() => no?.(), 350);
    }
  });
}

/** Retirar el permiso: se deja de apuntar y la persona decide qué pasa con lo que ya había. */
export function stopHealth(app, done) {
  const off = () => {
    app.act((s) => {
      s.settings.health = false;
      s.settings.healthAt = today();
      s.settings.sleepStart = null;
      s.settings.modules = { ...(s.settings.modules || {}), sueno: false };
    }, { undoable: false, silent: true });
    done?.();
  };
  if (!hasHealth(app.state)) return off(), void toast('Bienestar apagado.');
  const box = openSheet({
    title: '¿Qué hago con lo que ya apuntaste?',
    footer: false,
    body: `<div class="hc"><p>Se deja de apuntar desde ahora. Tus noches, ánimo, agua y peso de antes pueden quedarse guardados o borrarse.</p>
      <button type="button" class="btn primary" data-keep>Apagar y guardarlo</button>
      <button type="button" class="btn danger" data-del>Apagar y borrarlo</button>
      <p class="note">Si lo borras, no se puede recuperar. Antes puedes guardar una copia en Ajustes.</p></div>`,
  });
  let sure = false;
  box.querySelector('.hc').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.del !== undefined) {
      if (!sure) {
        sure = true;
        b.textContent = 'Toca otra vez para borrarlo';
        return;
      }
      app.act((s) => {
        for (const d of Object.values(s.log)) for (const k of HEALTH_KEYS) if (k in d) k === 'water' ? (d[k] = 0) : k === 'sf' ? (d[k] = []) : (d[k] = null);
      }, { undoable: false, silent: true });
      app.undoStack.length = 0; // «Deshacer» no puede devolver lo que se ha pedido borrar
    }
    closeSheet();
    off();
    toast(b.dataset.del !== undefined ? 'Bienestar apagado y borrado.' : 'Bienestar apagado. Lo de antes sigue guardado.');
  });
}

/** A quien ya lo usaba antes de que existiera el interruptor se le pregunta una vez. */
export const wantsHealthAsk = (app) => app.state.settings.onboarded && app.state.settings.health === undefined && uses(app.state, 'sueno') && hasHealth(app.state);
export const healthIcon = () => ic('heart');

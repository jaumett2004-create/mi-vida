// Director de la app: estado, pestañas, deshacer, guardado y celebraciones.
import { ic } from './icons.js';
import * as G from '../state/game.js';
import { load, save, requestPersistence, savedElsewhere, exportPayload, importPayload, MODULES, uses } from '../state/store.js';
import { today, weekStart, addDays } from '../state/dates.js';
import { $, esc, fmt, toast, showOverlay, hideOverlay, overlayOpen, sheetOpen, closeSheet, shareFile, saveScroll, restoreScroll, ask } from './dom.js';
import { sfx, haptic, confetti, setMuted, unlockAudio } from './fx.js';
import { createHoy } from './views/hoy.js';
import { createAgenda } from './views/agenda.js';
import { createEntreno } from './views/entreno.js';
import { createSueno } from './views/sueno.js';
import { bedtimeReminders } from '../state/sleepplus.js';
import { maybeTour, endTour } from './tour.js';
import { createTareas } from './views/tareas.js';
import { createNotas } from './views/notas.js';
import { createAtpl } from './views/atpl.js';
import { createPerfil, createAjustes } from './views/perfil.js';
import { createDinero } from './views/dinero.js';
import { createHabitos } from './views/habitos.js';
import { showOnboarding } from './onboarding.js';
import { startWelcome, showNotifyAsk, wantsNotifyAsk } from './welcome.js';
import { installed } from './install.js';
import { showWeekly } from './weekly.js';
import { wantsMorningSleep, openMorningSleep } from './sleepview.js';
import { askHealth, wantsHealthAsk } from './health.js';
import { wantsMove, showMove } from './move.js';
import { wantsWeek1, openWeek1 } from './week1.js';
import { reportFreezes } from './streak.js';
import { Cloud, cloudReady, addSnapshot } from './cloud.js';
import { showAuthGate, hasStoredSession, hideAuthGate, authGateOpen, mailLink, LINK_EXPIRED } from './auth.js';
import { setDayNight, isNight } from './theme.js';
import { syncLinked } from '../state/habitlink.js';
import { setNightHour } from '../state/habitplus.js';
import { dayScore } from '../state/habits.js';
import { computeBriefings, computeNightBriefings, computePushQueue, weeklyReminders, notifySig } from '../state/briefing.js';
import { uid } from '../state/store.js';


// Última pestaña abierta (solo en este aparato): si vuelves en menos de 30 min, sigues ahí.
const TAB_KEY = 'datum-pestana';
const TAB_TTL = 30 * 60 * 1000;
function rememberTab(tab) {
  try {
    localStorage.setItem(TAB_KEY, JSON.stringify({ tab, t: Date.now() }));
  } catch {}
}
function lastTab() {
  try {
    const v = JSON.parse(localStorage.getItem(TAB_KEY) || 'null');
    return v && Date.now() - v.t < TAB_TTL ? v.tab : null;
  } catch {
    return null;
  }
}

export class App {
  constructor() {
    this.state = load();
    this.day = today();
    this.tab = 'hoy';
    this.undoStack = [];
    requestPersistence();
    setMuted(!this.state.settings.sound);
    unlockAudio();

    const won = G.awardFreezes(this.state, this.day);
    const frozen = G.useFreezes(this.state, this.day);
    if (won) setTimeout(() => toast(`${ic('shield')} <b>Semana completa.</b> Guardas ${won === 1 ? 'un comodín' : `${won} comodines`} por si fallas un día.`, { kind: 'gold', duration: 5000 }), 2600);
    const quitWon = G.awardQuit(this.state, this.day);
    if (quitWon.length) setTimeout(() => this.quitToast(quitWon), 3200);
    this.d = G.derive(this.state, this.day);
    this.markDay();
    // los avisos de los próximos 7 días se preparan también al abrir (no solo al cambiar algo):
    // si no, quien solo mira la app se quedaba sin avisos. La nube lo recibe al conectar.
    this.notifyChanged = this.prepareNotify();
    save(this.state);

    this.views = {
      hoy: createHoy(this),
      habitos: createHabitos(this),
      agenda: createAgenda(this),
      entreno: createEntreno(this),
      sueno: createSueno(this),
      tareas: createTareas(this),
      notas: createNotas(this),
      atpl: createAtpl(this),
      dinero: createDinero(this),
      perfil: createPerfil(this),
      ajustes: createAjustes(this),
    };
    this._bind();
    this.render(true);
    this.setTab(lastTab() || 'hoy');
    reportFreezes(frozen, this.d.streak);

    // Nube: si hay cuenta, sincroniza con el otro aparato
    // Cada persona entra con su cuenta: si en este aparato no hay sesión, primero la pantalla de entrada.
    this.cloud = new Cloud(this);
    // ¿Vienes de un enlace del correo? (cambiar la contraseña, confirmar la cuenta o uno que ya no vale)
    this._mail = mailLink(location.hash);
    if (this._mail === 'expired') {
      history.replaceState(null, '', location.pathname + location.search);
      if (hasStoredSession()) toast('Ese enlace ya no vale: ha caducado o ya se usó.', { kind: 'bad', duration: 6000 });
    }
    const gate = () => showAuthGate(this, this._mail === 'expired' ? { mode: 'signin', note: LINK_EXPIRED } : installed() ? { mode: 'signin', note: 'Con el mismo correo y contraseña. ¿Aún no tienes cuenta? Vuelve atrás con la flecha.' } : {});
    if (cloudReady() && !hasStoredSession() && this._mail !== 'recovery' && this._mail !== 'signup') gate();
    this.cloud
      .init()
      .then(() => (cloudReady() && !this.cloud.user ? gate() : this.afterLogin()))
      .catch((e) => {
        console.warn('Nube', e);
        if (hasStoredSession() || !cloudReady()) this.afterLogin();
      });

    // Al volver a la app (por ejemplo, al día siguiente) se recalcula todo
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') {
        this._hiddenAt = Date.now();
        return rememberTab(this.tab);
      }
      this.adoptSaved();
      // una hoja que se quedó abierta de antes (p. ej. anoche) ya no pinta nada: se cierra para no tapar lo de hoy
      if (this._hiddenAt && Date.now() - this._hiddenAt > 30 * 60 * 1000) {
        if (sheetOpen()) closeSheet();
        if (overlayOpen() && !$('overlay').classList.contains('onboarding')) hideOverlay(); // la bienvenida a medias, no
      }
      if (today() !== this.day) {
        this.day = today();
        const won = G.awardFreezes(this.state, this.day);
        if (won) toast(`${ic('shield')} <b>Semana completa.</b> Guardas un comodín por si fallas un día.`, { kind: 'gold', duration: 5000 });
        const used = G.useFreezes(this.state, this.day);
        const quitWon = G.awardQuit(this.state, this.day);
        this.commit({ silent: true });
        if (quitWon.length) this.quitToast(quitWon);
        reportFreezes(used, this.d.streak);
        this.maybeMorning();
      } else {
        this.views[this.tab].onShow?.();
        this.maybeMorning(); // por si es domingo y ya son más de las 20:00 (o aún no has dicho cuánto dormiste)
      }
    });
  }

  /**
   * Dos pestañas abiertas (la de «Mira tu correo» y la del enlace) comparten la memoria del aparato.
   * Si la otra ha guardado algo, se coge: antes, la que guardaba después pisaba a la otra.
   */
  adoptSaved() {
    const next = savedElsewhere();
    if (!next) return false;
    if (next.settings.onboarded && !this.state.settings.onboarded && overlayOpen()) hideOverlay(); // la bienvenida ya se ha hecho en la otra
    this.state = next;
    this.undoStack = [];
    this.d = G.derive(this.state, this.day);
    this.render(true);
    return true;
  }

  /** Ya dentro de tu cuenta: la primera vez, bienvenida; si no, lo de cada mañana. */
  afterLogin() {
    hideAuthGate();
    if (this._welcomed) return;
    this._welcomed = true;
    if (this._mail === 'recovery') return; // la hoja «Nueva contraseña» va sola: la bienvenida la taparía
    if (this._mail === 'signup' && this.state.settings.onboarded) toast(`${ic('check')} <b>Correo confirmado.</b> Si tienes Konsta en la pantalla de inicio, ábrela y entra ahí.`, { kind: 'ok', duration: 9000 });
    setTimeout(async () => {
      if (wantsMove()) return showMove(this);
      if (!this.state.settings.onboarded && !(await this.cloudSeen())) return;
      if (!this.state.settings.onboarded) startWelcome(this, () => showOnboarding(this), { confirmed: this._mail === 'signup' });
      else if (wantsNotifyAsk(this)) showNotifyAsk(this, () => this.maybeMorning());
      else this.maybeMorning();
    }, 400);
  }

  /** Antes de darte la bienvenida se mira si tu cuenta ya tiene datos: sin saberlo, no se empieza de cero. */
  async cloudSeen() {
    const c = this.cloud;
    if (!c?.user) return true;
    while (!c.seen) {
      await c.sync();
      if (c.seen) break;
      const retry = await ask('No se han podido traer tus datos', { text: 'Comprueba que tienes internet. Tus datos siguen guardados en tu cuenta.', ok: 'Probar otra vez', cancel: 'Ahora no' });
      if (!retry) {
        this._welcomed = false; // se vuelve a intentar al recuperar la conexión
        return false;
      }
    }
    return true;
  }

  // ---------- Acciones con deshacer ----------

  /**
   * Ejecuta un cambio. Guarda una foto previa para poder deshacerlo.
   *  label: texto del aviso con botón "Deshacer" (o null para no ofrecerlo)
   */
  act(fn, { label = null, undoable = true, silent = false } = {}) {
    this.adoptSaved();
    const before = JSON.stringify(this.state);
    const res = fn(this.state);
    if (res === false) return res;
    if (undoable) {
      this.undoStack.push(before);
      if (this.undoStack.length > 20) this.undoStack.shift();
    }
    this.commit({ silent });
    if (label) toast(label, { action: undoable ? { label: 'Deshacer', onClick: () => this.undo() } : null });
    return res;
  }

  undo() {
    const prev = this.undoStack.pop();
    if (!prev) return toast('No hay nada que deshacer.');
    this.state = JSON.parse(prev);
    sfx.undo();
    this.commit({ silent: true });
    toast('Deshecho ↩︎');
  }

  /** Recalcula, guarda, pinta y celebra lo que haya cambiado. */
  /**
   * Si tienes los avisos activados, deja preparado lo que el robot manda los próximos 7 días:
   * briefings, avisos de eventos y «en 60 min, a la cama». Devuelve true si ha cambiado algo.
   * (Solo depende de tus datos y del día: dos aparatos con lo mismo preparan lo mismo.)
   */
  prepareNotify() {
    if (!this.state.settings.notify?.on) return false;
    const before = notifySig(this.state);
    try {
      this.state.briefings = computeBriefings(this.state, this.day, 7);
      this.state.nightBriefings = computeNightBriefings(this.state, this.day, 7);
      const n = this.state.settings.notify;
      const evs = computePushQueue(this.state, this.day, { days: 7, lead: +n.events_min || 15, ownOnly: n.events_on === false });
      // 🌙 «en 60 min, a la cama: deja el móvil» (se manda con la misma cola que los eventos)
      const beds = n.bed_on === false || this.state.settings.health === false ? [] : bedtimeReminders(this.state, this.day, { days: 7, lead: +n.bed_min || 60 });
      const weeks = n.weekly_on === true ? weeklyReminders(this.day, 7) : [];
      this.state.pushQueue = [...evs, ...beds, ...weeks].sort((x, y) => x.at.localeCompare(y.at));
    } catch (e) {
      console.warn('briefing', e);
    }
    return notifySig(this.state) !== before;
  }

  commit({ silent = false, instant = false } = {}) {
    // hábitos enlazados a estudio o entreno: se completan solos al llegar a los minutos
    const auto = syncLinked(this.state, this.day);
    this.d = G.derive(this.state, this.day);
    this.markDay();
    // ¿hoy ya está cumplido? (lo usa el aviso de "racha en peligro" del robot)
    this.state.dayOk = { [this.day]: G.dayOk(this.state, this.day) };
    this.prepareNotify();
    if (!save(this.state)) toast(`${ic('warn')} No se ha podido guardar. Haz una copia de seguridad.`, { kind: 'bad' });
    this.cloud?.changed();
    this.render(instant);
    for (const ch of auto) toast(`${ic('checkCircle')} <b>${esc(ch.title)}</b> hecho solo, con tus minutos de ${ch.link.kind === 'estudio' ? 'estudio' : 'entreno'}.`, { kind: 'ok' });
    if (!silent) this._celebrate();
  }

  /** Apunta que hoy se ha usado la app (se conserva lo que ya hubiera de ese día). */
  markDay() {
    this.state.history[this.day] ??= { ...(this.state.history[Object.keys(this.state.history).sort().pop()] || {}) };
  }

  /** Día completo: todos los diarios hechos, un aviso al día. */
  _celebrate() {
    const sc = dayScore(this.state, this.day);
    if (sc.total < 3 || sc.n !== sc.total || this.state.settings.lastPerfect === this.day) return;
    this.state.settings.lastPerfect = this.day;
    save(this.state);
    setTimeout(() => {
      sfx.achievement();
      confetti({ count: 120 });
      toast(`${ic('sparkle')} <b>Día completo.</b> Has hecho tus ${sc.total} hábitos de hoy.`, { kind: 'gold', duration: 5000 });
    }, 0);
  }

  /** Hitos de «días sin…» (hábitos a dejar). */
  quitToast(won) {
    const w = won[won.length - 1];
    toast(`${ic('leaf')} <b>${w.m} ${w.m === 1 ? 'día' : 'días'} sin «${esc(w.ch.title)}»</b>. ¡Sigue así!`, { kind: 'gold', duration: 6000 });
  }

  /** Respuesta al completar algo: sonido, vibración, unas chispas y un ✓. */
  smallWin(el, color, text = '✓') {
    sfx.complete();
    haptic(15);
    import('./fx.js').then(({ burstFrom, floatText, pop }) => {
      pop(el, color && !/^var/.test(color) ? color : 'var(--accent)');
      burstFrom(el, { colors: ['#ffd84d', '#ffb020', '#ff7a1a', '#ff3b30', '#ffffff'] });
      if (text) floatText(el, text, color);
    });
  }

  // ---------- Pintar ----------

  render(instant = false) {
    const d = this.d;
    this.paintPeriod();
    this.applyModules();
    const scroll = saveScroll();
    for (const v of Object.values(this.views)) v.render(d);
    restoreScroll(scroll);
  }

  /** Pestañas de las partes que no usas: fuera (tus datos no se tocan). */
  applyModules() {
    for (const m of MODULES) {
      const on = uses(this.state, m.key);
      document.querySelectorAll(`#tabbar [data-tab="${m.tab}"]`).forEach((b) => (b.hidden = !on));
      if (!on && this.tab === m.tab) this.setTab('hoy');
    }
  }

  /** ¿Es de día o de noche para ti? (las horas las eliges en Ajustes). Cambia el saludo. */
  paintPeriod() {
    const now = new Date();
    setDayNight(this.state.settings.nightFrom, this.state.settings.dayFrom);
    setNightHour(parseInt(this.state.settings.nightFrom || '18', 10));
    document.documentElement.dataset.period = isNight(now) ? 'noche' : now.getHours() < 12 ? 'manana' : 'tarde';
    // si la app se queda abierta, cambia sola al pasar de día a noche
    if (!this._periodTimer) this._periodTimer = setInterval(() => document.visibilityState === 'visible' && this.paintPeriod(), 60000);
  }

  toggleSound() {
    this.state.settings.sound = !this.state.settings.sound;
    setMuted(!this.state.settings.sound);
    save(this.state);
    if (this.state.settings.sound) sfx.complete();
  }

  // ---------- Pestañas ----------

  setTab(tab) {
    if (!this.views[tab]) return;
    endTour();
    this.tab = tab;
    $('app').dataset.tab = tab;
    document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    this.views[tab].onShow?.();
    rememberTab(tab);
    maybeTour(this, tab);
  }

  /** Resumen semanal: el de esta semana si ya tiene días, si no el de la anterior. */
  openWeekly() {
    showWeekly(this, this.weeklyStart());
  }

  weeklyStart() {
    const ws = weekStart(this.day);
    return this.state.createdAt > addDays(ws, -1) ? ws : addDays(ws, -7);
  }

  // ---------- Copia de seguridad ----------

  async exportBackup() {
    const json = JSON.stringify(exportPayload(this.state), null, 2);
    const r = await shareFile(`mi-vida-${today()}.json`, json, 'application/json');
    if (r === 'cancelled') return;
    this.state.settings.lastBackup = today();
    save(this.state);
    this.render();
    toast(r === 'shared' ? `${ic('save')} Copia lista. Guárdala en Archivos o iCloud.` : `${ic('save')} Copia descargada.`, { kind: 'ok' });
  }

  /** Sustituye todos los datos (por ejemplo, al traerlos de la nube). */
  replaceState(next) {
    this.state = next;
    this.undoStack = [];
    setMuted(!this.state.settings.sound);
    this.commit({ silent: true, instant: true });
  }

  async importBackup(file) {
    try {
      const next = importPayload(JSON.parse(await file.text()));
      if (!(await ask('¿Recuperar esta copia?', { text: 'Sustituirá todos tus datos de ahora por los de la copia.', ok: 'Recuperar', danger: true }))) return;
      addSnapshot(this.state, 'antes de recuperar una copia'); // se queda guardado aunque cierres la app
      this.undoStack.push(JSON.stringify(this.state));
      this.state = next;
      this.commit({ silent: true, instant: true });
      toast(`${ic('checkCircle')} Copia recuperada. Si te has equivocado, pulsa Deshacer.`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => this.undo() } });
    } catch {
      toast('Ese archivo no parece una copia de Konsta.', { kind: 'bad' });
    }
  }

  backupDue() {
    const last = this.state.settings.lastBackup;
    const st = this.state;
    const used = new Set([...Object.keys(st.log), ...[...st.completions, ...st.workouts, ...st.atpl.sessions].map((x) => x.date)]).size;
    if (used < 3) return false;
    return !last || last <= addDays(this.day, -7);
  }

  // ---------- Al abrir: sueño de la mañana y resumen semanal ----------

  /** Por la mañana pregunta cuánto has dormido; después (o si no toca) el resumen semanal. */
  maybeMorning() {
    if (authGateOpen()) return;
    // si estás con otra hoja abierta, la pregunta del sueño espera a que la cierres (antes se perdía)
    // …y tampoco interrumpe un pomodoro en marcha ni un simulacro con reloj: espera a que acaben
    const t = () => this.state.atpl?.timer;
    // (un reloj olvidado de hace horas no cuenta: si no, la pregunta no saldría nunca)
    const busy = () => sheetOpen() || overlayOpen() || (!!t() && Date.now() - (t().startedAt || 0) < 3 * 3600 * 1000) || !!document.querySelector('[data-exam-clock]');
    if (busy() && wantsMorningSleep(this)) {
      if (!this._sleepWaiting) {
        this._sleepWaiting = true;
        const retry = () => {
          if (busy()) return;
          removeEventListener('sheet:closed', retry);
          clearInterval(this._sleepTimer);
          this._sleepWaiting = false;
          setTimeout(() => this.maybeMorning(), 500);
        };
        addEventListener('sheet:closed', retry);
        this._sleepTimer = setInterval(retry, 5000); // por si lo que estaba abierto era otra ventana
      }
      return;
    }
    if (wantsWeek1(this.state, this.day) && !busy() && !wantsMorningSleep(this)) return openWeek1(this);
    if (this._healthDay !== this.day && wantsHealthAsk(this) && !busy()) return (this._healthDay = this.day), askHealth(this, () => this.maybeMorning(), () => this.maybeMorning());
    if (wantsMorningSleep(this)) openMorningSleep(this, { onDone: () => setTimeout(() => this.maybeWeekly(), 300) });
    else this.maybeWeekly();
  }

  /** Resumen semanal: el domingo desde las 20:00 (de esa semana) o el lunes (de la semana pasada). */
  maybeWeekly() {
    const now = new Date();
    const dow = now.getDay(); // 0 = domingo, 1 = lunes
    const ws = weekStart(this.day);
    let target = null;
    if (dow === 0 && now.getHours() >= 20) target = ws;
    else if (dow === 1) target = addDays(ws, -7);
    if (!target) return;
    const st = this.state.settings;
    // compatibilidad: antes se guardaba la semana en la que se enseñó
    if (st.lastWeeklyShown === target || (target === addDays(ws, -7) && st.lastWeekly === ws && !st.lastWeeklyShown)) return;
    if (this.state.createdAt > addDays(target, 4)) return; // esa semana la usaste menos de 3 días: no hay nada que resumir
    if (overlayOpen()) return;
    st.lastWeeklyShown = target;
    st.lastWeekly = ws;
    save(this.state);
    showWeekly(this, target);
  }

  // ---------- Eventos globales ----------

  _bind() {
    $('tabbar').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tab]');
      if (b) {
        sfx.tap();
        this.setTab(b.dataset.tab);
      }
    });
    addEventListener('storage', (e) => {
      if (e.key !== 'mi-vida' && e.key !== null) return;
      if (e.newValue === null) location.reload(); // se ha cerrado la sesión en otra pestaña
      else this.adoptSaved();
    });
    // Textos de ayuda plegados: se abren al tocarlos (menos letra a la vista)
    document.addEventListener('click', (e) => {
      const n = e.target.closest('.view .note');
      if (n && !e.target.closest('a, button')) n.classList.toggle('open');
    });
  }
}

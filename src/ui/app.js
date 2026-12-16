// Director de la app: estado, pestañas, deshacer, guardado y celebraciones.
import { ic } from './icons.js';
import { noteOfDay } from '../state/dayscore.js';
import { STATS, statOf, RANKS } from '../state/stats.js';
import * as G from '../state/game.js';
import { load, save, requestPersistence, exportPayload, importPayload, MODULES, uses } from '../state/store.js';
import { today, weekStart, addDays } from '../state/dates.js';
import { $, esc, fmt, toast, showOverlay, hideOverlay, overlayOpen, sheetOpen, closeSheet, shareFile, saveScroll, restoreScroll } from './dom.js';
import { sfx, haptic, confetti, countUp, setMuted, unlockAudio } from './fx.js';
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
import { showWeekly } from './weekly.js';
import { wantsMorningSleep, openMorningSleep } from './sleepview.js';
import { openStreak, reportFreezes } from './streak.js';
import { Cloud, cloudReady, addSnapshot } from './cloud.js';
import { showAuthGate, hasStoredSession, hideAuthGate, authGateOpen } from './auth.js';
import { applyTheme, setDayNight, isNight } from './theme.js';
import { applyStatNames } from '../state/statmap.js';
import { syncLinked } from '../state/habitlink.js';
import { setNightHour } from '../state/habitplus.js';
import { dayScore } from '../state/habits.js';
import { computeBriefings, computeNightBriefings, computePushQueue, notifySig } from '../state/briefing.js';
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

    const lost = G.applyDecay(this.state, this.day);
    const won = G.awardFreezes(this.state, this.day);
    const frozen = G.useFreezes(this.state, this.day);
    if (won) setTimeout(() => toast(`🧊 <b>¡Semana perfecta!</b> Ganas ${won === 1 ? 'un comodín' : `${won} comodines`} de racha.`, { kind: 'gold', duration: 5000 }), 2600);
    const quitWon = G.awardQuit(this.state, this.day);
    if (quitWon.length) setTimeout(() => this.quitToast(quitWon), 3200);
    G.checkAchievements(this.state, this.day);
    G.completeMission(this.state, this.day);
    this.d = G.derive(this.state, this.day);
    G.snapshot(this.state, this.day, this.d);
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
    // ＋ flotante: apuntar sin volver a Hoy
    $('fab').addEventListener('click', () => {
      sfx.tap?.();
      if (this.tab === 'notas') return this.views.notas.newNote(); // en Notas, el ＋ es «nueva nota»
      this.views.hoy.entry();
    });
    this.render(true);
    this.setTab(lastTab() || 'hoy');
    this._reportDecay(lost);
    reportFreezes(frozen, this.d.streak);

    // Nube: si hay cuenta, sincroniza con el otro aparato
    // Cada persona entra con su cuenta: si en este aparato no hay sesión, primero la pantalla de entrada.
    this.cloud = new Cloud(this);
    if (cloudReady() && !hasStoredSession()) showAuthGate(this);
    this.cloud
      .init()
      .then(() => (cloudReady() && !this.cloud.user ? showAuthGate(this) : this.afterLogin()))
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
      // una hoja que se quedó abierta de antes (p. ej. anoche) ya no pinta nada: se cierra para no tapar lo de hoy
      if (this._hiddenAt && Date.now() - this._hiddenAt > 30 * 60 * 1000) {
        if (sheetOpen()) closeSheet();
        if (overlayOpen()) hideOverlay();
      }
      if (today() !== this.day) {
        this.day = today();
        this._reportDecay(G.applyDecay(this.state, this.day));
        const won = G.awardFreezes(this.state, this.day);
        if (won) toast(`🧊 <b>¡Semana perfecta!</b> Ganas un comodín de racha.`, { kind: 'gold', duration: 5000 });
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

  /** Ya dentro de tu cuenta: la primera vez, bienvenida; si no, lo de cada mañana. */
  afterLogin() {
    hideAuthGate();
    if (this._welcomed) return;
    this._welcomed = true;
    setTimeout(() => {
      if (!this.state.settings.onboarded) showOnboarding(this);
      else this.maybeMorning();
    }, 400);
  }

  // ---------- Acciones con deshacer ----------

  /**
   * Ejecuta un cambio. Guarda una foto previa para poder deshacerlo.
   *  label: texto del aviso con botón "Deshacer" (o null para no ofrecerlo)
   */
  act(fn, { label = null, undoable = true, silent = false } = {}) {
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
      const beds = n.bed_on === false ? [] : bedtimeReminders(this.state, this.day, { days: 7, lead: +n.bed_min || 60 });
      this.state.pushQueue = [...evs, ...beds].sort((x, y) => x.at.localeCompare(y.at));
    } catch (e) {
      console.warn('briefing', e);
    }
    return notifySig(this.state) !== before;
  }

  commit({ silent = false, instant = false } = {}) {
    const prev = this.d;
    // hábitos enlazados a estudio o entreno: se completan solos al llegar a los minutos
    const auto = syncLinked(this.state, this.day);
    if (G.completeMission(this.state, this.day)) this._missionDone = true;
    const fresh = G.checkAchievements(this.state, this.day);
    this.d = G.derive(this.state, this.day);
    G.snapshot(this.state, this.day, this.d);
    // ¿hoy ya está cumplido? (lo usa el aviso de "racha en peligro" del robot)
    this.state.dayOk = { [this.day]: G.dayOk(this.state, this.day) };
    this.prepareNotify();
    if (!save(this.state)) toast('⚠️ No se ha podido guardar. Haz una copia de seguridad.', { kind: 'bad' });
    this.cloud?.changed();
    this.render(instant);
    for (const ch of auto) toast(`✅ <b>${esc(ch.title)}</b> hecho solo, con tus minutos de ${ch.link.kind === 'estudio' ? 'estudio' : 'entreno'}.`, { kind: 'ok' });
    if (!silent) this._celebrate(prev, this.d, fresh);
  }

  _celebrate(prev, d, fresh, routinesDone = []) {
    let delay = 0;
    const queue = (fn) => {
      setTimeout(fn, delay);
      delay += 1100;
    };
    routinesDone.forEach((r) =>
      queue(() => {
        sfx.achievement();
        confetti({ count: 100 });
        toast(`${r.icon} <b>¡${esc(r.name)} completada!</b> +20 XP ⏰ y +20 <span class="coin"></span>`, { kind: 'gold' });
      }),
    );
    // Día perfecto (como en Streaks): todos los diarios hechos, una celebración al día
    const sc = dayScore(this.state, this.day);
    if (sc.total >= 3 && sc.n === sc.total && this.state.settings.lastPerfect !== this.day) {
      this.state.settings.lastPerfect = this.day;
      save(this.state);
      // con el diseño nuevo, en Hoy se abre la pantalla roja de «Día completo» en vez del confeti
      if (!this.onPerfect?.(sc))
      queue(() => {
        sfx.levelUp();
        confetti({ count: 200, power: 1.3 });
        toast(`✨ <b>¡Día perfecto!</b> Has hecho tus ${sc.total} diarios. Así se construye una racha.`, { kind: 'gold', duration: 5000 });
      });
    }
    if (!this.game) {
      this._missionDone = false;
      return; // sin modo juego: nada de niveles, logros, monedas ni ropa
    }
    if (this._missionDone) {
      this._missionDone = false;
      const m = G.todayMission(this.state, this.day);
      queue(() => {
        sfx.achievement();
        confetti({ count: 90 });
        toast(`🎯 <b>¡Misión sorpresa cumplida!</b> +${m.reward} XP ${statOf(m.def.stat).icon}`, { kind: 'gold' });
      });
    }
    fresh.forEach((a) =>
      queue(() => {
        sfx.achievement();
        haptic([10, 40, 10]);
        toast(`<span class="medal-mini">${a.icon}</span> Logro: <b>${esc(a.name)}</b> · +${G.ACHIEVEMENT_COINS} <span class="coin"></span>`, { kind: 'gold' });
      }),
    );
    if (d.level.level > prev.level.level) queue(() => this.celebrateLevel(d.level.level));
    if (RANKS.indexOf(RANKS.find((r) => r.name === d.rank.name)) > RANKS.indexOf(RANKS.find((r) => r.name === prev.rank.name))) {
      queue(() => this.celebrateRank(d.rank));
    }
  }

  celebrateLevel(level) {
    sfx.levelUp();
    haptic([20, 60, 20, 60, 40]);
    confetti({ count: 160, power: 1.3, y: innerHeight * 0.45 });
    showOverlay(
      `<div class="celebrate">
        <div class="rays"></div>
        <p class="cel-kicker">¡Subes de nivel!</p>
        <div class="cel-badge"><span>${level}</span></div>
        <p class="cel-text">Cada nivel es una prueba de constancia. Sigue así.</p>
        <button class="btn primary big" data-ok>¡Vamos!</button>
      </div>`,
      (o) => o.querySelector('[data-ok]').addEventListener('click', hideOverlay),
      'cel',
    );
  }

  celebrateRank(rank) {
    sfx.rank();
    confetti({ count: 200, power: 1.4, colors: [rank.color, '#ffffff', '#ffc94a'] });
    showOverlay(
      `<div class="celebrate">
        <div class="rays"></div>
        <p class="cel-kicker">Nuevo rango</p>
        <div class="cel-rank" style="--rc:${rank.color}">${rank.name}</div>
        <p class="cel-kicker" style="color:${rank.color}">${rank.rarity}</p>
        <p class="cel-text">Tu media ha subido a ${Math.round(this.d.media)}. Se nota el trabajo.</p>
        <button class="btn primary big" data-ok>¡Genial!</button>
      </div>`,
      (o) => o.querySelector('[data-ok]').addEventListener('click', hideOverlay),
      'cel',
    );
  }

  /** ¿Está encendido el modo juego (XP, niveles, personaje, monedas y puntuaciones)? */
  get game() {
    return this.state.settings.game !== false;
  }

  /** Pequeña celebración al completar algo (sonido, vibración, confeti). */
  /** Hitos de «días sin…» (hábitos a dejar). */
  quitToast(won) {
    const w = won[won.length - 1];
    toast(`🏅 <b>${w.m} ${w.m === 1 ? 'día' : 'días'} sin «${esc(w.ch.title)}»</b>${this.game ? ` · +${won.reduce((a, x) => a + x.xp, 0)} XP` : ''}. ¡Sigue así!`, { kind: 'gold', duration: 6000 });
  }

  smallWin(el, text, color) {
    if (!this.game && /XP|🪙|\+\d/.test(text || '')) text = '✓';
    sfx.complete();
    setTimeout(() => sfx.coin(), 140);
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
    document.documentElement.classList.toggle('no-game', !this.game);
    this.paintAurora();
    applyStatNames(this.state);
    this.applyModules();
    this.renderHud(d);
    const scroll = saveScroll();
    for (const v of Object.values(this.views)) v.render(d);
    restoreScroll(scroll);
  }

  /** Pestañas de las partes que no usas: fuera (tus datos no se tocan). */
  applyModules() {
    for (const m of MODULES) {
      const on = uses(this.state, m.key);
      document.querySelectorAll(`#tabbar [data-tab="${m.tab}"], #menu [data-tab="${m.tab}"]`).forEach((b) => (b.hidden = !on));
      if (!on && this.tab === m.tab) this.setTab('hoy');
    }
  }

  /** Fondo que vive: cambia de tono con la hora y brilla más cuanto mejor va tu día. */
  paintAurora() {
    const now = new Date();
    const h = now.getHours();
    const root = document.documentElement;
    setDayNight(this.state.settings.nightFrom, this.state.settings.dayFrom); // las horas las eliges en Ajustes
    setNightHour(parseInt(this.state.settings.nightFrom || '18', 10));
    root.dataset.period = isNight(now) ? 'noche' : h < 12 ? 'manana' : 'tarde';
    applyTheme(now); // de día naranja, de noche índigo
    // si la app se queda abierta, cambia sola al pasar de día a noche
    if (!this._periodTimer) this._periodTimer = setInterval(() => document.visibilityState === 'visible' && this.paintAurora(), 60000);
    let score = 0;
    try {
      score = noteOfDay(this.state, this.day).score || 0;
    } catch {
      /* sin nota todavía */
    }
    root.style.setProperty('--glow', (0.6 + (Math.min(100, score) / 100) * 0.4).toFixed(2));
  }

  renderHud(d) {
    if (!this.game) {
      const dd = new Date(`${this.day}T12:00`);
      const D = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      $('hud-title').innerHTML = `<b>Datum<i class="bdot" aria-hidden="true">.</i></b><small>${D[dd.getDay()]} ${dd.getDate()} ${M[dd.getMonth()]}</small>`;
    }
    const L = d.level;
    countUp($('lvl-num'), L.level);
    $('lvl-text').textContent = `Nivel ${L.level}`;
    $('xp-text').textContent = `${fmt(L.into)} / ${fmt(L.need)} XP`;
    $('xp-fill').style.width = `${Math.max(2, L.pct * 100)}%`;
    countUp($('streak'), d.streak);
    $('hud-streak').classList.toggle('off', d.streak === 0);
    $('hud-streak').classList.toggle('paused', !!d.pause);
    $('hud-streak').dataset.freezes = d.freezes ? '🧊'.repeat(Math.min(3, d.freezes)) : '';
    countUp($('coins'), d.coins);
    $('sound').innerHTML = ic(this.state.settings.sound ? 'sound' : 'mute');
  }

  // ---------- Menú ☰ (móvil) ----------

  openMenu() {
    const m = $('menu');
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('in'));
    $('menu-btn').setAttribute('aria-expanded', 'true');
    $('menu-btn').classList.add('open');
  }

  closeMenu() {
    const m = $('menu');
    if (m.hidden) return;
    m.classList.remove('in');
    $('menu-btn').setAttribute('aria-expanded', 'false');
    $('menu-btn').classList.remove('open');
    setTimeout(() => {
      if (!m.classList.contains('in')) m.hidden = true;
    }, 200);
  }

  // ---------- Pestañas ----------

  setTab(tab) {
    if (!this.views[tab]) return;
    endTour();
    this.tab = tab;
    $('app').dataset.tab = tab;
    document.querySelectorAll('#tabbar button, #menu [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    this.closeMenu();
    this.views[tab].onShow?.();
    rememberTab(tab);
    maybeTour(this, tab);
  }

  /** Resumen semanal: el de esta semana si ya tiene días, si no el de la anterior. */
  openWeekly() {
    const ws = weekStart(this.day);
    showWeekly(this, this.state.createdAt > addDays(ws, -1) ? ws : addDays(ws, -7));
  }

  // ---------- Copia de seguridad ----------

  async exportBackup() {
    const json = JSON.stringify(exportPayload(this.state), null, 2);
    const r = await shareFile(`mi-vida-${today()}.json`, json, 'application/json');
    if (r === 'cancelled') return;
    this.state.settings.lastBackup = today();
    save(this.state);
    this.render();
    toast(r === 'shared' ? '💾 Copia lista. Guárdala en Archivos o iCloud.' : '💾 Copia descargada.', { kind: 'ok' });
  }

  /** Sustituye todos los datos (por ejemplo, al traerlos de la nube). */
  replaceState(next) {
    this.state = next;
    this.undoStack = [];
    G.applyDecay(this.state, this.day);
    setMuted(!this.state.settings.sound);
    this.commit({ silent: true, instant: true });
  }

  async importBackup(file) {
    try {
      const next = importPayload(JSON.parse(await file.text()));
      if (!confirm('Esto sustituirá todos los datos actuales por los de la copia. ¿Seguir?')) return;
      addSnapshot(this.state, 'antes de recuperar una copia'); // se queda guardado aunque cierres la app
      this.undoStack.push(JSON.stringify(this.state));
      this.state = next;
      G.applyDecay(this.state, this.day);
      this.commit({ silent: true, instant: true });
      toast('✅ Copia recuperada. Si te has equivocado, pulsa Deshacer.', { kind: 'ok', action: { label: 'Deshacer', onClick: () => this.undo() } });
    } catch {
      toast('Ese archivo no parece una copia de Datum.', { kind: 'bad' });
    }
  }

  backupDue() {
    const last = this.state.settings.lastBackup;
    const used = Object.keys(this.state.history).length;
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
    if (this.state.createdAt > addDays(target, 6)) return; // la app aún no existía esa semana
    if (overlayOpen()) return;
    st.lastWeeklyShown = target;
    st.lastWeekly = ws;
    save(this.state);
    showWeekly(this, target);
  }

  _reportDecay(lost) {
    const names = Object.entries(lost)
      .filter(([, xp]) => xp > 0.5)
      .map(([k]) => `${statOf(k).icon} ${statOf(k).name}`);
    if (names.length) setTimeout(() => toast(`📉 Desgaste por inactividad: ${names.join(', ')}. ¡Un desafío hoy lo frena!`, { kind: 'bad', duration: 5000 }), 1200);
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
    // Textos de ayuda plegados: se abren al tocarlos (menos letra a la vista)
    document.addEventListener('click', (e) => {
      const n = e.target.closest('.view .note');
      if (n && !e.target.closest('a, button')) n.classList.toggle('open');
    });
    $('menu-btn').addEventListener('click', () => {
      sfx.tap();
      $('menu').hidden ? this.openMenu() : this.closeMenu();
    });
    $('menu').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return this.closeMenu(); // tocar fuera del menú lo cierra
      if (b.dataset.tab) {
        sfx.tap();
        this.setTab(b.dataset.tab);
      } else if (b.dataset.menu === 'diary') {
        this.closeMenu();
        this.views.hoy.openDiary();
      } else if (b.dataset.menu === 'breathe') {
        this.closeMenu();
        import('./breathe.js').then((m) => m.openBreathe(this));
      } else if (b.dataset.menu === 'sound') $('sound').click();
      else if (b.dataset.menu === 'weekly') {
        this.closeMenu();
        this.openWeekly();
      } else if (b.dataset.menu === 'backup') {
        this.closeMenu();
        this.exportBackup();
      }
    });
    $('sound').addEventListener('click', () => {
      this.state.settings.sound = !this.state.settings.sound;
      setMuted(!this.state.settings.sound);
      save(this.state);
      this.renderHud(this.d);
      if (this.state.settings.sound) sfx.complete();
    });
    $('hud-level').addEventListener('click', () => {
      const L = this.d.level;
      toast(`⭐ Nivel ${L.level}: te faltan <b>${fmt(L.need - L.into)} XP</b> para el ${L.level + 1}. Toda la XP que ganas cuenta.`);
    });
    $('hud-streak').addEventListener('click', () => openStreak(this));
  }
}

export { STATS };

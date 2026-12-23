// Pestaña PERFIL: rueda de la vida, historial y ajustes.
import { emoIc } from '../icons.js';
import { ic } from '../icons.js';
import { resetTours } from '../tour.js';
import { openAccount, cloudStatusText } from '../cloud.js';
import { openNotify, notifyStatusText } from '../notify.js';
import { wheelTabHtml, openWheelRate, openWheelAreas } from '../wheelview.js';
import { openHours } from '../planner.js';
import { MODULES, uses } from '../../state/store.js';
import { shortDate, addDays } from '../../state/dates.js';
import { noteOfDay } from '../../state/dayscore.js';
import { MET_SOURCE } from '../../state/training.js';
import { $, esc, toast } from '../dom.js';
import { lineChart, dataTable } from '../charts.js';
import { showOnboarding } from '../onboarding.js';

const SUBS = [
  { key: 'rueda', name: 'Rueda' },
  { key: 'historial', name: 'Historial' },
];

export function createPerfil(app) {
  let sub = 'rueda';

  function render() {
    $('pf-seg').innerHTML = SUBS.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}</button>`).join('');
    $('view-perfil').dataset.sub = sub;
    const p = $('pf-panel');
    if (sub === 'rueda') p.innerHTML = wheelTabHtml(app);
    else if (sub === 'historial') {
      p.innerHTML = historial();
      if (app.tab === 'perfil') drawCharts();
    }
    // Ajustes: pantalla propia (ruedita del menú), con los mismos botones
    $('aj-panel').innerHTML = ajustes();
  }

  // ---------- Historial ----------
  /** La nota de cada día de los últimos 30 (los de antes de empezar, vacíos). */
  const lastDays = () =>
    Array.from({ length: 30 }, (_, i) => {
      const date = addDays(app.day, i - 29);
      return { date, score: date < app.state.createdAt ? null : noteOfDay(app.state, date).score };
    });

  function historial() {
    const days = lastDays().filter((d) => d.score > 0);
    const avg = days.length ? Math.round(days.reduce((a, d) => a + d.score, 0) / days.length) : 0;
    const best = days.reduce((a, d) => (!a || d.score > a.score ? d : a), null);
    return `
      <h4>Tu nota del día · últimos 30 días</h4>
      ${days.length ? `<div class="hs-kp"><span><b>${avg}</b><small>de media</small></span><span><b>${best.score}</b><small>mejor, el ${shortDate(best.date)}</small></span><span><b>${days.length}</b><small>${days.length === 1 ? 'día apuntado' : 'días apuntados'}</small></span></div>` : '<p class="note">Cuando apuntes algo, aquí verás cómo va tu nota día a día.</p>'}
      <div id="ch-note"></div>
      <div id="ch-table"></div>
      <div class="panel-row hs-go"><button class="btn" data-weekly>Ver el resumen de la semana</button></div>`;
  }

  function drawCharts() {
    const el = $('ch-note');
    if (!el) return;
    const days = lastDays();
    lineChart(el, { labels: days.map((d) => d.date), series: [{ key: 'nota', name: 'Nota', color: '#8fd14f', values: days.map((d) => d.score) }], height: 210, yMin: 0, yMax: 100 });
    $('ch-table').innerHTML = dataTable(['Día', 'Nota'], days.filter((d) => d.score !== null).reverse().map((d) => [shortDate(d.date), d.score]));
  }

  // ---------- Ajustes ----------
  function ajustes() {
    const st = app.state;
    return `
      <div class="settings">
        <section class="set-group"><h3 class="set-head"><span>${ic('user')}</span> Tu cuenta</h3>
          <div class="set-row"><span><b>${ic('user')}Tu nombre</b><small>Para saludarte: «Buenas tardes, …»</small></span><input class="set-name" data-name maxlength="24" value="${esc(st.settings.name || '')}" placeholder="Tu nombre" /></div>
          <div class="set-row"><span><b>${ic('user')}Tu cuenta</b><small data-cloud-status>${cloudStatusText(app.cloud)}</small></span><button class="btn small primary" data-account>${app.cloud?.user ? 'Ver' : 'Entrar'}</button></div>
          <div class="set-row"><span><b>${ic('save')}Copia de seguridad</b><small>${st.settings.lastBackup ? `Última: ${shortDate(st.settings.lastBackup)}` : 'Aún no has guardado ninguna'}${app.cloud?.user ? '' : ' · sin cuenta, tus datos solo viven en este dispositivo'}</small></span>
            <span class="set-btns"><button class="btn small primary" data-export>Guardar copia</button><button class="btn small" data-import>Recuperar</button></span></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>${ic('calendar')}</span> Tu día</h3>
          <div class="set-row"><span><b>${ic('clock')}Mi horario base</b><small>Sueño, comidas, trabajo… el organizador no toca esas horas</small></span><button class="btn small" data-hours>Editar</button></div>
          <div class="set-row"><span><b>${ic('tag')}Ámbitos de la agenda</b><small>Nombre, color y emoji de Estudio, Social, Personal…</small></span><button class="btn small" data-ambitos>Editar</button></div>
          <div class="set-row"><span><b>${ic('bell')}Avisos en el iPhone</b><small>${notifyStatusText(app)} · briefing de mañana y noche, racha en peligro</small></span><button class="btn small" data-notify>Configurar</button></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>${ic('palette')}</span> La app</h3>
          <div class="set-row set-mods"><span><b>${ic('grid')}Partes de la app</b><small>Apaga lo que no uses: desaparece la pestaña, tus datos se quedan</small></span>
            <span class="mod-chips">${MODULES.map((m) => `<button type="button" class="mod-chip${uses(st, m.key) ? ' on' : ''}" data-mod="${m.key}">${emoIc(m.icon)} ${m.name}</button>`).join('')}</span></div>
          <div class="set-row"><span><b>${ic('sound')}Sonidos</b><small>Al completar algo</small></span><button class="switch${st.settings.sound ? ' on' : ''}" data-sound aria-label="Sonidos"><i></i></button></div>
          <div class="set-row"><span><b>${ic('sparkle')}Empieza el día</b><small>Cielo cálido y color naranja desde esta hora</small></span><input type="time" class="set-time" data-dayfrom value="${esc(st.settings.dayFrom || '06:00')}" /></div>
          <div class="set-row"><span><b>${ic('moon')}Empieza la noche</b><small>Cielo índigo y color índigo desde esta hora</small></span><input type="time" class="set-time" data-nightfrom value="${esc(st.settings.nightFrom || '18:00')}" /></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>${ic('chat')}</span> Ayuda</h3>
          <div class="set-row"><span><b>${ic('sparkle')}Tutoriales</b><small>${st.settings.toursOff ? 'Apagados' : 'Te explican cada apartado la primera vez que entras'}</small></span><button class="btn small" data-tours>Volver a verlos</button></div>
          <div class="set-row"><span><b>${ic('wave')}Bienvenida</b><small>Volver a ver la explicación de 3 pasos</small></span><button class="btn small" data-onboarding>Ver</button></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>${ic('doc')}</span> Legal</h3>
          <div class="set-row"><span><b>${ic('user')}Privacidad</b><small>Qué datos guarda Konsta, dónde y cómo borrarlos</small></span><a class="btn small" href="./privacidad.html" target="_blank" rel="noopener">Ver</a></div>
          <div class="set-row"><span><b>${ic('book')}Términos de uso</b><small>Las normas de Konsta: precio, Fundadores, tu cuenta</small></span><a class="btn small" href="./terminos.html" target="_blank" rel="noopener">Ver</a></div>
        </section>
        <input type="file" id="import-file" accept="application/json,.json" hidden />
      </div>
      <p class="note">Calorías: ${esc(MET_SOURCE)}. Fórmula: MET × peso × horas (estimación).<br/>Datos en formato versión ${st.version}${st.migratedFrom ? ` (convertidos automáticamente desde la versión ${st.migratedFrom}; la copia antigua se conserva)` : ''}.</p>`;
  }

  // ---------- Eventos ----------
  $('pf-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sub]');
    if (!b) return;
    sub = b.dataset.sub;
    render();
  });
  const onPanelClick = (e) => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.dataset.weekly !== undefined) app.openWeekly();
    else if (t.dataset.sound !== undefined) app.toggleSound();
    else if (t.dataset.export !== undefined) app.exportBackup();
    else if (t.dataset.import !== undefined) $('import-file').click();
    else if (t.dataset.onboarding !== undefined) showOnboarding(app);
    else if (t.dataset.tours !== undefined) {
      resetTours(app);
      toast(`${ic('cap')} Listo: al entrar en cada apartado verás su explicación. Empezamos por Hoy.`);
      app.setTab('hoy');
    }
    else if (t.dataset.account !== undefined) openAccount(app);
    else if (t.dataset.notify !== undefined) openNotify(app);
    else if (t.dataset.wheelRate) openWheelRate(app, t.dataset.wheelRate);
    else if (t.dataset.wheelAreas !== undefined) openWheelAreas(app);
    else if (t.dataset.mod) {
      const m = MODULES.find((x) => x.key === t.dataset.mod);
      const on = !uses(app.state, m.key);
      app.act((st) => void (st.settings.modules = { ...(st.settings.modules || {}), [m.key]: on }), { undoable: false, label: on ? `${emoIc(m.icon)} ${m.name}: de vuelta` : `${m.name} oculto (tus datos siguen ahí)` });
    }
    else if (t.dataset.ambitos !== undefined) app.views.agenda.openTypeManager();
    else if (t.dataset.hours !== undefined) openHours(app);
  };
  $('pf-panel').addEventListener('click', onPanelClick);
  $('aj-panel').addEventListener('click', onPanelClick);
  const onPanelChange = (e) => {
    if (e.target.matches('[data-name]')) {
      const v = e.target.value.trim().slice(0, 24);
      app.act((st) => void (st.settings.name = v), { undoable: false, label: v ? `${ic('wave')} ¡Hola, ${esc(v)}!` : 'Nombre borrado' });
      return;
    }
    if (e.target.matches('[data-nightfrom], [data-dayfrom]')) {
      const key = e.target.matches('[data-nightfrom]') ? 'nightFrom' : 'dayFrom';
      const v = /^\d{2}:\d{2}$/.test(e.target.value) ? e.target.value : key === 'nightFrom' ? '18:00' : '06:00';
      app.act((st) => void (st.settings[key] = v), { undoable: false, label: key === 'nightFrom' ? `${ic('moon')} La noche empieza a las ${v}` : `${ic('sun')} El día empieza a las ${v}` });
      return;
    }
    if (e.target.id === 'import-file' && e.target.files?.[0]) {
      app.importBackup(e.target.files[0]);
      e.target.value = '';
    }
  };
  $('pf-panel').addEventListener('change', onPanelChange);
  $('aj-panel').addEventListener('change', onPanelChange);
  addEventListener('resize', () => app.tab === 'perfil' && sub === 'historial' && drawCharts());

  return {
    render,
    halo: { act: onPanelClick, change: onPanelChange }, // las pantallas de Halo usan los mismos botones
    refreshCloud() {
      document.querySelectorAll('#view-ajustes [data-cloud-status]').forEach((el) => (el.innerHTML = cloudStatusText(app.cloud)));
    },
    onShow() {
      if (sub === 'historial') drawCharts();
    },
    goto(s) {
      if (s === 'ajustes') return app.setTab('ajustes');
      if (SUBS.some((x) => x.key === s)) sub = s;
      render();
    },
  };
}

/** Pantalla de Ajustes: la pinta Perfil (comparten botones); aquí solo existe para el cambio de pestaña. */
export function createAjustes() {
  return { render() {} };
}

// Pestaña PERFIL: stats, rueda, premios, logros, historial y ajustes.
import { isV2, getFondo, setFondo, getDesign, setDesign } from '../motion.js';
import { ic } from '../icons.js';
import { resetTours } from '../tour.js';
import { STATS, statOf } from '../../state/stats.js';
import { openAccount, cloudStatusText } from '../cloud.js';
import { openNotify, notifyStatusText } from '../notify.js';
import { statsTabHtml, openStatMap, openStatNames } from '../statsview.js';
import { wheelTabHtml, openWheelRate, openWheelAreas } from '../wheelview.js';
import * as G from '../../state/game.js';
import { FOCUS } from '../../state/statmap.js';
import { openHours } from '../planner.js';
import { uid, MODULES, uses } from '../../state/store.js';
import { shortDate } from '../../state/dates.js';
import { MET_SOURCE } from '../../state/training.js';
import { $, esc, fmt, toast, openSheet } from '../dom.js';
import { sfx } from '../fx.js';
import { lineChart, dataTable } from '../charts.js';
import { showOnboarding } from '../onboarding.js';

const SUBS = [
  { key: 'stats', name: 'Stats' },
  { key: 'rueda', name: 'Rueda' },
  { key: 'premios', name: 'Premios' },
  { key: 'logros', name: 'Logros' },
  { key: 'historial', name: 'Historial' },
];

export function createPerfil(app) {
  let sub = 'stats';
  let editRw = false;
  const hidden = new Set(); // series ocultas en el gráfico

  function render(d) {
    const subs = app.game ? SUBS : SUBS.filter((s) => ['stats', 'rueda', 'historial'].includes(s.key));
    if (!subs.some((s) => s.key === sub)) sub = 'stats';
    $('pf-seg').innerHTML = subs.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}</button>`).join('');
    $('view-perfil').dataset.sub = sub;
    const p = $('pf-panel');
    if (sub === 'premios') p.innerHTML = premios(d);
    else if (sub === 'logros') p.innerHTML = logros();
    else if (sub === 'stats') p.innerHTML = statsTabHtml(app);
    else if (sub === 'rueda') p.innerHTML = wheelTabHtml(app);
    else if (sub === 'historial') {
      p.innerHTML = historial();
      if (app.tab === 'perfil') drawCharts();
    }
    // Ajustes: pantalla propia (ruedita del menú), con los mismos botones
    $('aj-panel').innerHTML = ajustes();
  }

  // ---------- Premios ----------
  function premios(d) {
    const st = app.state;
    return `
      <div class="panel-row"><p class="big-coins"><span class="coin"></span><b>${fmt(d.coins)}</b> monedas para gastar</p>
        <span class="spacer"></span>
        <button class="btn small${editRw ? ' on' : ''}" data-rw-edit>${editRw ? 'Listo' : 'Editar'}</button>
        <button class="btn small primary" data-rw-new>＋ Recompensa</button></div>
      <div class="reward freeze-card">
        <span class="reward-icon">🧊</span>
        <span class="reward-main"><b>Comodín de racha</b><small>Salva tu racha un día que no hagas nada · tienes ${app.state.freezes}/${G.FREEZE_MAX}</small></span>
        <button class="btn small" data-freeze>Ver</button>
      </div>
      <div class="rewards">${
        st.rewards
          .map((r) => {
            const times = st.redemptions.filter((x) => x.rewardId === r.id).length;
            const can = d.coins >= r.cost;
            const pct = Math.min(100, (d.coins / r.cost) * 100);
            return `<div class="reward">
              <span class="reward-icon">🎁</span>
              <span class="reward-main"><b>${esc(r.title)}</b><small>${times ? `Canjeada ${times} ${times === 1 ? 'vez' : 'veces'}` : can ? '¡Ya te llega!' : `Te faltan ${fmt(r.cost - d.coins)}`}</small>
                <span class="mini-bar"><i style="width:${pct}%"></i></span></span>
              ${editRw ? `<button class="btn small" data-rw="${r.id}">Editar</button>` : `<button class="btn redeem" data-redeem="${r.id}" ${can ? '' : 'disabled'}><span class="coin"></span>${fmt(r.cost)}</button>`}
            </div>`;
          })
          .join('') || '<p class="empty">Crea tu primera recompensa: algo real que te apetezca y que quieras ganarte.</p>'
      }</div>
      <p class="note">Las recompensas son cosas reales que te das cuando las has ganado. Un día completo de desafíos da unas 400 monedas.</p>`;
  }

  // ---------- Logros ----------
  function logros() {
    const got = app.state.achievements;
    const n = Object.keys(got).length;
    const groups = G.ACH_TIERS.map((t) => {
      const list = G.ACHIEVEMENTS.filter((a) => (a.tier || 'media') === t.key);
      const have = list.filter((a) => got[a.id]).length;
      return `<div class="ach-group" style="--tc:${t.color}">
        <div class="ach-head"><b>${t.name}</b><span>${have}/${list.length}</span></div>
        <div class="medals">${list
          .map((a) => {
            const date = got[a.id];
            return `<div class="medal${date ? ' got' : ''}"><span class="medal-disc"><span>${date ? a.icon : '🔒'}</span></span><b>${a.name}</b><small>${date ? shortDate(date) : a.desc}</small></div>`;
          })
          .join('')}</div></div>`;
    }).join('');
    return `<div class="ach-top"><b>${n}</b><span>de ${G.ACHIEVEMENTS.length} medallas</span><span class="ach-bar"><i style="width:${(n / G.ACHIEVEMENTS.length) * 100}%"></i></span><small>Cada una da +${G.ACHIEVEMENT_COINS} <span class="coin"></span></small></div>${groups}`;
  }

  // ---------- Historial ----------
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function historial() {
    return `
      <div class="panel-row"><span class="note-inline">📊 El calendario de hábitos y la racha de cada uno están en la pestaña <b>Hábitos → Año</b>.</span><span class="spacer"></span><button class="btn small" data-weekly>📊 Resumen semanal</button></div>
      <div class="panel-row"><h4>Tus stats · últimos 30 días</h4></div>
      <div class="legend">${STATS.map((s) => `<button class="leg${hidden.has(s.key) ? ' off' : ''}" data-leg="${s.key}"><i style="background:${s.color}"></i>${s.name}</button>`).join('')}</div>
      <div id="ch-stats"></div>
      <h4>Nivel de jugador</h4>
      <div id="ch-level"></div>
      <div id="ch-table"></div>`;
  }

  function drawCharts() {
    const series = G.historySeries(app.state, 30, app.day);
    const labels = series.map((s) => s.date);
    const el = $('ch-stats');
    if (!el) return;
    lineChart(el, {
      labels,
      series: STATS.filter((s) => !hidden.has(s.key)).map((s) => ({ key: s.key, name: s.name, color: s.color, values: series.map((x) => x.snap?.values[s.key] ?? null) })),
      height: 210,
    });
    lineChart($('ch-level'), { labels, series: [{ key: 'nivel', name: 'Nivel', color: '#ffc94a', values: series.map((x) => x.snap?.level ?? null) }], height: 130, yMin: 0 });
    $('ch-table').innerHTML = dataTable(
      ['Día', 'Nivel', ...STATS.map((s) => s.name)],
      series.filter((x) => x.snap).reverse().map((x) => [shortDate(x.date), x.snap.level, ...STATS.map((s) => fmt(x.snap.values[s.key], 1))]),
    );
  }

  // ---------- Ajustes ----------
  function ajustes() {
    const st = app.state;
    return `
      <div class="settings">
        <section class="set-group"><h3 class="set-head"><span>👤</span> Tu cuenta</h3>
          <div class="set-row"><span><b>${ic('user')}Tu nombre</b><small>Para saludarte: «Buenas tardes, …»</small></span><input class="set-name" data-name maxlength="24" value="${esc(st.settings.name || '')}" placeholder="Tu nombre" /></div>
          <div class="set-row"><span><b>${ic('user')}Tu cuenta</b><small data-cloud-status>${cloudStatusText(app.cloud)}</small></span><button class="btn small primary" data-account>${app.cloud?.user ? 'Ver' : 'Entrar'}</button></div>
          <div class="set-row"><span><b>${ic('save')}Copia de seguridad</b><small>${st.settings.lastBackup ? `Última: ${shortDate(st.settings.lastBackup)}` : 'Aún no has guardado ninguna'}${app.cloud?.user ? '' : ' · sin cuenta, tus datos solo viven en este dispositivo'}</small></span>
            <span class="set-btns"><button class="btn small primary" data-export>Guardar copia</button><button class="btn small" data-import>Recuperar</button></span></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>🗓️</span> Tu día</h3>
          <div class="set-row"><span><b>${ic('clock')}Mi horario base</b><small>Sueño, comidas, trabajo… el organizador no toca esas horas</small></span><button class="btn small" data-hours>Editar</button></div>
          <div class="set-row"><span><b>${ic('tag')}Ámbitos de la agenda</b><small>Nombre, color y emoji de Estudio, Social, Personal…</small></span><button class="btn small" data-ambitos>Editar</button></div>
          <div class="set-row"><span><b>${ic('bell')}Avisos en el iPhone</b><small>${notifyStatusText(app)} · briefing de mañana y noche, racha en peligro</small></span><button class="btn small" data-notify>Configurar</button></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>🎨</span> La app</h3>
          <div class="set-row set-mods"><span><b>${ic('grid')}Partes de la app</b><small>Apaga lo que no uses: desaparece la pestaña, tus datos se quedan</small></span>
            <span class="mod-chips">${MODULES.map((m) => `<button type="button" class="mod-chip${uses(st, m.key) ? ' on' : ''}" data-mod="${m.key}">${m.icon} ${m.name}</button>`).join('')}</span></div>
          <div class="set-row"><span><b>${ic('game')}Modo juego</b><small>${st.settings.game === false ? 'Apagado: app limpia, sin XP, niveles, personaje ni monedas' : 'Encendido: XP, niveles, personaje 3D, monedas, premios y logros'}</small></span><button class="switch${st.settings.game === false ? '' : ' on'}" data-game aria-label="Modo juego"><i></i></button></div>
          <div class="set-row set-mods"><span><b>${ic('sparkle')}Diseño <small class="set-beta">en pruebas</small></b><small>Solo cambia cómo se ve, en este aparato. Tus datos no cambian</small></span><span class="mod-chips">${[['clasico', 'Clásico'], ['cristal', '🔮 Cristal'], ['halo', '✨ Halo']].map(([k, n]) => `<button type="button" class="mod-chip${getDesign() === k ? ' on' : ''}" data-design="${k}" aria-pressed="${getDesign() === k}">${n}</button>`).join('')}</span></div>
          ${isV2() ? `<div class="set-row set-mods"><span><b>${ic('moon')}Fondo</b><small>Solo en este aparato</small></span><span class="mod-chips">${[['animado', '🌌 Animado'], ['cristal', '🔮 Cristal']].map(([k, n]) => `<button type="button" class="mod-chip${getFondo() === k ? ' on' : ''}" data-fondo="${k}" aria-pressed="${getFondo() === k}">${n}</button>`).join('')}</span></div>` : ''}
          <div class="set-row"><span><b>${ic('sound')}Sonidos</b><small>Efectos al completar, subir de nivel…</small></span><button class="switch${st.settings.sound ? ' on' : ''}" data-sound aria-label="Sonidos"><i></i></button></div>
          <div class="set-row"><span><b>${ic('sparkle')}Empieza el día</b><small>Cielo cálido y color naranja desde esta hora</small></span><input type="time" class="set-time" data-dayfrom value="${esc(st.settings.dayFrom || '06:00')}" /></div>
          <div class="set-row"><span><b>${ic('moon')}Empieza la noche</b><small>Cielo índigo y color índigo desde esta hora</small></span><input type="time" class="set-time" data-nightfrom value="${esc(st.settings.nightFrom || '18:00')}" /></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>❓</span> Ayuda</h3>
          <div class="set-row"><span><b>${ic('sparkle')}Tutoriales</b><small>${st.settings.toursOff ? 'Apagados' : 'Te explican cada apartado la primera vez que entras'}</small></span><button class="btn small" data-tours>Volver a verlos</button></div>
          <div class="set-row"><span><b>${ic('wave')}Bienvenida</b><small>Volver a ver la explicación de 3 pasos</small></span><button class="btn small" data-onboarding>Ver</button></div>
        </section>
        <section class="set-group"><h3 class="set-head"><span>📄</span> Legal</h3>
          <div class="set-row"><span><b>${ic('user')}Privacidad</b><small>Qué datos guarda Datum, dónde y cómo borrarlos</small></span><a class="btn small" href="./privacidad.html" target="_blank" rel="noopener">Ver</a></div>
          <div class="set-row"><span><b>${ic('book')}Términos de uso</b><small>Las normas de Datum: precio, Fundadores, tu cuenta</small></span><a class="btn small" href="./terminos.html" target="_blank" rel="noopener">Ver</a></div>
        </section>
        <input type="file" id="import-file" accept="application/json,.json" hidden />
      </div>
      <p class="note">Calorías: ${esc(MET_SOURCE)}. Fórmula: MET × peso × horas (estimación).<br/>Datos en formato versión ${st.version}${st.migratedFrom ? ` (convertidos automáticamente desde la versión ${st.migratedFrom}; la copia antigua se conserva)` : ''}.</p>`;
  }

  // ---------- Recompensas: editor ----------
  function openRewardEditor(id) {
    const r = app.state.rewards.find((x) => x.id === id);
    const v = r ?? { title: '', cost: 100 };
    openSheet({
      title: r ? 'Editar recompensa' : 'Nueva recompensa',
      body: `
        <label class="field">Recompensa<input name="title" required maxlength="60" value="${esc(v.title)}" placeholder="Ej.: Tarde de cine" /></label>
        <label class="field">Cuesta (monedas)<input name="cost" type="number" inputmode="numeric" min="10" max="100000" step="10" value="${v.cost}" required /></label>`,
      onSubmit: (f) => {
        const data = { title: f.get('title').trim(), cost: Math.max(10, +f.get('cost') || 10) };
        if (!data.title) return false;
        app.act((st) => {
          if (r) Object.assign(st.rewards.find((x) => x.id === r.id), data);
          else st.rewards.push({ id: uid('r'), ...data });
        }, { label: r ? 'Recompensa actualizada.' : 'Recompensa creada.' });
      },
      onDelete: r ? () => app.act((st) => void (st.rewards = st.rewards.filter((x) => x.id !== r.id)), { label: 'Recompensa borrada.' }) : null,
    });
  }

  // ---------- Eventos ----------
  $('pf-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sub]');
    if (!b) return;
    sub = b.dataset.sub;
    render(app.d);
  });
  const onPanelClick = (e) => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.dataset.rwEdit !== undefined) {
      editRw = !editRw;
      render(app.d);
    } else if (t.dataset.rwNew !== undefined) openRewardEditor(null);
    else if (t.dataset.rw) openRewardEditor(t.dataset.rw);
    else if (t.dataset.freeze !== undefined) import('../streak.js').then((m) => m.openStreak(app));
    else if (t.dataset.redeem) {
      const r = app.state.rewards.find((x) => x.id === t.dataset.redeem);
      if (!confirm(`¿Canjear «${r.title}» por ${fmt(r.cost)} monedas?`)) return;
      app.act((st) => G.redeemReward(st, r.id, app.day).ok || false, { label: `🎁 ¡Disfruta! «${esc(r.title)}» canjeada` });
      sfx.coin();
    } else if (t.dataset.leg) {
      hidden.has(t.dataset.leg) ? hidden.delete(t.dataset.leg) : hidden.add(t.dataset.leg);
      if (hidden.size === STATS.length) hidden.delete(t.dataset.leg);
      render(app.d);
    } else if (t.dataset.weekly !== undefined) app.openWeekly();
    else if (t.dataset.ranks !== undefined) import('../ranks.js').then((m) => m.openRankLadder(app)); else if (t.dataset.sound !== undefined) $('sound').click() || render(app.d);
    else if (t.dataset.export !== undefined) app.exportBackup();
    else if (t.dataset.import !== undefined) $('import-file').click();
    else if (t.dataset.onboarding !== undefined) showOnboarding(app);
    else if (t.dataset.tours !== undefined) {
      resetTours(app);
      toast('🎓 Listo: al entrar en cada apartado verás su explicación. Empezamos por Hoy.');
      app.setTab('hoy');
    }
    else if (t.dataset.account !== undefined) openAccount(app);
    else if (t.dataset.notify !== undefined) openNotify(app);
    else if (t.dataset.statmap !== undefined) openStatMap(app);
    else if (t.dataset.wheelRate) openWheelRate(app, t.dataset.wheelRate);
    else if (t.dataset.wheelAreas !== undefined) openWheelAreas(app);
    else if (t.dataset.statnames !== undefined) openStatNames(app);
    else if (t.dataset.focus) {
      const f = FOCUS.find((x) => x.key === t.dataset.focus);
      app.act((st) => void (st.settings.focusArea = f.key), { undoable: false, label: `${f.icon} Tu stat ahora se llama ${f.name}` });
    }
    else if (t.dataset.fondo) {
      setFondo(t.dataset.fondo);
      t.parentElement.querySelectorAll('[data-fondo]').forEach((b) => {
        b.classList.toggle('on', b === t);
        b.setAttribute('aria-pressed', b === t);
      });
    }
    else if (t.dataset.design) {
      if (t.dataset.design === getDesign()) return;
      setDesign(t.dataset.design);
      t.parentElement.querySelectorAll('[data-design]').forEach((b) => {
        b.classList.toggle('on', b === t);
        b.setAttribute('aria-pressed', b === t);
      });
      setTimeout(() => location.reload(), 350); // se aplica al volver a abrir; los datos ya están guardados
    }
    else if (t.dataset.game !== undefined) {
      const on = app.state.settings.game === false;
      app.act((st) => void (st.settings.game = on), { undoable: false, label: on ? '🎮 Modo juego encendido' : 'Modo juego apagado: app limpia' });
    }
    else if (t.dataset.mod) {
      const m = MODULES.find((x) => x.key === t.dataset.mod);
      const on = !uses(app.state, m.key);
      app.act((st) => void (st.settings.modules = { ...(st.settings.modules || {}), [m.key]: on }), { undoable: false, label: on ? `${m.icon} ${m.name}: de vuelta` : `${m.name} oculto (tus datos siguen ahí)` });
    }
    else if (t.dataset.ambitos !== undefined) app.views.agenda.openTypeManager();
    else if (t.dataset.hours !== undefined) openHours(app);
  };
  $('pf-panel').addEventListener('click', onPanelClick);
  $('aj-panel').addEventListener('click', onPanelClick);
  $('pf-panel').addEventListener('click', (e) => {
    const c = e.target.closest('.heat i[data-day]');
    if (!c) return;
    const d = new Date(`${c.dataset.day}T12:00`);
    const tip = $('pf-panel').querySelector('[data-heat-tip]');
    $('pf-panel').querySelectorAll('.heat i.sel').forEach((x) => x.classList.remove('sel'));
    c.classList.add('sel');
    const label = `${DIAS[d.getDay()]} ${d.getDate()} ${MES[d.getMonth()]}`;
    tip.textContent = c.classList.contains('l-1')
      ? `${label}: fuera del periodo con datos.`
      : `${label}: ${c.dataset.n} de ${c.dataset.t} diarios${c.classList.contains('paused') ? ' · en pausa' : c.classList.contains('frozen') ? ' · salvado con comodín 🧊' : ''}.`;
  });
  const onPanelChange = (e) => {
    if (e.target.matches('[data-name]')) {
      const v = e.target.value.trim().slice(0, 24);
      app.act((st) => void (st.settings.name = v), { undoable: false, label: v ? `👋 ¡Hola, ${esc(v)}!` : 'Nombre borrado' });
      return;
    }
    if (e.target.matches('[data-nightfrom], [data-dayfrom]')) {
      const key = e.target.matches('[data-nightfrom]') ? 'nightFrom' : 'dayFrom';
      const v = /^\d{2}:\d{2}$/.test(e.target.value) ? e.target.value : key === 'nightFrom' ? '18:00' : '06:00';
      app.act((st) => void (st.settings[key] = v), { undoable: false, label: key === 'nightFrom' ? `🌙 La noche empieza a las ${v}` : `☀️ El día empieza a las ${v}` });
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
      sub = s;
      render(app.d);
    },
  };
}

/** Pantalla de Ajustes: la pinta Perfil (comparten botones); aquí solo existe para el cambio de pestaña. */
export function createAjustes() {
  return { render() {} };
}

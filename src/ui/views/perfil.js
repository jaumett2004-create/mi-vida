// Pestaña PERFIL: aspecto del maniquí, premios, logros, historial y ajustes.
import { STATS, statOf } from '../../state/stats.js';
import { openAccount, cloudStatusText } from '../cloud.js';
import { openNotify, openAutomations, notifyStatusText } from '../notify.js';
import { THEMES, themeOf } from '../theme.js';
import { statsTabHtml, openStatMap, openStatNames } from '../statsview.js';
import { wheelTabHtml, openWheelRate, openWheelAreas } from '../wheelview.js';
import * as G from '../../state/game.js';
import { uid } from '../../state/store.js';
import { WOOD_TYPES } from '../../scene/textures.js';
import { shortDate, weekStart, addDays } from '../../state/dates.js';
import { MET_SOURCE } from '../../state/training.js';
import { $, esc, fmt, toast, openSheet } from '../dom.js';
import { sfx } from '../fx.js';
import { OUTFITS, HAIR, BEARD, HAIR_COLOR_NAMES, effectiveOutfit } from '../outfits.js';
import { HAIR_COLORS } from '../../scene/wardrobe.js';
import { lineChart, dataTable } from '../charts.js';
import { showOnboarding } from '../onboarding.js';
import { showWeekly } from '../weekly.js';

const SUBS = [
  { key: 'aspecto', name: 'Aspecto' },
  { key: 'premios', name: 'Premios' },
  { key: 'logros', name: 'Logros' },
  { key: 'stats', name: 'Stats' },
  { key: 'rueda', name: 'Rueda' },
  { key: 'historial', name: 'Historial' },
  { key: 'ajustes', name: 'Ajustes' },
];

export function createPerfil(app) {
  let sub = 'aspecto';
  let editRw = false;
  const hidden = new Set(); // series ocultas en el gráfico

  function render(d) {
    const subs = app.game ? SUBS : SUBS.filter((s) => ['stats', 'rueda', 'historial', 'ajustes'].includes(s.key));
    if (!subs.some((s) => s.key === sub)) sub = 'ajustes';
    $('pf-seg').innerHTML = subs.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}</button>`).join('');
    $('view-perfil').dataset.sub = sub;
    const p = $('pf-panel');
    if (sub === 'aspecto') p.innerHTML = aspecto(d);
    else if (sub === 'premios') p.innerHTML = premios(d);
    else if (sub === 'logros') p.innerHTML = logros();
    else if (sub === 'stats') p.innerHTML = statsTabHtml(app);
    else if (sub === 'rueda') p.innerHTML = wheelTabHtml(app);
    else if (sub === 'historial') {
      p.innerHTML = historial();
      if (app.tab === 'perfil') drawCharts();
    } else p.innerHTML = ajustes();

  }

  // ---------- Aspecto ----------
  function aspecto(d) {
    const ap = app.state.appearance;
    const wearing = effectiveOutfit(ap.outfit, d.media);
    const sel = OUTFITS.find((o) => o.key === ap.outfit);
    return `
      <h4>Madera</h4>
      <div class="woods">${Object.entries(WOOD_TYPES)
        .map(([k, w]) => {
          const [l, dk] = [w.light, w.dark].map((c) => `rgb(${c.join(',')})`);
          return `<button class="wood${ap.wood === k ? ' on' : ''}" data-wood="${k}"><span class="swatch" style="background:repeating-linear-gradient(100deg, ${l} 0 7px, ${dk} 9px 10px, ${l} 12px 18px)"></span><span>${w.name}</span></button>`;
        })
        .join('')}</div>
      <h4>Ropa <small>se desbloquea con tu media (${Math.round(d.media)})</small></h4>
      <div class="pills">${OUTFITS.map((o) => {
        const locked = d.media < o.min;
        return `<button class="pill${ap.outfit === o.key ? ' on' : ''}${locked ? ' locked' : ''}" data-outfit="${o.key}" ${locked ? 'disabled' : ''}>${locked ? '🔒 ' : ''}${o.name}${o.min ? ` <small>${o.min}</small>` : ''}</button>`;
      }).join('')}</div>
      <h4>Pelo y barba <small>como los lleves en la vida real</small></h4>
      <div class="pills">${HAIR.map((h) => `<button class="pill${ap.hair === h.key ? ' on' : ''}" data-hair="${h.key}">${h.name}</button>`).join('')}</div>
      <div class="pills">${BEARD.map((h) => `<button class="pill${ap.beard === h.key ? ' on' : ''}" data-beard="${h.key}">${h.name}</button>`).join('')}</div>
      <div class="hair-colors">${HAIR_COLOR_NAMES.map((c) => `<button class="hcolor${(ap.hairColor ?? 'castano') === c.key ? ' on' : ''}" data-hcolor="${c.key}" style="--c:${HAIR_COLORS[c.key]}" aria-label="${c.name}" title="${c.name}"><i></i><small>${c.name}</small></button>`).join('')}</div>
      ${sel && wearing !== sel.key ? `<p class="note">Tu media ha bajado de ${sel.min}: hasta que la recuperes llevarás «${OUTFITS.find((o) => o.key === wearing).name}».</p>` : ''}`;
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
    return `<p class="sub-head"><b>${n}</b> de ${G.ACHIEVEMENTS.length} medallas · cada una da +${G.ACHIEVEMENT_COINS} <span class="coin"></span></p>
      <div class="medals">${G.ACHIEVEMENTS.map((a) => {
        const date = got[a.id];
        return `<div class="medal${date ? ' got' : ''}"><span class="medal-disc"><span>${date ? a.icon : '🔒'}</span></span><b>${a.name}</b><small>${date ? shortDate(date) : a.desc}</small></div>`;
      }).join('')}</div>`;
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
        <div class="set-row"><span><b>👤 Tu nombre</b><small>Para saludarte: «Buenas tardes, …»</small></span><input class="set-name" data-name maxlength="24" value="${esc(st.settings.name || '')}" placeholder="Tu nombre" /></div>
        <div class="set-row set-colors"><span><b>🎨 Color de la app</b><small>${themeOf(st.settings.accent).name}</small></span><div class="swatches">${THEMES.map((t) => `<button class="sw${themeOf(st.settings.accent).key === t.key ? ' on' : ''}" data-accent="${t.key}" style="background:${t.hex}" aria-label="${t.name}"></button>`).join('')}</div></div>
        <div class="set-row"><span><b>🎮 Modo juego</b><small>${st.settings.game === false ? 'Apagado: app limpia, sin XP, niveles, personaje ni monedas' : 'Encendido: XP, niveles, personaje 3D, monedas, premios y logros'}</small></span><button class="switch${st.settings.game === false ? '' : ' on'}" data-game aria-label="Modo juego"><i></i></button></div>
        <div class="set-row"><span><b>Sonidos</b><small>Efectos al completar, subir de nivel…</small></span><button class="switch${st.settings.sound ? ' on' : ''}" data-sound aria-label="Sonidos"><i></i></button></div>
        <div class="set-row"><span><b>☁️ iPhone y iPad sincronizados</b><small data-cloud-status>${cloudStatusText(app.cloud)}</small></span><button class="btn small primary" data-account>${app.cloud?.user ? 'Mi cuenta' : 'Entrar'}</button></div>
        <div class="set-row"><span><b>🔔 Avisos en el iPhone</b><small>${notifyStatusText(app)} · briefing de la mañana y racha en peligro</small></span><button class="btn small" data-notify>Configurar</button></div>
        <div class="set-row"><span><b>⚡ Que se apunte solo</b><small>Apple Pay, Salud y «Oye Siri, apunta…»</small></span><button class="btn small" data-auto>Configurar</button></div>
        <div class="set-row"><span><b>💾 Copia de seguridad</b><small>${st.settings.lastBackup ? `Última: ${shortDate(st.settings.lastBackup)}` : 'Aún no has guardado ninguna'}${app.cloud?.user ? '' : ' · sin cuenta, tus datos solo viven en este dispositivo'}</small></span>
          <span class="set-btns"><button class="btn small primary" data-export>Guardar copia</button><button class="btn small" data-import>Recuperar</button></span></div>
        <div class="set-row"><span><b>⏰ Recordatorios</b><small>Avisos en el Calendario del iPad/iPhone</small></span><button class="btn small" data-reminders>Configurar</button></div>
        <div class="set-row"><span><b>📅 Google Calendar</b><small>${st.google.clientId ? 'Configurado' : 'Sin conectar'}</small></span><button class="btn small" data-google>Configurar</button></div>
        <div class="set-row"><span><b>👋 Bienvenida</b><small>Volver a ver la explicación de 3 pasos</small></span><button class="btn small" data-onboarding>Ver</button></div>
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
    app._placeScene();
  });
  $('pf-panel').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    const ap = app.state.appearance;
    if (t.dataset.wood) {
      app.act((st) => void (st.appearance.wood = t.dataset.wood), { undoable: false, silent: true });
      app.stage.mannequin.setWood?.(t.dataset.wood);
    } else if (t.dataset.outfit) app.act((st) => void (st.appearance.outfit = t.dataset.outfit), { undoable: false, silent: true });
    else if (t.dataset.hair) app.act((st) => void (st.appearance.hair = t.dataset.hair), { undoable: false, silent: true });
    else if (t.dataset.beard) app.act((st) => void (st.appearance.beard = t.dataset.beard), { undoable: false, silent: true });
    else if (t.dataset.hcolor) app.act((st) => void (st.appearance.hairColor = t.dataset.hcolor), { undoable: false, silent: true });
    else if (t.dataset.rwEdit !== undefined) {
      editRw = !editRw;
      render(app.d);
    } else if (t.dataset.rwNew !== undefined) openRewardEditor(null);
    else if (t.dataset.rw) openRewardEditor(t.dataset.rw);
    else if (t.dataset.freeze !== undefined) import('../streak.js').then((m) => m.openStreak(app));
    else if (t.dataset.redeem) {
      const r = app.state.rewards.find((x) => x.id === t.dataset.redeem);
      if (!confirm(`¿Canjear «${r.title}» por ${r.cost} monedas?`)) return;
      app.act((st) => G.redeemReward(st, r.id, app.day).ok || false, { label: `🎁 ¡Disfruta! «${esc(r.title)}» canjeada` });
      sfx.coin();
    } else if (t.dataset.leg) {
      hidden.has(t.dataset.leg) ? hidden.delete(t.dataset.leg) : hidden.add(t.dataset.leg);
      if (hidden.size === STATS.length) hidden.delete(t.dataset.leg);
      render(app.d);
    } else if (t.dataset.weekly !== undefined) {
      const ws = weekStart(app.day);
      showWeekly(app, app.state.createdAt > addDays(ws, -1) ? ws : addDays(ws, -7));
    } else if (t.dataset.sound !== undefined) $('sound').click() || render(app.d);
    else if (t.dataset.export !== undefined) app.exportBackup();
    else if (t.dataset.import !== undefined) $('import-file').click();
    else if (t.dataset.reminders !== undefined) app.views.agenda.openReminders();
    else if (t.dataset.google !== undefined) app.views.agenda.openGoogle();
    else if (t.dataset.onboarding !== undefined) showOnboarding(app);
    else if (t.dataset.account !== undefined) openAccount(app);
    else if (t.dataset.notify !== undefined) openNotify(app);
    else if (t.dataset.statmap !== undefined) openStatMap(app);
    else if (t.dataset.wheelRate) openWheelRate(app, t.dataset.wheelRate);
    else if (t.dataset.wheelAreas !== undefined) openWheelAreas(app);
    else if (t.dataset.statnames !== undefined) openStatNames(app);
    else if (t.dataset.accent) app.act((st) => void (st.settings.accent = t.dataset.accent), { undoable: false, silent: true, label: null });
    else if (t.dataset.game !== undefined) {
      const on = app.state.settings.game === false;
      app.act((st) => void (st.settings.game = on), { undoable: false, label: on ? '🎮 Modo juego encendido' : 'Modo juego apagado: app limpia' });
      app._placeScene();
    }
    else if (t.dataset.auto !== undefined) openAutomations(app);
    void ap;
  });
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
  $('pf-panel').addEventListener('change', (e) => {
    if (e.target.matches('[data-name]')) {
      const v = e.target.value.trim().slice(0, 24);
      app.act((st) => void (st.settings.name = v), { undoable: false, label: v ? `👋 ¡Hola, ${esc(v)}!` : 'Nombre borrado' });
      return;
    }
    if (e.target.id === 'import-file' && e.target.files?.[0]) {
      app.importBackup(e.target.files[0]);
      e.target.value = '';
    }
  });
  addEventListener('resize', () => app.tab === 'perfil' && sub === 'historial' && drawCharts());

  return {
    render,
    refreshCloud() {
      const el = $('pf-panel').querySelector('[data-cloud-status]');
      if (el) el.innerHTML = cloudStatusText(app.cloud);
    },
    showsScene: () => sub === 'aspecto',
    onShow() {
      if (sub === 'historial') drawCharts();
    },
    goto(s) {
      sub = s;
      render(app.d);
    },
  };
}

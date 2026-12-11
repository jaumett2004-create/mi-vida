// Pestaña SUEÑO: anoche, tus últimas 14 noches, deuda, regularidad, plan para esta noche y consejos.
import * as S from '../../state/sleepplus.js';
import { shortDate } from '../../state/dates.js';
import { $, esc, fmt, toast, openSheet } from '../dom.js';
import { sfx } from '../fx.js';
import { sleepCardHtml } from '../sleepview.js';
import { notifyCfg } from '../notify.js';

const W0 = S.nightMin('21:00'); // la gráfica va de 21:00 a 11:00
const W1 = S.nightMin('11:00');
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const hTxt = (h) => {
  if (!(h > 0)) return '—';
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`;
};

export function createSueno(app) {
  const root = $('view-sueno');

  function ring(score) {
    const r = 42;
    const c = 2 * Math.PI * r;
    const p = score == null ? 0 : score / 100;
    return `<svg class="sl-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="bg"/><circle cx="50" cy="50" r="${r}" class="fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg>`;
  }

  function hero(st) {
    const n = st.last;
    const q = S.QUALITY.find((x) => x.v === n.q);
    if (!(n.h > 0))
      return `<div class="sl-hero empty"><div class="sl-moon">🌙</div><div><b>¿Qué tal has dormido?</b><p>Apunta la noche de hoy: a qué hora te acostaste, a qué hora te levantaste y cómo dormiste. Un minuto.</p>
        <button class="btn primary" data-log-night>Apuntar anoche</button></div></div>`;
    const score = S.nightScore(n, st.goal);
    const word = score >= 85 ? 'Noche excelente' : score >= 70 ? 'Buena noche' : score >= 50 ? 'Noche regular' : 'Noche corta';
    return `<div class="sl-hero"><div class="sl-score">${ring(score)}<span><b>${score}</b><small>de 100</small></span></div>
      <div class="sl-hero-main"><span class="kicker">Anoche · ${word}</span><b class="sl-big">${hTxt(n.h)}</b>
      <small>${n.bed && n.wake ? `🛏️ ${n.bed} → ⏰ ${n.wake}` : 'Sin horas de acostarte y levantarte'}${q ? ` · ${q.icon} ${q.name}` : ''}</small>
      <small>Objetivo: ${fmt(st.goal, 1)} h${n.h >= st.goal ? ' ✓' : ` · te faltaron ${hTxt(st.goal - n.h)}`}</small>
      <button class="btn small ghost" data-log-night>Editar</button></div></div>`;
  }

  function kpis(st) {
    const reg = st.regularity;
    const tile = (icon, label, val, sub, cls = '') => `<div class="sl-kpi ${cls}"><span>${icon} ${label}</span><b>${val}</b><small>${sub}</small></div>`;
    return `<div class="sl-kpis">
      ${tile('📊', 'Media 7 días', st.n7 ? hTxt(st.avg7) : '—', st.n7 ? `${st.n7} de 7 noches apuntadas` : 'Apunta unas noches')}
      ${tile('💳', 'Deuda de sueño', st.n7 ? (st.debt > 0.2 ? hTxt(st.debt) : '0 h') : '—', st.n7 ? (st.debt > 0.2 ? 'te faltan esta semana' : '¡al día!') : 'Horas que te faltan', st.debt >= 5 ? 'bad' : st.debt > 0.2 ? 'warn' : 'good')}
      ${tile('🎯', 'Regularidad', reg == null ? '—' : `${reg}`, reg == null ? 'Apunta 3 noches con horas' : `${S.regularityLabel(reg)} · ±${Math.round(st.midSd)} min`, reg == null ? '' : reg >= 60 ? 'good' : 'warn')}
      ${tile('✈️', 'Jet lag social', st.jetlag == null ? '—' : st.jetlag < 0.1 ? '0 h' : hTxt(st.jetlag), st.jetlag == null ? 'Finde frente a diario' : st.jetlag < 1 ? 'Finde y diario parecidos ✓' : 'Tu finde va desfasado', st.jetlag == null ? '' : st.jetlag < 1 ? 'good' : 'warn')}
    </div>`;
  }

  function chart(st) {
    const wake = S.nightMin(S.usualWake(app.state, app.day));
    const span = W1 - W0;
    const rows = st.nights
      .map((n) => {
        const d = new Date(n.date + 'T12:00');
        const lab = `<span class="sl-d"><b>${DIAS[(d.getDay() + 6) % 7]}</b>${d.getDate()}</span>`;
        if (!(n.h > 0)) return `<div class="sl-row none">${lab}<span class="sl-track"></span><span class="sl-h">—</span></div>`;
        let a;
        let est = false;
        if (n.bed && n.wake) a = S.nightMin(n.bed);
        else {
          a = wake - n.h * 60;
          est = true;
        }
        const left = Math.max(0, ((a - W0) / span) * 100);
        const width = Math.min(100 - left, ((n.h * 60) / span) * 100);
        const cls = n.h >= st.goal ? 'ok' : n.h >= st.goal - 1 ? 'mid' : 'low';
        return `<div class="sl-row" title="${shortDate(n.date)}: ${hTxt(n.h)}${n.bed ? ` (${n.bed} → ${n.wake})` : ''}">${lab}<span class="sl-track"><i class="${cls}${est ? ' est' : ''}" style="left:${left}%;width:${width}%"></i></span><span class="sl-h">${hTxt(n.h)}</span></div>`;
      })
      .join('');
    const ticks = ['22:00', '00:00', '02:00', '04:00', '06:00', '08:00', '10:00']
      .map((t) => `<span style="left:${((S.nightMin(t) - W0) / span) * 100}%">${t.slice(0, 2)}</span>`)
      .join('');
    return `<div class="sl-chart"><div class="sl-rows">${rows}</div><div class="sl-axis"><span class="sl-d"></span><span class="sl-ticks">${ticks}</span><span class="sl-h"></span></div>
      <div class="sl-legend"><span><i class="ok"></i>Objetivo cumplido</span><span><i class="mid"></i>Casi</span><span><i class="low"></i>Corta</span><span><i class="est"></i>Sin horas exactas</span></div></div>`;
  }

  // el aviso de «deja el móvil» (va con los avisos del iPhone)
  function bellLine(p) {
    const n = notifyCfg(app.state);
    if (!n.on) return `<p class="sl-bell off">🔔 Si activas los avisos (Ajustes → Avisos en el iPhone), te recuerdo cada noche cuándo dejar el móvil.</p>`;
    if (n.bed_on === false) return '';
    const lead = +n.bed_min || 60;
    return `<p class="sl-bell">🔔 Esta noche te aviso a las <b>${S.fromNightMin(S.nightMin(p.bed) - lead)}</b>: «en ${lead} min, a la cama; deja el móvil».</p>`;
  }

  function plan() {
    const p = S.tonightPlan(app.state, app.day);
    return `<div class="sl-plan">
      <div class="sl-plan-head"><b>🌙 Tu plan para esta noche</b></div>
      <div class="sl-set">
        <label class="sl-set-box"><span>⏰ Me quiero despertar a las</span><input type="time" data-wake value="${p.wake}" aria-label="Hora a la que te quieres despertar" /></label>
        <div class="sl-set-box"><span>😴 Quiero dormir</span><div class="stepper sm"><button type="button" data-goal="-0.5" aria-label="Menos horas">−</button><output>${fmt(p.goal, 1)} h</output><button type="button" data-goal="0.5" aria-label="Más horas">+</button></div></div>
      </div>
      <small class="sl-set-note">${app.state.settings.sleepWake ? 'Todo el plan y el aviso salen de esta hora. Cámbiala cuando quieras.' : 'Ahora es la hora a la que sueles levantarte según lo que apuntas. Pon la que quieras y el plan y el aviso se ajustan.'}</small>
      ${bellLine(p)}
      <ol class="sl-steps">${p.steps.map((s) => `<li><span class="sl-st-t">${s.time}</span><span class="sl-st-i">${s.icon}</span><span><b>${s.text}</b><small>${s.why}</small></span></li>`).join('')}</ol></div>`;
  }

  function factors() {
    const fx = S.factorEffects(app.state, app.day);
    if (!fx.ready)
      return `<div class="sl-card"><p class="note">Cuando apuntes una noche, marca también lo que hiciste la tarde anterior (☕ café, 📱 móvil, 🍷 alcohol…). Con ${fx.need} noches (llevas ${fx.n}) empiezo a decirte qué te quita sueño a ti.</p></div>`;
    if (!fx.list.length) return `<div class="sl-card"><p class="note">Sigue marcando lo que haces por la tarde: para comparar necesito al menos 2 noches con cada cosa y 2 sin ella.</p></div>`;
    return `<div class="sl-card sl-fx">${fx.list
      .map((f) => {
        const bad = (f.dq ?? f.dh / 2) < -0.15;
        const good = (f.dq ?? f.dh / 2) > 0.15;
        const parts = [];
        if (Math.abs(f.dh) >= 0.25) parts.push(`duermes ${hTxt(Math.abs(f.dh))} ${f.dh < 0 ? 'menos' : 'más'}`);
        if (f.dq != null && Math.abs(f.dq) >= 0.3) parts.push(`tu calidad ${f.dq < 0 ? 'baja' : 'sube'} ${fmt(Math.abs(f.dq), 1)} ${Math.abs(f.dq) >= 0.95 && Math.abs(f.dq) < 1.05 ? 'punto' : 'puntos'} de 5`);
        return `<div class="sl-fx-row ${bad ? 'bad' : good ? 'good' : ''}"><span>${f.icon}</span><span><b>${f.name}</b><small>${parts.length ? `Esas noches ${parts.join(' y ')}.` : 'Casi no te cambia nada.'} (${f.n} noches)</small></span></div>`;
      })
      .join('')}</div>`;
  }

  function tips() {
    return `<div class="sl-tips">${S.SLEEP_TIPS.map((t) => `<details class="sl-tip"><summary><span>${t.icon}</span>${t.title}</summary><p>${t.text}</p><small>Fuente: ${t.src}</small></details>`).join('')}</div>
      <p class="note">Esto no sustituye al médico. Si roncas mucho, te despiertas ahogándote o estás cansado aunque duermas bien, consúltalo.</p>`;
  }

  function render() {
    const st = S.sleepStats(app.state, app.day);
    root.innerHTML = `<div class="page sl-page">
      <div class="page-head"><h2>Sueño</h2><span class="sub-title">${st.bedAvg ? `Sueles dormir de ${st.bedAvg} a ${st.wakeAvg}` : 'Duerme mejor, rinde más'}</span></div>
      ${hero(st)}
      ${kpis(st)}
      <h4>Tus últimas 14 noches</h4>${chart(st)}
      ${plan()}
      <h4>Qué te quita sueño</h4>${factors()}
      <div class="sl-perf">${sleepCardHtml(app).replace(' id="sleep-card"', '')}</div>
      <h4>Lo que dice la ciencia</h4>${tips()}
    </div>`;
  }

  /** Hoja para apuntar una noche (la que termina el día `date`). */
  function openNight(date = app.day) {
    const e = app.state.log[date] || {};
    const p = S.tonightPlan(app.state, app.day);
    let q = +e.sq || 0;
    let f = new Set(Array.isArray(e.sf) ? e.sf : []);
    let h = +e.sleep || (e.bed && e.wake ? S.hoursBetween(e.bed, e.wake) : 0) || null;
    openSheet({
      title: '😴 Apuntar noche',
      body: `<label class="field">Noche que termina el día<input name="date" type="date" value="${date}" max="${app.day}" /></label>
        <div class="row2"><label class="field">🛏️ Me acosté<input name="bed" type="time" value="${e.bed || p.bed}" /></label>
        <label class="field">⏰ Me levanté<input name="wake" type="time" value="${e.wake || p.wake}" /></label></div>
        <div class="sl-hours"><span>Horas dormidas</span><div class="stepper"><button type="button" data-d="-1" aria-label="Menos">−</button><output data-h></output><button type="button" data-d="1" aria-label="Más">+</button></div>
        <small class="muted">Se calculan solas con las horas; si tardaste en dormirte o te despertaste, ajústalas.</small></div>
        <div class="field">¿Cómo has dormido?<div class="sl-q">${S.QUALITY.map((x) => `<button type="button" data-q="${x.v}" class="${x.v === q ? 'on' : ''}"><span>${x.icon}</span>${x.name}</button>`).join('')}</div></div>
        <div class="field">Ayer por la tarde o noche…<small class="muted"> (opcional: así descubro qué te quita sueño)</small><div class="chips sl-f">${S.SLEEP_FACTORS.map((x) => `<button type="button" data-f="${x.key}" class="${f.has(x.key) ? 'on' : ''}">${x.icon} ${x.name}</button>`).join('')}</div></div>`,
      submitLabel: 'Guardar noche',
      onMount: (box) => {
        const form = box.querySelector('form');
        const out = form.querySelector('[data-h]');
        let touched = !!e.sleep;
        const show = () => (out.textContent = hTxt(h));
        const fromTimes = () => {
          if (touched) return;
          h = S.hoursBetween(form.bed.value, form.wake.value);
          show();
        };
        if (!h) fromTimes();
        show();
        form.addEventListener('change', (ev) => {
          if (ev.target.name === 'bed' || ev.target.name === 'wake') {
            touched = false;
            fromTimes();
          } else if (ev.target.name === 'date') {
            closeAndReopen(ev.target.value);
          }
        });
        form.addEventListener('click', (ev) => {
          const t = ev.target.closest('button');
          if (!t) return;
          if (t.dataset.d) {
            touched = true;
            h = Math.max(0.5, Math.min(16, (h || 7) + +t.dataset.d * 0.25));
            show();
          } else if (t.dataset.q) {
            q = +t.dataset.q === q ? 0 : +t.dataset.q;
            form.querySelectorAll('[data-q]').forEach((b) => b.classList.toggle('on', +b.dataset.q === q));
          } else if (t.dataset.f) {
            f.has(t.dataset.f) ? f.delete(t.dataset.f) : f.add(t.dataset.f);
            t.classList.toggle('on', f.has(t.dataset.f));
          }
        });
      },
      onSubmit: (fd) => {
        const d = fd.get('date') || app.day;
        if (!(h > 0)) {
          toast('Pon a qué hora te acostaste y te levantaste, o las horas.');
          return false;
        }
        app.act(
          (s) => {
            const x = (s.log[d] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
            x.sleep = h;
            x.bed = fd.get('bed') || null;
            x.wake = fd.get('wake') || null;
            x.sq = q || null;
            x.sf = [...f];
            if (d === app.day) s.settings.sleepAsked = app.day;
          },
          { label: `😴 Noche guardada: ${hTxt(h)}` },
        );
        sfx.complete();
      },
    });
    function closeAndReopen(nd) {
      if (nd && nd <= app.day) setTimeout(() => openNight(nd), 0);
    }
  }

  function setWake(v) {
    if (!/^\d{2}:\d{2}$/.test(v || '') || v === app.state.settings.sleepWake) return;
    app.act((st) => void (st.settings.sleepWake = v), { label: `⏰ Despertar a las ${v}: plan y aviso ajustados.` });
  }

  function addGoal(d) {
    const g = Math.max(5, Math.min(11, S.sleepGoal(app.state) + d));
    app.act((st) => void (st.settings.score = { ...(st.settings.score || {}), goals: { ...(st.settings.score?.goals || {}), suenoH: g } }), { label: `😴 Objetivo: ${fmt(g, 1)} h`, silent: true });
  }

  root.addEventListener('change', (e) => {
    if (e.target.matches('[data-wake]')) setWake(e.target.value);
  });

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.logNight !== undefined) return openNight(app.day);
    if (t.dataset.goal) return addGoal(+t.dataset.goal);
  });

  return { render, openNight };
}

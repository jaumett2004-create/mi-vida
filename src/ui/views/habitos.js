// Pestaña HÁBITOS: marcar (Hoy) y ver tu constancia en puntitos (Semana, Mes y Año).
// La lista para marcar es la de siempre (la pinta y la gestiona hoy.js); aquí van el resumen y los trackers.
import { statOf } from '../../state/stats.js';
import { addDays, weekStart } from '../../state/dates.js';
import { habitDots, weekCountOf, habitStats, yearGrid, yearSummary, dayScore } from '../../state/habits.js';
import { strengthOf, missedYesterday } from '../../state/habitplus.js';
import { doneIndex } from '../../state/game.js';
import { openHabitCard, ringSvg } from '../habitrow.js';
import { ic } from '../icons.js';
import { $, esc } from '../dom.js';
import { pastDayButton, openPastDay } from '../pastday.js';
import { canMarkOn } from '../../state/habitplus.js';

const SUBS = [
  { key: 'hoy', name: 'Hoy' },
  { key: 'semana', name: 'Semana' },
  { key: 'mes', name: 'Mes' },
  { key: 'ano', name: 'Año' },
];
const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dt = (d) => new Date(`${d}T12:00`);

export function createHabitos(app) {
  let sub = 'hoy';
  let wk = null; // lunes de la semana que se ve
  let month = null; // 'aaaa-mm'

  const habits = () => app.state.challenges.filter((c) => c.type !== 'epico' && c.type !== 'dejar');

  function top() {
    const st = app.state;
    const sc = dayScore(st, app.day);
    const pct = sc.total ? sc.n / sc.total : 0;
    // % de la semana: días diarios cumplidos / posibles hasta hoy
    const ws = weekStart(app.day);
    let made = 0;
    let poss = 0;
    for (let d = ws; d <= app.day; d = addDays(d, 1)) {
      if (d < st.createdAt) continue;
      const s = dayScore(st, d);
      made += s.n;
      poss += s.total;
    }
    const streak = app.d.streak;
    const idx = doneIndex(st);
    const hs = habits();
    const avg = hs.length ? hs.reduce((a, c) => a + strengthOf(st, c, app.day, { keep: 1, idx }).pct, 0) / hs.length : 0;
    return `
      <div class="hb-ring" style="background:conic-gradient(var(--accent) 0 ${pct * 100}%, rgba(243,236,226,.1) ${pct * 100}% 100%)"><span><b>${sc.n}/${sc.total}</b><small>hoy</small></span></div>
      <div class="st-kpis">
        <div><span>${ic('flame')}</span><b>${streak}</b><small>días de racha</small></div>
        <div><span>${ic('calendar')}</span><b>${poss ? Math.round((made / poss) * 100) : 0}%</b><small>esta semana</small></div>
        <div><span>${ic('dumbbell')}</span><b>${Math.round(avg * 100)}%</b><small>fuerza media</small></div>
      </div>`;
  }

  // ---------- Semana ----------
  function semana() {
    const ws = wk || weekStart(app.day);
    const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    const isNow = ws === weekStart(app.day);
    const rows = habits()
      .map((c) => {
        const s = statOf(c.stat);
        const dots = habitDots(app.state, c, ws, addDays(ws, 6), app.day);
        const wc = c.type === 'semanal' ? weekCountOf(app.state, c, ws) : null;
        const done = dots.filter((x) => x.st === 'done').length;
        const badge = wc ? `${wc.n}/${wc.target}` : `${done}/7`;
        const full = wc ? wc.n >= wc.target : false;
        return `<div class="hb-row" style="--c:${s.color}" data-hcard="${c.id}"><span class="hb-name"><b>${esc(c.title)}</b><small>${c.type === 'semanal' ? `Semanal · ${wc.target} ${wc.target === 1 ? 'vez' : 'veces'}` : 'Diario'}</small></span>
          <span class="hb-dots7">${dots.map((x) => `<i class="${x.st}${canMarkOn(app.state, x.date, app.day) ? ' can' : ''}" title="${x.date}"${canMarkOn(app.state, x.date, app.day) ? ` data-pday="${x.date}"` : ''}></i>`).join('')}</span><span class="hb-badge ${full ? 'ok' : ''}">${badge}</span></div>`;
      })
      .join('');
    return `
      <div class="hb-nav"><button class="icon-btn" data-wk="-1" aria-label="Semana anterior">‹</button><b>${isNow ? 'Esta semana' : `Semana del ${dt(ws).getDate()} ${MES[dt(ws).getMonth()]}`}</b><button class="icon-btn" data-wk="1" ${isNow ? 'disabled' : ''} aria-label="Semana siguiente">›</button></div>
      <div class="hb-row hb-head"><span class="hb-name"></span><span class="hb-dots7">${days.map((d, i) => `<small class="${d === app.day ? 'today' : ''}">${DOW[i]}<br/>${dt(d).getDate()}</small>`).join('')}</span><span class="hb-badge"></span></div>
      <div class="hb-rows">${rows}</div>
      ${legend()}
      <p class="hb-hint">Toca un puntito de los últimos días para apuntar lo que se te olvidó.</p>`;
  }

  // ---------- Mes ----------
  function mes() {
    const m = month || app.day.slice(0, 7);
    const [y, mm] = m.split('-').map(Number);
    const first = `${m}-01`;
    const last = addDays(`${mm === 12 ? y + 1 : y}-${String(mm === 12 ? 1 : mm + 1).padStart(2, '0')}-01`, -1);
    const lead = (dt(first).getDay() + 6) % 7; // huecos antes del día 1 (semana empieza en lunes)
    const isNow = m === app.day.slice(0, 7);
    const cards = habits()
      .map((c) => {
        const s = statOf(c.stat);
        const dots = habitDots(app.state, c, first, last, app.day);
        const done = dots.filter((x) => x.st === 'done').length;
        const counted = dots.filter((x) => x.st === 'done' || x.st === 'miss' || x.st === 'part').length;
        return `<div class="hb-card" style="--c:${s.color}" data-hcard="${c.id}"><div class="hb-card-top"><b>${esc(c.title)}</b><span>${c.type === 'semanal' ? `${done} veces` : counted ? `${Math.round((done / counted) * 100)}%` : '—'}</span></div>
          <div class="hb-cal">${'<i class="pad"></i>'.repeat(lead)}${dots.map((x) => `<i class="${x.st}${x.date === app.day ? ' today' : ''}"></i>`).join('')}</div></div>`;
      })
      .join('');
    return `
      <div class="hb-nav"><button class="icon-btn" data-mo="-1" aria-label="Mes anterior">‹</button><b>${MESES[mm - 1][0].toUpperCase() + MESES[mm - 1].slice(1)} ${y}</b><button class="icon-btn" data-mo="1" ${isNow ? 'disabled' : ''} aria-label="Mes siguiente">›</button></div>
      <div class="hb-cards">${cards}</div>
      ${legend()}`;
  }

  // ---------- Año ----------
  function ano() {
    const weeks = innerWidth <= 560 ? 26 : 53;
    const g = yearGrid(app.state, app.day, weeks);
    const sum = yearSummary(app.state, app.day);
    let lastMonth = -1;
    const months = g.weeks
      .map((w) => {
        const mo = dt(w[0].date).getMonth();
        const label = mo !== lastMonth ? MES[mo] : '';
        lastMonth = mo;
        return `<span>${label}</span>`;
      })
      .join('');
    const cells = g.weeks
      .flat()
      .map((c) => `<i class="l${c.level}${c.paused ? ' paused' : ''}${c.frozen ? ' frozen' : ''}${c.date === app.day ? ' today' : ''}" data-day="${c.date}" data-n="${c.n}" data-t="${c.total}"></i>`)
      .join('');
    const idx = doneIndex(app.state);
    const list = habits()
      .map((c) => {
        const h = habitStats(app.state, c, app.day);
        const str = strengthOf(app.state, c, app.day, { keep: 1, idx });
        const warn = missedYesterday(app.state, c, app.day, idx);
        return `<div class="hab" style="--c:${statOf(c.stat).color}" data-hcard="${c.id}">
          <div class="hab-top"><b>${esc(c.title)}${warn ? ' <em class="hab-warn">necesita atención</em>' : ''}</b><span class="hab-nums"><span class="hab-str" title="Fuerza del hábito"><i>${ringSvg(str.pct, { r: 6, w: 2.6 })}</i>${Math.round(str.pct * 100)}%</span><span title="Racha actual">🔥 ${h.streak}</span><span title="Mejor racha">🏆 ${h.best}</span><span title="Cumplido">${h.pct === null ? '—' : `${Math.round(h.pct * 100)} %`}</span></span></div>
          <div class="hab-strip ${h.unit}">${h.strip.map((x) => `<i class="${x.na ? 'na' : x.done ? 'on' : x.paused ? 'paused' : ''}"></i>`).join('')}</div>
        </div>`;
      })
      .join('');
    return `
      <div class="heat-wrap">
        <div class="heat-months" style="--w:${weeks}">${months}</div>
        <div class="heat-body"><div class="heat-days"><span>L</span><span></span><span>X</span><span></span><span>V</span><span></span><span>D</span></div>
        <div class="heat" style="--w:${weeks}" role="img" aria-label="Tu año en hábitos">${cells}</div></div>
        <div class="heat-foot"><span class="heat-tip" data-heat-tip>Toca un día</span>
          <span class="heat-legend">Menos <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Más</span></div>
      </div>
      <div class="hb-yearkpis"><span><b>${sum.any}</b> días con algo</span><span><b>${sum.perfect}</b> perfectos</span><span><b>${Math.round(sum.avg * 100)}%</b> de media</span></div>
      <h4>Fuerza y constancia de cada hábito</h4>
      <div class="habits">${list}</div>`;
  }

  const legend = () => `<div class="st-legend hb-legend"><span><i class="done"></i>Hecho</span><span><i class="part"></i>Algo</span><span><i class="miss"></i>Fallado</span><span><i class="skip"></i>Saltado</span><span><i class="off"></i>Pausa</span><span><i class="future"></i>Pendiente</span></div>`;

  function render() {
    $('hb-sub').textContent = app.d.streak ? `🔥 ${app.d.streak} ${app.d.streak === 1 ? 'día' : 'días'} seguidos` : '';
    $('hb-top').innerHTML = top();
    $('hb-seg').innerHTML = SUBS.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}</button>`).join('');
    $('hb-today').hidden = sub !== 'hoy';
    $('hb-past').innerHTML = sub === 'hoy' ? pastDayButton(app) : '';
    $('hb-track').innerHTML = sub === 'semana' ? semana() : sub === 'mes' ? mes() : sub === 'ano' ? ano() : '';
  }

  $('hb-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sub]');
    if (!b) return;
    sub = b.dataset.sub;
    render();
    $('hb-body').scrollTop = 0;
  });
  $('hb-track').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.wk) {
      wk = addDays(wk || weekStart(app.day), 7 * +b.dataset.wk);
      if (wk > weekStart(app.day)) wk = weekStart(app.day);
      return render();
    }
    if (b?.dataset.mo) {
      const [y, m] = (month || app.day.slice(0, 7)).split('-').map(Number);
      const d = new Date(y, m - 1 + +b.dataset.mo, 1);
      month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (month > app.day.slice(0, 7)) month = app.day.slice(0, 7);
      return render();
    }
    const pd = e.target.closest('[data-pday]');
    if (pd) return openPastDay(app, pd.dataset.pday); // puntito de un día pasado: apuntarlo
    const hc = e.target.closest('[data-hcard]');
    if (hc) return openHabitCard(app, hc.dataset.hcard);
    const c = e.target.closest('.heat i[data-day]');
    if (c) {
      const d = dt(c.dataset.day);
      $('hb-track').querySelectorAll('.heat i.sel').forEach((x) => x.classList.remove('sel'));
      c.classList.add('sel');
      $('hb-track').querySelector('[data-heat-tip]').textContent = c.classList.contains('l-1') ? 'Fuera del periodo con datos' : `${DIAS[d.getDay()]} ${d.getDate()} ${MES[d.getMonth()]}: ${c.dataset.n} de ${c.dataset.t}`;
    }
  });

  $('hb-past').addEventListener('click', (e) => e.target.closest('[data-pastday]') && openPastDay(app));

  return { render, goto: (s) => ((sub = s), render()) };
}

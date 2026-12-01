// Resumen semanal: cada lunes, cómo fue la semana pasada y un consejo para la siguiente.
import * as G from '../state/game.js';
import { shortDate } from '../state/dates.js';
import { showOverlay, hideOverlay, esc, fmt } from './dom.js';
import { sfx } from './fx.js';

export function showWeekly(app, ws) {
  const w = G.weeklySummary(app.state, ws);
  sfx.achievement();
  const rows = w.deltas
    .map((s) => {
      const dv = Math.round(s.delta * 10) / 10;
      const cls = dv > 0.05 ? 'up' : dv < -0.05 ? 'down' : 'flat';
      return `<div class="wk-stat ${cls}" style="--c:${s.color}">
        <span>${s.icon} ${s.name}</span><b>${fmt(s.to, 0)}</b><em>${dv > 0.05 ? '▲' : dv < -0.05 ? '▼' : '='} ${fmt(Math.abs(dv), 1)}</em></div>`;
    })
    .join('');
  const tiles = [
    ['✅', fmt(w.challenges), 'desafíos'],
    ['📚', fmt(w.studyHours, 1), 'h de estudio'],
    ['🏋️', fmt(w.workouts), 'entrenos'],
    ['🔥', fmt(w.kcal), 'kcal'],
    ['😴', w.sleepAvg ? `${fmt(w.sleepAvg, 1)} h` : '—', 'sueño medio'],
    ['💶', w.spend !== null ? `${fmt(w.spend, 0)} €` : '—', 'gastos'],
  ]
    .map(([i, v, l]) => `<div class="wk-tile"><span>${i}</span><b>${v}</b><small>${l}</small></div>`)
    .join('');
  showOverlay(
    `<div class="weekly">
      <p class="cel-kicker">Resumen semanal</p>
      <h2>Semana del ${shortDate(w.from)} al ${shortDate(w.to)}</h2>
      <p class="wk-xp">+${fmt(w.xp)} XP ganados${w.levelTo > w.levelFrom ? ` · subiste del nivel ${w.levelFrom} al ${w.levelTo} ⭐` : ''}</p>
      <div class="wk-tiles">${tiles}</div>
      <div class="wk-stats">${rows}</div>
      <div class="wk-tip" style="--c:${w.tip.stat.color}"><b>Para esta semana:</b> ${esc(w.tip.stat.name)} es tu punto más flojo. ${esc(w.tip.text)}</div>
      <button class="btn primary big" data-ok>¡A por la semana!</button>
    </div>`,
    (o) => o.querySelector('[data-ok]').addEventListener('click', hideOverlay),
    'weekly-wrap',
  );
}

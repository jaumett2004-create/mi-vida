// Qué tarjetas lleva el resumen semanal en "historias". Solo las que tienen datos.
import * as G from './game.js';
import { addDays, shortDate } from './dates.js';
import { habitStats, dayScore } from './habits.js';
import { discoveries } from './insights.js';
import { CATEGORIES } from './money.js';
import { statOf } from './stats.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n, d = 0) => (+n || 0).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });

const arrow = (now, before, unit = '') => {
  if (before === null || before === undefined) return '';
  const d = now - before;
  if (Math.abs(d) < 0.05) return '<em class="sy-eq">igual que la semana anterior</em>';
  return `<em class="${d > 0 ? 'sy-up' : 'sy-down'}">${d > 0 ? '▲' : '▼'} ${fmt(Math.abs(d), Number.isInteger(d) ? 0 : 1)}${unit} vs. la anterior</em>`;
};

/** Construye las tarjetas que tienen sentido esta semana. */
export function buildStories(state, ws) {
  const w = G.weeklySummary(state, ws);
  const p = G.weeklySummary(state, addDays(ws, -7));
  const cards = [];
  // 1) portada
  cards.push({
    kind: 'portada',
    bg: 'sunset',
    html: `<small class="sy-kick">Tu semana · ${shortDate(w.from)} – ${shortDate(w.to)}</small>
      <b class="sy-huge">+${fmt(w.xp)}</b><span class="sy-lbl">puntos de experiencia</span>
      ${w.levelTo > w.levelFrom ? `<p class="sy-p">⭐ Subiste del nivel ${w.levelFrom} al <b>${w.levelTo}</b></p>` : ''}
      ${arrow(w.xp, p.xp)}`,
  });
  // 2) hábitos: % de la semana, días perfectos y tu mejor racha
  let made = 0;
  let poss = 0;
  let perfect = 0;
  for (let d = ws; d <= w.to; d = addDays(d, 1)) {
    if (d < state.createdAt) continue;
    const s = dayScore(state, d);
    made += s.n;
    poss += s.total;
    if (s.total && s.n === s.total) perfect++;
  }
  if (poss && made) {
    const best = state.challenges
      .filter((c) => c.type === 'diario')
      .map((c) => ({ c, h: habitStats(state, c, w.to) }))
      .sort((a, b) => b.h.streak - a.h.streak)[0];
    const pct = Math.round((made / poss) * 100);
    cards.push({
    kind: 'habitos',
      bg: 'sage',
      html: `<small class="sy-kick">✅ Hábitos</small><b class="sy-huge">${pct}%</b><span class="sy-lbl">de tus hábitos diarios cumplidos</span>
        ${perfect ? `<p class="sy-p">✨ <b>${perfect}</b> ${perfect === 1 ? 'día perfecto' : 'días perfectos'}</p>` : ''}
        ${best?.h.streak >= 2 ? `<p class="sy-p">🔥 Tu mejor racha: <b>${esc(best.c.title)}</b> · ${best.h.streak} días</p>` : ''}`,
    });
  }
  // 3) estudio
  if (w.studyHours > 0) {
    const by = {};
    for (const s of state.atpl.sessions) if (s.date >= ws && s.date <= w.to) by[s.subjectId] = (by[s.subjectId] || 0) + s.minutes;
    const topId = Object.entries(by).sort((a, b) => b[1] - a[1])[0]?.[0];
    const top = state.atpl.subjects.find((x) => x.id === topId);
    cards.push({
    kind: 'estudio',
      bg: 'copper',
      html: `<small class="sy-kick">📚 Estudio</small><b class="sy-huge">${fmt(w.studyHours, 1)} h</b><span class="sy-lbl">estudiadas</span>
        ${arrow(w.studyHours, p.studyHours, ' h')}
        ${top ? `<p class="sy-p">Lo que más: <b>${esc(top.name)}</b> (${fmt(by[topId] / 60, 1)} h)</p>` : ''}`,
    });
  }
  // 4) cuerpo
  if (w.workouts || w.sleepAvg) {
    cards.push({
    kind: 'cuerpo',
      bg: 'blue',
      html: `<small class="sy-kick">💪 Cuerpo</small>
        ${w.workouts ? `<b class="sy-huge">${w.workouts}</b><span class="sy-lbl">${w.workouts === 1 ? 'entreno' : 'entrenos'} · ${fmt(w.kcal)} kcal</span>${arrow(w.workouts, p.workouts)}` : ''}
        ${w.sleepAvg ? `<p class="sy-p">😴 Dormiste <b>${fmt(w.sleepAvg, 1)} h</b> de media${w.sleepAvg < 7 ? ' · intenta llegar a 7' : ' · ¡bien!'}</p>` : ''}`,
    });
  }
  // 5) dinero
  const exp = state.money?.expenses?.filter((e) => e.date >= ws && e.date <= w.to) || [];
  if (w.spend !== null && w.spend > 0) {
    const by = {};
    for (const e of exp) by[e.cat] = (by[e.cat] || 0) + e.amount;
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    const cat = top && CATEGORIES.find((c) => c.key === top[0]);
    cards.push({
    kind: 'dinero',
      bg: 'gold',
      html: `<small class="sy-kick">💶 Dinero</small><b class="sy-huge">${fmt(w.spend, 0)} €</b><span class="sy-lbl">gastados</span>
        ${p.spend !== null && Math.abs(w.spend - p.spend) >= 1 ? `<em class="${w.spend < p.spend ? 'sy-up' : 'sy-down'}">${w.spend < p.spend ? '▼' : '▲'} ${fmt(Math.abs(w.spend - p.spend), 0)} € vs. la anterior</em>` : ''}
        ${cat ? `<p class="sy-p">Donde más: <b>${cat.icon} ${cat.name}</b> (${fmt(top[1], 0)} €)</p>` : ''}`,
    });
  }
  // 6) un descubrimiento sobre ti (si lo hay)
  const disc = discoveries(state, w.to).items[0];
  if (disc) {
    const v = (x) => (disc.kind === 'estudio' ? `${Math.round(x)} min` : `${fmt(x, 1)}/5`);
    cards.push({
    kind: 'descubrimiento',
      bg: 'purple',
      html: `<small class="sy-kick">🔍 Descubrimiento</small><p class="sy-big">Los días que <b>${esc(disc.yes)}</b>, ${disc.kind === 'estudio' ? 'estudias' : 'tu ánimo es'} <b>${v(disc.a)}</b>.</p><p class="sy-p">Cuando ${esc(disc.no)}: ${v(disc.b)}</p>`,
    });
  }
  // 7) cierre con un consejo para la semana
  cards.push({
    kind: 'cierre',
    bg: 'night',
    html: `<small class="sy-kick">🎯 Para esta semana</small><p class="sy-big">${statOf(w.tip.stat.key).icon} ${esc(w.tip.text)}</p><button class="btn primary big sy-go" data-ok>¡A por la semana!</button>`,
  });
  return { cards, w };
}


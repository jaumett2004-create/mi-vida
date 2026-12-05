// Qué tarjetas lleva el resumen semanal en "historias". Solo las que tienen datos.
import * as G from './game.js';
import { addDays, shortDate, weekStart } from './dates.js';
import { habitStats, dayScore } from './habits.js';
import { discoveries } from './insights.js';
import { CATEGORIES } from './money.js';
import { statOf } from './stats.js';
import { noteOfDay, scoreLevel } from './dayscore.js';
import { HEX_ORDER } from './statmap.js';
import { sleepInsights, fmtH } from './sleep.js';
import { radarSvg } from '../ui/radar.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n, d = 0) => (+n || 0).toLocaleString('es-ES', { useGrouping: 'always', minimumFractionDigits: d, maximumFractionDigits: d });
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hm = (m) => (m >= 60 ? `${fmt(m / 60, 1)} h` : `${Math.round(m)} min`);

const arrow = (now, before, unit = '') => {
  if (before === null || before === undefined) return '';
  const d = now - before;
  if (Math.abs(d) < 0.05) return '<em class="sy-eq">igual que la semana anterior</em>';
  return `<em class="${d > 0 ? 'sy-up' : 'sy-down'}">${d > 0 ? '▲' : '▼'} ${fmt(Math.abs(d), Number.isInteger(d) ? 0 : 1)}${unit} vs. la anterior</em>`;
};

/** Notas del día de una semana (solo días ya empezados). */
function weekNotes(state, ws, upTo) {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i);
    if (d < state.createdAt || d > upTo) continue;
    out.push({ date: d, score: noteOfDay(state, d).score });
  }
  return out;
}

/** Calendario de 12 semanas (estilo GitHub) coloreado por la nota de cada día. */
export function scoreGridHtml(state, upTo, weeks = 12) {
  const end = weekStart(upTo);
  const cols = [];
  let any = false;
  for (let w = weeks - 1; w >= 0; w--) {
    const ws = addDays(end, -7 * w);
    const cells = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i);
      if (d > upTo || d < state.createdAt) cells.push('<i class="na"></i>');
      else {
        const sc = noteOfDay(state, d).score;
        if (sc > 0) any = true;
        cells.push(`<i class="s${scoreLevel(sc)}${state.freezeDays?.[d] ? ' fz' : ''}" title="${shortDate(d)}: ${sc}"></i>`);
      }
    }
    cols.push(`<span>${cells.join('')}</span>`);
  }
  return any ? `<div class="sg">${cols.join('')}</div><div class="sg-leg">0 <i class="s0"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i> 100</div>` : '';
}

/** Construye las tarjetas que tienen sentido esta semana. */
export function buildStories(state, ws, { game = true, now = '9999-12-31' } = {}) {
  const w = G.weeklySummary(state, ws);
  const p = G.weeklySummary(state, addDays(ws, -7));
  const upTo = w.to < now ? w.to : now;
  const notes = weekNotes(state, ws, upTo).filter((x) => x.score > 0);
  const prevNotes = weekNotes(state, addDays(ws, -7), addDays(ws, -1)).filter((x) => x.score > 0);
  const avg = notes.length ? notes.reduce((a, x) => a + x.score, 0) / notes.length : 0;
  const pavg = prevNotes.length ? prevNotes.reduce((a, x) => a + x.score, 0) / prevNotes.length : null;
  const cards = [];

  // 1) portada: la nota media de la semana (y la XP, con el modo juego)
  cards.push({
    kind: 'portada',
    bg: 'sunset',
    html: `<small class="sy-kick">Tu semana · ${shortDate(w.from)} – ${shortDate(w.to)}</small>
      ${notes.length ? `<b class="sy-huge">${Math.round(avg)}</b><span class="sy-lbl">de nota media (de 100)</span>${arrow(Math.round(avg), pavg === null ? null : Math.round(pavg))}` : `<b class="sy-huge">👋</b><span class="sy-lbl">Una semana tranquila</span>`}
      ${game && w.xp ? `<p class="sy-p">+${fmt(w.xp)} XP${w.levelTo > w.levelFrom ? ` · ⭐ nivel ${w.levelFrom} → <b>${w.levelTo}</b>` : ''}</p>` : ''}`,
  });

  // 2) calendario de 12 semanas
  const grid = scoreGridHtml(state, upTo);
  if (grid) cards.push({ kind: 'calendario', bg: 'night', html: `<small class="sy-kick">📅 Tus últimas 12 semanas</small><p class="sy-p">Cada cuadrito es un día, más intenso cuanto mejor fue tu nota.</p>${grid}` });

  // 3) mejor y peor día
  if (notes.length >= 2) {
    const best = notes.reduce((a, b) => (b.score > a.score ? b : a));
    const worst = notes.reduce((a, b) => (b.score < a.score ? b : a));
    const day = (x) => `${DIAS[new Date(`${x.date}T12:00`).getDay()]} ${shortDate(x.date)}`;
    cards.push({
      kind: 'dias',
      bg: 'purple',
      html: `<small class="sy-kick">🏆 Tu mejor y tu peor día</small>
        <p class="sy-big">Mejor: <b>${day(best)}</b> · ${best.score}</p>
        <p class="sy-big sy-dim">Más flojo: <b>${day(worst)}</b> · ${worst.score}</p>
        ${best.score - worst.score >= 30 ? '<p class="sy-p">¿Qué hiciste distinto el mejor día? Repítelo.</p>' : ''}`,
    });
  }

  // 4) hábitos
  let made = 0;
  let poss = 0;
  let perfect = 0;
  for (let d = ws; d <= w.to; d = addDays(d, 1)) {
    if (d < state.createdAt || d > upTo) continue;
    const s = dayScore(state, d);
    made += s.n;
    poss += s.total;
    if (s.total && s.n === s.total) perfect++;
  }
  if (poss && made) {
    const best = state.challenges
      .filter((c) => c.type === 'diario')
      .map((c) => ({ c, h: habitStats(state, c, upTo) }))
      .sort((a, b) => b.h.streak - a.h.streak)[0];
    cards.push({
      kind: 'habitos',
      bg: 'sage',
      html: `<small class="sy-kick">✅ Hábitos</small><b class="sy-huge">${Math.round((made / poss) * 100)}%</b><span class="sy-lbl">de tus hábitos diarios cumplidos</span>
        ${perfect ? `<p class="sy-p">✨ <b>${perfect}</b> ${perfect === 1 ? 'día perfecto' : 'días perfectos'}</p>` : ''}
        ${best?.h.streak >= 2 ? `<p class="sy-p">🔥 Mejor racha: <b>${esc(best.c.title)}</b> · ${best.h.streak} días</p>` : ''}`,
    });
  }

  // 5) stats: cuánto ha subido o bajado cada una
  const s0 = G.snapAt(state, addDays(ws, -1))?.values;
  const s1 = G.snapAt(state, upTo)?.values;
  if (s0 && s1 && HEX_ORDER.some((k) => Math.abs((s1[k] ?? 0) - (s0[k] ?? 0)) >= 0.1)) {
    const rows = HEX_ORDER.map((k) => {
      const d = (s1[k] ?? 0) - (s0[k] ?? 0);
      return `<li><span>${statOf(k).icon} ${esc(statOf(k).name)}</span><b class="${d > 0.05 ? 'sy-up' : d < -0.05 ? 'sy-down' : ''}">${d > 0.05 ? '▲' : d < -0.05 ? '▼' : '='} ${fmt(Math.abs(d), 1)}</b></li>`;
    }).join('');
    cards.push({
      kind: 'stats',
      bg: 'blue',
      html: `<small class="sy-kick">📊 Tus stats esta semana</small>
        <div class="sy-radar">${radarSvg({ labels: HEX_ORDER.map((k) => statOf(k).name), values: HEX_ORDER.map((k) => s1[k] ?? 0), prev: HEX_ORDER.map((k) => s0[k] ?? 0), size: 240, showValues: false })}</div>
        <ul class="sy-list">${rows}</ul>`,
    });
  }

  // 6) estudio: horas por asignatura
  if (w.studyHours > 0) {
    const by = {};
    for (const s of state.atpl.sessions) if (s.date >= ws && s.date <= w.to) by[s.subjectId] = (by[s.subjectId] || 0) + s.minutes;
    const rows = Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, m]) => {
        const sub = state.atpl.subjects.find((x) => x.id === id);
        return `<li><span>${esc(sub ? `${sub.code ? `${sub.code} ` : ''}${sub.name}` : 'Otra')}</span><b>${hm(m)}</b></li>`;
      })
      .join('');
    cards.push({
      kind: 'estudio',
      bg: 'copper',
      html: `<small class="sy-kick">📚 Estudio</small><b class="sy-huge">${fmt(w.studyHours, 1)} h</b><span class="sy-lbl">estudiadas</span>${arrow(w.studyHours, p.studyHours, ' h')}
        <ul class="sy-list">${rows}</ul>`,
    });
  }

  // 7) cuerpo: minutos por deporte y sueño
  const wk = state.workouts.filter((x) => x.date >= ws && x.date <= w.to);
  if (wk.length || w.sleepAvg) {
    const by = {};
    for (const x of wk) by[x.sportId] = (by[x.sportId] || 0) + (+x.minutes || 0);
    const rows = Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .map(([id, m]) => {
        const sp = state.sports.find((x) => x.id === id);
        return `<li><span>${sp?.icon ?? '🏅'} ${esc(sp?.name ?? 'Entreno')}</span><b>${hm(m)}</b></li>`;
      })
      .join('');
    cards.push({
      kind: 'cuerpo',
      bg: 'blue',
      html: `<small class="sy-kick">💪 Cuerpo</small>
        ${wk.length ? `<b class="sy-huge">${wk.reduce((a, x) => a + (+x.minutes || 0), 0)} min</b><span class="sy-lbl">de entreno · ${wk.length} ${wk.length === 1 ? 'sesión' : 'sesiones'}</span><ul class="sy-list">${rows}</ul>` : ''}
        ${w.sleepAvg ? `<p class="sy-p">😴 Dormiste <b>${fmt(w.sleepAvg, 1)} h</b> de media${w.sleepAvg < 7 ? ' · intenta llegar a 7' : ' · ¡bien!'}</p>` : ''}`,
    });
  }

  // 8) dinero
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

  // 9) racha y comodines
  const streak = G.streakOf(state, upTo);
  const used = Object.keys(state.freezeDays || {}).filter((d) => d >= ws && d <= w.to).length;
  if (streak || state.freezes || used) {
    cards.push({
      kind: 'racha',
      bg: 'sunset',
      html: `<small class="sy-kick">🔥 Racha</small><b class="sy-huge">${streak}</b><span class="sy-lbl">${streak === 1 ? 'día seguido' : 'días seguidos'}</span>
        <p class="sy-p">🧊 Comodines guardados: <b>${state.freezes || 0}</b> de ${G.FREEZE_MAX}${used ? ` · esta semana usaste ${used}` : ''}</p>
        ${state.freezeWeeks?.[ws] ? '<p class="sy-p">✨ Semana perfecta: ganaste un comodín</p>' : ''}`,
    });
  }

  // 10) sueño: media de la semana y lo que se ha visto (si hay datos)
  const sleeps = Array.from({ length: 7 }, (_, i) => +state.log[addDays(ws, i)]?.sleep || 0).filter((h) => h > 0);
  if (sleeps.length >= 3) {
    const ins = sleepInsights(state, addDays(upTo, 1));
    const main = ins.ready ? ins.lines.find((l) => l.kind !== 'same') || ins.lines[0] : null;
    cards.push({
      kind: 'sueno',
      bg: 'night',
      html: `<small class="sy-kick">😴 Sueño</small><b class="sy-huge">${fmtH(sleeps.reduce((a, b) => a + b, 0) / sleeps.length)}</b><span class="sy-lbl">de media por noche</span>
        ${main ? `<p class="sy-p">${esc(main.text)}</p>` : '<p class="sy-p">Sigue apuntándolo cada mañana y te diré cómo te afecta.</p>'}`,
    });
  }

  // 11) un descubrimiento sobre ti (si lo hay)
  const disc = discoveries(state, w.to).items[0];
  if (disc) {
    const v = (x) => (disc.kind === 'estudio' ? `${Math.round(x)} min` : `${fmt(x, 1)}/5`);
    cards.push({
      kind: 'descubrimiento',
      bg: 'purple',
      html: `<small class="sy-kick">🔍 Descubrimiento</small><p class="sy-big">Los días que <b>${esc(disc.yes)}</b>, ${disc.kind === 'estudio' ? 'estudias' : 'tu ánimo es'} <b>${v(disc.a)}</b>.</p><p class="sy-p">Cuando ${esc(disc.no)}: ${v(disc.b)}</p>`,
    });
  }

  // 12) cierre con un consejo para la semana
  cards.push({
    kind: 'cierre',
    bg: 'night',
    html: `<small class="sy-kick">🎯 Para esta semana</small><p class="sy-big">${statOf(w.tip.stat.key).icon} ${esc(w.tip.text)}</p><button class="btn primary big sy-go" data-ok>¡A por la semana!</button>`,
  });
  return { cards, w };
}

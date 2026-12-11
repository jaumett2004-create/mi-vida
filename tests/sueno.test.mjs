import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../src/state/store.js';
import { sleepInsights, sleepTip } from '../src/state/sleep.js';
import { applyStatNames } from '../src/state/statmap.js';
import { defaultAreas } from '../src/state/wheel.js';
import { STATS } from '../src/state/stats.js';
import { addDays } from '../src/state/dates.js';

const NOW = '2026-12-04';

function withSleep(pattern) {
  const s = defaultState();
  const d1 = s.challenges.find((c) => c.type === 'diario');
  pattern.forEach(([h, study], i) => {
    const d = addDays(NOW, -(i + 1));
    s.log[d] = { sleep: h, mood: null, water: 0, spend: null, weight: null };
    if (study) s.atpl.sessions.push({ id: 'x' + i, date: d, minutes: study, subjectId: null });
    if (h >= 7 && d1) s.completions.push({ id: 'c' + i, challengeId: d1.id, date: d });
  });
  return s;
}

test('sueño: pocos días → aún no saca conclusiones', () => {
  const s = withSleep([[7, 0], [6, 0]]);
  const r = sleepInsights(s, NOW);
  assert.equal(r.ready, false);
  assert.match(sleepTip(s, NOW, 7), /4 días más/);
});

test('sueño: dormir más se relaciona con más foco y hábitos', () => {
  const s = withSleep([[8, 120], [5.5, 20], [7.5, 90], [6, 10], [8, 100], [5, 0], [7, 110]]);
  const r = sleepInsights(s, NOW);
  assert.equal(r.ready, true);
  assert.equal(r.th, 7);
  assert.ok(r.good.focus > r.bad.focus);
  assert.ok(r.lines.some((l) => l.icon === '🎯' && l.kind === 'up'));
  assert.ok(r.lines.some((l) => l.icon === '✅' && l.kind === 'up'));
  assert.match(sleepTip(s, NOW, 5), /^Hoy vas corto/);
});

test('estudio / trabajo / las dos: nombre de la stat y del área de la rueda', () => {
  const s = defaultState();
  applyStatNames(s);
  assert.equal(STATS.find((x) => x.key === 'intelecto').name, 'Estudio');
  s.settings.focusArea = 'trabajo';
  applyStatNames(s);
  assert.equal(STATS.find((x) => x.key === 'intelecto').name, 'Trabajo');
  assert.equal(defaultAreas(s).find((a) => a.key === 'estudio').name, 'Trabajo');
  s.settings.focusArea = 'ambos';
  s.atpl.courses.push({ template: 'atpl' });
  applyStatNames(s);
  assert.equal(STATS.find((x) => x.key === 'intelecto').name, 'Foco');
  s.settings.statNames = { intelecto: 'Oposición' };
  applyStatNames(s);
  assert.equal(STATS.find((x) => x.key === 'intelecto').name, 'Oposición');
  s.settings = { ...s.settings, focusArea: 'estudio', statNames: {} };
  applyStatNames(s);
});

test('horario base: fin de semana distinto, franjas fijas y horas libres', async () => {
  const P = await import('../src/state/planner.js');
  const s = defaultState('2026-12-04');
  s.events = [];
  s.settings.day = { start: '07:00', end: '23:00', lunch: '14:00', lunchMin: 60, dinner: '21:00', dinnerMin: 30, blocked: [{ label: 'Trabajo', from: '09:00', to: '13:00', days: [1, 2, 3, 4, 5] }], weekend: { on: true, start: '10:00', end: '23:00' } };
  const cfg = P.dayCfg(s);
  // lunes: 16 h despierto − 1 h comida − 0,5 h cena − 4 h trabajo = 10,5 h
  assert.equal(P.baseFreeMin(cfg, 1), 630);
  // sábado: 13 h despierto − 1,5 h comidas = 11,5 h
  assert.equal(P.baseFreeMin(cfg, 6), 690);
  const sat = P.freeSlots(s, '2026-12-05');
  assert.equal(sat[0].from, 600, 'el sábado empieza a las 10:00');
  const mon = P.freeSlots(s, '2026-12-07');
  assert.ok(!mon.some((x) => x.from < 13 * 60 && x.to > 9 * 60), 'nada dentro del trabajo');
});

// ---------- Apartado Sueño ----------
import * as SP from '../src/state/sleepplus.js';

test('horas entre acostarte y levantarte, cruzando la medianoche', () => {
  assert.equal(SP.hoursBetween('23:30', '07:15'), 7.75);
  assert.equal(SP.hoursBetween('01:00', '08:00'), 7);
  assert.equal(SP.fromNightMin(SP.nightMin('23:40')), '23:40');
  assert.ok(SP.nightMin('23:00') < SP.nightMin('01:00'));
});

test('estadísticas: deuda, regularidad y plan para esta noche', () => {
  const log = {};
  const days = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
  days.forEach((d, i) => (log[d] = { sleep: i % 2 ? 6 : 8, bed: '23:30', wake: i % 2 ? '05:30' : '07:30', sq: i % 2 ? 2 : 4, sf: i % 2 ? ['cafe'] : [] }));
  const st = { log, settings: {} };
  const s = SP.sleepStats(st, '2026-12-11');
  assert.equal(s.goal, 8);
  assert.equal(s.n7, 7);
  assert.equal(s.debt, 6); // 3 noches de 6 h → 2 h cada una
  assert.ok(s.regularity >= 0 && s.regularity <= 100);
  const p = SP.tonightPlan(st, '2026-12-11');
  // entre semana se levanta a las 7:30 o 5:30 → mediana; acostarse = levantarse − 8 h − 15 min
  assert.equal(p.bed, SP.fromNightMin(SP.nightMin(p.wake) - 8 * 60 - 15));
  assert.equal(p.steps[0].time, SP.fromNightMin(SP.nightMin(p.bed) - 8 * 60));
  const fx = SP.factorEffects(st, '2026-12-11');
  assert.ok(fx.ready);
  const cafe = fx.list.find((f) => f.key === 'cafe');
  assert.equal(cafe.dh, -2);
  assert.equal(cafe.dq, -2);
});

test('puntuación de la noche', () => {
  assert.equal(SP.nightScore({ h: 8, q: 5 }, 8), 100);
  assert.equal(SP.nightScore({ h: 0 }, 8), null);
  assert.ok(SP.nightScore({ h: 5, q: 2 }, 8) < 60);
});

test('aviso «deja el móvil»: 60 min antes de la hora de acostarse, a la fecha correcta', () => {
  const st = { log: {}, settings: {} }; // sin datos: se levanta a las 7:30 y quiere dormir 8 h → cama 23:15
  const r = SP.bedtimeReminders(st, '2026-12-11', { days: 2, lead: 60 });
  assert.equal(r.length, 2);
  assert.equal(r[0].at, '2026-12-11T22:15');
  assert.match(r[0].title, /En 60 min/);
  assert.match(r[0].body, /23:15/);
  // si quiere levantarse a las 6:00 y dormir 8 h → cama 21:45 → aviso 20:45; si se acuesta después de medianoche, el aviso va al día siguiente
  const late = { log: {}, settings: { sleepWake: '09:00', score: { goals: { suenoH: 8 } } } };
  const r2 = SP.bedtimeReminders(late, '2026-12-11', { days: 1, lead: 30 });
  assert.equal(r2[0].at, '2026-12-12T00:15'); // cama 00:45, aviso 00:15 (ya es el día 12)
  // las que ya pasaron no se mandan
  assert.equal(SP.bedtimeReminders(st, '2026-12-11', { days: 2, lead: 60, now: '2026-12-11T23:00' }).length, 1);
});

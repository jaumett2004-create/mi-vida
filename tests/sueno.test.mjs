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

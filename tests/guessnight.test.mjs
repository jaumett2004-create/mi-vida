import test from 'node:test';
import assert from 'node:assert/strict';
import { guessNight } from '../src/state/sleepplus.js';

test('sin noches apuntadas, propone las horas de tu plan', () => {
  assert.deepEqual(guessNight({ settings: { sleepWake: '07:15' }, log: {} }, '2026-12-22'), { bed: '23:00', wake: '07:15' });
});

test('con noches apuntadas, propone tus horas de siempre, de 5 en 5 minutos', () => {
  const log = {};
  for (const d of [18, 19, 20, 21]) log[`2026-12-${d}`] = { sleep: 7.5, bed: '00:12', wake: '07:43' };
  assert.deepEqual(guessNight({ settings: {}, log }, '2026-12-22'), { bed: '00:10', wake: '07:45' });
});

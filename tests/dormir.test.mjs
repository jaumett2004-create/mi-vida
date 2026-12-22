import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sleepingSince, sleptTimes } from '../src/state/sleepplus.js';

const at = (s) => new Date(s).getTime();
const st = (s) => ({ settings: { sleepStart: s ? at(s) : null } });

test('«Empezar a dormir»: por la mañana da tus horas reales', () => {
  assert.deepEqual(sleptTimes(st('2026-12-22T23:42'), '2026-12-23', at('2026-12-23T07:58')), { bed: '23:42', wake: '07:58' });
  assert.deepEqual(sleptTimes(st('2026-12-23T01:10'), '2026-12-23', at('2026-12-23T08:00')), { bed: '01:10', wake: '08:00' });
});
test('recién acostado, o la misma tarde, no cuenta como la noche de hoy', () => {
  assert.equal(sleptTimes(st('2026-12-23T01:10'), '2026-12-23', at('2026-12-23T01:20')), null);
  assert.equal(sleptTimes(st('2026-12-22T22:30'), '2026-12-22', at('2026-12-22T23:30')), null);
});
test('si se te olvidó tocar al despertar, a las 18 h se descarta', () => {
  assert.equal(sleepingSince(st('2026-12-22T23:00'), at('2026-12-23T18:00')), null);
  assert.equal(sleepingSince(st(null), at('2026-12-23T18:00')), null);
});

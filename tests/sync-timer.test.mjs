import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keepLocalTimer } from '../src/state/sync.js';
import { startTimer, stopTimer } from '../src/state/atpl.js';

const base = () => ({ atpl: { sessions: [], timer: null }, settings: {} });
let n = 0;
const uid = () => `s${++n}`;

test('traer la nube no borra un pomodoro en marcha aquí', () => {
  const here = base();
  startTimer(here, 'met', 'libre', 1000);
  const cloud = base(); // el iPad guardó algo sin reloj
  const { state, kept } = keepLocalTimer(here, cloud);
  assert.equal(kept, true);
  assert.equal(state.atpl.timer.t0, 1000);
  const s = stopTimer(state, uid, 1000 + 53 * 60000, '2026-12-08');
  assert.equal(s.minutes, 53);
});

test('si lo paraste en el otro aparato, no vuelve a la vida', () => {
  const here = base();
  startTimer(here, 'met', 'libre', 1000);
  const cloud = structuredClone(here);
  stopTimer(cloud, uid, 1000 + 30 * 60000, '2026-12-08');
  const { state, kept } = keepLocalTimer(here, cloud);
  assert.equal(kept, false);
  assert.equal(state.atpl.timer, null);
});

test('un reloj empezado después en el otro aparato gana', () => {
  const here = base();
  startTimer(here, 'met', 'libre', 1000);
  const cloud = base();
  startTimer(cloud, 'nav', 'pomodoro', 5000);
  assert.equal(keepLocalTimer(here, cloud).state.atpl.timer.subjectId, 'nav');
});

test('sin reloj aquí, se trae lo de la nube tal cual', () => {
  const cloud = base();
  assert.equal(keepLocalTimer(base(), cloud).state, cloud);
});

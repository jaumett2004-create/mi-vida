import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, normalize } from '../src/state/store.js';
test('respirar: se guarda el registro', () => {
  const s = normalize(defaultState());
  s.breaths = { '2026-12-09': 1 };
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(s))).breaths, s.breaths);
});

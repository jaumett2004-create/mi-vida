import test from 'node:test';
import assert from 'node:assert/strict';
import { split100 } from '../src/state/dayscore.js';

const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
test('el reparto siempre suma 100', () => {
  assert.deepEqual(split100({ a: 40, b: 25, c: 20, d: 15 }, ['a', 'b', 'c', 'd']), { a: 40, b: 25, c: 20, d: 15 });
  for (const w of [{ a: 1, b: 1, c: 1 }, { a: 40, b: 40, c: 26, d: 20 }, { a: 0, b: 0 }, { a: 7 }]) assert.equal(sum(split100(w, Object.keys(w))), 100);
});

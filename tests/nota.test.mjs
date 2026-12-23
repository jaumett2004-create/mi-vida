import test from 'node:test';
import assert from 'node:assert/strict';
import { dur, shares } from '../src/ui/halo/scoresheet.js';

test('las horas se leen como horas, no como decimales', () => {
  assert.equal(dur(8.25 * 60), '8 h 15 min');
  assert.equal(dur(300), '5 h');
  assert.equal(dur(45), '45 min');
  assert.equal(dur(0), '0 min');
});

test('dos partes con el mismo peso cuentan lo mismo, aunque no sumen 100', () => {
  assert.deepEqual(shares({ habitos: 30, foco: 30, entreno: 20, sueno: 15 }), { habitos: 32, foco: 32, entreno: 21, sueno: 16 });
  assert.equal(shares({ habitos: 0, foco: 0, entreno: 0, sueno: 0 }), null);
});

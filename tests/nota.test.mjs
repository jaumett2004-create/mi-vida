import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../src/state/store.js';
import { noteOfDay, scoreCfg, split100 } from '../src/state/dayscore.js';
import { dur } from '../src/ui/halo/scoresheet.js';

test('las horas se leen como horas, no como decimales', () => {
  assert.equal(dur(8.25 * 60), '8 h 15 min');
  assert.equal(dur(300), '5 h');
  assert.equal(dur(45), '45 min');
  assert.equal(dur(0), '0 min');
});

test('dos partes con el mismo peso cuentan lo mismo, aunque no sumen 100', () => {
  const w = split100({ habitos: 30, foco: 30, entreno: 20, sueno: 15 }, ['habitos', 'foco', 'entreno', 'sueno']);
  assert.ok(Math.abs(w.habitos - w.foco) <= 1); // con números enteros, a uno le puede tocar el punto que sobra
  assert.equal(Object.values(w).reduce((a, b) => a + b, 0), 100);
});

test('los apartados apagados no cuentan y sus puntos se reparten', () => {
  const s = defaultState('2026-12-01');
  const day = '2026-12-04';
  s.log[day] = { sleep: 8 };
  assert.equal(noteOfDay(s, day).score, 15);
  s.settings.modules = { ...s.settings.modules, estudios: false };
  assert.equal(noteOfDay(s, day).score, 20); // 15 de 75
  s.settings.modules = { ...s.settings.modules, entreno: false, sueno: false };
  const nd = noteOfDay(s, day);
  assert.equal(nd.parts.habitos.max, 100);
  assert.equal(nd.parts.foco.max + nd.parts.entreno.max + nd.parts.sueno.max, 0);
  assert.equal(scoreCfg(s).weights.foco, 25); // el peso guardado no se toca
  s.settings.score = { weights: { habitos: 0, foco: 50, entreno: 30, sueno: 20 } };
  assert.equal(noteOfDay(s, day).parts.habitos.max, 100);
});

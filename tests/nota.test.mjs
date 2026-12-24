import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../src/state/store.js';
import { noteOfDay, scoreCfg, split100, wholePoints } from '../src/state/dayscore.js';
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

test('las barritas de Hoy suman justo la nota y ninguna pasa de su tope', () => {
  const s = defaultState('2026-12-01');
  const day = '2026-12-04';
  const keys = ['habitos', 'sueno', 'foco', 'entreno'];
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  for (let i = 0; i < 400; i++) {
    s.settings.score = { weights: { habitos: (i * 7) % 50, foco: (i * 13) % 45, entreno: (i * 5) % 30, sueno: 3 + (i % 20) } };
    s.log[day] = { sleep: (i % 18) / 2 };
    s.atpl.sessions = [{ id: 'a', date: day, minutes: (i * 11) % 150 }];
    s.workouts = i % 3 ? [{ id: 'b', date: day, minutes: (i * 17) % 60 }] : [];
    const nd = noteOfDay(s, day);
    const { pts, max } = wholePoints(nd, keys);
    assert.equal(sum(pts), nd.score);
    assert.equal(sum(max), 100);
    for (const k of keys) assert.ok(pts[k] <= max[k] && pts[k] >= 0 && Math.abs(pts[k] - nd.parts[k].pts) < 1.5, k);
    // sin hacer nada en algo, 0 puntos (salvo que todo lo demás esté ya en su tope y falte uno por redondeo)
    const full = keys.every((k) => !nd.parts[k].pts || pts[k] === max[k]);
    for (const k of keys) if (!nd.parts[k].pts && !full) assert.equal(pts[k], 0, k);
  }
});

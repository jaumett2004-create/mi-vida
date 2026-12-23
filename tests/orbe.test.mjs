import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFeel } from '../src/ui/halo/orbfeel.js';

const run = (f, s) => {
  for (let i = 0; i < s * 60; i++) f.step(1 / 60);
};
test('un toque lo hunde y vuelve solo a su sitio', () => {
  const f = makeFeel();
  f.down(0.5, 0.2);
  run(f, 0.08);
  assert.ok(f.z < 1 && f.press > 0.5 && f.x < 0);
  assert.equal(f.up(), 0);
  run(f, 3);
  assert.ok(Math.abs(f.z - 1) < 0.002 && Math.abs(f.x) < 0.002 && !f.active());
});
test('mantenerlo quieto lo carga; tirar de él, no', () => {
  const f = makeFeel();
  f.down(0, 0);
  run(f, 1.6);
  assert.equal(f.charge, 1);
  assert.equal(f.up(), 1);
  run(f, 4);
  assert.ok(!f.active());
  f.down(0, 0);
  f.move(0.8, 0);
  run(f, 1.6);
  assert.equal(f.up(), 0);
});
test('por mucho que se maltrate, no se sale de su sitio', () => {
  const f = makeFeel();
  for (let i = 0; i < 300; i++) {
    f.down(Math.sin(i * 7), Math.cos(i * 3));
    f.move(Math.cos(i) * 5, Math.sin(i) * 5);
    f.step(0.1);
    f.up();
    assert.ok(Math.abs(f.x) <= 0.3 && f.z >= 0.8 && f.z <= 1.15 && f.matrix().every(Number.isFinite));
  }
});
test('tocar justo el centro no deshace la bola', () => {
  const f = makeFeel();
  f.down(0, 0);
  f.move(0.9, 0.3);
  run(f, 0.3);
  const [a, b, c, d] = f.matrix();
  assert.ok(a * d - b * c > 0.6);
});

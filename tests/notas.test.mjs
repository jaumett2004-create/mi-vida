import test from 'node:test';
import assert from 'node:assert/strict';
import { listItems, toggleLine } from '../src/ui/views/notas.js';

test('una nota con líneas se lee como lista sin cambiar su texto', () => {
  assert.deepEqual(listItems('Pan\n\n- Leche\n✓ Huevos'), [{ i: 0, done: false, t: 'Pan' }, { i: 2, done: false, t: 'Leche' }, { i: 3, done: true, t: 'Huevos' }]);
  assert.equal(listItems('-5 grados')[0].t, '-5 grados');
});
test('marcar y desmarcar solo toca esa línea', () => {
  const a = 'Pan\n\nLeche';
  const b = toggleLine(a, 2);
  assert.equal(b, 'Pan\n\n✓ Leche');
  assert.equal(toggleLine(b, 2), a);
});

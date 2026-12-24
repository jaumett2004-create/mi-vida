import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeStates, merge3, merge2 } from '../src/state/merge.js';

// Cómo estaban los dos aparatos ayer por la noche (la última vez que coincidían)
const ayer = () => ({
  completions: [{ id: 'c1', title: 'Leer', date: '2026-12-09' }],
  log: { '2026-12-09': { sleep: 7, mood: 4 } },
  money: { expenses: [{ id: 'g1', amount: 12, note: 'Cine' }] },
  atpl: { sessions: [{ id: 's1', t0: 100, minutes: 40 }], timer: null },
  settings: { sound: true, name: 'J' },
});

test('lo que le pasó a un usuario: iPhone por la mañana + pomodoro en el iPad → no se pierde nada', () => {
  const base = ayer();
  const iphone = ayer();
  iphone.log['2026-12-10'] = { sleep: 7.5, mood: 4 };
  iphone.completions.push({ id: 'c2', title: 'Agua', date: '2026-12-10' }, { id: 'c3', title: 'Estirar', date: '2026-12-10' });
  iphone.money.expenses.push({ id: 'g2', amount: 4.5, note: 'Café' });
  const ipad = ayer();
  ipad.atpl.timer = { t0: 5000, mode: 'libre', subjectId: 'met' };
  // el iPad guardó después, así que «prefer» sería la nube: aun así no se pierde nada del iPhone
  const m = mergeStates(base, iphone, ipad, 'remote');
  assert.deepEqual(m.log['2026-12-10'], { sleep: 7.5, mood: 4 });
  assert.deepEqual(m.completions.map((c) => c.id).sort(), ['c1', 'c2', 'c3']);
  assert.deepEqual(m.money.expenses.map((g) => g.id).sort(), ['g1', 'g2']);
  assert.equal(m.atpl.timer.t0, 5000, 'el pomodoro del iPad sigue en marcha');
});

test('un borrado en un aparato se respeta (no resucita)', () => {
  const base = ayer();
  const a = ayer();
  a.money.expenses = []; // borré el gasto en el iPhone
  const b = ayer();
  b.log['2026-12-10'] = { sleep: 8 }; // y en el iPad apunté el sueño
  const m = mergeStates(base, a, b, 'remote');
  assert.equal(m.money.expenses.length, 0);
  assert.equal(m.log['2026-12-10'].sleep, 8);
});

test('borrado en uno y editado en otro: gana la edición (mejor de más que de menos)', () => {
  const base = ayer();
  const a = ayer();
  a.money.expenses = [];
  const b = ayer();
  b.money.expenses[0].amount = 15;
  const m = mergeStates(base, a, b, 'local');
  assert.equal(m.money.expenses[0].amount, 15);
});

test('el mismo día, campos distintos en cada aparato: se juntan', () => {
  const base = ayer();
  const a = ayer();
  a.log['2026-12-09'].water = 6;
  const b = ayer();
  b.log['2026-12-09'].weight = 77.5;
  const m = mergeStates(base, a, b, 'local');
  assert.deepEqual(m.log['2026-12-09'], { sleep: 7, mood: 4, water: 6, weight: 77.5 });
});

test('el mismo campo cambiado en los dos: gana el cambio más reciente', () => {
  const base = ayer();
  const a = ayer();
  a.settings.name = 'Aquí';
  const b = ayer();
  b.settings.name = 'Allí';
  assert.equal(mergeStates(base, a, b, 'local').settings.name, 'Aquí');
  assert.equal(mergeStates(base, a, b, 'remote').settings.name, 'Allí');
});

test('pomodoro parado en el otro aparato no vuelve a la vida', () => {
  const base = ayer();
  base.atpl.timer = { t0: 900, mode: 'libre' };
  const aqui = structuredClone(base);
  aqui.log['2026-12-10'] = { sleep: 6 };
  const alli = structuredClone(base);
  alli.atpl.timer = null;
  alli.atpl.sessions.push({ id: 's2', t0: 900, minutes: 50 });
  const m = mergeStates(base, aqui, alli, 'local');
  assert.equal(m.atpl.timer, null);
  assert.equal(m.atpl.sessions.length, 2);
  assert.equal(m.log['2026-12-10'].sleep, 6);
});

test('sin base (primera vez con la versión nueva): se junta sin borrar nada', () => {
  const a = ayer();
  a.completions.push({ id: 'c9', title: 'Nuevo aquí' });
  const b = ayer();
  b.completions = [];
  b.money.expenses.push({ id: 'g9', amount: 1 });
  const m = mergeStates(undefined, a, b, 'remote');
  assert.deepEqual(m.completions.map((c) => c.id).sort(), ['c1', 'c9']);
  assert.deepEqual(m.money.expenses.map((g) => g.id).sort(), ['g1', 'g9']);
});

test('listas sencillas: se añade lo añadido y se quita lo quitado', () => {
  assert.deepEqual(merge3(['a', 'b'], ['a', 'b', 'c'], ['b']).sort(), ['b', 'c']);
  assert.deepEqual(merge2(['a'], ['b']).sort(), ['a', 'b']);
});

test('juntar con datos de verdad no rompe nada', async () => {
  const { defaultState, normalize } = await import('../src/state/store.js');
  const base = normalize(defaultState('2026-11-10'));
  const a = structuredClone(base);
  const b = structuredClone(base);
  a.log['2026-12-10'] = { sleep: 7 };
  b.money.expenses.push({ id: 'x1', amount: 3, date: '2026-12-10' });
  const m = normalize(mergeStates(base, a, b, 'local'));
  assert.equal(m.log['2026-12-10'].sleep, 7);
  assert.equal(m.money.expenses.length, 1);
  assert.deepEqual(Object.keys(m).sort(), Object.keys(base).sort());
});

test('el límite del mes puesto en un aparato no se pierde al juntar', () => {
  const base = { money: { budgets: {}, expenses: [] } };
  const here = { money: { budgets: {}, expenses: [], limit: 400 } };
  const there = { money: { budgets: {}, expenses: [{ id: 'g1', amount: 5 }] } };
  for (const m of [merge3(base, here, there), merge3(base, there, here)]) {
    assert.equal(m.money.limit, 400);
    assert.equal(m.money.expenses.length, 1);
  }
});

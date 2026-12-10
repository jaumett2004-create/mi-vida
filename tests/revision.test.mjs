// Revisión general (10 dic 2026): arreglos para no perder datos.
import test from 'node:test';
import assert from 'node:assert/strict';

// memoria falsa del navegador
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  key: (i) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size;
  },
};

const { defaultState, load } = await import('../src/state/store.js');
const { hasData } = await import('../src/state/sync.js');
const { dayOfYear } = await import('../src/state/dates.js');

test('un aparato con solo gastos, eventos o tarjetas NO cuenta como vacío', () => {
  assert.equal(hasData(defaultState('2026-12-10')), false, 'recién instalada: vacía');
  const conGasto = defaultState('2026-12-10');
  conGasto.money.expenses.push({ id: 'g1', amount: 12, date: '2026-12-10' });
  assert.equal(hasData(conGasto), true, 'un gasto ya son datos');
  const conEvento = defaultState('2026-12-10');
  conEvento.events.push({ id: 'e1', title: 'Dentista', date: '2026-12-11' });
  assert.equal(hasData(conEvento), true, 'un evento ya son datos');
  const conTarjeta = defaultState('2026-12-10');
  conTarjeta.cards.push({ id: 'c1', front: 'a', back: 'b' });
  assert.equal(hasData(conTarjeta), true, 'una tarjeta ya son datos');
});

test('si la memoria está estropeada, el texto original se aparta (no se pierde)', () => {
  mem.clear();
  mem.set('mi-vida', '{esto no es json');
  const s = load();
  assert.ok(s && s.settings, 'la app arranca igual');
  const apartado = [...mem.keys()].find((k) => k.startsWith('mi-vida-estropeado-'));
  assert.ok(apartado, 'se guarda una copia del texto estropeado');
  assert.equal(mem.get(apartado), '{esto no es json');
});

test('día del año: igual en invierno y en verano (sin desfase por el cambio de hora)', () => {
  assert.equal(dayOfYear('2026-01-01'), 1);
  assert.equal(dayOfYear('2026-03-31'), 90);
  assert.equal(dayOfYear('2026-07-01'), 182);
  assert.equal(dayOfYear('2026-12-31'), 365);
});

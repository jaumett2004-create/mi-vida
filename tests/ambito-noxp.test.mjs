import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventGivesXp, lastGrapheme, typeOf } from '../src/state/agenda.js';

test('un ámbito con «Nada» no sube stats; los demás sí', () => {
  const st = { typeEdits: { personal: { noXp: true } }, eventTypes: [{ key: 'tyF', name: 'Fútbol', color: '#fff', stat: 'fisico', noXp: true }, { key: 'tyT', name: 'Trabajo', color: '#fff', stat: 'dinero' }] };
  assert.equal(eventGivesXp({ type: 'tyF' }, st), false);
  assert.equal(eventGivesXp({ type: 'personal' }, st), false);
  assert.equal(eventGivesXp({ type: 'tyT' }, st), true);
  assert.equal(eventGivesXp({ type: 'tyT', noXp: true }, st), false);
  assert.equal(eventGivesXp({ type: 'estudio' }, st), true);
  assert.equal(typeOf('estudio', st).noXp, false);
});

test('al escribir un emoji nuevo en el hueco, gana el último', () => {
  assert.equal(lastGrapheme('👨‍👩‍👧⚽'), '⚽');
  assert.equal(lastGrapheme('⚽'), '⚽');
  assert.equal(lastGrapheme(''), '');
});

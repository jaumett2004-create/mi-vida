import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastGrapheme, typeOf } from '../src/state/agenda.js';

test('los ámbitos antiguos mantienen su nombre y color', () => {
  const st = { typeEdits: { personal: { noXp: true } }, eventTypes: [{ key: 'tyF', name: 'Fútbol', color: '#fff', stat: 'fisico', noXp: true }, { key: 'tyT', name: 'Trabajo', color: '#fff', stat: 'dinero' }] };
  assert.equal(typeOf('tyF', st).name, 'Fútbol');
  assert.equal(typeOf('tyF', st).color, '#fff');
});

test('al escribir un emoji nuevo en el hueco, gana el último', () => {
  assert.equal(lastGrapheme('👨‍👩‍👧⚽'), '⚽');
  assert.equal(lastGrapheme('⚽'), '⚽');
  assert.equal(lastGrapheme(''), '');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastGrapheme } from '../src/state/agenda.js';

test('al escribir un emoji nuevo en el hueco, gana el último', () => {
  assert.equal(lastGrapheme('👨‍👩‍👧⚽'), '⚽');
  assert.equal(lastGrapheme('⚽'), '⚽');
  assert.equal(lastGrapheme(''), '');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { isOldHome, HOME } from '../src/config.js';

test('el aviso de mudanza es solo para la dirección vieja', () => {
  assert.ok(isOldHome('jaumett2004-create.github.io'));
  assert.equal(isOldHome('usadatum.pages.dev'), false);
  assert.equal(isOldHome(new URL(HOME).hostname), false);
});

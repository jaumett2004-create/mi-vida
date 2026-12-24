import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../src/state/store.js';
import { noteTip } from '../src/ui/tour.js';

test('el tutorial explica la nota solo con lo que usa cada persona', () => {
  const s = defaultState('2026-12-01');
  s.settings.modules = { ...s.settings.modules, sueno: true, estudios: true, entreno: true };
  assert.equal(noteTip(s), 'De 0 a 100. Sube al marcar hábitos, dormir bien, estudiar y entrenar.');
  s.settings.modules = { ...s.settings.modules, estudios: false, entreno: false };
  assert.equal(noteTip(s), 'De 0 a 100. Sube al marcar hábitos y dormir bien.');
  s.settings.modules = { ...s.settings.modules, sueno: false };
  assert.equal(noteTip(s), 'De 0 a 100. Sube al marcar hábitos.');
});

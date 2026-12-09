import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RANKS, rankOf, nextRank } from '../src/state/stats.js';
import { defaultState, normalize } from '../src/state/store.js';
import * as G from '../src/state/game.js';

test('escalera: peldaños en orden, cada uno con rareza', () => {
  for (let i = 1; i < RANKS.length; i++) assert.ok(RANKS[i].min > RANKS[i - 1].min);
  assert.ok(RANKS.every((r) => r.rarity && r.color));
  assert.equal(rankOf(30).name, 'Bronce I');
  assert.equal(rankOf(65).name, 'Plata III');
  assert.deepEqual([nextRank(65).rank.name, nextRank(65).missing], ['Oro I', 5]);
  assert.equal(nextRank(99), null);
});

test('respirar: la primera vez del día da XP de Mental y se guarda', () => {
  const s = normalize(defaultState());
  const before = G.derive(s, '2026-12-09').values.mente;
  s.breaths = { '2026-12-09': 1 };
  const after = G.derive(normalize(JSON.parse(JSON.stringify(s))), '2026-12-09').values.mente;
  assert.ok(after > before, `${before} → ${after}`);
});

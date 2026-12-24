import test from 'node:test';
import assert from 'node:assert/strict';
import { orbPath, pickWay, WAYS } from '../src/ui/halo/orbpath.js';

const hoy = { x: 80, y: 800, d: 50 }, top = { x: 196, y: 230, d: 210 };
for (const way of WAYS)
  test(`camino «${way}»: sale de la barra, pasa por Hoy, llega arriba y no da saltos`, () => {
    for (const bx of [80, 138, 310]) {
      const bar = { x: bx, y: 800, d: 50 };
      const p = orbPath(bar, hoy, top, way, 393);
      const near = (a, b, e = 1) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) <= e, `${way} ${bx} ${JSON.stringify(a)}`);
      near(p.at(0), bar);
      near(p.at(1), top);
      assert.ok(Math.abs(p.at(1).d - 210) < 0.01);
      near(p.at(p.turn), hoy, 6);
      let q = p.at(0);
      for (let i = 1; i <= 100; i++) {
        const n = p.at(i / 100);
        assert.ok(Math.hypot(n.x - q.x, n.y - q.y) < 32, `salto en ${way} ${i}`);
        assert.ok(n.x - n.d / 2 > 0 && n.x + n.d / 2 < 393, `se sale en ${way} ${i}`);
        q = n;
      }
    }
  });
test('nunca repite la misma forma dos veces seguidas', () => {
  let a = pickWay();
  const seen = new Set([a]);
  for (let i = 0; i < 200; i++) {
    const b = pickWay();
    assert.ok(WAYS.includes(b) && b !== a);
    seen.add((a = b));
  }
  assert.equal(seen.size, WAYS.length);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/metar.json.js';
import { isOldHome, HOME } from '../src/config.js';

test('el aviso de mudanza es solo para la dirección vieja', () => {
  assert.ok(isOldHome('jaumett2004-create.github.io'));
  assert.equal(isOldHome('usadatum.pages.dev'), false);
  assert.equal(isOldHome(new URL(HOME).hostname), false);
});

test('/metar.json en Cloudflare: da el tiempo y, si el servicio falla, un error que no se guarda', async () => {
  const real = globalThis.fetch;
  const ctx = { request: new Request('https://konsta-app.pages.dev/metar.json'), waitUntil() {} };
  try {
    globalThis.fetch = async (u) => Response.json(String(u).includes('/metar?') ? [{ icaoId: 'LEMD', rawOb: 'LEMD 231200Z 00000KT', name: 'Madrid, ES' }] : [{ icaoId: 'LEMD', rawTAF: 'TAF LEMD' }]);
    const r = await onRequestGet(ctx);
    assert.equal(r.status, 200);
    assert.deepEqual((await r.json()).stations.LEMD, { metar: 'LEMD 231200Z 00000KT', name: 'Madrid', taf: 'TAF LEMD' });
    globalThis.fetch = async () => new Response('', { status: 500 });
    const bad = await onRequestGet(ctx);
    assert.equal(bad.status, 502);
    assert.equal(bad.headers.get('Cache-Control'), 'no-store');
  } finally {
    globalThis.fetch = real;
  }
});

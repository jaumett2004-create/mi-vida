import test from 'node:test';
import assert from 'node:assert/strict';
import { browserKind, STEPS } from '../src/ui/welcome.js';

const IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';

test('cada navegador enseña sus dibujos', () => {
  assert.equal(browserKind(`${IP}Version/26.1 Mobile/15E148 Safari/604.1`, true, false), 'safari26');
  assert.equal(browserKind(`${IP}Version/18.6 Mobile/15E148 Safari/604.1`, true, false), 'safari');
  assert.equal(browserKind(`${IP}CriOS/130.0 Mobile/15E148 Safari/604.1`, true, false), 'chrome');
  assert.equal(browserKind(`${IP}Mobile/15E148 Instagram 300.0`, true, true), 'otra');
  assert.equal(browserKind('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15', true, false), 'ipad');
  assert.equal(browserKind('Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/130.0 Mobile Safari/537.36', false, false), 'android');
});

test('en el ordenador no se enseña y ningún navegador se queda sin pasos', () => {
  assert.equal(browserKind('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36', false, false), '');
  for (const k of ['safari26', 'safari', 'ipad', 'chrome', 'otra', 'android']) assert.ok(STEPS[k].length, k);
});

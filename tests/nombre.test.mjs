import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));

test('Konsta: «Moke» solo sale como nombre anterior', () => {
  const files = ['index.html', 'vite.config.js', ...walk('src'), ...walk('public'), ...walk('supabase')].filter((f) => /\.(js|ts|html|css|webmanifest)$/.test(f));
  for (const f of files) {
    const t = readFileSync(f, 'utf8').replace(/antes( se llamaba)? Moke y|Datum y Moke/g, '');
    assert.doesNotMatch(t, /\bmoke\b/i, f);
  }
});

test('Konsta: todos los iconos que se nombran existen', () => {
  const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
  assert.equal(m.name, 'Konsta');
  for (const f of ['index.html', 'vite.config.js', 'public/apuntate.html', 'public/terminos.html', 'public/privacidad.html', 'public/manifest.webmanifest'])
    for (const [, i] of readFileSync(f, 'utf8').matchAll(/icons\/([\w-]+\.png)/g)) assert.ok(existsSync(`public/icons/${i}`), `${f}: ${i}`);
});

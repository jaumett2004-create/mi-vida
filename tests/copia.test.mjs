// Copia semanal cifrada: con un Supabase de mentira
import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { BACKUP_KEY, copies, noteDeleted, seal, weeklyBackup } from '../supabase/functions/mi-vida/copia.js';

const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
const pair = await crypto.subtle.generateKey({ ...RSA, modulusLength: 4096, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']);
const PUB = Buffer.from(await crypto.subtle.exportKey('spki', pair.publicKey)).toString('base64');
async function open(b) {
  const raw = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, pair.privateKey, b.slice(8, 520));
  const aes = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return JSON.parse(gunzipSync(Buffer.from(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(520, 532) }, aes, b.slice(532)))));
}
function fake({ n = 450, broken = '', short = false, isPublic = false } = {}) {
  const files = new Map(); // nombre → { b, at }
  let bucket = isPublic ? { name: 'copias', public: true } : null;
  let now = new Date();
  const rows = { mi_vida: Array.from({ length: n }, (_, i) => ({ user_id: i, data: { nota: 'año ñ 🌙' } })), mi_vida_waitlist: [{ id: 1, email: 'ana@ejemplo.com' }] };
  const box = {
    list: async (dir) => ({ data: [...files].filter(([k]) => (dir ? k.startsWith(dir + '/') : !k.includes('/'))).map(([k, f]) => ({ name: k.split('/').pop(), created_at: f.at })) }),
    upload: async (k, b, { upsert }) => (files.has(k) && !upsert ? { error: { message: 'ya existe' } } : (files.set(k, { b, at: now.toISOString() }), { data: {} })),
    download: async (k) => ({ data: { size: files.get(k).b.length - (short ? 1 : 0) } }),
    remove: async (l) => (l.forEach((k) => files.delete(k)), { data: l }),
  };
  return {
    files, get bucket() { return bucket; }, at: (d) => (now = d),
    storage: { from: () => box, listBuckets: async () => ({ data: bucket ? [bucket] : [] }), createBucket: async (name, o) => ((bucket = { name, ...o }), { data: {} }) },
    from: (t) => ({ select: () => ({ order: () => ({ range: async (a, b) => (broken === t ? { error: { message: 'sin permiso' } } : { data: rows[t].slice(a, b + 1) }) }) }) }),
    auth: { admin: { listUsers: async ({ page, perPage }) => ({ data: { users: Array.from({ length: n }, (_, i) => ({ id: i, email: `u${i}@x.es`, encrypted_password: 'no' })).slice((page - 1) * perPage, page * perPage) } }) } },
  };
}
const day = (i) => new Date(Date.UTC(2026, 11, 27 + i, 3));
const run = (sb, d) => (sb.at(d), weeklyBackup(sb, PUB, d));

test('La copia lleva todo, cajón privado, y solo la abre la llave privada', async () => {
  const sb = fake();
  assert.equal((await run(sb, day(0))).made, 'konsta-2026-12-27.kcopia');
  assert.equal(sb.bucket.public, false);
  const d = await open(sb.files.get('konsta-2026-12-27.kcopia').b);
  assert.deepEqual([d.accounts.length, d.mi_vida.length, d.waitlist.length], [450, 450, 1]);
  assert.equal(d.mi_vida[449].data.nota, 'año ñ 🌙');
  assert.ok(!('encrypted_password' in d.accounts[0]));
  assert.ok(!Buffer.from(await seal({ a: 'ana@ejemplo.com' }, PUB)).includes('ana@'));
});

test('Una por semana y se quedan las 4 últimas', async () => {
  const sb = fake({ n: 3 });
  for (let i = 0; i <= 42; i++) await run(sb, day(i));
  assert.deepEqual(await copies(sb), ['konsta-2027-02-07.kcopia', 'konsta-2027-01-31.kcopia', 'konsta-2027-01-24.kcopia', 'konsta-2027-01-17.kcopia']);
});

test('Si la nueva falla, no se borra ninguna vieja', async () => {
  for (const o of [{ broken: 'mi_vida' }, { short: true }, { n: 0 }, { isPublic: true }]) {
    const sb = fake({ n: 3, ...o });
    const old = [0, 1, 2, 3, 4].map((i) => `konsta-2026-11-0${i + 1}.kcopia`);
    old.forEach((k) => sb.files.set(k, { b: new Uint8Array(1), at: day(-50).toISOString() }));
    await assert.rejects(run(sb, day(0)));
    for (const k of old) assert.ok(sb.files.has(k), JSON.stringify(o));
  }
});

test('Cuentas borradas: se apuntan solo con su identificador y se olvidan a los 100 días', async () => {
  const sb = fake({ n: 3 });
  const [a, b] = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
  sb.at(day(0)); await noteDeleted(sb, a, PUB);
  sb.at(day(60)); await noteDeleted(sb, b, PUB);
  await run(sb, day(101));
  assert.ok(!sb.files.has(`borradas/${a}`) && sb.files.has(`borradas/${b}`));
});

test('Sin llave pública no se hace ni se apunta nada', async () => {
  const sb = fake({ n: 3 });
  assert.deepEqual(await weeklyBackup(sb, ''), { off: true });
  await noteDeleted(sb, 'x', '');
  assert.equal(sb.bucket, null);
  if (BACKUP_KEY) assert.match(BACKUP_KEY, /^MII[A-Za-z0-9+/=]{700,}$/);
});

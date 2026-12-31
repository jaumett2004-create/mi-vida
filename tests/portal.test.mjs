// Portal «Mis apps»: normas de Legal (docs/legal/portal.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { portal, portalKey } from '../supabase/functions/mi-vida/portal.js';
import { hashOf } from '../supabase/functions/mi-vida/despacho.js';

/** Una nube de mentira: tablas y cajones en memoria, y apunta todo lo que se toca. */
function cloud(tables, seen = []) {
  const boxes = {};
  const sb = {
    seen, boxes,
    from(t) {
      seen.push(t);
      let rows = tables[t], one = false, patch = null;
      const q = {
        select: () => q, order: () => q,
        range: (a, b) => ((rows = rows.slice(a, b + 1)), q),
        eq: (k, v) => ((rows = rows.filter((r) => r[k] === v)), q),
        is: (k) => ((rows = rows.filter((r) => r[k] == null)), q),
        maybeSingle: () => ((one = true), q),
        update: (p) => ((patch = p), q),
        upsert: (r, { onConflict }) => {
          const keys = onConflict.split(',');
          const old = tables[t].find((x) => keys.every((k) => x[k] === r[k]));
          if (old) Object.assign(old, r); else tables[t].push({ ...r });
          return q;
        },
        then: (ok) => { if (patch) rows.forEach((r) => Object.assign(r, patch)); ok({ data: one ? rows[0] ?? null : rows, error: null }); },
      };
      return q;
    },
    storage: {
      listBuckets: async () => ({ data: Object.keys(boxes).map((id) => ({ id })), error: null }),
      createBucket: async (id, o) => ((boxes[id] = { ...o, files: [] }), { data: {}, error: null }),
      from: (id) => (seen.push(`cajón ${id}`), {
        createSignedUploadUrl: async (p) => (boxes[id].files.push(p), { data: { signedUrl: `https://nube/subir/${p}` }, error: null }),
        createSignedUrls: async (l, s) => ({ data: l.map((path) => (boxes[id]?.files.includes(path) ? { path, signedUrl: `https://nube/ver/${path}?${s}` } : { path, error: 'no' })), error: null }),
        remove: async (l) => ((boxes[id].files = boxes[id].files.filter((f) => !l.includes(f))), { data: [], error: null }),
      }),
    },
  };
  return sb;
}
const KEY = 'pppppppppppppppppppppppp';
const make = async () => { const tables = { mi_vida_portal_key: [{ id: 1, hash: await hashOf(KEY) }], mi_vida_portal: [] }; return [cloud(tables), tables]; };
const go = (sb, action, more) => portal(sb, { key: KEY, action, ...more });

test('Sin la llave buena no se hace nada', async () => {
  const [sb, t] = await make();
  for (const key of [undefined, '', 'corta', 'x'.repeat(24), 24, null, {}])
    for (const action of ['todo', 'guardar', 'quitar', 'subir', 'archivo', 'quitar-archivo'])
      assert.equal((await portal(sb, { key, action, col: 'tasks', id: 'a', datos: { text: 'x' } }))[1], 403);
  assert.deepEqual(new Set(sb.seen), new Set(['mi_vida_portal_key']));
  assert.equal(t.mi_vida_portal.length, 0);
  assert.equal((await portal(cloud({ mi_vida_portal_key: [] }), { key: KEY, action: 'todo' }))[1], 403);
});

test('Guardar, cambiar, leer y quitar (se esconde, no se borra)', async () => {
  const [sb, t] = await make();
  await go(sb, 'guardar', { col: 'tasks', id: 'a1', datos: { id: 'otro', text: 'Uno', done: false } });
  await go(sb, 'guardar', { col: 'tasks', id: 'a1', datos: { text: 'Dos', done: true } });
  await go(sb, 'guardar', { col: 'apps', id: 'a1', datos: { name: 'App' } });
  let [r] = await go(sb, 'todo');
  assert.deepEqual(r.datos.tasks, [{ text: 'Dos', done: true, id: 'a1' }]);
  assert.deepEqual(r.datos.apps, [{ name: 'App', id: 'a1' }]);
  await go(sb, 'quitar', { col: 'tasks', id: 'a1' });
  [r] = await go(sb, 'todo');
  assert.equal(r.datos.tasks.length, 0);
  assert.equal(r.datos.apps.length, 1);
  assert.equal(t.mi_vida_portal.length, 2);
});

test('Con muchas fichas salen todas', async () => {
  const [sb, t] = await make();
  t.mi_vida_portal.push(...Array.from({ length: 1203 }, (_, i) => ({ col: 'money', id: `m${i}`, data: { cents: i } })));
  assert.equal((await go(sb, 'todo'))[0].datos.money.length, 1203);
});

test('No entra lo que no toca: otras listas, ids raros, correos ni fichas enormes', async () => {
  const [sb, t] = await make();
  const bad = [{ col: 'mi_vida_waitlist', id: 'a', datos: {} }, { col: 'tasks', id: '../x', datos: {} }, { col: 'tasks', id: 'a', datos: [] }, { col: 'tasks', id: 'a' },
    { col: 'tasks', id: 'a', datos: { text: 'Escribir a ana@ejemplo.com' } }, { col: 'apps', id: 'a', datos: { notes: 'x'.repeat(17000) } }];
  for (const b of bad) assert.equal((await go(sb, 'guardar', b))[1], 400, JSON.stringify(b).slice(0, 80));
  assert.equal(t.mi_vida_portal.length, 0);
  assert.equal((await go(sb, 'guardar', { col: 'socials', id: 's', datos: { handle: '@konsta_app', url: 'https://www.tiktok.com/@konsta.app' } }))[1], 200);
});

test('Archivos: cajón cerrado, solo tipos y tamaños admitidos, y enlaces que caducan', async () => {
  const [sb] = await make();
  assert.equal((await go(sb, 'subir', { tipo: 'text/html', bytes: 10 }))[1], 400);
  assert.equal((await go(sb, 'subir', { tipo: 'application/pdf', bytes: 40 * 1024 * 1024 }))[1], 400);
  const [up] = await go(sb, 'subir', { tipo: 'application/pdf', bytes: 1000 });
  assert.equal(sb.boxes.portal.public, false);
  await go(sb, 'guardar', { col: 'docs', id: 'd', datos: { title: 'F', fileId: up.id } });
  await go(sb, 'guardar', { col: 'docs', id: 'e', datos: { title: 'Vieja', fileId: 'no-esta' } });
  const [r] = await go(sb, 'todo');
  assert.deepEqual(r.archivos, { [up.id]: `https://nube/ver/${up.id}?3600` });
  await go(sb, 'quitar-archivo', { id: up.id });
  assert.equal((await go(sb, 'archivo', { id: up.id }))[1], 404);
});

test('El Portal no toca nada de Konsta: ni usuarios, ni lista, ni Despacho', async () => {
  const code = readFileSync('supabase/functions/mi-vida/portal.js', 'utf8').replace(/\/\/.*$/gm, '');
  const used = new Set([...code.matchAll(/\bfrom\('([^']+)'\)/g)].map((m) => m[1]));
  assert.deepEqual(used, new Set(['mi_vida_portal', 'mi_vida_portal_key']));
  assert.ok(!/console\./.test(code)); // nada en los registros
});

test('La llave del Portal es otra: solo la crea el dueño y solo se ve una vez', async () => {
  const [sb, t] = await make();
  const [r] = await portalKey(sb, { action: 'nueva' });
  assert.equal(r.llave.length, 24);
  assert.ok(!JSON.stringify(t).includes(r.llave));
  assert.equal((await go(sb, 'todo'))[1], 403); // la vieja ya no vale
  assert.equal((await portal(sb, { key: r.llave, action: 'todo' }))[1], 200);
  assert.ok(!('llave' in (await portalKey(sb, {}))[0]));
  const fn = readFileSync('supabase/functions/mi-vida/index.ts', 'utf8').split("route === 'portal-llave'")[1];
  assert.ok(fn.indexOf('onlyOwner(req)') < fn.indexOf('portalKey('));
});

test('Las tablas del Portal están cerradas desde fuera', () => {
  const sql = readFileSync('docs/app/nube-errores.sql', 'utf8');
  for (const t of ['mi_vida_portal', 'mi_vida_portal_key']) assert.ok(sql.includes(`alter table public.${t} enable row level security`));
  assert.ok(sql.includes('revoke all on public.mi_vida_portal, public.mi_vida_portal_key from public, anon, authenticated'));
});

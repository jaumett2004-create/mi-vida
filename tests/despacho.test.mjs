// Despacho: normas de Legal (docs/legal/despacho.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_HOUR, clean, desk, deskKey, hashOf, newKey, signup } from '../supabase/functions/mi-vida/despacho.js';

/** Una nube de mentira: tablas en memoria, y apunta qué columnas se piden y qué se escribe. */
function cloud(tables, seen = []) {
  return {
    seen,
    rpc: async (fn, { p_no }) => {
      seen.push(`rpc ${fn} ${p_no}`);
      tables.views = (tables.views || 0) + 1;
      return { data: tables.views <= MAX_HOUR, error: null };
    },
    from(t) {
      let rows = tables[t];
      let cols = '*';
      let one = false;
      const pick = (r) => (r && cols !== '*' ? Object.fromEntries(cols.split(', ').map((c) => [c, r[c]])) : r);
      const q = {
        select: (c) => (seen.push(`leer ${t} ${c}`), (cols = c), q),
        eq: (k, v) => ((rows = rows.filter((r) => r[k] === v)), q),
        is: (k) => ((rows = rows.filter((r) => r[k] == null)), q),
        order: () => q,
        limit: () => q,
        single: () => ((one = true), q),
        maybeSingle: () => ((one = true), q),
        insert: (r) => (seen.push(`escribir ${t}`), (rows = [{ id: '00000000-0000-4000-8000-000000000001', ...r }]), tables[t].push(rows[0]), q),
        update: (r) => (seen.push(`escribir ${t}`), (q.patch = r), q),
        upsert: (r) => (seen.push(`escribir ${t}`), (tables[t] = [r]), (rows = [r]), q),
        then: (ok) => {
          if (q.patch) rows.forEach((r) => Object.assign(r, q.patch));
          ok(tables.fail ? { data: null, error: tables.fail } : { data: one ? (pick(rows[0]) ?? null) : rows.map(pick), error: null });
        },
      };
      return q;
    },
  };
}
const KEY = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const base = async () => ({
  mi_vida_desk_key: [{ id: 1, hash: await hashOf(KEY) }],
  mi_vida_waitlist: [
    { no: 1, at: '2026-12-20T23:30:00Z', src: null, user_id: 'u1', email: 'uno@ejemplo.com', consent: 'texto', feedback: 'si', founder: true },
    { no: 2, at: '2026-12-21T10:00:00Z', src: 'tiktok', user_id: null, email: 'dos@ejemplo.com', consent: 'texto', feedback: null, founder: false },
  ],
  mi_vida_desk: [],
});

test('La lista sale sin correos: solo Nº, día, red y si tiene cuenta', async () => {
  const c = cloud(await base());
  const [r, status] = await desk(c, { key: KEY, action: 'lista' });
  assert.equal(status, 200);
  assert.deepEqual(r.apuntados, [{ no: 1, dia: '2026-12-21', src: 'directo', cuenta: true }, { no: 2, dia: '2026-12-21', src: 'tiktok', cuenta: false }]);
  assert.ok(!JSON.stringify(r).includes('@'));
  assert.ok(!c.seen.some((x) => /waitlist.*(email|\*)/.test(x))); // el correo ni se pide a la base de datos
  assert.deepEqual(Object.keys(signup({ no: 1, at: '2026-12-20T00:00:00Z', email: 'x@y.es' })), ['no', 'dia', 'src', 'cuenta']);
});

test('Sin la llave buena no se lee nada', async () => {
  for (const b of [{}, { key: '' }, { key: 'corta' }, { key: KEY + 'a' }, { key: [KEY] }, { key: null }]) {
    const c = cloud(await base());
    const [r, status] = await desk(c, { ...b, action: 'lista' });
    assert.equal(status, 403);
    assert.equal(r.ok, false);
    assert.ok(!c.seen.some((x) => /waitlist|mi_vida_desk /.test(x)));
  }
  const none = { ...(await base()), mi_vida_desk_key: [] };
  assert.equal((await desk(cloud(none), { key: KEY, action: 'lista' }))[1], 403);
});

test('El correo, de uno en uno, y al pasar de 30 en una hora para y avisa', async () => {
  const c = cloud(await base());
  let warned = 0;
  const get = (no) => desk(c, { key: KEY, action: 'correo', no }, async () => warned++);
  for (let i = 0; i < MAX_HOUR; i++) assert.deepEqual(await get(2), [{ ok: true, no: 2, correo: 'dos@ejemplo.com' }, 200]);
  assert.equal(warned, 0);
  c.seen.length = 0;
  const [r, status] = await get(1);
  assert.equal(status, 429);
  assert.equal(warned, 1);
  assert.ok(!JSON.stringify(r).includes('@') && !c.seen.some((x) => x.includes('email')));
  for (const no of [[1, 2], '1', 0, undefined, 1.5, '*']) assert.equal((await get(no))[1], 400);
  assert.equal((await get(99))[1], 404);
});

test('La lista solo se mira: nada de lo que se pida la cambia', async () => {
  const c = cloud(await base());
  for (const action of ['lista', 'correo', 'cosas', 'guardar', 'quitar', 'borrar', 'delete', '']) await desk(c, { key: KEY, action, no: 1, id: 1, tipo: 'video', datos: { titulo: 'x', red: 'tiktok', dia: '2027-01-05' } });
  assert.ok(!c.seen.some((x) => x.startsWith('escribir mi_vida_waitlist')));
  const src = readFileSync('supabase/functions/mi-vida/despacho.js', 'utf8');
  assert.ok(!/console\./.test(src) && !/\.delete\(/.test(src)); // ni correos en los registros, ni borrar
  for (const m of src.match(/from\('mi_vida_waitlist'\)\.\w+/g)) assert.match(m, /\.select$/);
});

test('Vídeos y campañas: se guardan limpios y nunca con un correo dentro', async () => {
  const v = { titulo: ' Comenta @konsta_app ', red: 'tiktok', dia: '2027-01-05', hora: '17:00', raro: 1 };
  assert.deepEqual(clean('video', v).data, { titulo: 'Comenta @konsta_app', red: 'tiktok', dia: '2027-01-05', hora: '17:00', estado: 'preparado', campana: null, nota: '' });
  assert.equal(clean('video', { ...v, ref: 'mkt:2027-01-07:nora-y-leo:tiktok' }).data.ref, 'mkt:2027-01-07:nora-y-leo:tiktok'); // se conserva la marca de Marketing
  assert.equal('ref' in clean('video', v).data, false);
  for (const x of [{ titulo: '' }, { red: 'x' }, { dia: '5 ene' }, { hora: '25:00' }, { estado: 'ya' }, { nota: 'escribir a ana@ejemplo.com' }]) assert.ok(clean('video', { ...v, ...x }).error, JSON.stringify(x));
  const k = { nombre: 'KONSTA', desde: '2027-01-02', hasta: '2027-01-09', objetivo: 'Comenta', redes: ['youtube', 'x', 'tiktok'], src: 'camp 1' };
  assert.deepEqual(clean('campana', k).data, { nombre: 'KONSTA', desde: '2027-01-02', hasta: '2027-01-09', objetivo: 'Comenta', redes: ['tiktok', 'youtube'], src: 'camp1', comentarios: 0 });
  assert.deepEqual([12, '46', -3, 'x', null, 2.9].map((comentarios) => clean('campana', { ...k, comentarios }).data.comentarios), [12, 46, 0, 0, 0, 2]);
  assert.ok(clean('campana', { ...k, hasta: '2027-01-01' }).error && clean('otra', k).error && clean('video', null).error);
  const c = cloud(await base());
  const [s] = await desk(c, { key: KEY, action: 'guardar', tipo: 'video', datos: v });
  assert.equal(s.cosa.tipo, 'video');
  assert.equal((await desk(c, { key: KEY, action: 'cosas' }))[0].videos.length, 1);
  assert.equal((await desk(c, { key: KEY, action: 'guardar', tipo: 'video', id: s.cosa.id, datos: { ...v, estado: 'publicado' } }))[0].cosa.estado, 'publicado');
  assert.deepEqual(await desk(c, { key: KEY, action: 'quitar', id: s.cosa.id }), [{ ok: true }, 200]);
  assert.equal((await desk(c, { key: KEY, action: 'cosas' }))[0].videos.length, 0);
  assert.equal((await desk(c, { key: KEY, action: 'quitar', id: s.cosa.id }))[1], 404);
});

test('La llave: larga, al azar, se guarda su huella y al cambiarla la vieja deja de valer', async () => {
  const many = new Set(Array.from({ length: 200 }, newKey));
  assert.equal(many.size, 200);
  for (const k of many) assert.match(k, /^[A-Za-z2-9]{24}$/);
  const t = await base();
  const c = cloud(t);
  const [r] = await deskKey(c, { action: 'nueva' });
  assert.equal(t.mi_vida_desk_key[0].hash, await hashOf(r.llave));
  assert.ok(!JSON.stringify(t).includes(r.llave));
  assert.equal((await desk(c, { key: KEY, action: 'lista' }))[1], 403);
  assert.equal((await desk(c, { key: r.llave, action: 'lista' }))[1], 200);
  assert.equal((await deskKey(c, {}))[0].llave, undefined);
  const fn = readFileSync('supabase/functions/mi-vida/index.ts', 'utf8').split("route === 'despacho-llave'")[1];
  assert.match(fn.slice(0, 160), /onlyOwner\(req\);\s*if \(stop\) return stop;/);
});

test('Si faltan las tablas lo dice claro, sin enseñar el error de la nube', async () => {
  await assert.rejects(desk(cloud({ ...(await base()), fail: { code: 'PGRST205', message: 'ana@ejemplo.com' } }), { key: KEY }), (e) => /Falta un paso/.test(e.message) && !e.message.includes('@'));
  const sql = readFileSync('docs/app/nube-errores.sql', 'utf8').split('── Despacho')[1];
  for (const t of ['mi_vida_desk', 'mi_vida_desk_key', 'mi_vida_desk_views']) assert.ok(sql.includes(`alter table public.${t} enable row level security`));
  assert.match(sql, /'1 hour'\) >= 30 then return false/);
  assert.ok(!/create policy|drop table|waitlist/.test(sql));
});

test('vídeos de Marketing al Despacho: la lista se lee bien y sin correos', async () => {
  const { rows, sql } = await import('../scripts/despacho-sync.mjs');
  const { readFileSync } = await import('node:fs');
  const list = JSON.parse(readFileSync('docs/marketing/videos-programados.json', 'utf8'));
  const r = rows(list);
  assert.ok(r.length > 0 && r.every((x) => /^mkt:[a-z0-9-]+:(tiktok|instagram|youtube)$/.test(x.ref)));
  assert.equal(new Set(r.map((x) => x.ref)).size, r.length);
  assert.ok(sql(list).startsWith('do $$'));
  assert.deepEqual(rows({ videos: [{ id: 'a', dia: '2027-01-02', hora: '17:00', titulo: 'X', redes: 'todas', horas: { youtube: '20:00' } }] }).map((x) => x.red + x.hora), ['tiktok17:00', 'instagram17:00', 'youtube20:00']);
  for (const bad of [{ titulo: 'X' }, { id: 'a', dia: '5 ene', titulo: 'X' }, { id: 'a', dia: '2027-01-02', titulo: 'escribe a ana@ejemplo.com' }, { id: 'a', dia: '2027-01-02', titulo: 'X', redes: ['facebook'] }])
    assert.throws(() => rows({ videos: [bad] }), JSON.stringify(bad));
  assert.throws(() => rows({ videos: [{ id: 'a', dia: '2027-01-02', titulo: 'X' }, { id: 'a', dia: '2027-01-03', titulo: 'Y' }] }));
});

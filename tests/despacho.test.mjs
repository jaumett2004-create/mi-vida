// Despacho: normas de Legal (docs/legal/despacho.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_HOUR, clean, desk, deskKey, hashOf, newKey, signup } from '../supabase/functions/mi-vida/despacho.js';

/** Una nube de mentira: tablas en memoria, y apunta qué columnas se piden y qué se escribe. */
function cloud(tables, seen = []) {
  let made = 0;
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
        insert: (r) => (seen.push(`escribir ${t}`), (rows = [{ id: `00000000-0000-4000-8000-${String(++made).padStart(12, '0')}`, ...r }]), tables[t].push(rows[0]), q),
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

test('vídeos de Marketing al Despacho: la lista está bien escrita y sin correos', async () => {
  const { marketingRows } = await import('../supabase/functions/mi-vida/despacho.js');
  const list = JSON.parse(readFileSync('docs/marketing/videos-programados.json', 'utf8'));
  const r = marketingRows(list);
  assert.ok(r.length > 0 && r.every((x) => /^mkt:[a-z0-9-]+:(tiktok|instagram|youtube)$/.test(x.ref)));
  assert.deepEqual(marketingRows({ videos: [{ id: 'a', dia: '2027-01-02', hora: '17:00', titulo: 'X', redes: 'todas', horas: { youtube: '20:00' } }] }).map((x) => x.red + x.hora), ['tiktok17:00', 'instagram17:00', 'youtube20:00']);
  for (const bad of [{ titulo: 'X' }, { id: 'a', dia: '5 ene', titulo: 'X' }, { id: 'a', dia: '2027-01-02', titulo: 'escribe a ana@ejemplo.com' }, { id: 'a', dia: '2027-01-02', titulo: 'X', redes: ['facebook'] }])
    assert.throws(() => marketingRows({ videos: [bad] }), JSON.stringify(bad));
  assert.throws(() => marketingRows({ videos: [{ id: 'a', dia: '2027-01-02', titulo: 'X' }, { id: 'a', dia: '2027-01-03', titulo: 'Y' }] }));
});

test('vídeos de Marketing: entran solos, no se duplican, se respeta lo del usuario y lo quitado no vuelve', async () => {
  const { syncMarketing } = await import('../supabase/functions/mi-vida/despacho.js');
  const t = await base();
  const c = cloud(t);
  const list = { videos: [{ id: 'nora', dia: '2027-01-07', hora: '17:00', titulo: 'Nora y Leo', redes: 'todas' }, { id: 'uvas', dia: '2026-12-31', hora: '13:00', titulo: 'Uvas', redes: ['tiktok'] }] };
  const now = new Date('2026-12-31T15:00:00Z'); // 16:00 en Madrid
  await syncMarketing(c, list, now);
  await syncMarketing(c, list, now);
  assert.equal(t.mi_vida_desk.length, 4);
  const get = (ref) => t.mi_vida_desk.find((x) => x.data.ref === ref);
  assert.equal(get('mkt:uvas:tiktok').data.estado, 'publicado'); // ya salió
  assert.equal(get('mkt:nora:youtube').data.estado, 'programado');
  get('mkt:nora:tiktok').data = { ...get('mkt:nora:tiktok').data, estado: 'preparado', nota: 'lo repito' }; // lo cambia el usuario
  get('mkt:nora:instagram').deleted_at = '2026-12-31T15:00:00Z'; // lo quita el usuario
  list.videos[0] = { ...list.videos[0], dia: '2027-01-08', titulo: 'Nora y Leo (nuevo)' }; // Marketing lo mueve
  await syncMarketing(c, list, now);
  assert.equal(t.mi_vida_desk.length, 4);
  assert.deepEqual([get('mkt:nora:tiktok').data.estado, get('mkt:nora:tiktok').data.nota, get('mkt:nora:tiktok').data.dia, get('mkt:nora:tiktok').data.titulo], ['preparado', 'lo repito', '2027-01-08', 'Nora y Leo (nuevo)']);
  assert.equal(get('mkt:nora:instagram').data.dia, '2027-01-07'); // lo quitado ni se toca
  const [r] = await desk(c, { key: KEY, action: 'cosas' }, undefined, list);
  assert.ok(r.ok && r.videos.length === 3); // lo quitado no sale
});

test('Gastos y visitas: se guardan limpios, los gastos salen aparte y no pisan campañas', async () => {
  const g = { nombre: 'Claude', importe: '21,78', moneda: 'USD', cada: 'mes', desde: '2026-12-01', factura: 'https://claude.ai/settings/billing' };
  assert.deepEqual(clean('gasto', g).data, { clase: 'gasto', nombre: 'Claude', importe: 21.78, moneda: 'USD', cada: 'mes', desde: '2026-12-01', hasta: null, factura: 'https://claude.ai/settings/billing', nota: '' });
  for (const x of [{ nombre: '' }, { desde: 'ayer' }, { factura: 'javascript:alert(1)' }, { nota: 'factura a ana@ejemplo.com' }]) assert.ok(clean('gasto', { ...g, ...x }).error, JSON.stringify(x));
  const v = { titulo: 'X', red: 'tiktok', dia: '2027-01-05', hora: '17:00', estado: 'publicado', campana: null, nota: '' };
  assert.equal(clean('video', { ...v, vistas: '1520' }).data.vistas, 1520);
  assert.deepEqual(['likes', 'comentarios', 'guardados'].map((k) => clean('video', { ...v, [k]: 7 }).data[k]), [7, 7, 7]);
  assert.equal('vistas' in clean('video', { ...v, vistas: '' }).data, false);
  const t = await base(); const c = cloud(t);
  const [a] = await desk(c, { key: KEY, action: 'guardar', tipo: 'gasto', datos: g });
  assert.ok(a.ok && a.cosa.tipo === 'gasto' && !('clase' in a.cosa));
  const [k] = await desk(c, { key: KEY, action: 'guardar', tipo: 'campana', datos: { nombre: 'K', desde: '2027-01-01', hasta: '2027-01-09', redes: [] } });
  const [list] = await desk(c, { key: KEY, action: 'cosas' });
  assert.deepEqual([list.gastos.length, list.campanas.length], [1, 1]);
  const [bad, st] = await desk(c, { key: KEY, action: 'guardar', tipo: 'gasto', id: k.cosa.id, datos: g });
  assert.equal(st, 404, JSON.stringify(bad)); // un gasto no puede pisar una campaña
});

test('Tareas e ideas: se guardan limpias, salen aparte y nunca con correos', async () => {
  assert.deepEqual(clean('tarea', { texto: ' Contestar comentarios ', dia: '2027-01-02', hecha: true }).data, { clase: 'tarea', texto: 'Contestar comentarios', dia: '2027-01-02', hecha: true });
  assert.deepEqual(clean('idea', { texto: 'Vídeo del gym en febrero' }).data, { clase: 'idea', texto: 'Vídeo del gym en febrero', usada: false });
  for (const [t, d] of [['tarea', { texto: '' }], ['tarea', { texto: 'x', dia: 'mañana' }], ['idea', { texto: '' }], ['tarea', { texto: 'escribir a ana@ejemplo.com' }]]) assert.ok(clean(t, d).error, JSON.stringify(d));
  const c = cloud(await base());
  const [a] = await desk(c, { key: KEY, action: 'guardar', tipo: 'tarea', datos: { texto: 'T' } });
  await desk(c, { key: KEY, action: 'guardar', tipo: 'idea', datos: { texto: 'I' } });
  const [l] = await desk(c, { key: KEY, action: 'cosas' });
  assert.deepEqual([l.tareas.length, l.ideas.length, l.campanas.length, l.gastos.length], [1, 1, 0, 0]);
  assert.equal(l.tareas[0].tipo, 'tarea');
  const [, st] = await desk(c, { key: KEY, action: 'guardar', tipo: 'idea', id: a.cosa.id, datos: { texto: 'X' } });
  assert.equal(st, 404); // una idea no puede pisar una tarea
});

test('Correos por enviar, ingresos, seguidores y enlaces: limpios y cada uno en su lista', async () => {
  assert.deepEqual(clean('correo', { no: '12', para: 'Mandarle la plantilla' }).data, { clase: 'correo', no: 12, para: 'Mandarle la plantilla', hecho: false });
  assert.deepEqual(clean('ingreso', { nombre: 'Fundador Nº 3', importe: '19,99', dia: '2027-03-01' }).data, { clase: 'ingreso', nombre: 'Fundador Nº 3', importe: 19.99, moneda: 'EUR', dia: '2027-03-01', nota: '' });
  assert.deepEqual(clean('seguidores', { semana: '2027-01-04', tiktok: '85', instagram: '', youtube: 40 }).data, { clase: 'seguidores', semana: '2027-01-04', tiktok: 85, instagram: null, youtube: 40 });
  assert.deepEqual(clean('enlace', { nombre: 'Drive', url: 'https://drive.google.com/x' }).data, { clase: 'enlace', nombre: 'Drive', url: 'https://drive.google.com/x' });
  for (const [t, d] of [['correo', { no: 0, para: 'x' }], ['correo', { no: 3, para: 'escribir a ana@ejemplo.com' }], ['ingreso', { nombre: 'x', dia: 'hoy' }], ['seguidores', { semana: '' }], ['enlace', { nombre: 'x', url: 'javascript:alert(1)' }], ['enlace', { nombre: 'x', url: 'http://a.com' }]]) assert.ok(clean(t, d).error, JSON.stringify(d));
  const c = cloud(await base());
  for (const [tipo, datos] of [['correo', { no: 1, para: 'p' }], ['ingreso', { nombre: 'n', dia: '2027-01-01' }], ['seguidores', { semana: '2027-01-04' }], ['enlace', { nombre: 'n', url: 'https://a.es' }]]) await desk(c, { key: KEY, action: 'guardar', tipo, datos });
  const [l] = await desk(c, { key: KEY, action: 'cosas' });
  assert.deepEqual([l.correos.length, l.ingresos.length, l.seguidores.length, l.enlaces.length, l.campanas.length, l.gastos.length], [1, 1, 1, 1, 0, 0]);
});

test('Tareas del tablón: entran una vez, se respetan los cambios y no vuelven si se quitan', async () => {
  const { tareaRows, syncTareas } = await import('../supabase/functions/mi-vida/despacho.js');
  const real = JSON.parse(readFileSync(new URL('../docs/general/tareas-usuario.json', import.meta.url), 'utf8')).tareas;
  assert.ok(tareaRows(real).length > 5); // la lista de verdad está bien escrita
  assert.throws(() => tareaRows([{ id: 'a', texto: 'x' }, { id: 'a', texto: 'y' }]));
  assert.throws(() => tareaRows([{ id: 'a', texto: 'x', dia: 'mañana' }]));
  const c = cloud(await base());
  const list = [{ id: 'uno', texto: 'Uno', dia: '2027-01-02' }, { id: 'dos', texto: 'Dos', dia: null }];
  await syncTareas(c, list); await syncTareas(c, list);
  let [l] = await desk(c, { key: KEY, action: 'cosas' });
  assert.equal(l.tareas.length, 2);
  const uno = l.tareas.find((t) => t.ref === 'est:uno');
  await desk(c, { key: KEY, action: 'guardar', tipo: 'tarea', id: uno.id, datos: { texto: 'Uno cambiada', dia: '2027-01-03', hecha: true, ref: uno.ref } });
  await desk(c, { key: KEY, action: 'quitar', id: l.tareas.find((t) => t.ref === 'est:dos').id });
  await syncTareas(c, list);
  [l] = await desk(c, { key: KEY, action: 'cosas' });
  assert.deepEqual(l.tareas.map((t) => [t.texto, t.hecha]), [['Uno cambiada', true]]);
});

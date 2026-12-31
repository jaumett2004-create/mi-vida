// Despacho: la web privada para llevar Konsta (docs/general/despacho.md), con las normas de docs/legal/despacho.md.
//  · la lista de apuntados solo se MIRA, y sale sin correos: Nº, fecha, red y si tiene cuenta
//  · un correo, de uno en uno y como mucho 30 por hora (lo cuenta la base de datos: mi_vida_desk_view)
//  · la llave es larga y al azar; se guarda su huella, y se crea o se cambia desde la página Fundadores
//  · vídeos y campañas van en su propia tabla, y ahí no se puede guardar ningún correo
export const MAX_HOUR = 30;
const KEY_LEN = 24;
const LETTERS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin las que se confunden (l, 1, I, O, 0, o, i)
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const NETS = ['tiktok', 'instagram', 'youtube'];
const STATES = ['preparado', 'programado', 'publicado'];
export const STATS = ['vistas', 'likes', 'comentarios', 'guardados'];

/** Llave nueva de 24 letras y números, al azar (unos 139 bits: no se puede adivinar probando). */
export function newKey() {
  let k = '';
  while (k.length < KEY_LEN) for (const b of crypto.getRandomValues(new Uint8Array(KEY_LEN))) if (k.length < KEY_LEN && b < 256 - (256 % LETTERS.length)) k += LETTERS[b % LETTERS.length];
  return k;
}
export const hashOf = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))))].map((b) => b.toString(16).padStart(2, '0')).join('');

const madridDay = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date(iso));
/** Lo único que sale de cada apuntado en la lista (norma 1). */
export const signup = (r) => ({ no: r.no, dia: madridDay(r.at), src: r.src || 'directo', cuenta: !!r.user_id });

const text = (v, n) => String(v ?? '').trim().slice(0, n);
const money = (v) => Math.round(Math.min(1e7, Math.max(0, Number(String(v ?? '').replace(',', '.')) || 0)) * 100) / 100;
/** Limpia un vídeo o una campaña: solo se guardan los campos conocidos. Devuelve { data } o { error }. */
export function clean(tipo, d) {
  d = d && typeof d === 'object' ? d : {};
  let data;
  if (tipo === 'video') {
    data = { titulo: text(d.titulo, 160), red: d.red, dia: d.dia, hora: d.hora || null, estado: d.estado || 'preparado', campana: d.campana || null, nota: text(d.nota, 500) };
    // «ref»: la marca de los vídeos que llegan solos desde Marketing (syncMarketing). Se conserva al cambiarlos, para no duplicarlos
    const ref = text(d.ref, 80).replace(/[^\w:.-]/g, '');
    if (ref) data.ref = ref;
    // números de esa red (los pone el usuario o llegan de Marketing); sin número, no se guarda
    for (const k of STATS) if (d[k] !== undefined && d[k] !== null && d[k] !== '') data[k] = Math.min(1e10, Math.max(0, Math.trunc(Number(d[k])) || 0));
    if (!data.titulo) return { error: 'Falta el título del vídeo.' };
    if (!NETS.includes(data.red)) return { error: 'La red tiene que ser tiktok, instagram o youtube.' };
    if (!DAY.test(data.dia)) return { error: 'El día tiene que ser como 2027-01-05.' };
    if (data.hora && !HOUR.test(data.hora)) return { error: 'La hora tiene que ser como 17:00.' };
    if (!STATES.includes(data.estado)) return { error: 'El estado tiene que ser preparado, programado o publicado.' };
    if (data.campana && !UUID.test(data.campana)) return { error: 'Esa campaña no existe.' };
  } else if (tipo === 'campana') {
    data = { nombre: text(d.nombre, 80), desde: d.desde, hasta: d.hasta, objetivo: text(d.objetivo, 300), redes: NETS.filter((n) => Array.isArray(d.redes) && d.redes.includes(n)), src: text(d.src, 30).replace(/[^\w-]/g, '') || null, comentarios: Math.min(1e7, Math.max(0, Math.trunc(Number(d.comentarios)) || 0)) };
    if (!data.nombre) return { error: 'Falta el nombre de la campaña.' };
    if (!DAY.test(data.desde) || !DAY.test(data.hasta) || data.hasta < data.desde) return { error: 'Revisa las fechas de la campaña.' };
  } else if (tipo === 'gasto') {
    // un gasto del proyecto (Claude, ElevenLabs…): cuánto, cada cuánto y dónde está la factura
    data = { clase: 'gasto', nombre: text(d.nombre, 80), importe: Math.round(Math.min(1e7, Math.max(0, Number(String(d.importe ?? '').replace(',', '.')) || 0)) * 100) / 100, moneda: d.moneda === 'USD' ? 'USD' : 'EUR', cada: ['mes', 'año', 'una'].includes(d.cada) ? d.cada : 'mes', desde: d.desde, hasta: d.hasta || null, factura: text(d.factura, 300), nota: text(d.nota, 300) };
    if (!data.nombre) return { error: 'Falta el nombre del gasto.' };
    if (!DAY.test(data.desde) || (data.hasta && (!DAY.test(data.hasta) || data.hasta < data.desde))) return { error: 'Revisa las fechas del gasto.' };
    if (data.factura && !/^https:\/\/[^\s<>"']+$/.test(data.factura)) return { error: 'El enlace de la factura tiene que empezar por https://' };
  } else if (tipo === 'tarea') {
    data = { clase: 'tarea', texto: text(d.texto, 200), dia: d.dia || null, hecha: d.hecha === true, ...(d.ref ? { ref: text(d.ref, 60).replace(/[^\w:-]/g, '') } : {}) };
    if (!data.texto) return { error: 'Escribe la tarea.' };
    if (data.dia && !DAY.test(data.dia)) return { error: 'El día tiene que ser como 2027-01-05.' };
  } else if (tipo === 'idea') {
    data = { clase: 'idea', texto: text(d.texto, 300), usada: d.usada === true };
    if (!data.texto) return { error: 'Escribe la idea.' };
  } else if (tipo === 'correo') {
    // a quién escribir y para qué: solo el Nº del apuntado, nunca su correo
    data = { clase: 'correo', no: Math.trunc(Number(d.no)) || 0, para: text(d.para, 200), hecho: d.hecho === true };
    if (data.no < 1 || data.no > 1e6) return { error: 'Pon el Nº del apuntado.' };
    if (!data.para) return { error: 'Escribe para qué es el correo.' };
  } else if (tipo === 'ingreso') {
    data = { clase: 'ingreso', nombre: text(d.nombre, 80), importe: money(d.importe), moneda: d.moneda === 'USD' ? 'USD' : 'EUR', dia: d.dia, nota: text(d.nota, 300) };
    if (!data.nombre) return { error: 'Escribe de dónde viene el ingreso.' };
    if (!DAY.test(data.dia)) return { error: 'El día tiene que ser como 2027-01-05.' };
  } else if (tipo === 'seguidores') {
    data = { clase: 'seguidores', semana: d.semana, ...Object.fromEntries(NETS.map((n) => [n, d[n] === '' || d[n] == null ? null : Math.max(0, Math.min(1e9, Math.trunc(Number(d[n]) || 0)))])) };
    if (!DAY.test(data.semana)) return { error: 'La semana tiene que ser como 2027-01-04.' };
  } else if (tipo === 'enlace') {
    data = { clase: 'enlace', nombre: text(d.nombre, 80), url: text(d.url, 300) };
    if (!data.nombre) return { error: 'Escribe el nombre del enlace.' };
    if (!/^https:\/\/[^\s<>"']+$/.test(data.url)) return { error: 'El enlace tiene que empezar por https://' };
  } else return { error: 'El tipo tiene que ser video, campana, gasto, tarea, idea, correo, ingreso, seguidores o enlace.' };
  if (EMAIL.test(JSON.stringify(data))) return { error: 'Aquí no se guardan correos. Pon su Nº.' };
  return { data };
}

const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
/** La lista de Marketing, una ficha por red. Lanza un error si algo está mal escrito (lo comprueba npm test). */
export function marketingRows(list) {
  const out = [], seen = new Set();
  for (const v of (list && list.videos) || []) {
    const id = slug(v.id || '');
    if (!id) throw new Error(`Falta el id del vídeo: ${JSON.stringify(v)}`);
    if (seen.has(id)) throw new Error(`Hay dos vídeos con el id «${id}».`);
    seen.add(id);
    const redes = v.redes === 'todas' || !v.redes ? NETS : [].concat(v.redes);
    for (const red of redes) {
      const c = clean('video', { titulo: v.titulo, red, dia: v.dia, hora: (v.horas && v.horas[red]) || v.hora || null, estado: 'programado', ref: `mkt:${id}:${red}`, ...Object.fromEntries(STATS.map((k) => [k, v[k] && v[k][red]])) });
      if (c.error) throw new Error(`${c.error} (${id}, ${red})`);
      out.push(c.data);
    }
  }
  return out;
}
const madridNow = (now) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
/**
 * Pasa los vídeos de Marketing al friso cada vez que se abre el Despacho:
 *  · el que no estaba entra «programado» (o «publicado» si ya pasó su hora)
 *  · el que estaba se pone al día en título, día y hora; estado, nota y campaña los decide el usuario
 *  · si ya pasó su hora y seguía «programado», pasa a «publicado»
 *  · el que el usuario quitó no vuelve
 */
export async function syncMarketing(sb, list, now = new Date()) {
  const want = marketingRows(list);
  if (!want.length) return;
  const have = await ask(sb.from('mi_vida_desk').select('id, data, deleted_at').eq('kind', 'video').order('created_at').limit(5000), 'leer');
  const by = new Map();
  for (const h of have) if (h.data && h.data.ref && !by.has(h.data.ref)) by.set(h.data.ref, h);
  const t = madridNow(now);
  for (const w of want) {
    const past = `${w.dia} ${w.hora || '23:59'}` <= t;
    const ex = by.get(w.ref);
    if (!ex) {
      await ask(sb.from('mi_vida_desk').insert({ kind: 'video', data: { ...w, estado: past ? 'publicado' : 'programado', nota: 'Programado por Marketing' } }), 'guardar');
    } else if (!ex.deleted_at) {
      const next = { ...ex.data, titulo: w.titulo, dia: w.dia, hora: w.hora, ...Object.fromEntries(STATS.filter((k) => k in w).map((k) => [k, w[k]])), ...(past && ex.data.estado === 'programado' ? { estado: 'publicado' } : {}) };
      if (JSON.stringify(next) !== JSON.stringify(ex.data))
        await ask(sb.from('mi_vida_desk').update({ data: next, updated_at: now.toISOString() }).eq('id', ex.id), 'guardar');
    }
  }
}

/** Las tareas del tablón (docs/general/tareas-usuario.json). Lanza un error si algo está mal escrito (lo comprueba npm test). */
export function tareaRows(list) {
  const out = [], seen = new Set();
  for (const t of list || []) {
    const id = slug(t.id || '');
    if (!id || seen.has(id)) throw new Error(`Tarea sin id o repetida: ${JSON.stringify(t)}`);
    seen.add(id);
    const c = clean('tarea', { texto: t.texto, dia: t.dia || null, ref: `est:${id}` });
    if (c.error) throw new Error(`Tarea «${id}»: ${c.error}`);
    out.push(c.data);
  }
  return out;
}
/** Cada tarea entra una sola vez; luego es del usuario: no se cambia ni vuelve si la quita. */
export async function syncTareas(sb, list) {
  const want = tareaRows(list);
  if (!want.length) return;
  const have = await ask(sb.from('mi_vida_desk').select('data').eq('kind', 'campana').limit(5000), 'leer');
  const refs = new Set(have.map((h) => h.data && h.data.ref).filter(Boolean));
  for (const w of want) if (!refs.has(w.ref)) await ask(sb.from('mi_vida_desk').insert({ kind: 'campana', data: w }), 'guardar');
}

const no = (error, status = 400) => [{ ok: false, error }, status];
const MISSING = 'Falta un paso en Supabase: pegar las tablas del Despacho.';
/** Los errores de la nube se resumen: nunca sale ni se apunta el contenido de una fila. */
const ask = async (q, where) => {
  const { data, error } = await q;
  if (error) throw Object.assign(new Error(['42P01', '42883', 'PGRST205', 'PGRST202'].includes(error.code) ? MISSING : `No se ha podido ${where}.`), { code: error.code });
  return data;
};
// Los gastos se guardan en la misma tabla con kind 'campana' y data.clase = 'gasto': la tabla solo admite 'video' y 'campana',
// y así no hace falta pegar SQL. Para separarlos se mira «clase».
// Igual con las tareas y las ideas (clase 'tarea' e 'idea').
export const CLASES = ['gasto', 'tarea', 'idea', 'correo', 'ingreso', 'seguidores', 'enlace'];
const claseOf = (r) => (r.kind === 'campana' && r.data && CLASES.includes(r.data.clase) ? r.data.clase : null);
const PLURAL = { gasto: 'gastos', tarea: 'tareas', idea: 'ideas', correo: 'correos', ingreso: 'ingresos', seguidores: 'seguidores', enlace: 'enlaces' };
const KIND = { video: 'video', campana: 'campana', ...Object.fromEntries(CLASES.map((c) => [c, 'campana'])) };
const item = (r) => { const { clase, ...rest } = r.data || {}; return { id: r.id, tipo: claseOf(r) || r.kind, ...rest }; };

/** Contesta a la página. `warn()` avisa al dueño cuando se llega al límite; `videos`, la lista de Marketing (marketing.js). Devuelve [respuesta, código]. */
export async function desk(sb, b, warn = async () => {}, videos = null) {
  const row = await ask(sb.from('mi_vida_desk_key').select('hash').eq('id', 1).maybeSingle(), 'leer la llave');
  if (!row) return no('Aún no hay llave: créala en la página Fundadores.', 403);
  if (typeof b.key !== 'string' || b.key.length < 20 || (await hashOf(b.key)) !== row.hash) return no('Llave incorrecta.', 403);

  if (b.action === 'lista') {
    const rows = await ask(sb.from('mi_vida_waitlist').select('no, at, src, user_id').order('no').limit(100000), 'leer la lista');
    return [{ ok: true, apuntados: rows.map(signup) }, 200];
  }
  if (b.action === 'correo') {
    if (!Number.isInteger(b.no) || b.no < 1) return no('Falta el Nº.');
    const who = await ask(sb.from('mi_vida_waitlist').select('no').eq('no', b.no).maybeSingle(), 'leer la lista');
    if (!who) return no('No hay nadie con ese Nº.', 404);
    // primero se cuenta y después se lee: si se ha pasado del límite, el correo ni siquiera sale de la base de datos
    if ((await ask(sb.rpc('mi_vida_desk_view', { p_no: b.no }), 'contar')) !== true) {
      await warn();
      return no(`Ya se han mirado ${MAX_HOUR} correos en una hora. Prueba más tarde.`, 429);
    }
    const one = await ask(sb.from('mi_vida_waitlist').select('no, email').eq('no', b.no).maybeSingle(), 'leer la lista');
    return one ? [{ ok: true, no: one.no, correo: one.email }, 200] : no('No hay nadie con ese Nº.', 404);
  }
  if (b.action === 'cosas') {
    // si fallara, el Despacho se abre igual con lo que ya hay
    if (videos) await syncMarketing(sb, videos).catch(() => {});
    if (videos && videos.tareas) await syncTareas(sb, videos.tareas).catch(() => {});
    const rows = await ask(sb.from('mi_vida_desk').select('id, kind, data').is('deleted_at', null).order('created_at').limit(5000), 'leer');
    return [{ ok: true, videos: rows.filter((r) => r.kind === 'video').map(item), campanas: rows.filter((r) => r.kind === 'campana' && !claseOf(r)).map(item), ...Object.fromEntries(CLASES.map((c) => [PLURAL[c], rows.filter((r) => claseOf(r) === c).map(item)])) }, 200];
  }
  if (b.action === 'guardar') {
    const c = clean(b.tipo, b.datos);
    if (c.error) return no(c.error);
    if (b.id && !UUID.test(b.id)) return no('No encuentro eso. Recarga la página.', 404);
    if (b.id) {
      // que un gasto no pise una campaña ni al revés
      const old = await ask(sb.from('mi_vida_desk').select('id, kind, data').eq('id', b.id).eq('kind', KIND[b.tipo]).is('deleted_at', null).maybeSingle(), 'guardar');
      if (!old || (claseOf(old) || old.kind) !== b.tipo) return no('No encuentro eso. Recarga la página.', 404);
    }
    const saved = b.id
      ? await ask(sb.from('mi_vida_desk').update({ data: c.data, updated_at: new Date().toISOString() }).eq('id', b.id).eq('kind', KIND[b.tipo]).is('deleted_at', null).select('id, kind, data').maybeSingle(), 'guardar')
      : await ask(sb.from('mi_vida_desk').insert({ kind: KIND[b.tipo], data: c.data }).select('id, kind, data').single(), 'guardar');
    return saved ? [{ ok: true, cosa: item(saved) }, 200] : no('No encuentro eso. Recarga la página.', 404);
  }
  if (b.action === 'quitar') {
    // se esconde, no se borra: así se puede recuperar
    const gone = UUID.test(b.id) && (await ask(sb.from('mi_vida_desk').update({ deleted_at: new Date().toISOString() }).eq('id', b.id).is('deleted_at', null).select('id').maybeSingle(), 'quitar'));
    return gone ? [{ ok: true }, 200] : no('No encuentro eso. Recarga la página.', 404);
  }
  return no('No entiendo qué hay que hacer.');
}

/** Cuándo se creó la llave, o una nueva (la de antes deja de valer al momento). La llave solo se ve esta vez. */
export async function deskKey(sb, b) {
  if (b.action !== 'nueva') {
    const row = await ask(sb.from('mi_vida_desk_key').select('made_at').eq('id', 1).maybeSingle(), 'leer la llave');
    return [{ ok: true, creada: row?.made_at ?? null }, 200];
  }
  const key = newKey();
  const made_at = new Date().toISOString();
  await ask(sb.from('mi_vida_desk_key').upsert({ id: 1, hash: await hashOf(key), made_at }, { onConflict: 'id' }), 'guardar la llave');
  return [{ ok: true, creada: made_at, llave: key }, 200];
}

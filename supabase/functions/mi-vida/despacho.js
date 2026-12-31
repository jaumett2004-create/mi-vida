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
/** Limpia un vídeo o una campaña: solo se guardan los campos conocidos. Devuelve { data } o { error }. */
export function clean(tipo, d) {
  d = d && typeof d === 'object' ? d : {};
  let data;
  if (tipo === 'video') {
    data = { titulo: text(d.titulo, 160), red: d.red, dia: d.dia, hora: d.hora || null, estado: d.estado || 'preparado', campana: d.campana || null, nota: text(d.nota, 500) };
    // «ref»: la marca de los vídeos que llegan solos desde Marketing (scripts/despacho-sync.mjs). Se conserva al cambiarlos, para no duplicarlos
    const ref = text(d.ref, 80).replace(/[^\w:.-]/g, '');
    if (ref) data.ref = ref;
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
  } else return { error: 'El tipo tiene que ser video o campana.' };
  if (EMAIL.test(JSON.stringify(data))) return { error: 'Aquí no se guardan correos. Pon su Nº.' };
  return { data };
}

const no = (error, status = 400) => [{ ok: false, error }, status];
const MISSING = 'Falta un paso en Supabase: pegar las tablas del Despacho.';
/** Los errores de la nube se resumen: nunca sale ni se apunta el contenido de una fila. */
const ask = async (q, where) => {
  const { data, error } = await q;
  if (error) throw Object.assign(new Error(['42P01', '42883', 'PGRST205', 'PGRST202'].includes(error.code) ? MISSING : `No se ha podido ${where}.`), { code: error.code });
  return data;
};
const item = (r) => ({ id: r.id, tipo: r.kind, ...r.data });

/** Contesta a la página. `warn()` avisa al dueño cuando se llega al límite. Devuelve [respuesta, código]. */
export async function desk(sb, b, warn = async () => {}) {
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
    const rows = await ask(sb.from('mi_vida_desk').select('id, kind, data').is('deleted_at', null).order('created_at').limit(5000), 'leer');
    return [{ ok: true, videos: rows.filter((r) => r.kind === 'video').map(item), campanas: rows.filter((r) => r.kind === 'campana').map(item) }, 200];
  }
  if (b.action === 'guardar') {
    const c = clean(b.tipo, b.datos);
    if (c.error) return no(c.error);
    if (b.id && !UUID.test(b.id)) return no('No encuentro eso. Recarga la página.', 404);
    const saved = b.id
      ? await ask(sb.from('mi_vida_desk').update({ data: c.data, updated_at: new Date().toISOString() }).eq('id', b.id).eq('kind', b.tipo).is('deleted_at', null).select('id, kind, data').maybeSingle(), 'guardar')
      : await ask(sb.from('mi_vida_desk').insert({ kind: b.tipo, data: c.data }).select('id, kind, data').single(), 'guardar');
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

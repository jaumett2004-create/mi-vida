// Portal «Mis apps» (usadatum.pages.dev/portal): el negocio del dueño, con todas sus apps. Normas: docs/legal/portal.md.
//  · aquí NO hay datos de usuarios de ninguna app: este archivo solo toca mi_vida_portal, su llave y su cajón de archivos
//  · llave propia, distinta de la de cada Despacho; se guarda su huella y se crea o se cambia en la página Fundadores
//  · no se guardan correos de nadie
//  · los archivos van a un cajón cerrado: se ven con un enlace que caduca
import { hashOf, newKey } from './despacho.js';

export const COLS = ['apps', 'money', 'tasks', 'docs', 'socials'];
export const TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'text/csv', 'text/plain', 'text/markdown'];
export const BUCKET = 'portal';
export const MAX_FILE = 32 * 1024 * 1024;
export const LINK_SECONDS = 3600;
const MAX_ROW = 16000;
const PAGE = 500;
const ID = /^[\w-]{1,80}$/;
// la barra de delante no cuenta: tiktok.com/@nombre.app es un perfil, no un correo
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;

const no = (error, status = 400) => [{ ok: false, error }, status];
const MISSING = 'Falta un paso en Supabase: crear las tablas del Portal.';
/** Los errores se resumen: nunca sale ni se apunta el contenido de una ficha. */
const ask = async (q, where) => {
  const { data, error } = await q;
  if (error) throw Object.assign(new Error(['42P01', 'PGRST205'].includes(error.code) ? MISSING : `No se ha podido ${where}.`), { code: error.code });
  return data;
};

/** Enlaces que caducan para los archivos de las fichas. Si falla, el Portal se abre igual, sin ellos. */
async function links(sb, ids) {
  if (!ids.length) return {};
  const { data } = await sb.storage.from(BUCKET).createSignedUrls(ids, LINK_SECONDS);
  return Object.fromEntries((data || []).filter((x) => x.signedUrl).map((x) => [x.path, x.signedUrl]));
}

/** Contesta a la página. Devuelve [respuesta, código]. */
export async function portal(sb, b) {
  const row = await ask(sb.from('mi_vida_portal_key').select('hash').eq('id', 1).maybeSingle(), 'leer la llave');
  if (!row) return no('Aún no hay llave: créala en la página Fundadores.', 403);
  if (typeof b.key !== 'string' || b.key.length < 20 || (await hashOf(b.key)) !== row.hash) return no('Llave incorrecta.', 403);

  if (b.action === 'todo') {
    // la nube da como mucho 1.000 filas cada vez: se piden por tandas, para que nunca falte nada sin avisar
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const part = await ask(sb.from('mi_vida_portal').select('col, id, data').is('deleted_at', null).order('created_at').order('col').order('id').range(from, from + PAGE - 1), 'leer');
      rows.push(...part);
      if (part.length < PAGE) break;
    }
    const datos = Object.fromEntries(COLS.map((c) => [c, rows.filter((r) => r.col === c).map((r) => ({ ...r.data, id: r.id }))]));
    const files = datos.docs.map((d) => d.fileId).filter((f) => typeof f === 'string' && ID.test(f));
    return [{ ok: true, datos, archivos: await links(sb, files) }, 200];
  }
  if (b.action === 'guardar') {
    if (!COLS.includes(b.col) || !ID.test(b.id || '')) return no('No entiendo qué hay que guardar.');
    if (!b.datos || typeof b.datos !== 'object' || Array.isArray(b.datos)) return no('Faltan los datos.');
    const { id: _id, ...data } = b.datos;
    const text = JSON.stringify(data);
    if (text.length > MAX_ROW) return no('Es demasiado largo. Acórtalo un poco.');
    if (EMAIL.test(text)) return no('Aquí no se guardan correos de nadie. Quítalo y vuelve a guardar.');
    await ask(sb.from('mi_vida_portal').upsert({ col: b.col, id: b.id, data, updated_at: new Date().toISOString(), deleted_at: null }, { onConflict: 'col,id' }), 'guardar');
    return [{ ok: true }, 200];
  }
  if (b.action === 'quitar') {
    // se esconde, no se borra: así se puede recuperar
    if (!COLS.includes(b.col) || !ID.test(b.id || '')) return no('No entiendo qué hay que quitar.');
    await ask(sb.from('mi_vida_portal').update({ deleted_at: new Date().toISOString() }).eq('col', b.col).eq('id', b.id), 'quitar');
    return [{ ok: true }, 200];
  }
  if (b.action === 'subir') {
    // el archivo no pasa por el robot: se da un permiso para subir ese y solo ese
    if (!TYPES.includes(b.tipo)) return no('Ese tipo de archivo no se admite. Guárdalo como PDF o imagen.');
    if (!Number.isInteger(b.bytes) || b.bytes < 1 || b.bytes > MAX_FILE) return no('El archivo tiene que pesar menos de 32 MB.');
    const boxes = await ask(sb.storage.listBuckets(), 'mirar el cajón de archivos');
    if (!boxes.some((x) => x.id === BUCKET)) await ask(sb.storage.createBucket(BUCKET, { public: false, fileSizeLimit: MAX_FILE, allowedMimeTypes: TYPES }), 'crear el cajón de archivos');
    const id = crypto.randomUUID();
    const up = await ask(sb.storage.from(BUCKET).createSignedUploadUrl(id), 'preparar la subida');
    return [{ ok: true, id, url: up.signedUrl }, 200];
  }
  if (b.action === 'archivo') {
    if (!ID.test(b.id || '')) return no('No encuentro ese archivo.', 404);
    const url = (await links(sb, [b.id]))[b.id];
    return url ? [{ ok: true, url }, 200] : no('No encuentro ese archivo.', 404);
  }
  if (b.action === 'quitar-archivo') {
    if (!ID.test(b.id || '')) return no('No encuentro ese archivo.', 404);
    await ask(sb.storage.from(BUCKET).remove([b.id]), 'quitar el archivo');
    return [{ ok: true }, 200];
  }
  return no('No entiendo qué hay que hacer.');
}

/** Cuándo se creó la llave, o una nueva (la de antes deja de valer al momento). La llave solo se ve esta vez. */
export async function portalKey(sb, b) {
  if (b.action !== 'nueva') {
    const row = await ask(sb.from('mi_vida_portal_key').select('made_at').eq('id', 1).maybeSingle(), 'leer la llave');
    return [{ ok: true, creada: row?.made_at ?? null }, 200];
  }
  const key = newKey();
  const made_at = new Date().toISOString();
  await ask(sb.from('mi_vida_portal_key').upsert({ id: 1, hash: await hashOf(key), made_at }, { onConflict: 'id' }), 'guardar la llave');
  return [{ ok: true, creada: made_at, llave: key }, 200];
}

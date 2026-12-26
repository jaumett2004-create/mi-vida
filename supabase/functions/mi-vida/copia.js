// Copia de seguridad semanal, cifrada. La guarda el robot en un cajón privado de Supabase (Irlanda).
// Se cierra con la llave PÚBLICA de aquí abajo; la que la abre solo la tiene el dueño (se crea en
// usadatum.pages.dev/copias y nunca pasa por el repositorio ni por el chat).
// Sin llave pública, las copias están APAGADAS.
export const BACKUP_KEY = 'MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEAxBjG0mS1O7TdKN9cweUYNtkMn+CbtgoYqDHVgjEQcpXpL6Oc5wMwCW6oOVwJ7ZpIeObmFmYpnEk54+swzHabAGQ/h9R3DXrNIWo+e4IlmDqcpvnCRurqvsYtpMPHPAJHVNoZVqn170XGVBYJCaieWc2Lva6+e79VEff11OJNfnYQrBQiLLMueMNzGt1FuKpuKF3NGRLnnQw/oEW3ta2hLSIBnZCUB3/alqqmv3Bl0xWqsyz7mby5VRGDs9tmxHJeOSyUZpRJkeTTfgL8isj+ba2hf8wV/r64vhAay5kxPW0og+41ItR0rJPVtmx08TA6JUTvz+sBNa3thlglP2Y3h9iGp2l75Acnj+2E1014QUt2fd6zptnQLWRfOiHX9GtmURde+hXXMWRzU4HimJPMcwX2aGdddiCd2SozFZccgGJPJSU8cW2dA2Uj77hzDw3eH2iVvV3Z9ayjBQugeWiGtdnY67N08bSJhA+OpXBJLBal9lNxhCEe9ejWRHgZIHUU0hZ9u6yLFXw5N4R0ehorpXfmCiMiOSZZRmyzc0LPiKRuo2r9UUTaH2m3CyG9FLARe+LKvLX8SB5iEKOaVeUeoEXRMg0aRcz1PKqDx7n+OetZgQeKL2S7QLh3QM5uhfAxXeAU/+7JEzcFWRzJ49fnEDPAoN5frHbH3zVS5dTBXp0CAwEAAQ==';

export const BUCKET = 'copias';
const KEEP = 4; // copias semanales que se guardan
const WEEK = 7 * 86400000;
const GONE_DAYS = 100; // las copias descargadas duran como mucho 3 meses: después la lista de borradas ya no hace falta
const MAGIC = 'KONSTA1\n';
const NAME = /^konsta-(\d{4}-\d{2}-\d{2})\.kcopia$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const gzip = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());

/** Cierra los datos: comprimidos + AES-256 con una clave de usar y tirar, que va cerrada con la llave pública (RSA 4096). */
export async function seal(data, publicKey) {
  const rsa = await crypto.subtle.importKey('spki', b64(publicKey), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aes = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, await gzip(new TextEncoder().encode(JSON.stringify(data)))));
  const key = new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, rsa, raw));
  return new Uint8Array(await new Blob([MAGIC, key, iv, body]).arrayBuffer());
}

const must = ({ data, error }, where) => {
  if (error) throw new Error(`copia: ${where}: ${error.message}`);
  return data;
};

/** Toda una tabla, por trozos (Supabase da como mucho 1000 filas de una vez). */
async function all(sb, table, order) {
  const rows = [];
  for (let i = 0; ; i += 200) {
    const part = must(await sb.from(table).select('*').order(order).range(i, i + 199), table);
    rows.push(...part);
    if (part.length < 200) return rows;
  }
}

async function users(sb) {
  const out = [];
  for (let page = 1; ; page++) {
    const { users: part } = must(await sb.auth.admin.listUsers({ page, perPage: 200 }), 'cuentas');
    // sin contraseñas: Supabase no las da. Si hubiera que rehacer una cuenta, se pone una nueva por correo
    out.push(...part.map((u) => ({ id: u.id, email: u.email, created_at: u.created_at, email_confirmed_at: u.email_confirmed_at ?? null, user_metadata: u.user_metadata ?? {} })));
    if (part.length < 200) return out;
  }
}

/** Las copias que hay, de la más nueva a la más vieja. */
export async function copies(sb) {
  const list = must(await sb.storage.from(BUCKET).list('', { limit: 1000 }), 'mirar el cajón');
  return list.map((f) => f.name).filter((n) => NAME.test(n)).sort().reverse();
}
export const copyDate = (name) => name?.match(NAME)?.[1] ?? null;

async function ensureBucket(sb) {
  const list = must(await sb.storage.listBuckets(), 'mirar los cajones');
  const b = list.find((x) => x.name === BUCKET);
  if (b?.public) throw new Error('copia: el cajón es público, así no se guarda nada');
  if (!b) must(await sb.storage.createBucket(BUCKET, { public: false }), 'crear el cajón');
}

/** Hace la copia si la última tiene 7 días o más. Solo borra las viejas cuando la nueva está guardada y comprobada. */
export async function weeklyBackup(sb, publicKey = BACKUP_KEY, now = new Date()) {
  if (!publicKey) return { off: true };
  await ensureBucket(sb);
  const have = await copies(sb);
  if (have.length && now - new Date(`${copyDate(have[0])}T00:00:00Z`) < WEEK) return { made: null };

  const [accounts, mi_vida, waitlist] = [await users(sb), await all(sb, 'mi_vida', 'user_id'), await all(sb, 'mi_vida_waitlist', 'id')];
  if (!accounts.length) throw new Error('copia: no salen cuentas; no se guarda una copia vacía');
  const file = await seal({ app: 'konsta', at: now.toISOString(), accounts, mi_vida, waitlist }, publicKey);
  const name = `konsta-${now.toISOString().slice(0, 10)}.kcopia`;
  const box = sb.storage.from(BUCKET);
  // upsert: false → si dos llamadas coinciden, la segunda falla y no pisa nada
  must(await box.upload(name, file, { contentType: 'application/octet-stream', upsert: false }), 'guardar');
  const saved = must(await box.download(name), 'comprobar');
  if (saved.size !== file.length) throw new Error('copia: la guardada no está entera; no se borra ninguna vieja');

  const old = (await copies(sb)).slice(KEEP);
  if (old.length) must(await box.remove(old), 'borrar las viejas');
  const gone = must(await box.list('borradas', { limit: 1000 }), 'mirar las borradas');
  const past = gone.filter((f) => UUID.test(f.name) && now - new Date(f.created_at) > GONE_DAYS * 86400000).map((f) => `borradas/${f.name}`);
  if (past.length) must(await box.remove(past), 'limpiar las borradas');
  return { made: name, accounts: accounts.length, removed: old.length };
}

/** Apunta una cuenta borrada (solo su identificador), por si un día se recupera una copia: habría que volver a borrarla. */
export async function noteDeleted(sb, id, publicKey = BACKUP_KEY) {
  if (!publicKey) return;
  await ensureBucket(sb);
  must(await sb.storage.from(BUCKET).upload(`borradas/${id}`, new Uint8Array([49]), { contentType: 'text/plain', upsert: true }), 'apuntar la cuenta borrada');
}
export async function forgetDeleted(sb, id, publicKey = BACKUP_KEY) {
  if (publicKey) await sb.storage.from(BUCKET).remove([`borradas/${id}`]);
}

// Robot de "Mi vida" en Supabase (Edge Function). Se pega tal cual en:
// Supabase → Edge Functions → Deploy a new function → Via Editor → nombre: mi-vida
//
//  GET  /mi-vida/key            → llave pública para activar notificaciones (se crea sola la primera vez)
//  POST /mi-vida/test           → { endpoint } manda una notificación de prueba a ese aparato
//  POST /mi-vida/tick           → lo llama el reloj cada 5 min: briefing (mañana y noche), racha en peligro y avisos de eventos
//  POST /mi-vida/delete-me      → borra TU cuenta y todos tus datos (hay que mandar tu sesión: solo puedes borrarte a ti)
//  POST /mi-vida/error          → la app apunta un fallo que le ha pasado a alguien (para poder arreglarlo)
//  GET  /mi-vida/seats          → { ok, open } ¿queda alguna plaza de Fundador? Solo sí o no, nunca cuántas
//  POST /mi-vida/join           → { email, src, consent, consent_text, feedback } apunta a alguien en la lista de espera de la web
//  POST /mi-vida/fundadores     → página privada para escribir a los Fundadores uno a uno (solo la sesión del dueño)
//  POST /mi-vida/despacho       → { key, action } la web privada del Despacho: lista sin correos, un correo cada vez, vídeos y campañas
//  POST /mi-vida/despacho-llave → crea o cambia la llave del Despacho (solo la sesión del dueño)
//  POST /mi-vida/stats          → { key } contador privado de la lista de espera (solo números, nunca correos)
//
// Todo lo que lee o escribe lo hace con la llave de servicio, que Supabase le da al robot
// automáticamente (nunca sale de Supabase).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
import { founderNos, seatsOpen } from './founders.js';
import { consentProof, feedbackProof } from './consent.js';
import { change, isOwner, person, ready } from './escribir.js';
import { desk, deskKey } from './despacho.js';
import MARKETING from './marketing.js'; // vídeos de Marketing para el Despacho (se rehace solo de docs/marketing/videos-programados.json)
import { BACKUP_KEY, copies, copyDate, forgetDeleted, noteDeleted, weeklyBackup } from './copia.js';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (obj: unknown, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

/** Llaves VAPID (las de las notificaciones): se generan la primera vez y se guardan. */
// Si el robot no puede leer o guardar sus tablas, lo dice claro (antes inventaba una llave nueva cada vez).
const PERM = 'El robot no tiene permiso para usar sus tablas: ejecuta otra vez docs/nube-avisos.sql en Supabase → SQL Editor.';
const dbError = (where: string, e: any) => new Error(`${PERM} (${where}: ${e?.message || e})`);

async function keys() {
  const { data, error } = await sb.from('mi_vida_keys').select('public_key, private_key').eq('id', 1).maybeSingle();
  if (error) throw dbError('leer mi_vida_keys', error);
  if (data) return data;
  const k = webpush.generateVAPIDKeys();
  const row = { id: 1, public_key: k.publicKey, private_key: k.privateKey };
  // ignoreDuplicates: si dos peticiones llegan a la vez, gana la primera y nadie la pisa
  const { error: e2 } = await sb.from('mi_vida_keys').upsert(row, { onConflict: 'id', ignoreDuplicates: true });
  if (e2) throw dbError('guardar mi_vida_keys', e2);
  const { data: again } = await sb.from('mi_vida_keys').select('public_key, private_key').eq('id', 1).single();
  return again || row;
}

/** Envía un aviso. Devuelve { ok, status, detail } con lo que contesta Apple/Google. */
async function deliver(sub: any, payload: Record<string, unknown>, { forget = true } = {}) {
  const k = await keys();
  webpush.setVapidDetails('mailto:usadatum.support@gmail.com', k.public_key, k.private_key);
  try {
    const r = await webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 3600, urgency: 'high' });
    return { ok: true, status: r?.statusCode ?? 201, detail: '' };
  } catch (e: any) {
    const status = e?.statusCode ?? 0;
    const detail = String(e?.body || e?.message || e).slice(0, 300);
    console.log('push error', status, detail);
    // solo si el servicio dice claramente que ese aparato ya no existe (410), se olvida
    if (forget && status === 410) await sb.from('mi_vida_push').delete().eq('endpoint', sub.endpoint);
    return { ok: false, status, detail };
  }
}
const send = async (sub: any, payload: Record<string, unknown>) => (await deliver(sub, payload)).ok;

/** Fecha y hora local de una zona horaria ("Europe/Madrid"). */
function localNow(tz: string) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
  const hh = p.hour === '24' ? '00' : p.hour;
  return { date: `${p.year}-${p.month}-${p.day}`, min: +hh * 60 + +p.minute };
}
const toMin = (t: string) => {
  const [h, m] = String(t || '0:0').split(':').map(Number);
  return h * 60 + (m || 0);
};

/** Huella de la llave del contador privado (la llave en sí no está en el código). */
const STATS_KEY_HASH = 'd6f2ac6f4332a07f24a06b3739dee3b614da3130165dfa17f541619c9109fe32';

/** Resumen de la lista de espera: total, hoy, 7 días, por red y por día (hora de Madrid). Sin correos. */
function waitlistStats(rows: { at: string; src: string | null; invited_at: string | null }[]) {
  const day = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);
  const today = day(new Date());
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) days.push(day(new Date(Date.now() - i * 86400000)));
  const perDay: Record<string, number> = Object.fromEntries(days.map((d) => [d, 0]));
  const bySrc: Record<string, number> = {};
  let todayN = 0, week = 0, invited = 0;
  for (const r of rows) {
    const d = day(new Date(r.at));
    if (d === today) todayN++;
    if (days.slice(-7).includes(d)) week++;
    if (d in perDay) perDay[d]++;
    const s = r.src || 'directo';
    bySrc[s] = (bySrc[s] || 0) + 1;
    if (r.invited_at) invited++;
  }
  const last = rows.length ? rows[rows.length - 1].at : null;
  return { total: rows.length, today: todayN, week, invited, bySrc, perDay: days.map((d) => ({ d, n: perDay[d] })), last };
}

/** Minutos desde 1970 de una fecha y hora local (solo para comparar). */
const absMin = (date: string, min: number) => Date.parse(`${date}T00:00:00Z`) / 60000 + min;

/** Cada 5 minutos: a quién le toca briefing, aviso de racha o aviso de un evento. */
async function tick() {
  // los fallos apuntados se borran al año (lo promete la página de privacidad)
  const yearAgo = new Date(Date.now() - 365 * 86400000).toISOString();
  const { error: oldErr } = await sb.from('mi_vida_errors').delete().lt('at', yearAgo);
  if (oldErr) console.log('limpiar fallos viejos', oldErr.message);
  const { data: subs, error } = await sb.from('mi_vida_push').select('*');
  if (error) throw dbError('leer mi_vida_push', error);
  if (!subs?.length) return { sent: 0 };
  let sent = 0;
  // avisos de eventos: la app deja preparada la lista; aquí solo se lee esa parte (es ligera)
  const queues: Record<string, any[]> = {};
  const users = [...new Set(subs.map((s: any) => s.user_id))];
  const { data: qs } = await sb.from('mi_vida').select('user_id, q:data->pushQueue').in('user_id', users);
  for (const r of qs || []) queues[r.user_id] = Array.isArray(r.q) ? r.q : [];
  const cache: Record<string, any> = {};
  for (const s of subs) {
    const now = localNow(s.tz);
    const nowAbs = absMin(now.date, now.min);
    // ⏰ eventos cuyo aviso cae en estos últimos 5 minutos
    for (const ev of queues[s.user_id] || []) {
      const [d, t] = String(ev?.at || '').split('T');
      if (!d || !t) continue;
      const at = absMin(d, toMin(t));
      if (at > nowAbs - 5 && at <= nowAbs && (await send(s.sub, { title: ev.title || 'Evento', body: ev.body || '', url: './', tag: ev.tag || 'evento' }))) sent++;
    }
    const due = (time: string, last: string | null, on: boolean) => on && last !== now.date && now.min >= toMin(time) && now.min < toMin(time) + 60;
    const wantBrief = due(s.briefing || '07:00', s.last_briefing, s.briefing_on);
    const wantEve = due(s.evening || '20:30', s.last_evening, s.evening_on);
    // 🌙 solo si la tabla ya tiene las columnas nuevas (si no, se mandaría cada 5 minutos)
    const wantNight = 'last_night' in s && due(s.night || '22:00', s.last_night, s.night_on !== false);
    if (!wantBrief && !wantEve && !wantNight) continue;
    cache[s.user_id] ??= (await sb.from('mi_vida').select('data').eq('user_id', s.user_id).maybeSingle()).data?.data || {};
    const st = cache[s.user_id];
    if (wantBrief) {
      const b = st.briefings?.[now.date];
      const ok = await send(s.sub, { title: b?.title || 'Buenos días', body: b?.body || 'Abre Konsta para ver tu día.', url: './', tag: 'briefing' });
      await sb.from('mi_vida_push').update({ last_briefing: now.date }).eq('endpoint', s.endpoint);
      if (ok) sent++;
    }
    if (wantNight) {
      // lo planeado para mañana (la app lo deja preparado); de hoy no dice nada
      const b = st.nightBriefings?.[now.date];
      const ok = await send(s.sub, { title: b?.title || 'Mañana', body: b?.body || 'Abre Konsta para ver lo que tienes mañana.', url: './', tag: 'noche' });
      await sb.from('mi_vida_push').update({ last_night: now.date }).eq('endpoint', s.endpoint);
      if (ok) sent++;
    }
    if (wantEve) {
      // la app guarda si el día ya está "cumplido" (llegar al mínimo de hábitos); si no, basta con algo hecho
      const doneToday = st.dayOk && now.date in st.dayOk ? !!st.dayOk[now.date] : (st.completions || []).some((c: any) => c.date === now.date);
      const streak = st.briefings?.[now.date]?.streak || 0;
      if (!doneToday && streak > 0) {
        const ok = await send(s.sub, { title: `Tu racha de ${streak} ${streak === 1 ? 'día' : 'días'} está en juego`, body: 'Aún no llegas al mínimo de hábitos de hoy. Te da tiempo antes de medianoche.', url: './', tag: 'racha' });
        if (ok) sent++;
      }
      await sb.from('mi_vida_push').update({ last_evening: now.date }).eq('endpoint', s.endpoint);
    }
  }
  return { sent };
}

/** El usuario de la sesión que viene en la petición (o null si no hay o no es válida). */
const sha256 = async (t: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map((x) => x.toString(16).padStart(2, '0')).join('');

async function whoIs(req: Request) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token || token.split('.').length !== 3) return null;
  const { data, error } = await sb.auth.getUser(token);
  return error ? null : data.user;
}

/** Solo el dueño: su sesión tiene que ser la de la cuenta Nº 1. Si no lo es, `stop` es la respuesta. */
async function onlyOwner(req: Request) {
  const user = await whoIs(req);
  if (!user) return { stop: json({ ok: false, error: 'Tienes que haber iniciado sesión.' }, 401) };
  const { data: first, error } = await sb.from('mi_vida_waitlist').select('*').eq('no', 1).maybeSingle();
  if (error) throw dbError('leer mi_vida_waitlist', error);
  if (!isOwner(user, first)) return { stop: json({ ok: false, error: 'Esta página es privada.' }, 403) };
  return { first };
}

/** Avisa al dueño (como mucho una vez por hora) de que se han mirado demasiados correos en el Despacho. */
async function deskWarn() {
  const hour = new Date(Date.now() - 3600000).toISOString();
  const { data } = await sb.from('mi_vida_desk_key').update({ warned_at: new Date().toISOString() }).eq('id', 1).or(`warned_at.is.null,warned_at.lt.${hour}`).select('id');
  if (!data?.length) return;
  const { data: first } = await sb.from('mi_vida_waitlist').select('user_id').eq('no', 1).maybeSingle();
  if (!first?.user_id) return;
  const { data: subs } = await sb.from('mi_vida_push').select('sub').eq('user_id', first.user_id);
  for (const s of subs || []) await send(s.sub, { title: 'Despacho: límite de correos', body: 'Se han mirado 30 correos en una hora. Si no has sido tú, cambia la llave en la página Fundadores.', url: './', tag: 'despacho' });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const route = url.pathname.split('/').filter(Boolean).pop();
  try {
    if (route === 'key') return json({ key: (await keys()).public_key });

    if (route === 'test') {
      const { endpoint } = await req.json();
      const { data: s, error } = await sb.from('mi_vida_push').select('sub').eq('endpoint', endpoint).maybeSingle();
      if (error) throw dbError('leer mi_vida_push', error);
      if (!s) return json({ ok: false, code: 'no-device', error: 'Este aparato no está en la lista de avisos. Pulsa «Borrar» y vuelve a activarlos.' }, 404);
      const r = await deliver(s.sub, { title: '¡Los avisos funcionan!', body: 'Así te llegará tu briefing cada mañana.', url: './', tag: 'test' }, { forget: false });
      return json({ ok: r.ok, error: r.ok ? '' : `Apple/Google contestó ${r.status}: ${r.detail}` });
    }

    if (route === 'tick') {
      const r = await tick();
      // copia semanal: se mira una vez por hora y solo se hace si la última tiene 7 días. Un fallo aquí no para los avisos
      if (new Date().getUTCMinutes() < 5) {
        try {
          const c = await weeklyBackup(sb);
          if (c.made) console.log('copia hecha', c.made, 'cuentas:', c.accounts);
        } catch (e) {
          console.log('la copia ha fallado', (e as any)?.message || e);
        }
      }
      return json(r);
    }

    if (route === 'delete-me') {
      // ¿Quién lo pide? Lo dice su sesión, no el mensaje: nadie puede borrar la cuenta de otro
      const user = await whoIs(req);
      if (!user) return json({ ok: false, error: 'Tienes que haber iniciado sesión.' }, 401);
      // primero se apunta que se borra (solo el identificador): si no se puede apuntar, se avisa y no se borra a medias
      await noteDeleted(sb, user.id);
      // se borran sus filas; y aunque alguna fallara, al borrar la cuenta la base de datos borra el resto sola
      // (todas las tablas tienen «on delete cascade»)
      for (const t of ['mi_vida_push', 'mi_vida_errors', 'mi_vida']) {
        const { error } = await sb.from(t).delete().eq('user_id', user.id);
        if (error) console.log('borrar', t, error.message);
      }
      // norma 4 de Fundadores: al borrar la cuenta se borra también su sitio en la lista (y su Nº)
      const { error: wErr } = await sb.rpc('mi_vida_forget_waitlist', { uid: user.id, mail: user.email ?? null });
      if (wErr) console.log('borrar de la lista de espera', wErr.message);
      const { error } = await sb.auth.admin.deleteUser(user.id);
      if (error) {
        await forgetDeleted(sb, user.id); // la cuenta sigue viva: que no conste como borrada
        throw error;
      }
      console.log('cuenta borrada', user.id);
      return json({ ok: true });
    }

    if (route === 'error') {
      const b = await req.json().catch(() => ({}));
      const user = await whoIs(req);
      const cut = (x: unknown, n: number) => String(x ?? '').slice(0, n);
      const { error } = await sb.from('mi_vida_errors').insert({
        user_id: user?.id ?? null,
        message: cut(b.message, 500),
        stack: cut(b.stack, 2000),
        place: cut(b.place, 200),
        version: cut(b.version, 40),
        device: cut(b.device, 200),
      });
      if (error) console.log('no se pudo apuntar el fallo', error.message, cut(b.message, 200));
      return json({ ok: !error, ...(error ? { error: error.message.slice(0, 160) } : {}) });
    }
    if (route === 'seats') {
      const { data, error } = await sb.from('mi_vida_waitlist').select('no, founder').limit(100000);
      if (error) throw dbError('leer mi_vida_waitlist', error);
      return json({ ok: true, open: seatsOpen(data ?? []) });
    }
    if (route === 'join') {
      const b = await req.json().catch(() => ({}));
      // «website» es un campo invisible: las personas no lo ven, los robots de spam lo rellenan
      if (b.website) return json({ ok: true, n: 0 });
      const email = String(b.email ?? '').trim().toLowerCase().slice(0, 200);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'Ese correo no parece válido.' }, 400);
      if (b.consent !== true) return json({ ok: false, error: 'Falta marcar la casilla de privacidad.' }, 400);
      const src = String(b.src ?? '').replace(/[^\w-]/g, '').slice(0, 30) || null;
      // si ya estaba apuntado no se duplica ni se cambia nada: se le dice su número
      const row = { email, src, consent: consentProof(b.consent_text) };
      const add = (r: Record<string, unknown>) => sb.from('mi_vida_waitlist').upsert(r, { onConflict: 'email', ignoreDuplicates: true });
      // el permiso de opinión va aparte del de la lista (docs/legal/casilla-opinion.md); sin él, el campo queda vacío
      const feedback = feedbackProof(b.feedback);
      let { error } = await add(feedback ? { ...row, feedback } : row);
      // si la columna aún no existe en la nube, se apunta igual (sin permiso de opinión): nadie se queda fuera
      if (error && feedback && /feedback/.test(error.message)) { console.log('falta la columna feedback', error.message); ({ error } = await add(row)); }
      if (error) throw dbError('apuntar en mi_vida_waitlist', error);
      const { data: me } = await sb.from('mi_vida_waitlist').select('*').eq('email', email).single();
      // su Nº guardado para siempre; si la nube aún no lo tiene, se cuenta como antes
      let n = me!.no as number | null;
      if (!n) n = (await sb.from('mi_vida_waitlist').select('id', { count: 'exact', head: true }).lte('id', me!.id)).count ?? 0;
      const already = Date.now() - Date.parse(me!.at) > 60000;
      return json({ ok: true, n, already });
    }
    if (route === 'founder') {
      // ¿Es Fundador quien ha iniciado sesión? La primera vez que entra con el correo con el que se
      // apuntó, se apunta para siempre que ya tiene cuenta (user_id + joined_at) y, si es Nº 1–50, Fundador.
      const user = await whoIs(req);
      if (!user) return json({ ok: false, error: 'Tienes que haber iniciado sesión.' }, 401);
      const email = String(user.email ?? '').trim().toLowerCase();
      const { data: rows, error } = await sb.from('mi_vida_waitlist').select('*').or(`user_id.eq.${user.id},email.eq."${email}"`).limit(1);
      if (error) throw dbError('leer mi_vida_waitlist', error);
      let me = rows?.[0];
      if (!me) return json({ ok: true, founder: false });
      // solo con el correo confirmado: así nadie se hace pasar por otro creando una cuenta con su correo
      if (!me.user_id && user.email_confirmed_at && me.no) {
        // ¿le toca plaza? Nº 1–50, o el siguiente si alguien dejó la suya libre
        const { data: all } = await sb.from('mi_vida_waitlist').select('no, founder').limit(100000);
        const joined_at = new Date().toISOString();
        const founder = founderNos([...(all ?? []).filter((r) => r.no !== me.no), { ...me, joined_at }]).has(me.no);
        const upd = { user_id: user.id, joined_at, founder };
        const { data, error: e2 } = await sb.from('mi_vida_waitlist').update(upd).eq('id', me.id).is('user_id', null).select('*').single();
        if (e2) console.log('apuntar fundador', e2.message);
        else me = data;
      }
      return json({ ok: true, founder: !!me.founder && me.user_id === user.id, no: me.no ?? null, joined_at: me.joined_at ?? null });
    }
    if (route === 'fundadores') {
      // ¿Quién lo pide? Su sesión tiene que ser la del dueño (la cuenta del Nº 1). Se comprueba siempre, antes de leer nada más
      const { first, stop } = await onlyOwner(req);
      if (stop) return stop;
      if (!ready(first)) return json({ ok: false, error: 'Falta un paso en Supabase: pegar las tres columnas nuevas.' }, 503);
      const b = await req.json().catch(() => ({}));
      if (b.action) {
        const no = Number(b.no);
        const { data: row, error } = await sb.from('mi_vida_waitlist').select('*').eq('no', Number.isInteger(no) ? no : 0).gt('no', 1).eq('founder', true).maybeSingle();
        if (error) throw dbError('leer mi_vida_waitlist', error);
        if (!row) return json({ ok: false, error: 'No encuentro a esa persona. Recarga la página.' }, 404);
        const c = change(row, b);
        if (!c.set) return json({ ok: false, error: c.error }, 409);
        const { data: saved, error: e2 } = await sb.from('mi_vida_waitlist').update(c.set).eq('id', row.id).select('*').single();
        if (e2) throw dbError('guardar en mi_vida_waitlist', e2);
        return json({ ok: true, person: person(saved) });
      }
      // solo Fundadores con cuenta: a los demás no se les puede escribir desde aquí, así que su correo no sale del robot
      const { data: rows, error } = await sb.from('mi_vida_waitlist').select('*').gt('no', 1).eq('founder', true).order('no').limit(1000);
      if (error) throw dbError('leer mi_vida_waitlist', error);
      return json({ ok: true, people: (rows ?? []).map((r) => person(r)) });
    }
    if (route === 'stats') {
      // Contador privado de la lista de espera (usadatum.pages.dev/contador#llave).
      // Solo devuelve números, nunca correos. La llave solo la tiene el dueño; aquí se guarda
      // su huella (SHA-256), que no sirve para adivinarla.
      const b = await req.json().catch(() => ({}));
      if ((await sha256(String(b.key ?? ''))) !== STATS_KEY_HASH) return json({ ok: false, error: 'Llave incorrecta' }, 403);
      const { data, error } = await sb.from('mi_vida_waitlist').select('at, src, invited_at').order('id').limit(100000);
      if (error) throw dbError('leer mi_vida_waitlist', error);
      // fecha de la última copia de seguridad (null si las copias están apagadas)
      const backup = BACKUP_KEY ? await copies(sb).then((l) => ({ last: copyDate(l[0]), n: l.length }), () => ({ last: null, n: 0 })) : null;
      return json({ ok: true, ...waitlistStats(data ?? []), backup });
    }
    if (route === 'despacho') {
      const [r, status] = await desk(sb, (await req.json().catch(() => null)) ?? {}, deskWarn, MARKETING);
      return json(r, status);
    }
    if (route === 'despacho-llave') {
      const { stop } = await onlyOwner(req);
      if (stop) return stop;
      const [r, status] = await deskKey(sb, (await req.json().catch(() => null)) ?? {});
      return json(r, status);
    }
    return json({ ok: false, error: 'Ruta desconocida' }, 404);
  } catch (e) {
    console.log('error', e);
    return json({ ok: false, error: String((e as any)?.message || e) }, 500);
  }
});

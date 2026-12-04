// Robot de "Mi vida" en Supabase (Edge Function). Se pega tal cual en:
// Supabase → Edge Functions → Deploy a new function → Via Editor → nombre: mi-vida
//
//  GET  /mi-vida/key            → llave pública para activar notificaciones (se crea sola la primera vez)
//  POST /mi-vida/apunta?t=TOKEN → lo que mandan los Atajos de Apple (Apple Pay, Salud, Siri)
//  GET  /mi-vida/apunta?t=TOKEN&tipo=texto&texto=...  → lo mismo, para atajos sencillos
//  POST /mi-vida/test           → { endpoint } manda una notificación de prueba a ese aparato
//  POST /mi-vida/tick           → lo llama el reloj cada 5 min: envía briefings y avisos de racha
//
// Todo lo que lee o escribe lo hace con la llave de servicio, que Supabase le da al robot
// automáticamente (nunca sale de Supabase).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (obj: unknown, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

/** Llaves VAPID (las de las notificaciones): se generan la primera vez y se guardan. */
async function keys() {
  const { data } = await sb.from('mi_vida_keys').select('public_key, private_key').eq('id', 1).maybeSingle();
  if (data) return data;
  const k = webpush.generateVAPIDKeys();
  const row = { id: 1, public_key: k.publicKey, private_key: k.privateKey };
  await sb.from('mi_vida_keys').upsert(row);
  return row;
}

/** Envía un aviso. Devuelve { ok, status, detail } con lo que contesta Apple/Google. */
async function deliver(sub: any, payload: Record<string, unknown>, { forget = true } = {}) {
  const k = await keys();
  webpush.setVapidDetails('mailto:avisos@mi-vida.app', k.public_key, k.private_key);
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

/** Cada 5 minutos: a quién le toca briefing o aviso de racha. */
async function tick() {
  const { data: subs } = await sb.from('mi_vida_push').select('*');
  let sent = 0;
  const cache: Record<string, any> = {};
  for (const s of subs || []) {
    const now = localNow(s.tz);
    const due = (time: string, last: string | null, on: boolean) => on && last !== now.date && now.min >= toMin(time) && now.min < toMin(time) + 60;
    const wantBrief = due(s.briefing || '07:00', s.last_briefing, s.briefing_on);
    const wantEve = due(s.evening || '20:30', s.last_evening, s.evening_on);
    if (!wantBrief && !wantEve) continue;
    cache[s.user_id] ??= (await sb.from('mi_vida').select('data').eq('user_id', s.user_id).maybeSingle()).data?.data || {};
    const st = cache[s.user_id];
    if (wantBrief) {
      const b = st.briefings?.[now.date];
      const ok = await send(s.sub, { title: b?.title || '☀️ Buenos días', body: b?.body || 'Abre Mi vida para ver tu día.', url: './', tag: 'briefing' });
      await sb.from('mi_vida_push').update({ last_briefing: now.date }).eq('endpoint', s.endpoint);
      if (ok) sent++;
    }
    if (wantEve) {
      // la app guarda si el día ya está "cumplido" (llegar al mínimo de hábitos); si no, basta con algo hecho
      const doneToday = st.dayOk && now.date in st.dayOk ? !!st.dayOk[now.date] : (st.completions || []).some((c: any) => c.date === now.date);
      const streak = st.briefings?.[now.date]?.streak || 0;
      if (!doneToday && streak > 0) {
        const ok = await send(s.sub, { title: `🔥 Tu racha de ${streak} ${streak === 1 ? 'día' : 'días'} está en juego`, body: 'Aún no llegas al mínimo de hábitos de hoy. Te da tiempo antes de medianoche.', url: './', tag: 'racha' });
        if (ok) sent++;
      }
      await sb.from('mi_vida_push').update({ last_evening: now.date }).eq('endpoint', s.endpoint);
    }
  }
  return { sent };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const route = url.pathname.split('/').filter(Boolean).pop();
  try {
    if (route === 'key') return json({ key: (await keys()).public_key });

    if (route === 'apunta') {
      const token = url.searchParams.get('t') || req.headers.get('x-token') || '';
      const { data: tk } = await sb.from('mi_vida_tokens').select('user_id').eq('token', token).maybeSingle();
      if (!token || !tk) return json({ ok: false, error: 'Código incorrecto. Cópialo de nuevo desde la app.' }, 401);
      let payload: Record<string, unknown> = Object.fromEntries(url.searchParams);
      delete payload.t;
      if (req.method === 'POST') {
        const text = await req.text();
        try {
          payload = { ...payload, ...JSON.parse(text) };
        } catch {
          if (text.trim()) payload = { ...payload, tipo: payload.tipo || 'texto', texto: text.trim() };
        }
      }
      await sb.from('mi_vida_inbox').insert({ user_id: tk.user_id, payload });
      return json({ ok: true, mensaje: '✅ Apuntado en Mi vida' });
    }

    if (route === 'test') {
      const { endpoint } = await req.json();
      const { data: s } = await sb.from('mi_vida_push').select('sub').eq('endpoint', endpoint).maybeSingle();
      if (!s) return json({ ok: false, error: 'Este aparato no tiene avisos activados' }, 404);
      const r = await deliver(s.sub, { title: '✅ ¡Los avisos funcionan!', body: 'Así te llegará tu briefing cada mañana.', url: './', tag: 'test' }, { forget: false });
      return json({ ok: r.ok, error: r.ok ? '' : `Apple/Google contestó ${r.status}: ${r.detail}` });
    }

    if (route === 'tick') return json(await tick());
    return json({ ok: false, error: 'Ruta desconocida' }, 404);
  } catch (e) {
    console.log('error', e);
    return json({ ok: false, error: String(e) }, 500);
  }
});

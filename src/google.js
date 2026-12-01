// Sincronización con Google Calendar desde el navegador, sin servidor propio y gratis.
// Usa el inicio de sesión oficial de Google (Google Identity Services, OAuth 2.0 "token")
// y la API (interfaz de programación) de Google Calendar v3.
// Necesita un "ID de cliente" que tú creas gratis en Google Cloud (ver docs/google-calendar.md).

const SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const API = 'https://www.googleapis.com/calendar/v3/calendars/primary';
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid';

let token = null;
let tokenExp = 0;

function loadGis() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('No se pudo cargar el inicio de sesión de Google. ¿Hay internet?'));
    document.head.appendChild(s);
  });
}

/** Pide permiso (la primera vez abre la ventana de Google). El permiso dura 1 hora. */
export async function connect(clientId) {
  if (!clientId) throw new Error('Falta el ID de cliente');
  if (token && Date.now() < tokenExp - 60000) return token;
  await loadGis();
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (r) => {
        if (r.error) return reject(new Error(r.error_description || r.error));
        token = r.access_token;
        tokenExp = Date.now() + (r.expires_in || 3600) * 1000;
        resolve(token);
      },
      error_callback: (e) => reject(new Error(e?.type === 'popup_closed' ? 'Has cerrado la ventana de Google.' : e?.message || 'Google ha rechazado la conexión.')),
    });
    client.requestAccessToken();
  });
}

export function disconnect() {
  if (token && window.google?.accounts?.oauth2) window.google.accounts.oauth2.revoke(token, () => {});
  token = null;
  tokenExp = 0;
}

export const isConnected = () => !!token && Date.now() < tokenExp;

async function api(path, { method = 'GET', body, params } = {}) {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  const res = await fetch(`${API}${path}${qs}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    token = null;
    throw new Error('El permiso de Google ha caducado. Vuelve a conectar.');
  }
  if (!res.ok && !(method === 'DELETE' && (res.status === 404 || res.status === 410))) throw new Error(`Google respondió ${res.status}`);
  return method === 'DELETE' || res.status === 204 ? null : res.json();
}

const pad = (n) => String(n).padStart(2, '0');
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Convierte un evento de Google al formato de la app. */
export function fromGoogle(g) {
  const allDay = !!g.start?.date;
  const s = allDay ? null : new Date(g.start.dateTime);
  const e = allDay ? null : new Date(g.end.dateTime);
  return {
    googleId: g.id,
    title: g.summary || '(sin título)',
    date: allDay ? g.start.date : localDate(s),
    start: allDay ? null : localTime(s),
    end: allDay ? null : localTime(e),
    allDay,
    link: g.htmlLink,
    updated: g.updated,
    miVidaId: g.extendedProperties?.private?.miVidaId ?? null,
  };
}

/** Convierte un evento de la app al formato de Google. */
export function toGoogle(ev) {
  const base = { summary: ev.title, extendedProperties: { private: { miVidaId: ev.id } }, reminders: { useDefault: true } };
  if (ev.allDay) {
    const next = new Date(`${ev.date}T12:00:00`);
    next.setDate(next.getDate() + 1);
    return { ...base, start: { date: ev.date }, end: { date: localDate(next) } };
  }
  return { ...base, start: { dateTime: `${ev.date}T${ev.start}:00`, timeZone: TZ }, end: { dateTime: `${ev.date}T${ev.end}:00`, timeZone: TZ } };
}

async function listEvents(from, to) {
  const out = [];
  let pageToken;
  do {
    const r = await api('/events', {
      params: { timeMin: new Date(`${from}T00:00:00`).toISOString(), timeMax: new Date(`${to}T23:59:59`).toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250', ...(pageToken ? { pageToken } : {}) },
    });
    out.push(...(r.items || []).filter((g) => g.status !== 'cancelled'));
    pageToken = r.nextPageToken;
  } while (pageToken);
  return out.map(fromGoogle);
}

/**
 * Sincroniza en los dos sentidos:
 *  1) Envía a Google los eventos de la app nuevos, cambiados o borrados (si "push" está activado).
 *  2) Lee tus eventos de Google (de 2 semanas atrás a 3 meses vista) para verlos en la agenda.
 *  3) Si moviste en Google un evento creado en la app, la app se actualiza.
 * Modifica `state` y devuelve un resumen.
 */
export async function sync(state, { from, to }) {
  const res = { sent: 0, updated: 0, deleted: 0, read: 0, pulled: 0 };
  if (state.google.push) {
    for (const ev of state.events) {
      if (ev.deleted) {
        if (ev.googleId) await api(`/events/${encodeURIComponent(ev.googleId)}`, { method: 'DELETE' });
        res.deleted++;
      } else if (!ev.googleId) {
        const g = await api('/events', { method: 'POST', body: toGoogle(ev) });
        ev.googleId = g.id;
        ev.syncedAt = g.updated;
        ev.dirty = false;
        res.sent++;
      } else if (ev.dirty) {
        const g = await api(`/events/${encodeURIComponent(ev.googleId)}`, { method: 'PATCH', body: toGoogle(ev) });
        ev.syncedAt = g.updated;
        ev.dirty = false;
        res.updated++;
      }
    }
    state.events = state.events.filter((e) => !e.deleted);
  }
  const items = await listEvents(from, to);
  state.google.events = [];
  for (const g of items) {
    const mine = g.miVidaId && state.events.find((e) => e.id === g.miVidaId);
    if (mine) {
      if (!mine.dirty && g.updated && (!mine.syncedAt || g.updated > mine.syncedAt)) {
        Object.assign(mine, { title: g.title, date: g.date, start: g.start ?? mine.start, end: g.end ?? mine.end, allDay: g.allDay, syncedAt: g.updated, googleId: g.googleId });
        res.pulled++;
      }
    } else {
      state.google.events.push(g);
      res.read++;
    }
  }
  state.google.lastSync = new Date().toISOString();
  return res;
}

/** Crea (o actualiza) los recordatorios como eventos semanales con aviso en Google Calendar. */
export async function pushReminders(state) {
  const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  let n = 0;
  for (const r of state.reminders) {
    if (!r.days?.length) continue;
    const now = new Date();
    let d = new Date(now);
    for (let i = 0; i < 7; i++) {
      const wd = ((d.getDay() + 6) % 7) + 1;
      if (r.days.includes(wd)) break;
      d.setDate(d.getDate() + 1);
    }
    const date = localDate(d);
    const [h, m] = r.time.split(':').map(Number);
    const endMin = h * 60 + m + 5;
    const body = {
      summary: r.title,
      start: { dateTime: `${date}T${r.time}:00`, timeZone: TZ },
      end: { dateTime: `${date}T${pad(Math.floor(endMin / 60) % 24)}:${pad(endMin % 60)}:00`, timeZone: TZ },
      recurrence: [`RRULE:FREQ=WEEKLY;BYDAY=${r.days.map((x) => days[x - 1]).join(',')}`],
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 0 }] },
      extendedProperties: { private: { miVidaReminder: r.id } },
    };
    if (r.googleId) await api(`/events/${encodeURIComponent(r.googleId)}`, { method: 'PATCH', body });
    else r.googleId = (await api('/events', { method: 'POST', body })).id;
    n++;
  }
  return n;
}

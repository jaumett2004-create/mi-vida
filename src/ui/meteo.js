// METAR y TAF de tus aeropuertos, traducidos línea a línea.
// 1) Intenta leerlos en directo de aviationweather.gov (gratis, sin clave).
// 2) Si no puede, usa metar.json, que el robot de GitHub actualiza cada hora.
// 3) Si no hay internet, enseña lo último que se guardó en el dispositivo.
import { ic, emoIc } from './icons.js';
import { decodeMetar, decodeTaf } from '../state/metar.js';
import { esc, openSheet, toast } from './dom.js';

const CACHE_KEY = 'mi-vida-metar';
const API = 'https://aviationweather.gov/api/data';
export const DEFAULT_AIRPORTS = ['LEMD', 'LEBL'];
const SUGGEST = [
  ['LEMD', 'Madrid-Barajas'], ['LEBL', 'Barcelona'], ['LEPA', 'Palma'], ['LEMG', 'Málaga'], ['LEAL', 'Alicante'], ['LEVC', 'Valencia'],
  ['LEZL', 'Sevilla'], ['LEBB', 'Bilbao'], ['LEST', 'Santiago'], ['LEGR', 'Granada'], ['LECU', 'Cuatro Vientos'], ['LELC', 'Murcia'],
  ['LESA', 'Salamanca'], ['LEJR', 'Jerez'], ['LERS', 'Reus'], ['LEGE', 'Girona'], ['LEZG', 'Zaragoza'], ['LEVD', 'Valladolid'],
  ['GCLP', 'Gran Canaria'], ['GCXO', 'Tenerife Norte'], ['GCTS', 'Tenerife Sur'], ['LPPT', 'Lisboa'], ['EGLL', 'Londres-Heathrow'], ['LFPG', 'París-CDG'],
];
const NAMES = Object.fromEntries(SUGGEST);
const KIND_ICON = { info: 'ℹ️', wind: '🌬️', vis: '👁️', wx: '🌧️', cloud: '☁️', temp: '🌡️', pres: '🧭', trend: '🔮', unknown: '❓' };

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}
function writeCache(v) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(v));
  } catch {
    /* sin espacio: da igual */
  }
}

async function getJson(url, ms = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

/** Carga METAR y TAF de una lista de aeropuertos. Devuelve { updated, source, stations }. */
export async function loadWeather(ids) {
  const out = { updated: new Date().toISOString(), source: 'directo', stations: {} };
  try {
    const [m, t] = await Promise.all([getJson(`${API}/metar?ids=${ids.join(',')}&format=json`), getJson(`${API}/taf?ids=${ids.join(',')}&format=json`).catch(() => [])]);
    for (const x of m || []) {
      const id = x.icaoId || x.stationId;
      if (id && (x.rawOb || x.raw_text)) out.stations[id] = { ...(out.stations[id] || {}), metar: x.rawOb || x.raw_text, name: x.name ? String(x.name).split(',')[0].trim() : undefined, at: x.reportTime || x.obsTime };
    }
    for (const x of t || []) {
      const id = x.icaoId || x.stationId;
      if (id && (x.rawTAF || x.raw_text)) out.stations[id] = { ...(out.stations[id] || {}), taf: x.rawTAF || x.raw_text };
    }
    if (!Object.keys(out.stations).length) throw new Error('vacío');
  } catch {
    // respaldo: lo que dejó el robot
    try {
      const r = await getJson('./metar.json');
      out.source = 'robot';
      out.updated = r.updated;
      for (const id of ids) if (r.stations?.[id]) out.stations[id] = r.stations[id];
    } catch {
      const c = readCache();
      if (!c) throw new Error('sin datos');
      return { ...c, source: 'guardado' };
    }
  }
  const prev = readCache();
  writeCache({ ...out, stations: { ...(prev?.stations || {}), ...out.stations } });
  return out;
}

/** Hora del METAR (DDHHMMZ) a "hace X min" aproximado. */
function obsAgo(time) {
  const m = /^(\d{2})(\d{2})(\d{2})Z$/.exec(time || '');
  if (!m) return '';
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), +m[1], +m[2], +m[3]));
  if (d > now) d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, +m[1], +m[2], +m[3]));
  const min = Math.round((now - d) / 60000);
  const local = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  return `${local} hora local · ${min < 60 ? `hace ${min} min` : `hace ${Math.floor(min / 60)} h ${min % 60} min`}`;
}

const nameOf = (id, st) => st?.name || NAMES[id] || id;

/** Tarjetita resumen para "Lo esencial". */
export function meteoSummaryHtml(airports, wx) {
  if (!wx) return '';
  const rows = airports
    .map((id) => {
      const s = wx.stations[id];
      if (!s?.metar) return '';
      const m = decodeMetar(s.metar);
      const w = m.wind ? (m.wind.kt < 1 ? 'calma' : `${Math.round(m.wind.kt)} kt${m.wind.gust ? ` G${m.wind.gust}` : ''}`) : '';
      return `<button class="mt-sum" data-meteo-go="${id}"><b>${id}</b><span class="mt-cat" style="--c:${m.cat.color}">${m.cat.name}</span><small>${esc(nameOf(id, s))}</small><span>${m.temp !== null ? `${m.temp} °C` : ''}${w ? ` · ${ic('wind')} ${w}` : ''}</span></button>`;
    })
    .join('');
  return rows ? `<h3 class="ess-h">${ic('plane')} Tus aeropuertos <small>METAR de ahora</small></h3><div class="mt-sums">${rows}</div>` : '';
}

/** La sección entera. */
export function meteoHtml({ airports, sel, wx, status }) {
  const chips = `<div class="mt-apts">${airports.map((id) => `<button class="${id === sel ? 'on' : ''}" data-apt="${id}">${id}</button>`).join('')}<button data-apt-add aria-label="Añadir aeropuerto">＋</button></div>`;
  if (!wx) return `${chips}<p class="paper-msg">${status === 'loading' ? 'Pidiendo el tiempo a los aeropuertos…' : 'No se ha podido leer el tiempo. Comprueba la conexión.<br/><button class="btn small" data-meteo-reload>Reintentar</button>'}</p>`;
  const s = wx.stations[sel];
  const mins = wx.updated ? Math.max(0, Math.round((Date.now() - new Date(wx.updated)) / 60000)) : null;
  const when = mins === null ? '' : mins < 60 ? `, recogidos hace ${mins} min` : `, recogidos hace ${Math.floor(mins / 60)} h`;
  const src = { directo: 'en directo', robot: `del robot (cada hora${when})`, guardado: `guardados en tu móvil (sin conexión${when})` }[wx.source];
  if (!s?.metar && !s?.taf) return `${chips}<p class="paper-msg">No hay datos de ${esc(sel)} ahora mismo. ${wx.source !== 'directo' ? 'El respaldo solo incluye los aeropuertos principales; prueba más tarde con conexión.' : '¿Seguro que el código OACI es correcto?'}</p>`;
  const m = s.metar ? decodeMetar(s.metar) : null;
  const t = s.taf ? decodeTaf(s.taf) : null;
  const line = (l) => `<li class="mt-l ${l.kind}"><code>${esc(l.code)}</code><span>${emoIc(KIND_ICON[l.kind] || '')} ${esc(l.text)}</span></li>`;
  return `
    ${chips}
    <article class="mt-card">
      <header class="mt-head">
        <div><h2>${esc(sel)} <small>${esc(nameOf(sel, s))}</small></h2>${m ? `<p>${obsAgo(m.time)}</p>` : ''}</div>
        ${m ? `<span class="mt-badge" style="--c:${m.cat.color}"><b>${m.cat.name}</b><small>${m.cat.text}</small></span>` : ''}
      </header>
      ${
        m
          ? `<h3 class="mt-h">METAR · el tiempo de ahora</h3>
        <pre class="mt-raw">${esc(s.metar)}</pre>
        <ol class="mt-lines">${m.lines.map(line).join('')}</ol>`
          : ''
      }
      ${
        t
          ? `<h3 class="mt-h">TAF · la previsión</h3>
        <pre class="mt-raw">${esc(s.taf)}</pre>
        ${t.groups.map((g) => `<div class="mt-group"><h4>${esc(g.title)}${g.code && !/^\d{4}\//.test(g.code) ? ` <code>${esc(g.code)}</code>` : ''}</h4><ol class="mt-lines">${g.lines.map(line).join('')}</ol></div>`).join('')}`
          : '<p class="note">Este aeropuerto no publica TAF (pasa en los pequeños).</p>'
      }
      <p class="ess-note">Datos ${src} de aviationweather.gov. Para estudiar y curiosear: para volar de verdad, consulta siempre las fuentes oficiales (AEMET, AIS). Horas en UTC salvo donde dice «hora local».</p>
    </article>`;
}

/** Hoja para añadir aeropuertos favoritos. */
export function openAirports(app, onDone) {
  const cur = app.state.settings.airports || DEFAULT_AIRPORTS;
  openSheet({
    title: `${ic('plane')} Tus aeropuertos`,
    body: `
      <label class="field">Código OACI (4 letras)<input name="icao" maxlength="4" autocapitalize="characters" placeholder="Ej.: LEMG" style="text-transform:uppercase" /></label>
      <div class="chips" data-pick>${[...cur.filter((id) => !NAMES[id]).map((id) => [id, 'tuyo']), ...SUGGEST].map(([id, n]) => `<button type="button" data-v="${id}" class="${cur.includes(id) ? 'on' : ''}">${id} · ${n}</button>`).join('')}</div>
      <p class="note">Toca para añadir o quitar. Los códigos de España empiezan por LE (península y Baleares) o GC (Canarias). Máximo 8.</p>`,
    submitLabel: 'Guardar',
    onMount: (box) =>
      box.querySelector('[data-pick]').addEventListener('click', (e) => {
        const b = e.target.closest('[data-v]');
        if (b) b.classList.toggle('on');
      }),
    onSubmit: (f, form) => {
      const list = [...form.querySelectorAll('[data-pick] .on')].map((b) => b.dataset.v);
      const typed = String(f.get('icao') || '').trim().toUpperCase();
      if (typed) {
        if (!/^[A-Z]{4}$/.test(typed)) return toast('El código OACI tiene 4 letras (ej.: LEMD)'), false;
        if (!list.includes(typed)) list.push(typed);
      }
      const next = [...new Set(list)].slice(0, 8);
      if (!next.length) return toast('Deja al menos un aeropuerto'), false;
      app.act((st) => void (st.settings.airports = next), { undoable: false, silent: true });
      onDone?.(typed || null);
    },
  });
}

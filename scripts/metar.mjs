// Robot: descarga los METAR y TAF de los aeropuertos españoles (y algunos europeos)
// del servicio público y gratuito aviationweather.gov, y los guarda en metar.json.
// La app los usa si no puede leerlos en directo desde el móvil.
// Uso: node scripts/metar.mjs dist/metar.json
import { writeFileSync } from 'node:fs';

export const AIRPORTS = [
  // Península y Baleares
  'LEMD', 'LEBL', 'LEPA', 'LEMG', 'LEAL', 'LEVC', 'LEZL', 'LEBB', 'LEST', 'LEGR', 'LEIB', 'LEMH', 'LEAM', 'LEJR', 'LERS', 'LEXJ',
  'LESO', 'LEVX', 'LEAS', 'LEZG', 'LECO', 'LELN', 'LEMI', 'LESA', 'LEVD', 'LEGE', 'LEBZ', 'LEVT', 'LEPP', 'LERL', 'LEGT', 'LETO',
  'LECU', 'LEMO', 'LEHC', 'LELC', 'LEAB', 'LERJ', 'LEBG', 'LECH', 'LEDA', 'LESU',
  // Canarias
  'GCLP', 'GCXO', 'GCTS', 'GCRR', 'GCFV', 'GCLA', 'GCHI', 'GCGM',
  // Europa
  'LPPT', 'LPPR', 'LPFR', 'LFPG', 'LFPO', 'EGLL', 'EGKK', 'EHAM', 'EDDF', 'EDDM', 'LIRF', 'LIMC', 'LSZH', 'EBBR', 'EIDW',
];

const API = 'https://aviationweather.gov/api/data';

async function getJson(url, timeout = 20000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'MiVida/1.0 (app personal)', Accept: 'application/json', Origin: 'https://github.io' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { data: await res.json(), cors: res.headers.get('access-control-allow-origin') };
  } finally {
    clearTimeout(t);
  }
}

const rawOf = (x, keys) => keys.map((k) => x?.[k]).find((v) => typeof v === 'string' && v.trim());

export async function fetchWeather(ids = AIRPORTS) {
  const out = { updated: new Date().toISOString(), cors: null, stations: {} };
  const chunks = [];
  for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30));
  for (const c of chunks) {
    try {
      const { data, cors } = await getJson(`${API}/metar?ids=${c.join(',')}&format=json`);
      out.cors ??= cors;
      for (const m of Array.isArray(data) ? data : []) {
        const id = m.icaoId || m.stationId;
        const raw = rawOf(m, ['rawOb', 'raw_text', 'rawText']);
        if (id && raw) (out.stations[id] ??= {}).metar = raw;
        if (id && m.name) out.stations[id].name = String(m.name).split(',')[0].trim();
      }
    } catch (e) {
      console.warn('METAR', c[0], e.message);
    }
    try {
      const { data } = await getJson(`${API}/taf?ids=${c.join(',')}&format=json`);
      for (const t of Array.isArray(data) ? data : []) {
        const id = t.icaoId || t.stationId;
        const raw = rawOf(t, ['rawTAF', 'raw_text', 'rawText']);
        if (id && raw) (out.stations[id] ??= {}).taf = raw;
      }
    } catch (e) {
      console.warn('TAF', c[0], e.message);
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2] || 'metar.json';
  const w = await fetchWeather();
  const n = Object.keys(w.stations).length;
  console.log(`METAR/TAF: ${n} aeropuertos · CORS del servicio: ${w.cors ?? 'no'}`);
  writeFileSync(file, JSON.stringify(w));
}

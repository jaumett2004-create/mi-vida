// Cloudflare Pages: /metar.json con el tiempo de los aeropuertos, guardado 15 minutos.
// En GitHub ese archivo lo deja hecho un robot cada hora; aquí se pide cuando alguien lo necesita.
import { AIRPORTS, fetchWeather } from '../scripts/metar-datos.mjs';

export async function onRequestGet({ request, waitUntil }) {
  const cache = globalThis.caches?.default;
  const key = new Request(new URL('/metar.json', request.url));
  const hit = await cache?.match(key);
  if (hit) return hit;
  const w = await fetchWeather(AIRPORTS, 8000); // el móvil no espera más
  const ok = Object.keys(w.stations).length > 0;
  const res = new Response(JSON.stringify(w), { status: ok ? 200 : 502, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': ok ? 'public, max-age=900' : 'no-store' } });
  if (ok && cache) waitUntil(cache.put(key, res.clone()));
  return res;
}

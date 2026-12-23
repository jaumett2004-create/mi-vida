// Robot: guarda en un archivo los METAR y TAF que descarga metar-datos.mjs.
// Uso: node scripts/metar.mjs dist/metar.json
import { writeFileSync } from 'node:fs';
import { fetchWeather } from './metar-datos.mjs';

const file = process.argv[2] || 'metar.json';
const w = await fetchWeather();
const n = Object.keys(w.stations).length;
console.log(`METAR/TAF: ${n} aeropuertos · CORS del servicio: ${w.cors ?? 'no'}`);
writeFileSync(file, JSON.stringify(w));

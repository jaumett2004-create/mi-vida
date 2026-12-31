// Convierte la lista de Marketing (docs/marketing/videos-programados.json) en supabase/functions/mi-vida/marketing.js,
// que va dentro del robot. Lo lanza «Actualizar robot de avisos» antes de subir el robot, así que Marketing solo toca el JSON.
// Antes de escribir, comprueba la lista: si algo está mal escrito, se para y dice qué.
import { readFileSync, writeFileSync } from 'node:fs';
import { marketingRows } from '../supabase/functions/mi-vida/despacho.js';
const list = JSON.parse(readFileSync('docs/marketing/videos-programados.json', 'utf8'));
const n = marketingRows(list).length;
writeFileSync('supabase/functions/mi-vida/marketing.js', `// NO TOCAR: se rehace solo desde docs/marketing/videos-programados.json (scripts/despacho-sync.mjs).\nexport default ${JSON.stringify({ videos: list.videos }, null, 1)};\n`);
console.log(`Vídeos de Marketing: ${list.videos.length} (${n} fichas, una por red).`);

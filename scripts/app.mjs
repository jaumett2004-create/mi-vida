// Prepara la app para Cloudflare Pages (konsta-app.pages.dev): comando «npm run build:app», carpeta «dist».
// La lista de espera el Despacho y el Portal viven en usadatum.pages.dev: aquí no se publican.
import { rmSync, writeFileSync } from 'node:fs';
for (const f of ['apuntate.html', 'apuntate-img', 'despacho.html', 'copias.html', 'portal']) rmSync(`dist/${f}`, { recursive: true, force: true });
writeFileSync('dist/_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/sw.js\n  Cache-Control: no-cache\n/fundadores*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n');
console.log('App lista en dist/');

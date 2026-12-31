// Prepara la web pública (dist-web/): la página nueva como portada (desde el 29 dic 2026) + privacidad.
// Se usa en Cloudflare Pages: comando «npm run build:web», carpeta de salida «dist-web».
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
rmSync('dist-web', { recursive: true, force: true });
mkdirSync('dist-web');
// portada: la página nueva, con menú (aprobada por Legal y por el usuario el 29 dic 2026).
// Las direcciones viejas (/apuntate, /nueva) llevan a la portada: ver _redirects abajo.
cpSync('dist/nueva.html', 'dist-web/index.html');
cpSync('dist/privacidad.html', 'dist-web/privacidad.html');
// Despacho Konsta (maqueta, 31 dic): usadatum.pages.dev/despacho. Normas de Legal en docs/legal/despacho.md
cpSync('dist/despacho.html', 'dist-web/despacho.html');
// Portal «Mis apps»: usadatum.pages.dev/portal. Viene del repositorio app-tracker. Normas de Legal en docs/legal/portal.md
cpSync('dist/portal', 'dist-web/portal', { recursive: true });
// copias de seguridad: crear la llave y abrir una copia (todo pasa en el ordenador de quien la abre)
cpSync('dist/copias.html', 'dist-web/copias.html');
// términos de uso: se publican en cuanto App cree public/terminos.html
if (existsSync('dist/terminos.html')) cpSync('dist/terminos.html', 'dist-web/terminos.html');
cpSync('dist/icons', 'dist-web/icons', { recursive: true });
// demo: la app de verdad, sin nube y con datos de ejemplo, dentro del móvil de /nueva (usadatum.pages.dev/demo/)
if (existsSync('dist-demo/index.html')) {
  cpSync('dist-demo', 'dist-web/demo', { recursive: true });
  cpSync('dist/icons', 'dist-web/demo/icons', { recursive: true });
  const seed = readFileSync('scripts/demo-seed.js', 'utf8');
  const page = readFileSync('dist-web/demo/index.html', 'utf8').replace('<head>', `<head>\n<meta name="robots" content="noindex">\n<script>${seed}</script>`);
  writeFileSync('dist-web/demo/index.html', page);
}
// plantilla «Mi 2027» (Marketing, aprobada por el usuario el 30 dic): escondida, se consigue comentando «2027» en el vídeo.
// Sin enlaces desde ninguna página y fuera de Google. usadatum.pages.dev/mi2027 → el PDF
cpSync('docs/marketing/plantilla/mi-2027-konsta.pdf', 'dist-web/mi2027.pdf');
// pantallas y letra de la página de apúntate
cpSync('dist/apuntate-img', 'dist-web/apuntate-img', { recursive: true });
// Despacho: nada de fuera (ni estadísticas de Cloudflare, ni letras), solo la propia web y el robot
const DESPACHO_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://fbhkpswrmqqrnkzxwyks.supabase.co; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
// Portal: igual, y sin guiones escritos dentro de la página (todo va en archivos)
const PORTAL_CSP = DESPACHO_CSP.replace("script-src 'self' 'unsafe-inline'", "script-src 'self'");
writeFileSync('dist-web/_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/demo/*\n  X-Robots-Tag: noindex, nofollow\n  X-Frame-Options: SAMEORIGIN\n/despacho*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store, no-transform\n  X-Frame-Options: DENY\n  Content-Security-Policy: ' + DESPACHO_CSP + '\n/portal/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-cache, no-transform\n  X-Frame-Options: DENY\n  Content-Security-Policy: ' + PORTAL_CSP + '\n/mi2027*\n  X-Robots-Tag: noindex, nofollow\n  Content-Disposition: inline; filename="Mi-2027-Konsta.pdf"\n/copias*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n  X-Frame-Options: DENY\n');
// Enlaces cortos para las bios: usadatum.pages.dev/ig → apúntate con ?src=instagram
// el contador viejo se quitó el 31 dic 2026 (lo sustituye el Despacho): su dirección lleva al Despacho
// y las direcciones viejas de la portada no dan error: llevan a la nueva (con su ?src= si lo traen)
writeFileSync('dist-web/_redirects', '/ig /?src=instagram 302\n/tt /?src=tiktok 302\n/yt /?src=youtube 302\n/apuntate.html / 301\n/apuntate / 301\n/nueva.html / 301\n/nueva / 301\n/mi2027 /mi2027.pdf 302\n/mi2027/ /mi2027.pdf 302\n/contador /despacho 301\n/contador.html /despacho 301\n');
console.log('Web lista en dist-web/');

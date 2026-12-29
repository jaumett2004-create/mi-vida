// Prepara la web pública (dist-web/): la página de «apúntate» como portada + privacidad.
// Se usa en Cloudflare Pages: comando «npm run build:web», carpeta de salida «dist-web».
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
rmSync('dist-web', { recursive: true, force: true });
mkdirSync('dist-web');
cpSync('dist/apuntate.html', 'dist-web/index.html');
cpSync('dist/apuntate.html', 'dist-web/apuntate.html');
cpSync('dist/privacidad.html', 'dist-web/privacidad.html');
// contador privado de apuntados: se abre con usadatum.pages.dev/contador#llave
cpSync('dist/contador.html', 'dist-web/contador.html');
// copias de seguridad: crear la llave y abrir una copia (todo pasa en el ordenador de quien la abre)
cpSync('dist/copias.html', 'dist-web/copias.html');
// términos de uso: se publican en cuanto App cree public/terminos.html
if (existsSync('dist/terminos.html')) cpSync('dist/terminos.html', 'dist-web/terminos.html');
// la página nueva (prototipo para cuando se cobre): usadatum.pages.dev/nueva, sin salir en Google
cpSync('dist/nueva.html', 'dist-web/nueva.html');
cpSync('dist/icons', 'dist-web/icons', { recursive: true });
// demo: la app de verdad, sin nube y con datos de ejemplo, dentro del móvil de /nueva (usadatum.pages.dev/demo/)
if (existsSync('dist-demo/index.html')) {
  cpSync('dist-demo', 'dist-web/demo', { recursive: true });
  cpSync('dist/icons', 'dist-web/demo/icons', { recursive: true });
  const seed = readFileSync('scripts/demo-seed.js', 'utf8');
  const page = readFileSync('dist-web/demo/index.html', 'utf8').replace('<head>', `<head>\n<meta name="robots" content="noindex">\n<script>${seed}</script>`);
  writeFileSync('dist-web/demo/index.html', page);
}
// pantallas y letra de la página de apúntate
cpSync('dist/apuntate-img', 'dist-web/apuntate-img', { recursive: true });
writeFileSync('dist-web/_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/contador*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n/nueva*\n  X-Robots-Tag: noindex, nofollow\n/demo/*\n  X-Robots-Tag: noindex, nofollow\n  X-Frame-Options: SAMEORIGIN\n/copias*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n  X-Frame-Options: DENY\n');
// Enlaces cortos para las bios: usadatum.pages.dev/ig → apúntate con ?src=instagram
writeFileSync('dist-web/_redirects', '/ig /?src=instagram 302\n/tt /?src=tiktok 302\n/yt /?src=youtube 302\n');
console.log('Web lista en dist-web/');

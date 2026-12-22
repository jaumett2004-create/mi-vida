// Prepara la web pública (dist-web/): la página de «apúntate» como portada + privacidad.
// Se usa en Cloudflare Pages: comando «npm run build:web», carpeta de salida «dist-web».
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
rmSync('dist-web', { recursive: true, force: true });
mkdirSync('dist-web');
cpSync('dist/apuntate.html', 'dist-web/index.html');
cpSync('dist/apuntate.html', 'dist-web/apuntate.html');
cpSync('dist/privacidad.html', 'dist-web/privacidad.html');
// contador privado de apuntados: se abre con usadatum.pages.dev/contador#llave
cpSync('dist/contador.html', 'dist-web/contador.html');
// invitaciones (privada, misma llave): usadatum.pages.dev/invitar#llave
cpSync('dist/invitar.html', 'dist-web/invitar.html');
// términos de uso: se publican en cuanto App cree public/terminos.html
if (existsSync('dist/terminos.html')) cpSync('dist/terminos.html', 'dist-web/terminos.html');
cpSync('dist/icons', 'dist-web/icons', { recursive: true });
// pantallas y letra de la página de apúntate
cpSync('dist/apuntate-img', 'dist-web/apuntate-img', { recursive: true });
writeFileSync('dist-web/_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/contador*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n/invitar*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n');
// Enlaces cortos para las bios: usadatum.pages.dev/ig → apúntate con ?src=instagram
writeFileSync('dist-web/_redirects', '/ig /?src=instagram 302\n/tt /?src=tiktok 302\n/yt /?src=youtube 302\n');
console.log('Web lista en dist-web/');

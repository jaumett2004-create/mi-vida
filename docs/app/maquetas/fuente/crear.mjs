// Crea las dos maquetas del vídeo «Tú decides» en un solo archivo cada una, sin nada de internet.
// Uso (desde la raíz del repositorio): node docs/app/maquetas/fuente/crear.mjs
// Coge la letra, los dibujos y el orbe DE VERDAD de la app. No forma parte de la app.
import fs from 'node:fs';
const b64 = (p) => fs.readFileSync(p).toString('base64');
const orb = fs.readFileSync('src/ui/halo/orb.js', 'utf8');
const shader = orb.slice(orb.indexOf('const REACH'), orb.indexOf('const rgb ='));
const icons = fs.readFileSync('src/ui/icons.js', 'utf8');
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons.match(new RegExp(`^  ${n}: '(.*)',`, 'm'))[1]}</svg>`;
const font = (n, w, p) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${b64(p)}) format('woff2')}`;
const css = [
  font('Urbanist', 400, 'public/apuntate-img/urbanist-400.woff2'),
  font('Urbanist', 500, 'public/apuntate-img/urbanist-500.woff2'),
  font('Doto', 800, 'node_modules/@fontsource/doto/files/doto-latin-800-normal.woff2'),
  fs.readFileSync(new URL('comun.css', import.meta.url), 'utf8'),
].join('\n');
const lib = fs.readFileSync(new URL('comun.js', import.meta.url), 'utf8').replace('/*SHADER*/', () => shader);
const logo = `data:image/png;base64,${b64('public/icons/konsta-icon-192.png')}`;
for (const [f, title] of [['hoy-no-puedo', 'Hoy no puedo'], ['carta-futuro', 'Carta a tu yo de dentro de un mes']]) {
  const part = (x) => fs.readFileSync(new URL(`${f}.${x}`, import.meta.url), 'utf8').replace(/\{\{ic:(\w+)\}\}/g, (_, n) => ic(n));
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${title} · Konsta (maqueta)</title><style>${css}\n${part('css')}</style></head><body><div id="s"><canvas id="fx" width="780" height="1688"></canvas><div class="logo"><img src="${logo}" alt="">Konsta</div>${part('html')}</div><script>${lib}\n${part('js')}\nstartDemo();</script></body></html>`;
  fs.writeFileSync(new URL(`../${f}.html`, import.meta.url), html);
  console.log(f, Math.round(html.length / 1024) + ' KB');
}

// Genera docs/app/emojis/maqueta.png: tres estilos para los dibujos propios de Moke.  node docs/app/emojis/maqueta.mjs
import { createRequire } from 'module';
import { ic } from '../../../src/ui/icons.js';
const { chromium } = createRequire(process.env.NODE_PATH + '/')('playwright');
const N = {
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  trophy: '<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0zM7.500 5.500H4.500c0 3 1 4.700 3.300 5M16.500 5.500h3c0 3-1 4.700-3.300 5M12 14v3.500M8.500 20h7a3 3 0 0 0-3.500-2.500A3 3 0 0 0 8.500 20z"/>',
  coffee: '<path d="M5 9.500h11.500V15a4.500 4.500 0 0 1-4.500 4.500H9.500A4.500 4.500 0 0 1 5 15zM16.500 11H18a2.300 2.300 0 0 1 0 4.600h-1.600M8.500 6.500V4.500M12.500 6.500V4.500"/>',
  jar: '<path d="M7 8.500h10a2 2 0 0 1 2 2V18a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 18v-7.500a2 2 0 0 1 2-2zM5 14.500h14"/><circle cx="12" cy="4.300" r="1.800"/>',
  home: '<path d="M4 11l8-7 8 7v7.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9.500 20.500V14h5v6.500"/>',
  drop: '<path d="M12 3.500c3.500 4 6 6.800 6 10.300a6 6 0 0 1-12 0c0-3.500 2.500-6.300 6-10.300z"/><path d="M9 14.200a3 3 0 0 0 2.500 2.800"/>',
  run: '<circle cx="14.500" cy="4.800" r="1.800"/><path d="M6 10.500l3.500-2.500 3.700 1-2.700 5 3.500 2.500V21M13.200 9l2 3h3.300M10 14.500L8.500 18H5"/>',
  food: '<path d="M7.500 3.500V20.500M4.500 3.500v4a3 3 0 0 0 6 0v-4M16.500 20.500V3.500c-2 1-3 3.500-3 6.500 0 2 1 3 3 3"/>',
  gift: '<path d="M4 9h16v3.500H4zM5.500 12.500h13v8h-13zM12 9v11.500M12 9C9 9 7.300 7.800 7.300 6.200 7.300 3.500 11 3.500 12 9zM12 9c3 0 4.700-1.200 4.700-2.800C16.700 3.500 13 3.500 12 9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>',
};
const g = (n) => (N[n] ? `<svg class="ic" viewBox="0 0 24 24">${N[n].replace(/(\d)00\b/g, (m, d, i, s) => (s.slice(0, i).match(/\.\d?$/) ? d : m))}</svg>` : ic(n));
// ámbito → colores
const K = { v: ['#a596ff', '#6a45ff'], p: ['#ff9be6', '#d048f0'], f: ['#ffb36b', '#ff5a2a'], i: ['#8cc4ff', '#3a6dff'], m: ['#8ff7b8', '#25b878'], l: ['#e0f26a', '#6cc85a'] };
const SET = [['checkCircle', 'l'], ['calendar', 'f'], ['book', 'p'], ['dumbbell', 'i'], ['moon', 'v'], ['euro', 'm'], ['flame', 'f'], ['drop', 'i'], ['coffee', 'f'], ['trophy', 'l'], ['target', 'p'], ['jar', 'm'], ['run', 'i'], ['food', 'l'], ['home', 'f'], ['gift', 'p'], ['sun', 'f'], ['bell', 'v']];
const e = (n, k) => `<i class="e" style="--a:${K[k][0]};--b:${K[k][1]}">${g(n)}</i>`;
const rows = [['drop', 'i', 'Beber agua', '3 de 8 vasos'], ['jar', 'm', 'Hucha del viaje', '120 € de 400 €'], ['bell', 'v', 'Avisos', 'Cada mañana a las 8:00']];
const st = (c, t, d) => `<section class="${c}"><h2>${t}</h2><p>${d}</p><div class="g">${SET.map(([n, k]) => e(n, k)).join('')}</div>${['n', 'd'].map((m) => `<div class="x ${m}">${rows.map(([n, k, a, b]) => `<div class="r">${e(n, k)}<span><b>${a}</b><small>${b}</small></span></div>`).join('')}</div>`).join('')}</section>`;
const html = `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;width:1000px;padding:44px;background:#0b0b0e;color:#fff;font:400 23px/1.3 Urbanist,Inter,system-ui,sans-serif}
section{margin-bottom:54px;display:grid;grid-template-columns:1fr 1fr;gap:0 24px}h2,section>p,.g{grid-column:1/3}h2{margin:0;font-weight:600;font-size:36px}section>p{margin:4px 0 24px;color:#a5a5ae}
.g{display:grid;grid-template-columns:repeat(9,1fr);gap:22px 10px;justify-items:center;margin-bottom:28px}.e{width:76px;height:76px;display:grid;place-items:center;flex:none}.ic{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;width:48px;height:48px}
.x{padding:16px 22px;border-radius:34px;background:#17171b}.x.d{background:#f3f0ea;color:#16161a}.r{display:flex;align-items:center;gap:16px;padding:9px 0}.r b{display:block;font-weight:500;font-size:24px}.r small{color:#8b8b94;font-size:19px}.r .e{width:62px;height:62px}.r .ic{width:36px;height:36px}
.A .e{color:var(--a)}.A .d .e{color:var(--b)}
.B .e{border-radius:50%;color:#fff;background:radial-gradient(circle at 50% 46%,#000 14%,rgba(0,0,0,.55) 46%,transparent 78%),linear-gradient(160deg,var(--a),var(--b));box-shadow:0 0 24px -6px var(--b),inset 0 0 0 1.5px rgba(255,255,255,.25)}.B .ic{width:38px;height:38px}.B .r .ic{width:30px;height:30px}
.C .e{border-radius:36%;color:#fff;background:radial-gradient(circle at 28% 14%,rgba(255,255,255,.6),transparent 46%),linear-gradient(150deg,var(--a),var(--b));box-shadow:0 8px 22px -10px var(--b)}.C .ic{width:42px;height:42px;stroke-width:1.9;color:#101014}.C .r .ic{width:34px;height:34px}</style>
${st('A', 'A · Línea', 'Como los de la bienvenida: fino y limpio, cada ámbito con su color')}${st('B', 'B · Halo', 'Un orbe oscuro con la luz del ámbito, igual que tus tarjetas')}${st('C', 'C · Caramelo', 'Ficha de color con brillo, como el botón activo de la barra')}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.screenshot({ path: new URL('maqueta.png', import.meta.url).pathname, fullPage: true }); await b.close();

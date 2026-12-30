// Plantilla «Mi 2027» en PDF: hoja del año, ejemplo relleno y niveles 1 a 4. Uso: NODE_PATH=$(npm root -g) node hacer.cjs
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ANO = 2027, NIVELES = [2, 3, 4, 5], META = 25; // hábitos de cada nivel · días completos para subir
const R = path.join(__dirname, '..', '..', '..');
const face = (n, w, p) => `@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(R, p)).toString('base64')})}`;
const l = (v = '', w = '') => `<i class="l" style="flex:${w ? '0 0 ' + w : '1 1 0'}">${v ? `<em>${v}</em>` : ''}</i>`;
const t = (s) => `<span>${s}</span>`; const row = (...x) => `<div class="r">${x.join('')}</div>`;
let oid = 0;
const orb = (s) => { const id = 'o' + ++oid; return `<svg style="width:${s};height:${s};display:block" viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7feaff"/><stop offset=".45" stop-color="#5a68ff"/><stop offset="1" stop-color="#a98bff"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${id})"/></svg>`; };
// Las dos curvas, calculadas de verdad: 1,01^d y 0,99^d
const W = 210, H = 92, max = 1.01 ** 365;
const curve = (b) => Array.from({ length: 74 }, (_, i) => { const d = i * 5; return `${(d / 365 * W).toFixed(1)} ${(H - (b ** d) / max * (H - 6)).toFixed(1)}`; }).join('L');
const graf = `<svg class="graf" viewBox="-2 0 ${W + 6} ${H + 16}"><path d="M0 ${H}H${W}" stroke="#c9ccd6" stroke-width=".8"/>
<path d="M${curve(1.01)}" fill="none" stroke="#5a5cff" stroke-width="3" stroke-linecap="round"/><path d="M${curve(0.99)}" fill="none" stroke="#9a9daa" stroke-width="2.2" stroke-dasharray="1 4" stroke-linecap="round"/>
<circle cx="${W}" cy="6" r="4" fill="#5a5cff"/><g font-size="9" fill="#5b5f6b"><text x="0" y="${H + 12}">1 de enero</text><text x="${W}" y="${H + 12}" text-anchor="end">31 de diciembre</text></g>
<g font-size="11" font-weight="700"><text x="6" y="18" fill="#4346e8">1 % mejor cada día</text><text x="6" y="32" fill="#4346e8">más de 37 veces mejor</text><text x="6" y="52" fill="#6d707c">1 % peor cada día: casi 0</text></g></svg>`;
const pie = `<footer><span><b>¿Mucho papel?</b> En Konsta lo marcas con un toque: <a href="https://usadatum.pages.dev">usadatum.pages.dev</a></span><span><b>Konsta</b> · De constancia.</span></footer>`;

const anual = (e = {}) => `<div class="a anual"><header><h1>Mi ${ANO}</h1>${orb('15mm')}</header>
<section><h2><b>1</b>Quién quiero ser</h2>${row(t('Este año quiero convertirme en'), l(e.ser))}${row(t('Así me veo el 31 de diciembre:'), l(e.veo))}${row(t('Este año dejo atrás:'), l(e.dejo))}</section>
<section><h2><b>2</b>Cómo</h2>${row(t('Cada día'), l(e.dia))}
${row(t('Dormir'), l(e.dormir, '18mm'), t('horas'), '<u></u>', t('Entrenar'), l(e.entrenar, '18mm'), t('días a la semana'))}
${row(t('Estudiar o leer'), l(e.leer))}${row(t('Cuando llegue a'), l(e.llegue), t('me regalo'), l(e.regalo))}</section>
<section><h2><b>3</b>Para los días malos</h2>
<div class="man"><p style="flex:1"><strong>Un día a la vez.</strong>No hace falta un gran cambio. Un 1 % hoy.<br>Mañana no existe todavía, y ayer ya pasó.<br>Un día a la vez.</p><div>${graf}<div style="font-size:7.5pt;color:#5b5f6b">Es un dibujo de la idea, no una medida exacta.</div></div></div>
${row(t('Mi mantra, si quiero otro:'), l(e.mantra))}${row(t('Mi mínimo (en un día malo, con esto me vale):'), l(e.minimo))}
<div class="carta"><b>Carta para mi yo de un día malo</b><br>Si estás leyendo esto, hoy te está costando. Recuerda que…${[0, 1, 2].map((i) => row(l(e.carta?.[i]))).join('')}</div>
${row(t('Firma'), l(e.firma), t('Fecha'), l(e.fecha, '12mm'), t(`/ 01 / ${ANO}`))}</section>
<footer><span><b>Konsta</b> · De constancia.</span><a href="https://usadatum.pages.dev">usadatum.pages.dev</a></footer></div>`;

const escalera = (n) => `<div class="esc">${NIVELES.map((h, i) => `<div class="${i + 1 === n ? 'on' : ''}" style="height:${9 + i * 4}mm">${h}</div>`).join('')}</div>`;
const nivel = (n, e = {}) => { const h = NIVELES[n - 1], cols = h > 3 ? 16 : 11, last = n === NIVELES.length;
  const falla = (e.fallos || []).flat(); const ok = e.fallos ? Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => !falla.includes(d)).length : '';
  return `<div class="a nivel n${h}"><header><div><h1>Nivel ${n}</h1><p class="sub">${h} hábitos</p></div><div>${escalera(n)}<p class="s" style="text-align:right;margin-top:1mm">Hábitos en cada nivel</p></div></header>
<div class="r" style="margin-top:2mm">${t('Mes:')}${l(e.mes, '45mm')}<u></u><b style="color:#4346e8">Un día a la vez.</b></div>
<main>${Array.from({ length: h }, (_, k) => { const x = e.h?.[k] || []; return `<section><div class="r"><h2><b>${k + 1}</b></h2>${l(x[0])}</div><div class="r m">${t('Cuándo:')}${l(x[1])}${t('Mi mínimo:')}${l(x[2])}</div>
<div class="dias" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({ length: 31 }, (_, i) => `<i class="${e.fallos && !e.fallos[k].includes(i + 1) ? 'x' : ''}">${i + 1}</i>`).join('')}</div></section>`; }).join('')}</main>
<div class="fin"><div class="r">${t('Días con todo marcado:')}${l(ok, '16mm')}${t('Lo que más me ha ayudado:')}${l(e.ayuda)}</div>
<div class="sube"><p><strong>¿${META} días o más?</strong> ${last ? 'Ya lo tienes. Sigue así.' : 'Sube de nivel y añade un hábito.'}<br><strong>¿Menos?</strong> Repite este nivel. También cuenta.</p><p class="op"><s class="${e.sube ? 'v' : ''}"></s>${last ? 'Me quedo aquí' : `Subo al nivel ${n + 1}`}<br><s></s>Repito el nivel ${n}</p></div></div>${pie}</div>`; };

const ej1 = { ser: 'alguien que acaba lo que empieza', veo: 'con el curso aprobado y durmiendo bien', dejo: 'el «mañana empiezo»', dia: 'un rato para mí, sin móvil', dormir: '8', entrenar: '3', leer: '10 páginas al día', llegue: '30 días leyendo', regalo: 'un libro nuevo', mantra: 'Poco, pero hoy.', minimo: 'una página', carta: ['no es el primer día malo, y de los otros saliste.', 'Haz solo tu mínimo. Hoy eso ya es mucho.', 'Estoy orgullosa de ti.'], firma: 'Lucía', fecha: '01' };
const ej2 = { mes: 'enero', h: [['Leer 10 páginas', 'en la cama, a las 23:00', 'una página'], ['Salir a andar', 'después de comer', 'cinco minutos']], fallos: [[9, 20], [6, 9, 17, 24]], ayuda: 'el libro en la almohada', sube: true };
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Mi ${ANO} · Konsta</title><style>
${face('U', 500, 'docs/marketing/reels/orbe/urbanist-latin-500-normal.woff2')}${face('U', 700, 'docs/marketing/reels/orbe/urbanist-latin-700-normal.woff2')}${face('C', 500, 'docs/marketing/plantilla/caveat-latin-500.woff2')}
@page a{size:210mm 297mm;margin:0}@page b{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0}body{font:500 11.5pt/1.3 U;color:#15161c;-webkit-print-color-adjust:exact}
.hoja{page:a;break-after:page}.hoja:last-child{break-after:auto}
.a{width:210mm;height:297mm;padding:12mm 15mm 9mm;display:flex;flex-direction:column;overflow:hidden;background:#fff}
header{display:flex;justify-content:space-between;align-items:center}h1{font:700 40pt/1 U;letter-spacing:-.03em}.sub{font-size:15pt;margin-top:1.5mm}
h2{font:700 15pt/1.1 U;letter-spacing:-.01em;margin-bottom:1mm;display:flex;gap:2.5mm;align-items:baseline}h2 b{color:#5a5cff}
section{border-top:.5mm solid #15161c;padding-top:3.2mm;margin-top:5mm}
.r{display:flex;align-items:flex-end;gap:1.6mm;height:10.2mm;white-space:nowrap}.r u{flex:1}.l{border-bottom:.25mm solid #8d909c;height:0;margin-bottom:1mm;position:relative}
em{position:absolute;left:1.5mm;bottom:-.6mm;font:500 19pt/1 C;color:#1c36b8;white-space:nowrap}.s{font-size:9pt;color:#5b5f6b}
.man{display:flex;gap:5mm;align-items:center;background:#f2f3fb;border-radius:4mm;padding:3.5mm 5mm;margin-top:1.5mm}.man p{font-size:11pt;white-space:nowrap;line-height:1.4}.man strong{font-size:18pt;line-height:1.25;letter-spacing:-.02em;display:block}
.graf{width:76mm;display:block;font-family:U}.carta{border:.3mm solid #8d909c;border-radius:4mm;padding:3mm 5mm 4mm;margin-top:3mm}.carta .r{height:9mm}.carta .l{margin-bottom:0}
footer{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:9pt;color:#5b5f6b}footer b,a{color:#15161c;font-weight:700;text-decoration:none}
.esc{display:flex;gap:1.5mm;align-items:flex-end;justify-content:flex-end}.esc div{width:12mm;border-radius:2mm;background:#eceefa;color:#6d707c;font:700 13pt U;text-align:center;padding-top:1.6mm}.esc .on{background:#5a5cff;color:#fff}
.nivel main{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}.nivel section{margin:0}.nivel h2{font-size:20pt;margin:0 1mm 0 0}.nivel .m{font-size:10.5pt;color:#5b5f6b}
.dias{display:grid;gap:2mm;margin-top:4mm;justify-items:center}.dias i{width:var(--d);height:var(--d);border:.35mm solid #5a5cff;border-radius:50%;display:flex;align-items:center;justify-content:center;font:500 9pt U;color:#777b88}.dias .x{background:#1c36b8;border-color:#1c36b8;color:#fff}
.n2{--d:14mm}.n3{--d:10.6mm}.n4{--d:9.2mm}.n5{--d:7.9mm}.n5 .dias i{font-size:8pt}.n3 .dias{margin-top:3mm;gap:1.4mm}.n4 .dias,.n5 .dias{gap:1.4mm;margin-top:3mm}.n3 main .r,.n4 main .r{height:9.2mm}.n5 .r{height:8.2mm}.n5 section{padding-top:1mm}.n5 .dias{gap:1mm;margin-top:2.2mm}
.fin{margin-bottom:5mm}.sube{display:flex;justify-content:space-between;align-items:center;background:#f2f3fb;border-radius:4mm;padding:4mm 6mm;margin-top:4mm;line-height:1.6}.op{white-space:nowrap;font-weight:700}s{display:inline-block;width:4.2mm;height:4.2mm;border:.35mm solid #15161c;border-radius:1mm;margin-right:2mm;vertical-align:-.7mm;background:#fff}s.v{background:#1c36b8;border-color:#1c36b8}
.ej{page:b;break-after:page;width:297mm;height:210mm;padding:9mm 13mm 0;overflow:hidden;background:#f2f3fb}.ej h1{font-size:26pt}.ej .dos{display:flex;justify-content:space-between;margin-top:5mm}.mini{width:130.2mm;height:184.1mm;overflow:hidden;border-radius:2mm;border:.25mm solid #c9ccd6;zoom:1}.mini .a{transform:scale(.62);transform-origin:0 0}
</style><body><div class="hoja">${anual()}</div>
<div class="ej"><div style="display:flex;justify-content:space-between;align-items:baseline"><h1>Así se rellena</h1><p>Un ejemplo inventado. El tuyo será distinto.</p></div><div class="dos"><div class="mini">${anual(ej1)}</div><div class="mini">${nivel(1, ej2)}</div></div></div>
${NIVELES.map((_, i) => `<div class="hoja">${nivel(i + 1)}</div>`).join('')}</body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  console.log('desborda (px):', await p.evaluate(() => JSON.stringify([...document.querySelectorAll('.a,.nivel main')].map((e) => e.scrollHeight - e.clientHeight)) + ' textos que no caben: ' + [...document.querySelectorAll('em')].filter((e) => e.offsetWidth + 6 > e.parentElement.offsetWidth).map((e) => e.textContent)));
  await p.pdf({ path: path.join(__dirname, `mi-${ANO}-konsta.pdf`), preferCSSPageSize: true, printBackground: true }); await b.close(); })();

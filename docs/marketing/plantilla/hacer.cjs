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
<section><h2><b>2</b>Cómo</h2>${row(t('Empiezo solo con dos hábitos. Cada día:'))}${row('<b class="num">1</b>', l(e.h1))}${row('<b class="num">2</b>', l(e.h2))}<p class="s" style="margin-top:1.5mm"><b>Ideas:</b> andar 20 minutos · leer 10 páginas · dormir 8 horas · beber más agua · estudiar una hora · hacer la cama</p>
${row(t('Cuando llegue a'), l(e.llegue), t('me regalo'), l(e.regalo))}</section>
<section><h2><b>3</b>Para los días malos</h2>
<div class="man"><p style="flex:1"><strong>Un día a la vez.</strong>No hace falta un gran cambio. Un 1 % hoy.<br>Mañana no existe todavía, y ayer ya pasó.<br>Un día a la vez.</p><div>${graf}<div style="font-size:7.5pt;color:#5b5f6b">Es un dibujo de la idea, no una medida exacta.</div></div></div>
${row(t('Mi mantra, si quiero otro:'), l(e.mantra))}${row(t('Mi mínimo (en un día malo, con esto me vale):'), l(e.minimo))}
<div class="carta"><b>Carta para mi yo de un día malo</b><br>Si estás leyendo esto, hoy te está costando. Recuerda que…${[0, 1, 2].map((i) => row(l(e.carta?.[i]))).join('')}</div>
${row(t('Firma'), l(e.firma), t('Fecha'), l(e.fecha, '12mm'), t(`/ 01 / ${ANO}`))}</section>
<footer><span><b>Konsta</b> · De constancia.</span><a href="https://usadatum.pages.dev">usadatum.pages.dev</a></footer></div>`;

const escalera = (n) => `<div class="esc">${NIVELES.map((h, i) => `<div class="${i + 1 === n ? 'on' : ''}" style="height:${9 + i * 4}mm">${h}</div>`).join('')}</div>`;
const DIAS = Array.from({ length: 31 }, (_, i) => i + 1), IDEAS = {
  Cuerpo: ['Andar 20 minutos', 'Beber más agua', 'Entrenar', 'Comer fruta', 'Estirar 5 minutos'],
  Mente: ['Leer 10 páginas', 'Estudiar una hora', 'Escribir una línea', 'Practicar inglés', 'Respirar 5 minutos'],
  Descanso: ['Dormir 8 horas', 'Móvil fuera del cuarto', 'Cenar sin pantallas', 'Acostarme a mi hora', 'Un rato sin móvil'],
  Orden: ['Hacer la cama', 'Recoger 10 minutos', 'Preparar el día siguiente', 'Dejar la ropa lista', 'Fregar al acabar'],
};
// Cuantos más hábitos, menos ideas: [alto de fila en mm, ideas por columna]
const TAM = { 2: [27, 5], 3: [24, 3], 4: [22, 1], 5: [22, 0] };
const nivel = (n, e = {}) => { const h = NIVELES[n - 1], last = n === NIVELES.length;
  const ok = e.no ? DIAS.filter((d) => !e.no.slice(0, h).flat().includes(d)).length : '';
  const fila = (nom, k) => `<tr><th>${nom}</th>${DIAS.map((d) => `<td class="${d % 7 ? '' : 'sem'}">${e.no && !e.no[k].includes(d) ? '<q>x</q>' : ''}</td>`).join('')}</tr>`;
  return `<div class="b" style="--f:${TAM[h][0]}mm"><header><div><h1>Nivel ${n}</h1><p class="sub">${h} hábitos</p></div>
<div style="width:112mm"><div class="r">${t('Mes:')}${l(e.mes)}</div><div class="r">${t('Me estoy convirtiendo en')}${l(e.ser)}</div></div>
<div>${escalera(n)}<p class="s" style="text-align:right;margin-top:1mm">Hábitos en cada nivel</p></div></header>
<table><thead><tr><th>Si lo haces, marca la casilla</th>${DIAS.map((d) => `<th class="${d % 7 ? '' : 'sem'}">${d}</th>`).join('')}</tr></thead><tbody>
${Array.from({ length: h }, (_, k) => fila(`<div class="r"><b>${k + 1}</b>${l(e.h?.[k])}</div>`, k)).join('')}</tbody></table>
${TAM[h][1] ? `<div class="ideas"><p><b>Ideas</b> Elige una o inventa la tuya.</p><div>${Object.entries(IDEAS).map(([c, x]) => `<ul><li><b>${c}</b></li>${x.slice(0, TAM[h][1]).map((y) => `<li>${y}</li>`).join('')}</ul>`).join('')}</div></div>` : ''}
<div class="fin"><div style="flex:1"><div class="r">${t(`Días con los ${h} hábitos marcados:`)}${l(ok, '16mm')}<u></u><b style="color:#4346e8">Un día a la vez.</b></div><div class="r">${t('Lo que más me ha ayudado:')}${l(e.ayuda)}</div></div>
<div class="sube"><p><strong>¿${META} días o más?</strong> ${last ? 'Ya lo tienes. Sigue así.' : 'Sube y añade un hábito.'}<br><strong>¿Menos?</strong> Repite nivel. También cuenta.</p><p class="op"><s class="${e.sube ? 'v' : ''}"></s>${last ? 'Me quedo aquí' : `Subo al nivel ${n + 1}`}<br><s></s>Repito el nivel ${n}</p></div></div>${pie}</div>`; };

const ej1 = { ser: 'alguien que acaba lo suyo', veo: 'con el curso aprobado y durmiendo bien', dejo: 'el «mañana empiezo»', h1: 'leer 10 páginas', h2: 'salir a andar', llegue: '30 días leyendo', regalo: 'un libro nuevo', mantra: 'Poco, pero hoy.', minimo: 'una página', carta: ['no es el primer día malo, y de los otros saliste.', 'Haz solo tu mínimo. Hoy eso ya es mucho.', 'Estoy orgullosa de ti.'], firma: 'Lucía', fecha: '01' };
const ej2 = { mes: 'enero', ser: 'alguien que acaba lo suyo', h: ['Leer 10 páginas', 'Salir a andar'], no: [[9, 20], [6, 9, 17, 24]], ayuda: 'el libro en la almohada', sube: true };
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Mi ${ANO} · Konsta</title><style>
${face('U', 500, 'docs/marketing/reels/orbe/urbanist-latin-500-normal.woff2')}${face('U', 700, 'docs/marketing/reels/orbe/urbanist-latin-700-normal.woff2')}${face('C', 500, 'docs/marketing/plantilla/caveat-latin-500.woff2')}
@page a{size:210mm 297mm;margin:0}@page b{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0}body{font:500 11.5pt/1.3 U;color:#15161c;-webkit-print-color-adjust:exact}
.hoja{page:a;break-after:page}.niv{page:b;break-after:page}.niv:last-child{break-after:auto}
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
.b{width:297mm;height:210mm;padding:10mm 12mm 7mm;display:flex;flex-direction:column;overflow:hidden;background:#fff}.b .r{height:9mm}
table{border-collapse:collapse;width:100%;table-layout:fixed;margin:4mm 0 3mm;display:table}td{border:.2mm solid #aeb1bd;padding:0;text-align:center;position:relative}thead th{height:8mm;font:700 9.5pt U;border-left:.2mm solid #aeb1bd}thead th:first-child{width:56mm;border-left:0;text-align:left;font:500 9.5pt U;color:#5b5f6b}
tbody th{text-align:left;padding-left:1.5mm;font:500 11pt U;border-top:.2mm solid #aeb1bd;border-bottom:.2mm solid #aeb1bd;padding-right:3mm}tbody th b{color:#5a5cff;font-size:14pt;width:5mm}tbody .r{height:7mm}tbody tr{height:var(--f)}.num{color:#5a5cff;font-size:15pt;width:5mm}.ideas{margin:auto 0;font-size:11pt;color:#5b5f6b}.ideas>p{margin-bottom:2mm}.ideas>p b{font-size:13pt;color:#15161c;margin-right:2mm}.ideas>div{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}ul{list-style:none;padding:0;line-height:1.6}li b{color:#4346e8}.sem{border-right:.5mm solid #6d707c!important}
q{quotes:none;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:500 24pt/1 C;color:#1c36b8;padding-bottom:1.5mm}
.fin{margin:auto 0 3mm;display:flex;gap:9mm;align-items:center}.fin .sube{margin:0;gap:9mm}
.sube{display:flex;justify-content:space-between;align-items:center;background:#f2f3fb;border-radius:4mm;padding:4mm 6mm;margin-top:4mm;line-height:1.6}.op{white-space:nowrap;font-weight:700}s{display:inline-block;width:4.2mm;height:4.2mm;border:.35mm solid #15161c;border-radius:1mm;margin-right:2mm;vertical-align:-.7mm;background:#fff}s.v{background:#1c36b8;border-color:#1c36b8}
.ej{page:b;break-after:page;width:297mm;height:210mm;padding:9mm 13mm 0;overflow:hidden;background:#f2f3fb}.ej h1{font-size:26pt}.ej .dos{display:flex;justify-content:space-between;margin-top:6mm}.mini{overflow:hidden;border-radius:2mm;border:.25mm solid #c9ccd6}.m1{width:119.7mm;height:169.3mm}.m2{width:145.5mm;height:102.9mm}.m1 .a{zoom:.57}.m2 .b{zoom:.49}.pasos{margin-top:8mm;width:145.5mm}.pasos p{display:flex;gap:4mm;align-items:baseline;font-size:12.5pt;margin-bottom:4.5mm}.pasos b{color:#5a5cff;font-size:17pt;width:5mm}
</style><body><div class="hoja">${anual()}</div>
<div class="ej"><div style="display:flex;justify-content:space-between;align-items:baseline"><h1>Así se rellena</h1><p>Un ejemplo inventado. El tuyo será distinto.</p></div><div class="dos"><div class="mini m1">${anual(ej1)}</div><div><div class="mini m2">${nivel(1, ej2)}</div><div class="pasos"><p><b>1</b>Escribe quién quieres ser. Una vez al año.</p><p><b>2</b>Elige dos hábitos. Solo dos: es el nivel 1.</p><p><b>3</b>Marca una casilla cada vez que lo hagas.</p><p><b>4</b>A fin de mes, cuenta: subes de nivel o repites.</p></div></div></div></div>
${NIVELES.map((_, i) => `<div class="niv">${nivel(i + 1)}</div>`).join('')}</body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  console.log('desborda (px):', await p.evaluate(() => JSON.stringify([...document.querySelectorAll('.a,.b')].map((e) => e.scrollHeight - e.clientHeight)) + ' alto de fila (mm): ' + [...document.querySelectorAll('.niv')].map((e) => [...e.querySelectorAll('tbody tr')].map((x) => (x.offsetHeight / 3.78).toFixed(1)).join('/') + ' tabla-fin ' + (e.querySelector('.fin').offsetTop - e.querySelector('table').offsetTop - e.querySelector('table').offsetHeight)).join(' | ') + ' textos que no caben: ' + [...document.querySelectorAll('em')].filter((e) => e.offsetWidth + 6 > e.parentElement.offsetWidth).map((e) => e.textContent)));
  await p.pdf({ path: path.join(__dirname, `mi-${ANO}-konsta.pdf`), preferCSSPageSize: true, printBackground: true }); await b.close(); })();

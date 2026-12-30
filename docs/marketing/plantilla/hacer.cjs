// Plantilla «Mi 2027» en PDF. Uso: NODE_PATH=$(npm root -g) node hacer.cjs
// Para la hoja de otro mes: cambiar MES, NUM (1-12) y SIG.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MES = 'Enero', NUM = 1, SIG = 'febrero', ANO = 2027;
const R = path.join(__dirname, '..', '..', '..');
const f = (p) => fs.readFileSync(path.join(R, p)).toString('base64');
const face = (w, p) => `@font-face{font-family:U;font-weight:${w};src:url(data:font/woff2;base64,${f(p)})}`;
const l = (w = '1fr') => `<i class="l" style="flex:${w === '1fr' ? '1 1 0' : '0 0 ' + w}"></i>`;
const row = (...x) => `<div class="r">${x.join('')}</div>`;
const t = (s) => `<span>${s}</span>`;
const orb = (id, s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7feaff"/><stop offset=".45" stop-color="#5a68ff"/><stop offset="1" stop-color="#a98bff"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${id})"/></svg>`;
// Las dos curvas, calculadas de verdad: 1,01^d y 0,99^d
const W = 210, H = 92, max = 1.01 ** 365;
const curve = (b) => Array.from({ length: 74 }, (_, i) => { const d = i * 5; return `${(d / 365 * W).toFixed(1)} ${(H - (b ** d) / max * (H - 6)).toFixed(1)}`; }).join('L');
const graf = `<svg class="graf" viewBox="-2 0 ${W + 6} ${H + 16}"><path d="M0 ${H}H${W}" stroke="#c9ccd6" stroke-width=".8"/>
<path d="M${curve(1.01)}" fill="none" stroke="#5a5cff" stroke-width="3" stroke-linecap="round"/><path d="M${curve(0.99)}" fill="none" stroke="#9a9daa" stroke-width="2.2" stroke-dasharray="1 4" stroke-linecap="round"/>
<circle cx="${W}" cy="6" r="4" fill="#5a5cff"/><g font-size="9" fill="#5b5f6b"><text x="0" y="${H + 12}">1 de enero</text><text x="${W}" y="${H + 12}" text-anchor="end">31 de diciembre</text></g>
<g font-size="11" font-weight="700"><text x="6" y="18" fill="#4346e8">1 % mejor cada día</text><text x="6" y="32" fill="#4346e8">más de 37 veces mejor</text><text x="6" y="52" fill="#6d707c">1 % peor cada día: casi 0</text></g></svg>`;
const dias = new Date(ANO, NUM, 0).getDate(), D = Array.from({ length: dias }, (_, i) => i + 1);
const let7 = 'DLMXJVS', wd = (d) => new Date(ANO, NUM - 1, d).getDay();
const HL = '<i class="l" style="display:inline-block;width:25mm;margin:0 0 0 1.5mm"></i>';
const cl = (d) => (wd(d) === 0 ? 'dom' : wd(d) === 6 ? 'sab' : '');
const fila = (n, p, c = '') => `<tr class="${c}"><th>${n}</th><td class="p">${p}</td>${D.map((d) => `<td class="${cl(d)}"></td>`).join('')}</tr>`;
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Mi ${ANO} · Konsta</title><style>
${face(500, 'docs/marketing/reels/orbe/urbanist-latin-500-normal.woff2')}${face(700, 'docs/marketing/reels/orbe/urbanist-latin-700-normal.woff2')}
@page a{size:210mm 297mm;margin:0}@page b{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0}body{font:500 11.5pt/1.3 U;color:#15161c;-webkit-print-color-adjust:exact}
.a{page:a;width:210mm;height:297mm;padding:12mm 15mm 9mm;display:flex;flex-direction:column;overflow:hidden}
.b{page:b;width:297mm;height:210mm;padding:11mm 12mm 8mm;display:flex;flex-direction:column;overflow:hidden;break-before:page}
header{display:flex;justify-content:space-between;align-items:center}h1{font:700 40pt/1 U;letter-spacing:-.03em}.b h1{font-size:28pt}
h2{font:700 15pt/1.1 U;letter-spacing:-.01em;margin-bottom:1mm;display:flex;gap:2.5mm;align-items:baseline}h2 b{color:#5a5cff}
section{border-top:.5mm solid #15161c;padding-top:3.2mm;margin-top:4.5mm}
.r{display:flex;align-items:flex-end;gap:1.6mm;height:9mm;white-space:nowrap}.l{border-bottom:.25mm solid #8d909c;height:0;margin-bottom:1mm}
small,.s{font-size:9pt;color:#5b5f6b}
.man{display:flex;gap:5mm;align-items:center;background:#f2f3fb;border-radius:4mm;padding:3.5mm 5mm;margin:1.5mm 0 0}.man p{font-size:11pt;white-space:nowrap;line-height:1.4}.man strong{font-size:18pt;line-height:1.25;letter-spacing:-.02em;display:block}
.graf{width:76mm;flex:none;font-family:U}.carta{border:.3mm solid #8d909c;border-radius:4mm;padding:3mm 5mm 4mm;margin-top:3mm}.carta .r{height:8.2mm}.carta .r .l{margin-bottom:0}
footer{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:9pt;color:#5b5f6b}footer b,footer a{color:#15161c;font-weight:700;text-decoration:none}
table{border-collapse:collapse;width:100%;table-layout:fixed;margin-top:3mm}td,thead th{border:.2mm solid #aeb1bd;height:13mm;text-align:center;padding:0}
tbody th{width:44mm;text-align:left;font:500 10.5pt U;border-bottom:.2mm solid #aeb1bd;border-top:.2mm solid #aeb1bd;padding-right:2mm;white-space:nowrap}
thead th{height:9mm;font:700 9.5pt/1.1 U;border-top:0}thead th.n{border:0;width:44mm;text-align:left;font-weight:500;color:#5b5f6b}thead th.q{border:0;width:12mm;font-weight:500;color:#5b5f6b;font-size:8.5pt}thead small{display:block;font-size:7.5pt;font-weight:500}
.p{border-left:0;font-weight:700;color:#4346e8;font-size:10pt}.sab,.dom{background:#f2f3fb}.dom{border-right:.5mm solid #6d707c}
.nota td{height:15.5mm;border-color:#5a5cff}.nota th{font-weight:700;font-size:12pt;border-color:#5a5cff}.nota td.p{font-size:9pt}
.h{display:flex;gap:9mm;margin-top:6mm}.h>div{flex:1}.h h2{font-size:12.5pt}.coin{display:grid;grid-template-columns:repeat(10,1fr);gap:1.6mm;margin-top:2mm}.coin i{height:9.6mm;border:.3mm solid #5a5cff;border-radius:50%;width:9.6mm;font:500 7.5pt/9mm U;text-align:center;color:#8d909c}
</style><body>
<div class="a"><header><h1>Mi ${ANO}</h1>${orb('o1', '15mm')}</header>
<section><h2><b>1</b>Quién quiero ser</h2>
${row(t('Este año quiero convertirme en'), l())}<div class="s" style="padding-left:55mm;line-height:1">una persona sana, ordenada, que acaba lo que empieza…</div>
${row(t('Así me veo el 31 de diciembre:'), l())}${row(t('Este año dejo atrás:'), l())}</section>
<section><h2><b>2</b>Cómo</h2>
${row(t('Cada día'), l())}
${row(t('Dormir'), l('14mm'), t('h'), '<u style="flex:1"></u>', t('Entrenar'), l('14mm'), t('días a la semana'), '<u style="flex:1"></u>', t('Ahorrar'), l('20mm'), t('€ al mes'))}
${row(t('Estudiar o leer'), l())}${row(t('Si'), l(), t('entonces'), l())}
${row(t('Cuando llegue a'), l(), t('me regalo'), l())}${row(t('Se lo cuento a'), l())}</section>
<section><h2><b>3</b>Para los días malos</h2>
<div class="man"><p style="flex:1"><strong>Un día a la vez.</strong>No hace falta un gran cambio. Un 1 % hoy.<br>Mañana no existe todavía, y ayer ya pasó.<br>Un día a la vez.</p><div>${graf}<div class="s" style="font-size:7.5pt">Es un dibujo de la idea, no una medida exacta.</div></div></div>
${row(t('Mi mantra, si quiero otro:'), l())}${row(t('Mi mínimo (en un día malo, con esto me vale):'), l())}
<div class="carta"><b>Carta para mi yo de un día malo</b><br>Si estás leyendo esto, hoy te está costando. Recuerda que…${row(l())}${row(l())}${row(l())}</div>
${row(t('Firma'), l(), t('Fecha'), l('12mm'), t(`/ 01 / ${ANO}`))}</section>
<footer><span><b>Konsta</b> · De constancia.</span><a href="https://usadatum.pages.dev">usadatum.pages.dev</a></footer></div>
<div class="b"><header><div><h1>${MES} ${ANO}</h1><div style="font-size:12.5pt;margin-top:1mm">Pon nota a tu mes</div></div><div style="width:135mm">${row(t('Me estoy convirtiendo en'), l())}<div style="text-align:right;font-weight:700;color:#4346e8;margin-top:1mm">Un día a la vez.</div></div></header>
<table><thead><tr><th class="n">Si lo haces, marca la casilla</th><th class="q">Puntos</th>${D.map((d) => `<th class="${cl(d)}"><small>${let7[wd(d)]}</small>${d}</th>`).join('')}</tr></thead><tbody>
${fila('Hábito 1' + HL, '', 'hab').replace('<td class="p"></td>', '<td class="p" rowspan="3">40<br><small style="font-size:7pt">los 3</small></td>')}${[2, 3].map((n) => fila(`Hábito ${n}` + HL, '').replace('<td class="p"></td>', '')).join('')}
${fila('Dormí mis horas', 15)}${fila('Estudié o leí', 25)}${fila('Entrené', 20)}${fila('NOTA DEL DÍA', 'de 100', 'nota')}</tbody></table>
<p style="margin-top:2.5mm;font-size:10pt"><b>Cómo se suma:</b> un hábito son 13 puntos, dos son 27 y los tres, 40. <b>Ejemplo:</b> dos hábitos (27) + dormir (15) + entrenar (20) = <b style="color:#4346e8">62</b>.</p>
<div class="h"><div><h2>Mi hucha <small>Colorea una por cada 10 € que ahorres</small></h2><div class="coin">${Array.from({ length: 20 }, (_, i) => `<i>${(i + 1) * 10}</i>`).join('')}</div></div>
<div><h2>Repaso del mes</h2>${row(t('Lo mejor:'), l())}${row(t(`En ${SIG} cambio:`), l())}</div></div>
<footer><span><b>¿Mucho papel?</b> Konsta te calcula la nota sola: <a href="https://usadatum.pages.dev" style="color:#4346e8">usadatum.pages.dev</a></span><span><b>Konsta</b> · De constancia.</span></footer></div></body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const o = await p.evaluate(() => ['.a', '.b'].map((s) => { const e = document.querySelector(s); return [s, e.scrollHeight - e.clientHeight, e.querySelector('footer').getBoundingClientRect().top - e.querySelector('footer').previousElementSibling.getBoundingClientRect().bottom]; })); console.log('sobra (px)', JSON.stringify(o));
  await p.pdf({ path: path.join(__dirname, `mi-${ANO}-konsta.pdf`), preferCSSPageSize: true, printBackground: true }); await b.close(); })();

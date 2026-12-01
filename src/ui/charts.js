// Gráficos en SVG hechos a mano (sin librerías): líneas para la evolución y barras para horas.
// Reglas: líneas de 2 px, barras con la punta redondeada apoyadas en la base, rejilla discreta,
// leyenda siempre que haya 2 series o más, tooltip al tocar y tabla con los datos.
import { esc, fmt } from './dom.js';
import { shortDate } from '../state/dates.js';

const PAD = { l: 34, r: 14, t: 12, b: 26 };

function niceTicks(min, max, n = 4) {
  const span = max - min || 1;
  const step = [1, 2, 5, 10, 20, 25, 50, 100].map((s) => s * Math.pow(10, Math.floor(Math.log10(span / n)))).find((s) => span / s <= n) || span;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(+v.toFixed(6));
  return out;
}

/**
 * Gráfico de líneas.
 *  series: [{ key, name, color, values: [número|null] }]
 *  labels: fechas (AAAA-MM-DD) del eje X
 */
export function lineChart(el, { labels, series, height = 200, yMin, yMax, unit = '' }) {
  const width = Math.max(260, el.clientWidth || 600);
  const all = series.flatMap((s) => s.values).filter((v) => v !== null && v !== undefined);
  let lo = yMin ?? Math.floor(Math.min(...all, 30) / 5) * 5;
  let hi = yMax ?? Math.ceil(Math.max(...all, lo + 10) / 5) * 5;
  if (hi - lo < 10) hi = lo + 10;
  const W = width - PAD.l - PAD.r;
  const H = height - PAD.t - PAD.b;
  const x = (i) => PAD.l + (labels.length <= 1 ? W / 2 : (i / (labels.length - 1)) * W);
  const y = (v) => PAD.t + H - ((v - lo) / (hi - lo)) * H;
  const ticks = niceTicks(lo, hi);
  const grid = ticks.map((t) => `<line x1="${PAD.l}" x2="${width - PAD.r}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${PAD.l - 6}" y="${y(t) + 4}" class="axis" text-anchor="end">${t}</text>`).join('');
  const xTicks = [0, Math.floor((labels.length - 1) / 2), labels.length - 1]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((i) => `<text x="${x(i)}" y="${height - 6}" class="axis" text-anchor="${i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}">${shortDate(labels[i])}</text>`)
    .join('');
  const paths = series
    .map((s) => {
      let d = '';
      let pen = false;
      s.values.forEach((v, i) => {
        if (v === null || v === undefined) {
          pen = false;
          return;
        }
        d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
        pen = true;
      });
      const lastI = s.values.map((v, i) => (v === null || v === undefined ? -1 : i)).reduce((a, b) => Math.max(a, b), -1);
      const end = lastI >= 0 ? `<circle cx="${x(lastI)}" cy="${y(s.values[lastI])}" r="4" fill="${s.color}" class="ring"/>` : '';
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${end}`;
    })
    .join('');
  el.innerHTML = `
    <div class="chart" style="height:${height}px">
      <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Gráfico de evolución">${grid}${xTicks}${paths}
        <line class="cross" x1="0" x2="0" y1="${PAD.t}" y2="${PAD.t + H}" visibility="hidden"/>
        <rect class="hit" x="${PAD.l}" y="0" width="${W}" height="${height}" fill="transparent"/>
      </svg>
      <div class="tip" hidden></div>
    </div>`;
  const svg = el.querySelector('svg');
  const cross = el.querySelector('.cross');
  const tip = el.querySelector('.tip');
  const move = (e) => {
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * width;
    const i = Math.max(0, Math.min(labels.length - 1, Math.round(((px - PAD.l) / W) * (labels.length - 1))));
    cross.setAttribute('x1', x(i));
    cross.setAttribute('x2', x(i));
    cross.setAttribute('visibility', 'visible');
    tip.hidden = false;
    tip.innerHTML = `<b>${shortDate(labels[i])}</b>${series
      .map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)} <b>${s.values[i] === null || s.values[i] === undefined ? '—' : fmt(s.values[i], 1) + unit}</b></span>`)
      .join('')}`;
    const left = (x(i) / width) * r.width;
    tip.style.left = `${Math.min(r.width - 150, Math.max(0, left - 75))}px`;
  };
  const leave = () => {
    cross.setAttribute('visibility', 'hidden');
    tip.hidden = true;
  };
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointerleave', leave);
}

/**
 * Gráfico de barras verticales (una serie).
 *  items: [{ label, value, title? }]
 */
export function barChart(el, { items, color, height = 170, unit = '', decimals = 1 }) {
  const width = Math.max(240, el.clientWidth || 500);
  const max = Math.max(1, ...items.map((i) => i.value));
  const ticks = niceTicks(0, max, 3);
  const hi = Math.max(max, ticks[ticks.length - 1]);
  const W = width - PAD.l - PAD.r;
  const H = height - PAD.t - PAD.b;
  const slot = W / items.length;
  const bw = Math.min(34, slot - 6);
  const y = (v) => PAD.t + H - (v / hi) * H;
  const grid = ticks.map((t) => `<line x1="${PAD.l}" x2="${width - PAD.r}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${PAD.l - 6}" y="${y(t) + 4}" class="axis" text-anchor="end">${fmt(t, t % 1 ? 1 : 0)}</text>`).join('');
  const bars = items
    .map((it, i) => {
      const cx = PAD.l + slot * i + slot / 2;
      const h = Math.max(0, (it.value / hi) * H);
      const r = Math.min(4, h / 2, bw / 2);
      const top = PAD.t + H - h;
      // barra con las esquinas de arriba redondeadas y la base recta sobre el eje
      const path = h > 0 ? `M${cx - bw / 2},${PAD.t + H}V${top + r}Q${cx - bw / 2},${top} ${cx - bw / 2 + r},${top}H${cx + bw / 2 - r}Q${cx + bw / 2},${top} ${cx + bw / 2},${top + r}V${PAD.t + H}Z` : '';
      return `<g class="bar" data-i="${i}"><rect x="${cx - slot / 2}" y="0" width="${slot}" height="${height}" fill="transparent"/>${path ? `<path d="${path}" fill="${color}"/>` : ''}
        <text x="${cx}" y="${height - 6}" class="axis" text-anchor="middle">${esc(it.label)}</text></g>`;
    })
    .join('');
  el.innerHTML = `<div class="chart" style="height:${height}px"><svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Gráfico de barras">${grid}<line x1="${PAD.l}" x2="${width - PAD.r}" y1="${PAD.t + H}" y2="${PAD.t + H}" class="base"/>${bars}</svg><div class="tip" hidden></div></div>`;
  const tip = el.querySelector('.tip');
  const svg = el.querySelector('svg');
  const show = (e) => {
    const g = e.target.closest('.bar');
    if (!g) return;
    const it = items[+g.dataset.i];
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(it.title ?? it.label)}</b><span><i style="background:${color}"></i>${fmt(it.value, decimals)}${unit}</span>`;
    const r = svg.getBoundingClientRect();
    const left = ((PAD.l + slot * +g.dataset.i + slot / 2) / width) * r.width;
    tip.style.left = `${Math.min(r.width - 150, Math.max(0, left - 75))}px`;
  };
  svg.addEventListener('pointerover', show);
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointerleave', () => (tip.hidden = true));
}

/** Barras horizontales (por ejemplo, horas por asignatura). */
export function hbars(items, { color, unit = '', decimals = 1 }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return `<div class="hbars">${items
    .map(
      (it) => `<div class="hbar"><span class="hbar-l">${esc(it.label)}</span><span class="hbar-t"><i style="width:${(it.value / max) * 100}%;background:${it.color ?? color}"></i></span><b>${fmt(it.value, decimals)}${unit}</b></div>`,
    )
    .join('')}</div>`;
}

/** Tabla accesible con los mismos datos del gráfico. */
export function dataTable(head, rows) {
  return `<details class="dtable"><summary>Ver los datos en tabla</summary><table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></details>`;
}

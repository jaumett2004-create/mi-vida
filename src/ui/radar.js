// Gráfico de "telaraña" (radar): hexágono de las 6 stats o rueda de la vida (8 áreas).
// values: [0..max] en el orden de labels. prev (opcional): valores anteriores, en línea discontinua.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function radarSvg({ labels, values, prev = null, max = 100, size = 260, rings = 4, showValues = true, colors = null }) {
  const n = labels.length;
  const c = size / 2;
  const r = size / 2 - 46;
  const pt = (i, v) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const k = Math.max(0, Math.min(1, v / max));
    return [c + Math.cos(a) * r * k, c + Math.sin(a) * r * k];
  };
  const poly = (vals) => vals.map((v, i) => pt(i, v).map((x) => x.toFixed(1)).join(',')).join(' ');
  const grid = Array.from({ length: rings }, (_, g) => `<polygon class="rd-ring" points="${poly(Array(n).fill(((g + 1) / rings) * max))}"/>`).join('');
  const axes = labels.map((_, i) => `<line class="rd-axis" x1="${c}" y1="${c}" x2="${pt(i, max)[0].toFixed(1)}" y2="${pt(i, max)[1].toFixed(1)}"/>`).join('');
  const lab = labels
    .map((l, i) => {
      const [x, y] = pt(i, max * 1.22);
      const anchor = Math.abs(x - c) < 4 ? 'middle' : x > c ? 'start' : 'end';
      const v = Math.round(values[i] ?? 0);
      return `<text class="rd-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle"${colors ? ` style="--c:${colors[i]}"` : ''}>${esc(l)}${showValues ? `<tspan class="rd-val" x="${x.toFixed(1)}" dy="14">${v}</tspan>` : ''}</text>`;
    })
    .join('');
  // con colores: cada esquina con el color de su stat y el relleno con un degradado suave entre ellos
  const gid = colors ? `rdg${Math.random().toString(36).slice(2, 8)}` : '';
  const defs = colors
    ? `<defs><radialGradient id="${gid}" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#fff" stop-opacity=".22"/><stop offset="100%" stop-color="#fff" stop-opacity=".06"/></radialGradient></defs>`
    : '';
  return `<svg class="radar${colors ? ' colored' : ''}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(labels.map((l, i) => `${l} ${Math.round(values[i] ?? 0)}`).join(', '))}">
    ${defs}${grid}${axes}
    ${prev ? `<polygon class="rd-prev" points="${poly(prev)}"/>` : ''}
    <polygon class="rd-area" points="${poly(values)}"${colors ? ` style="fill:url(#${gid})"` : ''}/>
    ${values.map((v, i) => `<circle class="rd-dot" cx="${pt(i, v)[0].toFixed(1)}" cy="${pt(i, v)[1].toFixed(1)}" r="${colors ? 5 : 3.5}"${colors ? ` style="fill:${colors[i]}"` : ''}/>`).join('')}
    ${lab}
  </svg>`;
}

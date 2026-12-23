// Números de puntos (como un panel de luces), 5×7 puntos por cifra.
export const DOTS = {
  0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
  3: '11110000010000101110000010000111110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
  6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
  9: '01110100011000101111000010001001100', ':': '0001010', '.': '0000001',
};
export function dm(el, str) {
  if (!el) return;
  str = String(str);
  if (el.dataset.v === str) return;
  el.dataset.v = str;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', str);
  el.innerHTML =
    '<span style="display:inline-flex;gap:.26em" aria-hidden="true">' +
    [...str]
      .map((ch) => {
        const g = DOTS[ch] || '';
        const w = g.length / 7 || 1;
        let c = '';
        for (let r = 0; r < 7; r++) for (let k = 0; k < w; k++) if (g[r * w + k] === '1') c += `<circle cx="${k + 0.5}" cy="${r + 0.5}" r=".38" fill="currentColor"/>`;
        return `<svg viewBox="0 0 ${w} 7" style="height:1em;width:auto">${c}</svg>`;
      })
      .join('') +
    '</span>';
}

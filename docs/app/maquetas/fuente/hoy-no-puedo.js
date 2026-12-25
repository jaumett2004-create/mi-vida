window.DURACION = 4;
const orb = makeOrb($('#orb'), 900);
const OFF = ['#23232b', '#34343f', '#4a4a57'].map(hex), ON = ['#7b6bff', '#ff8a3d', '#5fe1ff'].map(hex);
const COL = ['#8a7bff', '#ff7a35', '#4fe3d0'].map(hex);
const TAP = 0.95, IGN = 1.85; // toca el botón · se enciende el orbe
const H = $$('.hb').map((el, i) => ({ el, i, hl: el.querySelector('.hl'), ic: el.querySelector('i'), nm: el.querySelector('.nm'), a: el.querySelector('.a'), b: el.querySelector('.b') }));
const big = (i) => ({ y: 262 + i * 152, h: 142 }), small = (i) => ({ y: 456 + i * 88, h: 78 });
window.render = (t) => {
  const on = spr(t - IGN, 1.5, 0.38), lit = io(seg(t, IGN - 0.05, IGN + 0.45)), grow = spr(t - IGN + 0.25, 1.35, 0.4);
  // --- hábitos: pesan mucho, y al tocar encogen uno detrás de otro
  H.forEach(({ el, i, hl, ic, nm, a, b }) => {
    const t0 = TAP + 0.12 + (2 - i) * 0.09, k = spr(t - t0, 2, 0.46), kc = cl(k), A = big(i), B = small(i);
    const heavy = (1 - kc) * (2.2 * Math.sin(t * 3.1 + i * 0.9) + 5 * (1 - spr(t - i * 0.07 + 0.12, 2.4, 0.35)));
    const y = mix(A.y, B.y, k) + heavy, h = mix(A.h, B.h, k);
    el.style.top = `${y}px`; el.style.height = `${h}px`; el.style.left = el.style.right = `${mix(12, 24, k)}px`;
    hl.style.opacity = mix(0.3, 1, lit); hl.style.filter = `saturate(${mix(0.35, 1.15, lit)})`;
    ic.style.transform = `scale(${mix(1.18, 0.92, k)})`; ic.style.filter = `saturate(${mix(0.4, 1, lit)})`;
    nm.style.transform = `translate(${mix(10, -4, k)}px, ${mix(-46, -35, k)}px) scale(${mix(1.1, 0.86, k)})`; nm.style.transformOrigin = '0 50%';
    const s = seg(t, t0 + 0.02, t0 + 0.3);
    a.style.fontSize = '46px'; b.style.fontSize = '32px';
    a.style.opacity = 1 - io(seg(s, 0.1, 0.8)); a.style.transform = `translate(10px, -14px) scale(${mix(1, 0.45, io(s))})`; a.style.filter = `blur(${(s * 5).toFixed(2)}px)`;
    const w = spr(t - t0 - 0.16, 2.6, 0.45); b.style.opacity = cl(w * 1.6); b.style.transform = `translate(-4px, -6px) scale(${mix(0.4, 1, w)})`;
  });
  // --- orbe
  const D = mix(118, 236, grow), cy = mix(182, 252, grow), S = D * REACH, press = 1 - cl(grow);
  Object.assign($('#orb').style, { width: `${S}px`, height: `${S}px`, left: `${195 - S / 2}px`, top: `${cy - S / 2}px`, opacity: mix(0.75, 1, lit) });
  const hit = Math.exp(-((t - IGN - 0.12) ** 2) / 0.02);
  orb({ t: t * 0.8 + 1.2 * io(seg(t, IGN, 4)), e: mix(0.02, 0.92, lit) + hit * 0.8, colors: OFF.map((c, i) => mixc(c, ON[i], lit)), wave: seg(t, IGN + 0.02, IGN + 1.1) || (t < IGN + 0.02 ? 1 : 0), sx: 1 + 0.1 * press, sy: 1 - 0.12 * press - 0.02 * press * Math.sin(t * 3.1), lights: COL.map((c, i) => ({ c, s: cl(spr(t - IGN - 0.35 - i * 0.12, 2, 0.5), 0, 1.2) })) });
  $('#bg').style.opacity = lit * (0.95 + 0.05 * hit); $('#bg').style.transform = `scale(${mix(0.6, 1, cl(on))})`;
  // --- frase y botón
  const w = seg(t, IGN + 0.45, IGN + 0.85); $('#say').style.opacity = io(w); $('#say').style.transform = `translateY(${mix(14, 0, out(w))}px)`;
  const dn = seg(t, TAP - 0.1, TAP) * (1 - spr(t - TAP - 0.06, 2.6, 0.4)); const bt = $('#bt'); bt.style.transform = `scale(${1 - 0.075 * dn})`;
  const f = io(seg(t, TAP + 0.05, TAP + 0.4)); bt.style.background = `rgba(244,243,241,${mix(1, 0.1, f)})`; bt.style.color = f > 0.5 ? '#f4f3f1' : '#0b0b0d'; bt.style.boxShadow = `inset 0 0 0 1.5px rgba(255,255,255,${0.22 * f})`;
  const fin = seg(t, 0.5, TAP - 0.05), go = seg(t, TAP + 0.05, TAP + 0.3); $('#fg').style.opacity = io(fin) * (1 - go); $('#fg').style.transform = `translate(${mix(70, 0, out(fin))}px, ${mix(60, 0, out(fin))}px) scale(${mix(1.35, 0.9, io(fin)) + go * 0.3})`;
  const r = seg(t, TAP, TAP + 0.55); $('#rp').style.opacity = r > 0 ? (1 - r) * 0.8 : 0; $('#rp').style.transform = `scale(${mix(0.5, 3.6, out(r))})`;
  // --- lo que sobra de cada hábito se vuelve luz, sube al orbe y lo enciende
  clearFx();
  for (let n = 0; n < 150; n++) {
    const i = n % 3, A = big(i), s = TAP + 0.16 + (2 - i) * 0.09 + rnd(n, 1) * 0.28, e = IGN - 0.06 + rnd(n, 2) * 0.3, k = seg(t, s, e);
    if (k <= 0 || k >= 1) continue;
    const x0 = 24 + rnd(n, 3) * 342, y0 = A.y + (rnd(n, 4) < 0.5 ? 4 : A.h - 4) + (rnd(n, 5) - 0.5) * 24, q = k ** 2.4, sw = Math.sin(k * 3.14) * (rnd(n, 6) - 0.5) * 150;
    glow(mix(x0, 195, q) + sw, mix(y0, cy, q) - Math.sin(k * 3.14) * 10, (0.9 + rnd(n, 7) * 1.7) * (1 - 0.35 * k), COL[i], Math.min(1, k * 7) * 0.95);
  }
  for (let n = 0; n < 110; n++) {
    const d = t - IGN - 0.06 - rnd(n, 11) * 0.06, life = 0.7 + rnd(n, 12) * 1.1; if (d <= 0 || d > life) continue;
    const an = rnd(n, 13) * 6.283, v = 150 + rnd(n, 14) * 420, r1 = 60 + (v * (1 - Math.exp(-d * 3.2))) / 3.2 * 1.5;
    glow(195 + Math.cos(an) * r1, cy + Math.sin(an) * r1 + 60 * d * d, 0.8 + rnd(n, 15) * 1.7, ON[n % 3], (1 - d / life) ** 1.4);
  }
  if (hit > 0.01) glow(195, cy, 95, [0.8, 0.72, 1], hit * 0.55);
};

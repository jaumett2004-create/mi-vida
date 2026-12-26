// 1) estás sin fuerzas y te toca mucho · 2) tocas «Hoy no puedo» y cada cosa baja · 3) lo haces, y cada ✓ enciende el orbe
window.DURACION = 9;
const orb = makeOrb($('#orb'), 700);
const OFF = ['#23232b', '#34343f', '#4a4a57'].map(hex), ON = ['#7b6bff', '#ff8a3d', '#5fe1ff'].map(hex), COL = ['#8a7bff', '#ff7a35', '#4fe3d0'].map(hex);
const TAP = 2.6, LOW = (i) => 3.4 + i * 0.75, DONE = (i) => 6.1 + i * 0.4; // toca · baja cada hábito · se marca
const H = $$('.hb').map((el) => Object.fromEntries([['el', el], ...['hl', 'a', 'b', 'a u', 'ck b'].map((c) => [c, el.querySelector('.' + c)])]));
window.render = (t) => {
  const T = [1 - seg(t, 2.85, 3.05), seg(t, 3.05, 3.3) * (1 - seg(t, 6.75, 6.95)), seg(t, 6.95, 7.2)];
  $$('.ti').forEach((e, i) => { e.style.opacity = io(T[i]); });
  H.forEach((h, i) => {
    const s = t - LOW(i), d = t - DONE(i);
    h['a u'].style.transform = `scaleX(${io(seg(s, 0, 0.25))})`; // primero se tacha…
    const g = io(seg(s, 0.34, 0.54)), n = spr(s - 0.46, 2, 0.6); // …y luego sale lo pequeño
    h.a.style.opacity = 1 - g; h.a.style.transform = `translateY(${-14 * g}px)`;
    h.b.style.opacity = cl(n * 1.5); h.b.style.transform = `translateY(${mix(18, 0, n)}px)`;
    h.hl.style.opacity = mix(0, 0.55, io(seg(s, 0.4, 0.7))) + 0.45 * io(seg(d, 0, 0.3));
    h['ck b'].style.transform = `scale(${spr(d, 2.2, 0.5)})`; h['ck b'].style.opacity = d > 0 ? 1 : 0;
    h.el.style.transform = `scale(${1 + 0.035 * Math.exp(-((s - 0.5) ** 2) / 0.01) + 0.035 * Math.exp(-((d - 0.1) ** 2) / 0.008)})`;
  });
  const lit = [0, 1, 2].reduce((a, i) => a + io(seg(t, DONE(i) + 0.2, DONE(i) + 0.55)) / 3, 0);
  const D = 136 + 14 * lit + 8 * [0, 1, 2].reduce((a, i) => a + Math.exp(-((t - DONE(i) - 0.4) ** 2) / 0.012), 0), S = D * REACH;
  Object.assign($('#orb').style, { width: `${S}px`, height: `${S}px`, left: `${195 - S / 2}px`, top: `${285 - S / 2}px`, opacity: mix(0.8, 1, lit) });
  orb({ t: t * 0.6, e: mix(0.02, 0.8, lit), colors: OFF.map((c, i) => mixc(c, ON[i], lit)), wave: seg(t, DONE(2) + 0.35, DONE(2) + 1.45) || 1 });
  $('#bg').style.opacity = lit;
  // dedo y botón
  const dn = seg(t, TAP - 0.12, TAP) * (1 - io(seg(t, TAP + 0.1, TAP + 0.3))), bye = io(seg(t, TAP + 0.3, TAP + 0.6)), f = seg(t, 1.7, 2.35);
  $('#bt').style.transform = `scale(${1 - 0.07 * dn})`; $('#bt').style.opacity = 1 - bye;
  $('#fg').style.opacity = io(f) * (1 - seg(t, TAP + 0.15, TAP + 0.35)); $('#fg').style.transform = `translate(${mix(80, 0, io(f))}px, ${mix(60, 0, io(f))}px) scale(${mix(1.2, 1, f) - 0.18 * dn})`;
  // cada ✓ manda su luz al orbe
  clearFx();
  H.forEach((h, i) => { for (let n = 0; n < 9; n++) { const k = seg(t, DONE(i) + 0.03 + n * 0.012, DONE(i) + 0.38 + n * 0.012); if (k > 0 && k < 1) { const q = io(k); glow(mix(322, 195, q) + 40 * Math.sin(k * 3.14), mix(436 + i * 111, 285, q), 4.2 - n * 0.4, COL[i], (1 - n / 10) * Math.min(1, (1 - k) * 5)); } } });
};

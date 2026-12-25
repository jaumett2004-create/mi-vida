window.DURACION = 4;
const seal = makeOrb($('#seal'), 420);
const TX = 'Ojalá sigas leyendo. Hoy solo ha sido una página, pero has empezado.';
const ON = ['#7b6bff', '#ff8a3d', '#ff5fd0'].map(hex), DIM = ['#4a3fd6', '#a34a3a', '#a03f8a'].map(hex);
$('#pts').innerHTML = '<i></i>'.repeat(32); const P = $$('#pts i');
const FOLD = 1.0, IN = 1.3, SHUT = 1.5, OPEN = 2.68, UP = 2.86; // doblar · entrar · cerrar · abrir · salir
const FULL = 452, SM = 132, EY = 372; // alto de la carta, doblada, y sitio del sobre
/** Solapa: 1 cerrada (pico hacia abajo), -1 abierta (pico hacia arriba). */
const flap = (k) => { const h = 134 * k, r = 13 * k; return `M8 9 Q14 1 26 1 H294 Q306 1 312 9 L172 ${h - r} Q160 ${h} 148 ${h - r} Z`; };
window.render = (t) => {
  // --- escribir
  const n = Math.round(TX.length * seg(t, 0.05, 0.92)), txt = $('#txt'); if (txt.textContent.length !== n) txt.textContent = TX.slice(0, n);
  $('#car').style.opacity = t < 0.98 ? 1 : 0;
  // --- sobre: sube desde abajo, late mientras pasan los días y al final cae
  const come = spr(t - 0.92, 1.7, 0.6), bye = inn(seg(t, UP + 0.3, UP + 0.8)), wait = seg(t, SHUT + 0.25, OPEN - 0.1);
  const shake = Math.sin(t * 62) * 5 * inn(seg(t, OPEN - 0.42, OPEN)) * (t < OPEN ? 1 : 0), kick = Math.exp(-((t - OPEN - 0.05) ** 2) / 0.006);
  const ey = mix(1010, EY, come) + 9 * Math.sin(wait * 6.283) + 700 * bye, es = 1 + 0.07 * kick - 0.05 * io(seg(t, SHUT, SHUT + 0.12)) * (1 - spr(t - SHUT - 0.12, 2.4, 0.4));
  const et = `translate(${shake}px, ${ey}px) scale(${es}) rotate(${shake * 0.3 + bye * 7}deg)`;
  $('#env').style.transform = et; $('#env2').style.transform = et;
  const f = t < 2 ? mix(-1, 1, io(seg(t, IN + 0.02, SHUT + 0.04))) : 1 - 2 * cl(spr(t - OPEN, 1.7, 0.62), 0, 1.08);
  $('#ff').setAttribute('d', flap(Math.max(0.001, f))); $('#ff').style.opacity = f > 0 ? 1 : 0; $('#fb').setAttribute('d', flap(Math.min(-0.001, f))); $('#fb').style.opacity = f < 0 ? 1 : 0;
  // --- carta: se dobla, entra; un mes después sale y se despliega
  const fo = io5(seg(t, FOLD, IN - 0.02)), dn = io(seg(t, FOLD + 0.1, IN + 0.06)), up = io(seg(t, UP - 0.06, UP + 0.32)), un = spr(t - UP - 0.24, 1.5, 0.62);
  const late = t > 2, h = late ? mix(SM, FULL, un) : mix(FULL, SM, fo), sc = late ? mix(0.8, 1, cl(un, 0, 1.05)) : mix(1, 0.8, fo);
  const inside = ey + 34, y = late ? mix(mix(ey - 700 * bye + 34, 218, up), 232, cl(un)) : mix(232, inside, dn);
  const L = $('#let'); L.style.top = `${y}px`; L.style.height = `${h}px`; L.style.transform = `translateX(${late && t < UP ? shake : 0}px) scale(${sc}) rotate(${late ? mix(0, -1.2, cl(un)) : 0}deg)`;
  L.style.zIndex = (late ? up > 0.97 : dn < 0.02) ? 11 : 5; L.style.boxShadow = late ? `0 0 ${70 * cl(un)}px rgba(255,170,110,${0.55 * cl(un)})` : 'none';
  L.style.visibility = t > SHUT + 0.1 && t < OPEN ? 'hidden' : 'visible';
  const cr = late ? 1 - cl(un) : fo; $('#f1').style.top = `${h * 0.4}px`; $('#f2').style.top = `${h * 0.72}px`; $('#f1').style.opacity = $('#f2').style.opacity = cr;
  $('#who').textContent = 'Para mi yo de enero';
  // --- sello: el orbe de Konsta, que cierra la carta y la vuelve a abrir
  const st = spr(t - SHUT - 0.04, 2.6, 0.42), wake = inn(seg(t, OPEN - 0.5, OPEN + 0.02)), pop = out(seg(t, OPEN, OPEN + 0.22)), D = 74 * mix(1.9, 1, cl(st)) * (1 + 0.3 * wake + 1.5 * pop), S = D * REACH;
  Object.assign($('#seal').style, { width: `${S}px`, height: `${S}px`, left: `${195 + shake - S / 2}px`, top: `${ey + 126 - S / 2}px`, opacity: cl(st * 1.4) * (1 - pop), display: t < SHUT || pop >= 1 ? 'none' : 'block' });
  if (t >= SHUT && pop < 1) seal({ t, e: 0.35 + 0.9 * wake, colors: DIM.map((c, i) => mixc(c, ON[i], 0.45 + 0.55 * wake)), wave: 1 });
  // --- los días pasan: 26 dic → 26 ene
  const dk = io(seg(t, SHUT + 0.3, OPEN - 0.32)), day = Math.round(31 * dk), dA = out(seg(t, SHUT + 0.02, SHUT + 0.28)) * (1 - seg(t, OPEN + 0.02, OPEN + 0.2));
  const num = 26 + day; $('#date').textContent = num <= 31 ? `${num} DIC` : `${num - 31} ENE`; $('#date').style.top = `${648 + 16 * (1 - dA)}px`; $('#date').style.opacity = dA; $('#date').style.transform = `scale(${1 + 0.14 * Math.exp(-((t - OPEN + 0.26) ** 2) / 0.006)})`;
  $('#pts').style.top = '736px'; $('#pts').style.opacity = dA; P.forEach((p, i) => { const o = i <= day ? 1 : 0.2; p.style.opacity = o; p.style.transform = `scale(${i === day ? 1.9 : 1})`; p.style.background = i === 31 && day === 31 ? '#ff8a3d' : '#fff'; });
  // --- frases
  const c = $$('#cap span'), A = [1 - seg(t, 1.05, 1.25), seg(t, 1.45, 1.65) * (1 - seg(t, OPEN - 0.1, OPEN + 0.05)), seg(t, UP + 0.32, UP + 0.6)]; c.forEach((e, i) => { e.style.opacity = io(A[i]); e.style.transform = `translateY(${mix(i ? 12 : -12, 0, out(A[i]))}px)`; });
  // --- luz al abrirse
  const lz = spr(t - OPEN, 1.2, 0.6), calm = mix(1, 0.42, io(seg(t, OPEN + 0.5, 4)));
  $('#bg').style.opacity = 0.16 * cl(come) + 0.2 * wake + cl(lz) * calm; $('#ray').style.opacity = cl(lz) * calm * 0.85; $('#ray').style.transform = `rotate(${t * 16}deg) scale(${mix(0.1, 1, cl(lz, 0, 1.1))})`;
  clearFx();
  const oy = EY + 40;
  for (let i = 0; i < 46; i++) { const k = seg(t, OPEN - 0.6 + rnd(i, 1) * 0.3, OPEN - 0.02), a = rnd(i, 2) * 6.283, r = 210 * (1 - k ** 2); if (k > 0 && k < 1) glow(195 + Math.cos(a + k) * r, EY + 126 + Math.sin(a + k) * r, 0.8 + rnd(i, 3) * 1.4, ON[i % 3], k); }
  for (let i = 0; i < 170; i++) {
    const d = t - OPEN - rnd(i, 4) * 0.22, life = 0.7 + rnd(i, 5) * 1.2; if (d <= 0 || d > life) continue;
    const a = -1.571 + (rnd(i, 6) - 0.5) * 3.6, v = 260 + rnd(i, 7) * 760, r = (v * (1 - Math.exp(-d * 2.6))) / 2.6;
    glow(195 + Math.cos(a) * r, oy + Math.sin(a) * r + 150 * d * d, 0.8 + rnd(i, 8) * 2, i % 4 ? ON[i % 3] : [1, 0.85, 0.55], (1 - d / life) ** 1.3);
  }
  if (kick > 0.01) glow(195, EY + 80, 120, [1, 0.8, 0.6], kick * 0.75);
};

// 1) te escribes y tocas «Guardar un mes» · 2) pasan los días, del 26 dic al 26 ene · 3) se abre y lees lo mismo
window.DURACION = 10;
const seal = makeOrb($('#seal'), 420);
const TX = 'Ojalá sigas leyendo cada noche.';
const ON = ['#7b6bff', '#ff8a3d', '#ff5fd0'].map(hex);
$('#pts').innerHTML = '<i></i>'.repeat(32); const P = $$('#pts i');
const TAP = 2.7, FOLD = 3.0, IN = 3.75, SHUT = 4.15, DAYS = [4.6, 6.0], OPEN = 6.55, UP = 7.0;
const FULL = 330, SM = 132, EY = 330, Y0 = 232;
const flap = (k) => { const h = 134 * k, r = 13 * k; return `M8 9 Q14 1 26 1 H294 Q306 1 312 9 L172 ${h - r} Q160 ${h} 148 ${h - r} Z`; };
window.render = (t) => {
  const T = [1 - seg(t, 3.0, 3.2), seg(t, 3.4, 3.7) * (1 - seg(t, 6.05, 6.25)), seg(t, 6.25, 6.55)];
  $$('.ti').forEach((e, i) => { e.style.opacity = io(T[i]); });
  const n = Math.round(TX.length * seg(t, 0.3, 1.7)), txt = $('#txt'); if (txt.textContent !== TX.slice(0, n)) txt.textContent = TX.slice(0, n);
  $('#car').style.opacity = t < 2.2 && (t < 1.7 || t % 0.5 < 0.25) ? 1 : 0;
  $('#who').textContent = t < 5 ? 'Hoy, 26 de diciembre' : 'Hace un mes escribiste:';
  // botón y dedo
  const dn = seg(t, TAP - 0.12, TAP) * (1 - io(seg(t, TAP + 0.1, TAP + 0.3))), f = seg(t, 1.85, 2.5);
  $('#bt').style.transform = `scale(${1 - 0.07 * dn})`; $('#bt').style.opacity = 1 - io(seg(t, TAP + 0.2, TAP + 0.45));
  $('#fg').style.opacity = io(f) * (1 - seg(t, TAP + 0.15, TAP + 0.35)); $('#fg').style.transform = `translate(${mix(80, 0, io(f))}px, ${mix(60, 0, io(f))}px) scale(${mix(1.2, 1, f) - 0.18 * dn})`;
  // sobre
  const come = io5(seg(t, FOLD - 0.05, FOLD + 0.65)), bye = io5(seg(t, UP + 0.55, UP + 1.25));
  const ey = mix(1010, EY, come) + 760 * bye, et = `translateY(${ey}px)`;
  $('#env').style.transform = et; $('#env2').style.transform = et;
  const k = t < 5 ? mix(-1, 1, io(seg(t, IN, SHUT))) : mix(1, -1, io(seg(t, OPEN, OPEN + 0.5)));
  $('#ff').setAttribute('d', flap(Math.max(0.001, k))); $('#ff').style.opacity = k > 0 ? 1 : 0; $('#fb').setAttribute('d', flap(Math.min(-0.001, k))); $('#fb').style.opacity = k < 0 ? 1 : 0;
  // carta
  const late = t > 5, fo = io(seg(t, FOLD + 0.15, FOLD + 0.6)), dnn = io(seg(t, FOLD + 0.2, IN)), up = io(seg(t, UP, UP + 0.5)), un = io(seg(t, UP + 0.5, UP + 1.05));
  const h = late ? mix(SM, FULL, un) : mix(FULL, SM, fo), sc = late ? mix(0.8, 1, un) : mix(1, 0.8, fo), y = late ? mix(mix(EY + 34, 190, up), Y0, un) : mix(Y0, ey + 34, dnn);
  const L = $('#let'); L.style.top = `${y}px`; L.style.height = `${h}px`; L.style.transform = `scale(${sc})`; L.style.zIndex = (late ? up > 0.98 : dnn < 0.02) ? 11 : 5; L.style.visibility = t > SHUT + 0.05 && t < OPEN ? 'hidden' : 'visible';
  L.style.boxShadow = late ? `0 0 ${60 * un}px rgba(255,170,110,${0.45 * un})` : 'none';
  $('#f1').style.top = `${h * 0.4}px`; $('#f2').style.top = `${h * 0.72}px`; $('#f1').style.opacity = $('#f2').style.opacity = late ? 1 - un : fo;
  // sello
  const st = io(seg(t, SHUT, SHUT + 0.25)), wk = io(seg(t, DAYS[1] - 0.1, OPEN)), pop = io(seg(t, OPEN - 0.05, OPEN + 0.2)), S = 76 * mix(1.5, 1, st) * (1 + 0.25 * wk + 0.5 * pop) * REACH;
  Object.assign($('#seal').style, { width: `${S}px`, height: `${S}px`, left: `${195 - S / 2}px`, top: `${ey + 126 - S / 2}px`, opacity: st * (1 - pop), display: t < SHUT || pop >= 1 ? 'none' : 'block' });
  if (t >= SHUT && pop < 1) seal({ t, e: 0.4 + 0.6 * wk, colors: ON, wave: 1 });
  // días
  const day = Math.round(31 * seg(t, ...DAYS)), num = 26 + day, dA = io(seg(t, SHUT, SHUT + 0.3)) * (1 - seg(t, UP + 0.1, UP + 0.4));
  $('#date').textContent = num <= 31 ? `${num} DIC` : `${num - 31} ENE`; $('#date').style.top = '614px'; $('#date').style.opacity = dA;
  $('#pts').style.top = '706px'; $('#pts').style.opacity = dA; P.forEach((p, i) => { p.style.opacity = i <= day ? 1 : 0.22; p.style.transform = `scale(${i === day ? 1.9 : 1})`; });
  $('#bg').style.opacity = io(seg(t, OPEN - 0.2, OPEN + 0.5));
  clearFx();
  for (let i = 0; i < 46; i++) { const d = t - OPEN - 0.1 - rnd(i, 4) * 0.3, life = 1 + rnd(i, 5); if (d <= 0 || d > life) continue; const a = -1.571 + (rnd(i, 6) - 0.5) * 2.4, r = (120 + rnd(i, 7) * 330) * (1 - Math.exp(-d * 1.8)); glow(195 + Math.cos(a) * r, EY + 20 + Math.sin(a) * r, 0.9 + rnd(i, 8) * 1.6, ON[i % 3], (1 - d / life) ** 1.3 * 0.9); }
};

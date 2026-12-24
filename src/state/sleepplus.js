// Apartado SUEÑO: horario, calidad, deuda de sueño, regularidad y plan para esta noche.
//
// Datos (en log[día], el día en que te despiertas):
//   sleep → horas dormidas · bed → hora de acostarte ('23:40') · wake → hora de levantarte ('07:30')
//   sq → calidad 1-5 · sf → cosas que pasaron la noche antes (['cafe', 'pantalla'…])
//
// Referencias en las que se basa:
// · 7-9 h para adultos: National Sleep Foundation (Hirshkowitz 2015) y AASM (Watson 2015).
// · Regularidad del horario: Phillips 2017 (Sci Rep), Windred 2024 (Sleep): dormir a horas parecidas
//   importa tanto como dormir mucho.
// · «Jet lag social» (diferencia entre el horario del finde y el de diario): Wittmann 2006, Roenneberg 2012.
// · Deuda de sueño: horas que te faltan respecto a tu objetivo en los últimos 7 días (idea de apps como Rise).
// · Café: dejarlo unas 8 h antes de dormir (Gardiner 2023, Sleep Med Rev).
// · Cena fuerte 2-3 h antes; deporte intenso, no en la última hora (Stutz 2019, Sports Med).
import { addDays, parseDay } from './dates.js';
import { scoreCfg } from './dayscore.js';

export const SLEEP_FACTORS = [
  { key: 'cafe', icon: '☕', name: 'Café por la tarde' },
  { key: 'pantalla', icon: '📱', name: 'Móvil en la cama' },
  { key: 'alcohol', icon: '🍷', name: 'Alcohol' },
  { key: 'cena', icon: '🍝', name: 'Cena tarde o fuerte' },
  { key: 'deporte', icon: '🏃', name: 'Deporte por la noche' },
  { key: 'estres', icon: '😣', name: 'Estrés' },
  { key: 'siesta', icon: '💤', name: 'Siesta larga' },
  { key: 'ruido', icon: '🔊', name: 'Ruido o calor' },
];

export const QUALITY = [
  { v: 1, icon: '😫', name: 'Fatal' },
  { v: 2, icon: '😕', name: 'Mal' },
  { v: 3, icon: '😐', name: 'Normal' },
  { v: 4, icon: '🙂', name: 'Bien' },
  { v: 5, icon: '😴', name: 'Genial' },
];

export const DEFAULT_WAKE = '07:30';

/** 1 = lunes … 7 = domingo */
const weekdayOf = (k) => ((parseDay(k).getDay() + 6) % 7) + 1;

/** '23:40' → minutos desde las 12:00 del día anterior (así 23:00 < 01:00 < 07:00). */
export function nightMin(hhmm) {
  if (!/^\d{1,2}:\d{2}$/.test(hhmm || '')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m;
  return t < 12 * 60 ? t + 12 * 60 : t - 12 * 60;
}

/** minutos desde las 12:00 → '23:40' */
export function fromNightMin(x) {
  const t = (((Math.round(x) + 12 * 60) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/** Horas entre acostarte y levantarte (redondeado a cuartos de hora). */
export function hoursBetween(bed, wake) {
  if (!bed || !wake) return null;
  const [bh, bm] = bed.split(':').map(Number);
  const [wh, wm] = wake.split(':').map(Number);
  const min = (wh * 60 + wm - (bh * 60 + bm) + 1440) % 1440;
  return Math.round((min / 60) * 4) / 4;
}

/** Objetivo de horas (el mismo que usa la nota del día; se cambia aquí o en Ajustes). */
export const sleepGoal = (state) => scoreCfg(state).goals.suenoH || 8;

/** Una noche: lo apuntado en log[día]. */
export function night(state, date) {
  const e = state.log?.[date] || {};
  return { date, h: +e.sleep || 0, bed: e.bed || null, wake: e.wake || null, q: +e.sq || null, f: Array.isArray(e.sf) ? e.sf : [] };
}

/** Si tocaste «Empezar a dormir», cuándo fue (en milisegundos). Pasadas 18 h ya no cuenta: se te olvidó. */
export function sleepingSince(state, nowMs = Date.now()) {
  const t = +state.settings?.sleepStart || 0;
  return t && nowMs >= t && nowMs - t < 18 * 3600e3 ? t : null;
}

/**
 * Tus horas reales si tocaste «Empezar a dormir»: { bed, wake } para la noche que termina el día `day`.
 * null si llevas menos de 20 minutos o si te acabas de acostar esta misma tarde (esa noche es la de mañana).
 */
export function sleptTimes(state, day, nowMs = Date.now()) {
  const t = sleepingSince(state, nowMs);
  if (!t || nowMs - t < 20 * 60e3) return null;
  const p = (x) => String(x).padStart(2, '0');
  const a = new Date(t);
  const b = new Date(nowMs);
  if (`${a.getFullYear()}-${p(a.getMonth() + 1)}-${p(a.getDate())}` === day && a.getHours() >= 18) return null;
  return { bed: `${p(a.getHours())}:${p(a.getMinutes())}`, wake: `${p(b.getHours())}:${p(b.getMinutes())}` };
}

/** Las últimas `n` noches (hoy incluido: la de anoche), de la más antigua a la más reciente. */
export function lastNights(state, now, n = 14) {
  return Array.from({ length: n }, (_, i) => night(state, addDays(now, -(n - 1 - i))));
}

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sd = (xs) => {
  if (xs.length < 2) return null;
  const m = avg(xs);
  return Math.sqrt(avg(xs.map((x) => (x - m) ** 2)));
};
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/** Puntuación de una noche (0-100): sobre todo horas respecto a tu objetivo, y la calidad si la diste. */
export function nightScore(n, goal) {
  if (!(n.h > 0)) return null;
  const dur = Math.min(1, n.h / goal);
  const over = n.h > goal + 2 ? 0.05 : 0; // dormir muchísimo más de lo normal tampoco es ideal
  const q = n.q ? (n.q - 1) / 4 : dur;
  return Math.round(Math.max(0, 100 * (0.7 * dur + 0.3 * q - over)));
}

/** Regularidad (0-100) a partir de lo que varía la mitad de tu sueño (en minutos). */
export function regularityScore(sdMin) {
  if (sdMin == null) return null;
  return Math.round(100 * Math.max(0, Math.min(1, 1 - (sdMin - 15) / 105)));
}

export function regularityLabel(score) {
  if (score == null) return '';
  return score >= 80 ? 'Muy regular' : score >= 60 ? 'Bastante regular' : score >= 35 ? 'Irregular' : 'Muy irregular';
}

/** Resumen de las últimas noches. */
export function sleepStats(state, now) {
  const goal = sleepGoal(state);
  const n14 = lastNights(state, now, 14);
  const n7 = n14.slice(7);
  const with7 = n7.filter((n) => n.h > 0);
  const timed = n14.filter((n) => n.bed && n.wake);
  const mids = timed.map((n) => {
    const b = nightMin(n.bed);
    let w = nightMin(n.wake);
    if (w < b) w += 1440;
    return (b + w) / 2;
  });
  const midSd = sd(mids);
  // jet lag social: mitad del sueño en fin de semana (te despiertas sábado o domingo) frente a diario
  const free = [];
  const work = [];
  timed.forEach((n, i) => (weekdayOf(n.date) >= 6 ? free : work).push(mids[i]));
  const jetlag = free.length >= 1 && work.length >= 2 ? Math.abs(avg(free) - avg(work)) / 60 : null;
  const qs = n14.map((n) => n.q).filter(Boolean);
  const last = n14[n14.length - 1];
  return {
    goal,
    last,
    lastScore: nightScore(last, goal),
    nights: n14,
    avg7: avg(with7.map((n) => n.h)),
    n7: with7.length,
    debt: with7.reduce((a, n) => a + Math.max(0, goal - n.h), 0),
    bedAvg: timed.length ? fromNightMin(Math.round(avg(timed.map((n) => nightMin(n.bed))) / 5) * 5) : null,
    wakeAvg: timed.length ? fromNightMin(Math.round(avg(timed.map((n) => nightMin(n.wake))) / 5) * 5) : null,
    midSd,
    regularity: timed.length >= 3 ? regularityScore(midSd) : null,
    jetlag,
    quality: avg(qs),
  };
}

/** Hora a la que sueles levantarte (o la que elegiste). */
export function usualWake(state, now, forDate = null) {
  if (state.settings?.sleepWake) return state.settings.sleepWake;
  const nights = lastNights(state, now, 28).filter((n) => n.wake);
  // si es para un sábado o domingo y ya has apuntado 2 findes, se usa tu hora de finde
  if (forDate && weekdayOf(forDate) >= 6) {
    const we = nights.filter((n) => weekdayOf(n.date) >= 6).map((n) => nightMin(n.wake));
    if (we.length >= 2) return fromNightMin(median(we));
  }
  const w = nights
    .filter((n) => weekdayOf(n.date) <= 5)
    .slice(-10)
    .map((n) => nightMin(n.wake));
  return w.length >= 2 ? fromNightMin(median(w)) : DEFAULT_WAKE;
}

/** Minutos antes de acostarte para dejar el móvil (la AASM y la National Sleep Foundation hablan de 30-60 min). */
export const WIND_DOWN = [30, 45, 60, 90];

/**
 * Avisos de «deja el móvil» para las próximas noches: { at: 'AAAA-MM-DDTHH:MM', title, body, tag }.
 * La noche del día `d` termina al despertarte el día siguiente (se usa tu hora de levantarte de ese día).
 */
export function bedtimeReminders(state, from, { days = 7, lead = 60, now = null } = {}) {
  const goal = sleepGoal(state);
  const goalTxt = String(goal).replace('.', ',');
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    const wake = usualWake(state, from, addDays(d, 1));
    const bedN = nightMin(wake) - goal * 60 - 15;
    const atN = bedN - lead;
    // nightMin cuenta desde las 12:00 del día anterior al de despertarte (= mediodía del día d)
    const date = atN >= 12 * 60 ? addDays(d, 1) : d;
    const t = fromNightMin(atN);
    const at = `${date}T${t}`;
    if (now && at <= now) continue;
    out.push({
      at,
      title: `En ${lead} min, a la cama`,
      body: `Deja el móvil y baja las luces. A las ${fromNightMin(bedN)} a dormir: ${goalTxt} h hasta las ${wake}.`,
      tag: `dormir-${d}`,
    });
  }
  return out;
}

/** Plan para esta noche a partir de tu hora de levantarte y tu objetivo. */
export function tonightPlan(state, now) {
  const goal = sleepGoal(state);
  const wake = usualWake(state, now, addDays(now, 1));
  const bed = nightMin(wake) - goal * 60 - 15; // 15 min para quedarte dormido
  return {
    goal,
    wake,
    bed: fromNightMin(bed),
    steps: [
      { icon: '☕', time: fromNightMin(bed - 8 * 60), text: 'Último café, té o refresco de cola', why: 'La cafeína tarda unas 8 h en dejar de quitarte sueño.' },
      { icon: '🍝', time: fromNightMin(bed - 3 * 60), text: 'Última comida fuerte', why: 'Hacer la digestión en la cama empeora el sueño.' },
      { icon: '🏃', time: fromNightMin(bed - 60), text: 'Fin del deporte intenso', why: 'Hacer deporte ayuda a dormir, pero no justo antes de acostarte.' },
      { icon: '📱', time: fromNightMin(bed - (+state.settings?.notify?.bed_min || 60)), text: 'Fuera pantallas, luz baja', why: 'Menos luz y menos estímulos ayudan a que llegue el sueño.' },
      { icon: '🛏️', time: fromNightMin(bed), text: 'A la cama', why: `Para dormir ${String(goal).replace('.', ',')} h y levantarte a las ${wake}.` },
      { icon: '⏰', time: wake, text: 'Arriba, y luz natural', why: 'La luz de la mañana pone en hora tu reloj interno.' },
    ],
  };
}

/**
 * La propuesta para la noche que termina el día `day`: tus horas de estos días o, si aún no hay, las de tu plan.
 * (Quien tocó el antiguo «Me voy a dormir» antes de que se quitara conserva sus horas de esa noche.)
 */
export function guessNight(state, day) {
  const real = sleptTimes(state, day);
  if (real) return real;
  const s = sleepStats(state, day);
  const p = tonightPlan(state, addDays(day, -1));
  const r5 = (t) => fromNightMin(Math.round(nightMin(t) / 5) * 5);
  return { bed: r5(s.bedAvg || p.bed), wake: r5(s.wakeAvg || p.wake) };
}

/** Qué cosas te quitan (o no) sueño: compara noches con y sin cada factor. Necesita 2 y 2. */
export function factorEffects(state, now, days = 60) {
  const ns = lastNights(state, now, days).filter((n) => n.h > 0);
  const tracked = ns.filter((n) => n.f.length || n.q); // noches en las que contestaste algo más
  if (tracked.length < 4) return { ready: false, n: tracked.length, need: 4, list: [] };
  const list = [];
  for (const f of SLEEP_FACTORS) {
    const yes = tracked.filter((n) => n.f.includes(f.key));
    const no = tracked.filter((n) => !n.f.includes(f.key));
    if (yes.length < 2 || no.length < 2) continue;
    const dh = avg(yes.map((n) => n.h)) - avg(no.map((n) => n.h));
    const qy = yes.map((n) => n.q).filter(Boolean);
    const qn = no.map((n) => n.q).filter(Boolean);
    const dq = qy.length >= 2 && qn.length >= 2 ? avg(qy) - avg(qn) : null;
    list.push({ ...f, n: yes.length, dh, dq });
  }
  list.sort((a, b) => (a.dq ?? a.dh) - (b.dq ?? b.dh));
  return { ready: true, n: tracked.length, need: 4, list };
}

/** Consejos con base científica (se enseñan en el apartado). */
export const SLEEP_TIPS = [
  { icon: '⏰', title: 'Mismo horario, también el finde', text: 'Levantarte a la misma hora todos los días es lo que más ordena tu reloj interno. Si un día duermes poco, no lo compenses durmiendo hasta tarde: acuéstate antes.', src: 'Phillips 2017; Windred 2024' },
  { icon: '☀️', title: 'Luz de día por la mañana', text: '10-30 minutos de luz natural al poco de levantarte (aunque esté nublado) te ayudan a tener sueño a la hora buena por la noche.', src: 'Blume 2019' },
  { icon: '☕', title: 'Café, solo hasta 8 h antes', text: 'La cafeína sigue en tu cuerpo muchas horas: aunque te duermas, el sueño es más ligero.', src: 'Gardiner 2023' },
  { icon: '🌡️', title: 'Habitación fresca, oscura y en silencio', text: 'Alrededor de 18-19 °C, persiana bajada y sin ruidos. Un antifaz o tapones ayudan si no puedes cambiar la habitación.', src: 'Okamoto-Mizuno 2012' },
  { icon: '🛏️', title: 'La cama, solo para dormir', text: 'Si a los 20 minutos no te has dormido, levántate y haz algo tranquilo con poca luz hasta que te entre sueño. Es la base de la terapia que más funciona contra el insomnio (TCC-I, terapia cognitivo-conductual).', src: 'Edinger 2021 (AASM)' },
  { icon: '🍷', title: 'Alcohol: duermes antes, pero peor', text: 'Ayuda a quedarte dormido, pero rompe la segunda mitad de la noche y te despiertas más cansado.', src: 'Ebrahim 2013' },
  { icon: '💤', title: 'Siestas cortas', text: '20-30 minutos y antes de las 16:00. Más larga o más tarde te quita sueño por la noche.', src: 'Dutheil 2021' },
  { icon: '🧠', title: '7-9 horas para adultos', text: 'Es lo que recomiendan los expertos. Menos de 7 h de forma habitual afecta a la memoria, el humor, el hambre y las defensas.', src: 'National Sleep Foundation 2015; AASM 2015' },
];

/**
 * ⚡ Tu hora de más energía de ese día: de 2 a 5 h después de despertarte (la alerta sube
 * por la mañana tras la inercia del sueño; Wright 2012, Valdez 2019). Solo si la hora de
 * despertar la sabemos por ti: la apuntaste ese día, la pusiste en el plan o la sueles apuntar.
 * Devuelve [desde, hasta] en minutos del día, o null.
 */
export function peakWindow(state, date) {
  let w = state.log?.[date]?.wake || state.settings?.sleepWake || null;
  if (!w) {
    const ws = lastNights(state, date, 14).filter((n) => n.wake).map((n) => nightMin(n.wake));
    if (ws.length >= 3) w = fromNightMin(median(ws));
  }
  if (!w) return null;
  const [h, m] = w.split(':').map(Number);
  const t = h * 60 + m;
  return [t + 120, Math.min(t + 300, 22 * 60)];
}

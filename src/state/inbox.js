// Lo que llega desde fuera (Atajos de Apple: Apple Pay, Salud, "Oye Siri, apunta…")
// y cómo se coloca solo en su sitio: Dinero, Estudio, Entreno, Hábitos o Diario.
import * as M from './money.js';
import { kcalFor, currentWeight, DEFAULT_WEIGHT } from './training.js';
import { isDone, toggleChallenge } from './game.js';

/** Quita tildes y pasa a minúsculas, para comparar sin líos. */
export const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s.,€]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Categoría probable de un gasto por la tienda o el concepto. */
export function guessCategory(text) {
  const t = norm(text);
  const rules = [
    ['super', /mercadona|carrefour|lidl|aldi|\bdia\b|eroski|alcampo|consum|hipercor|supermercado|super\b|bonpreu|ahorramas|froiz|gadis|spar|compra/],
    ['transporte', /repsol|cepsa|galp|bp\b|shell|gasolin|renfe|metro|bus\b|autobus|taxi|uber|cabify|bolt|parking|aparcamiento|peaje|vueling|iberia|ryanair|tren|blablacar/],
    ['suscripciones', /netflix|spotify|hbo|max\b|disney|prime video|apple\.com|icloud|youtube|dazn|movistar|suscrip/],
    ['comida', /restaurante|bar\b|cafe|cafeteria|burger|mcdonald|kfc|telepizza|domino|glovo|just ?eat|uber ?eats|deliveroo|tapas|cena|comida|desayuno|kebab|pizza|sushi|starbucks/],
    ['ropa', /zara|primark|h&m|hm\b|pull|bershka|stradivarius|mango|decathlon|nike|adidas|ropa|zapatillas/],
    ['salud', /farmacia|gimnasio|\bgym\b|fisio|dentista|medico|clinica|optica|basic ?fit|holmes/],
    ['casa', /ikea|leroy|alquiler|luz\b|agua\b|gas\b|iberdrola|endesa|naturgy|internet|vodafone|orange|movistar fibra|digi|comunidad/],
    ['ocio', /cine|concierto|teatro|entradas|steam|playstation|xbox|nintendo|libro|fnac|casa del libro|museo|ocio|fiesta|copas/],
    ['estudio', /academia|matricula|curso|universidad|libreria|apuntes|examen/],
  ];
  return rules.find(([, re]) => re.test(t))?.[0] || 'otros';
}

/** Busca un importe en un texto: "12", "12,50", "1.200 €", "12 euros". */
export function findAmount(text) {
  const m = /(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?|eur\b|pavos)?/i.exec(String(text));
  return m ? M.parseEuro(m[1]) : null;
}

/** Busca una duración: "30 minutos", "1 hora", "hora y media", "2 h", "45 min". */
export function findMinutes(text) {
  const t = norm(text);
  if (/hora y media/.test(t)) return 90;
  if (/media hora/.test(t)) return 30;
  if (/cuarto de hora/.test(t)) return 15;
  let m = /(\d+(?:[.,]\d+)?)\s*(?:h|horas?)\b(?:\s*y\s*(\d+)\s*(?:min|minutos?)?)?/.exec(t);
  if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 60) + (m[2] ? +m[2] : 0);
  if (/\buna hora\b/.test(t)) return 60;
  m = /(\d+)\s*(?:min|minutos?|mins?)\b/.exec(t);
  return m ? +m[1] : null;
}

const SPORT_WORDS = {
  correr: /corr|running|carrera|trote/,
  gimnasio: /gim|gym|pesas|fuerza|musculac/,
  padel: /padel/,
  futbol: /futbol|partido/,
  bici: /bici|ciclis|spinning/,
  nadar: /nad|piscina|natacion/,
  andar: /andar|caminar|paseo|camine|ande/,
  yoga: /yoga|pilates|estir/,
};

function matchSport(state, t) {
  // por nombre exacto de tus deportes, luego por palabras típicas
  const own = state.sports.find((s) => t.includes(norm(s.name)));
  if (own) return own;
  for (const [key, re] of Object.entries(SPORT_WORDS)) {
    if (!re.test(t)) continue;
    const s = state.sports.find((x) => norm(x.name).includes(key) || norm(x.id).includes(key) || re.test(norm(x.name)));
    if (s) return s;
  }
  return /entren|deporte|ejercicio/.test(t) ? state.sports[0] : null;
}

function matchSubject(state, t) {
  const subs = state.atpl.subjects.filter((s) => s.status !== 'aprobada');
  return (
    subs.find((s) => t.includes(norm(s.name))) ||
    subs.find((s) => norm(s.name).split(' ').some((w) => w.length > 4 && t.includes(w))) ||
    subs.find((s) => s.code && new RegExp(`\\b${s.code}\\b`).test(t)) ||
    null
  );
}

// verbos que cambian mucho al conjugarlos (leer → leído)
const IRREGULAR = [
  [/\blei|\bleyendo|\blectura/, 'leer'],
  [/\bdormi|\bdurmi/, 'dormir'],
  [/\bfui a|\bhe ido/, 'ir'],
];

function matchHabit(state, t) {
  for (const [re, w] of IRREGULAR) if (re.test(t)) t += ` ${w}`;
  const tw = t.split(' ');
  const words = (s) => norm(s).split(' ').filter((w) => w.length > 3);
  // misma raíz: las 4 primeras letras ("entrenar" ~ "entrené", "meditar" ~ "medité")
  const has = (w) => t.includes(w) || tw.some((x) => x.length >= 4 && w.length >= 4 && x.slice(0, 4) === w.slice(0, 4));
  let best = null;
  let score = 0;
  for (const c of state.challenges.filter((x) => x.type !== 'epico')) {
    const ws = words(c.title);
    const hit = ws.filter(has).length;
    const sc = ws.length ? hit / ws.length : 0;
    if (hit && sc > score) {
      best = c;
      score = sc;
    }
  }
  return score >= 0.5 ? best : null;
}

/**
 * Coloca una cosa que ha llegado. Devuelve { ok, icon, text } para enseñárselo a la persona.
 * payload: { tipo: 'gasto'|'ingreso'|'texto'|'salud'|'habito', ... }
 */
export function applyItem(state, payload, date, uid) {
  const p = payload || {};
  const tipo = norm(p.tipo || p.type || (p.texto ? 'texto' : ''));
  if (tipo === 'gasto' || tipo === 'pago' || tipo === 'applepay') {
    const amount = M.parseEuro(p.importe ?? p.amount);
    if (!(amount > 0)) return { ok: false, text: 'Gasto sin importe' };
    const note = String(p.concepto ?? p.comercio ?? p.merchant ?? '').trim();
    const cat = p.categoria && M.CATEGORIES.some((c) => c.key === p.categoria) ? p.categoria : guessCategory(note);
    M.addExpense(state, { amount, cat, note, date }, uid);
    return { ok: true, icon: '💸', text: `${amount.toLocaleString('es-ES', { useGrouping: 'always' })} € · ${M.catOf(cat).name}${note ? ` (${note})` : ''}` };
  }
  if (tipo === 'ingreso') {
    const amount = M.parseEuro(p.importe ?? p.amount);
    if (!(amount > 0)) return { ok: false, text: 'Ingreso sin importe' };
    M.addIncome(state, { amount, kind: 'otros', note: String(p.concepto || ''), date }, uid);
    return { ok: true, icon: '💰', text: `+${amount.toLocaleString('es-ES', { useGrouping: 'always' })} €` };
  }
  if (tipo === 'salud') return applyHealth(state, p, date, uid);
  if (tipo === 'habito') {
    const c = matchHabit(state, norm(p.nombre || p.texto));
    if (!c) return { ok: false, text: `No encuentro el hábito «${p.nombre || p.texto}»` };
    if (!isDone(state, c, date)) toggleChallenge(state, c.id, date);
    return { ok: true, icon: '✅', text: c.title };
  }
  if (tipo === 'texto' || tipo === 'siri') return applyText(state, String(p.texto ?? p.text ?? ''), date, uid);
  return { ok: false, text: 'No sé qué es esto' };
}

/** "Oye Siri, apunta…": decide dónde va lo que has dicho. */
export function applyText(state, raw, date, uid) {
  const t = norm(raw);
  if (!t) return { ok: false, text: 'Mensaje vacío' };
  const amount = /\d/.test(t) && /€|euro|pavo|gast|pag|compr|cobr|ingres|nomina|me han dado|bizum/.test(t) ? findAmount(t) : null;
  // 💶 dinero
  if (amount) {
    if (/ingres|cobr|nomina|me han pagado|me han dado|me pagan|bizum de/.test(t)) {
      M.addIncome(state, { amount, kind: /nomina/.test(t) ? 'nomina' : /bizum/.test(t) ? 'bizum' : 'otros', note: raw.trim(), date }, uid);
      return { ok: true, icon: '💰', text: `Ingreso de ${amount.toLocaleString('es-ES', { useGrouping: 'always' })} €` };
    }
    const note = raw
      .replace(/(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d{1,2})?)\s*(€|euros?|eur|pavos)?/i, '')
      .replace(/\b(he gastado|gastado|gasto|he pagado|pagado|pago|en el|en la|en un|en una|en|de)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const cat = guessCategory(raw);
    M.addExpense(state, { amount, cat, note: note.slice(0, 80), date }, uid);
    return { ok: true, icon: '💸', text: `${amount.toLocaleString('es-ES', { useGrouping: 'always' })} € · ${M.catOf(cat).name}${note ? ` (${note})` : ''}` };
  }
  const min = findMinutes(t);
  // 📚 estudio
  if (/estudi|repas|tema|temario|apuntes|clase|test/.test(t)) {
    const s = matchSubject(state, t) || state.atpl.subjects.find((x) => x.status === 'estudiando') || state.atpl.subjects[0];
    if (s && min) {
      state.atpl.sessions.push({ id: uid('e'), subjectId: s.id, date, minutes: min, mode: 'siri' });
      return { ok: true, icon: '📚', text: `${min} min de ${s.name}` };
    }
  }
  // 🏋️ entreno
  const sport = matchSport(state, t);
  if (sport && (min || /entren|corr|gim|padel|futbol|nad|yoga/.test(t))) {
    const w = { id: uid('w'), sportId: sport.id, date, minutes: min || 60, intensity: /suave|tranqui/.test(t) ? 'suave' : /fuerte|intens|duro/.test(t) ? 'alta' : 'media', notes: 'Con Siri', exercises: [] };
    w.kcal = kcalFor(sport, w, currentWeight(state, date) ?? DEFAULT_WEIGHT);
    state.workouts.push(w);
    return { ok: true, icon: sport.icon || '🏋️', text: `${sport.name} · ${w.minutes} min` };
  }
  // ✅ un hábito por su nombre ("he leído", "he meditado")
  const c = matchHabit(state, t);
  if (c) {
    if (!isDone(state, c, date)) toggleChallenge(state, c.id, date);
    return { ok: true, icon: '✅', text: c.title };
  }
  // 📓 si no encaja en nada, al diario de hoy (no se pierde)
  const e = (state.log[date] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
  e.note = e.note ? `${e.note} · ${raw.trim()}`.slice(0, 280) : raw.trim().slice(0, 280);
  return { ok: true, icon: '📓', text: `Al diario: «${raw.trim()}»` };
}

/** Datos de Salud: pasos y sueño. Marcan solos los hábitos que se cumplen. */
export function applyHealth(state, p, date, uid) {
  const out = [];
  const steps = Math.round(+String(p.pasos ?? p.steps ?? '').replace(/\D/g, '') || 0);
  const sleep = M.parseEuro(p.sueno ?? p.sleep ?? '');
  if (steps > 0) {
    out.push(`${steps.toLocaleString('es-ES', { useGrouping: 'always' })} pasos`);
    for (const c of state.challenges.filter((x) => x.type === 'diario' && /pasos/i.test(x.title))) {
      const goal = +String(c.title).replace(/\./g, '').match(/\d+/)?.[0] || 10000;
      if (steps >= goal && !isDone(state, c, date)) {
        toggleChallenge(state, c.id, date);
        out.push(`✅ ${c.title}`);
      }
    }
  }
  if (sleep > 0 && sleep < 24) {
    const h = Math.round(sleep * 10) / 10;
    const e = (state.log[date] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
    if (!e.sleep) e.sleep = h;
    out.push(`${h.toLocaleString('es-ES', { useGrouping: 'always' })} h de sueño`);
    for (const c of state.challenges.filter((x) => x.type === 'diario' && /dormir/i.test(x.title))) {
      const goal = parseFloat(String(c.title).match(/\d+([.,]\d+)?/)?.[0]?.replace(',', '.')) || 7;
      if (h >= goal && !isDone(state, c, date)) {
        toggleChallenge(state, c.id, date);
        out.push(`✅ ${c.title}`);
      }
    }
  }
  return out.length ? { ok: true, icon: '❤️', text: out.join(' · ') } : { ok: false, text: 'Salud sin datos' };
}

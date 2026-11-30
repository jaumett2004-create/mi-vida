// Memoria de la app: se guarda en el propio dispositivo (localStorage).
// Nada sale del iPad salvo que tú exportes la copia de seguridad.
import { STATS } from './stats.js';
import { today } from './dates.js';

const KEY = 'mi-vida-v1';
export const VERSION = 1;

let seq = 0;
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const ch = (title, stat, xp, type) => ({ id: uid('d'), title, stat, xp, type });

export function defaultState() {
  const now = today();
  return {
    version: VERSION,
    createdAt: now,
    challenges: [
      // Diarios
      ch('Entrenar 45 min', 'fisico', 60, 'diario'),
      ch('10.000 pasos', 'fisico', 30, 'diario'),
      ch('Dormir 7 h', 'mente', 35, 'diario'),
      ch('Sin redes hasta las 12', 'disciplina', 30, 'diario'),
      ch('2 h de estudio del ATPL', 'intelecto', 60, 'diario'),
      ch('Repasar tarjetas', 'intelecto', 25, 'diario'),
      ch('Leer 20 páginas', 'mente', 30, 'diario'),
      ch('Levantarme a mi hora', 'disciplina', 25, 'diario'),
      ch('Planificar el día siguiente', 'disciplina', 20, 'diario'),
      ch('Hablar con un amigo o familiar', 'social', 30, 'diario'),
      ch('Apuntar gastos', 'finanzas', 20, 'diario'),
      // Semanales
      ch('Plan con mi pareja', 'social', 90, 'semanal'),
      ch('Revisar el presupuesto', 'finanzas', 90, 'semanal'),
      ch('3 entrenos', 'fisico', 100, 'semanal'),
      // Épicos
      ch('Aprobar un examen del ATPL', 'intelecto', 400, 'epico'),
      ch('Correr 10 km', 'fisico', 300, 'epico'),
      ch('Ahorrar 500 €', 'finanzas', 400, 'epico'),
    ],
    completions: [], // { id, challengeId, title, stat, xp, bonus, coins, date }
    rewards: [
      { id: uid('r'), title: 'Capítulo de serie sin culpa', cost: 60 },
      { id: uid('r'), title: 'Comprarme un libro', cost: 250 },
      { id: uid('r'), title: 'Cena fuera', cost: 450 },
    ],
    redemptions: [], // { id, rewardId, title, cost, date }
    achievements: {}, // { idLogro: fecha }
    decay: Object.fromEntries(STATS.map((s) => [s.key, { xp: 0, until: now }])),
    appearance: { wood: 'haya', outfit: 'ninguna', hair: 'ninguno', beard: 'ninguna' },
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) {
    console.warn('No se pudo leer la memoria', e);
  }
  return defaultState();
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo guardar', e);
  }
}

/** Rellena lo que falte (por si el archivo viene de una versión anterior). */
export function normalize(data) {
  const base = defaultState();
  const s = { ...base, ...data };
  for (const k of ['challenges', 'completions', 'rewards', 'redemptions']) if (!Array.isArray(s[k])) s[k] = base[k];
  s.achievements = s.achievements && typeof s.achievements === 'object' ? s.achievements : {};
  s.appearance = { ...base.appearance, ...(s.appearance || {}) };
  s.decay = { ...base.decay, ...(s.decay || {}) };
  s.version = VERSION;
  return s;
}

/** Comprueba que un archivo importado parece una copia de "Mi vida". */
export function validateImport(data) {
  return (
    data &&
    typeof data === 'object' &&
    data.app === 'mi-vida' &&
    data.state &&
    Array.isArray(data.state.challenges) &&
    Array.isArray(data.state.completions)
  );
}

export function exportPayload(state) {
  return { app: 'mi-vida', exportedAt: new Date().toISOString(), state };
}

/** Pide al navegador que no borre los datos aunque falte espacio. */
export function requestPersistence() {
  navigator.storage?.persist?.().catch(() => {});
}

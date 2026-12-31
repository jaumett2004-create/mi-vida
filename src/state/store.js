// Memoria de la app: se guarda en el propio dispositivo (localStorage).
// Se guarda en este aparato y, con tu cuenta, también en la nube (Supabase).
import { guessKind } from './habitlook.js';
import { guessLink, guessWhen } from './linkguess.js';
import { defaultMoney } from './money.js';
import { ensureCourses } from './courses.js';
import { today } from './dates.js';
import { defaultSports } from './training.js';

const KEY = 'mi-vida'; // formato actual (versión 2)
const KEY_V1 = 'mi-vida-v1'; // formato antiguo: no se borra nunca (copia de respaldo)
export const VERSION = 2;

let seq = 0;
export const uid = (p = 'id') =>
  `${p}_${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const ch = (title, stat, type) => ({ id: uid('d'), title, stat, type });

export function defaultState(now = today()) {
  const s = {
    version: VERSION,
    createdAt: now,
    challenges: [
      // Diarios
      ch('Entrenar 45 min', 'fisico', 'diario'),
      ch('10.000 pasos', 'fisico', 'diario'),
      ch('Dormir 7 h', 'mente', 'diario'),
      ch('Sin redes hasta las 12', 'disciplina', 'diario'),
      ch('2 h de estudio', 'intelecto', 'diario'),
      ch('Repasar tarjetas', 'intelecto', 'diario'),
      { ...ch('Leer', 'mente', 'diario'), goal: { amount: 20, unit: 'páginas' } },
      ch('Levantarme a mi hora', 'disciplina', 'diario'),
      ch('Planificar el día siguiente', 'disciplina', 'diario'),
      ch('Hablar con un amigo o familiar', 'social', 'diario'),
      ch('Apuntar gastos', 'finanzas', 'diario'),
      // Semanales
      ch('Plan con amigos o pareja', 'social', 'semanal'),
      ch('Revisar el presupuesto', 'finanzas', 'semanal'),
      { ...ch('Entrenar', 'fisico', 'semanal'), target: 3 },
      // Objetivos
      ch('Aprobar un examen', 'intelecto', 'epico'),
      ch('Correr 10 km', 'fisico', 'epico'),
      ch('Ahorrar 500 €', 'finanzas', 'epico'),
    ],
    completions: [], // { id, challengeId, title, stat, type, date } (las antiguas llevan también xp y monedas)
    // De cuando la app tenía puntos y premios: se guardan tal cual, pero ya no se usan.
    rewards: [],
    redemptions: [],
    purchases: [],
    achievements: {},
    decay: {},
    missions: {},
    routines: [],
    routineDone: {},
    appearance: { wood: 'haya', outfit: 'ninguna', hair: 'ninguno', beard: 'ninguna', hairColor: 'castano' },

    log: {}, // { fecha: { sleep, mood, weight, spend, water, note } }
    learned: {}, // { fecha: clave del concepto del día aprendido }
    freezes: 0, // comodines de racha que tienes guardados
    freezeDays: {}, // { fecha: true } días salvados por un comodín
    skips: {}, // { fecha: { idHábito: true } } hábitos saltados ese día (descanso): ni suman ni restan
    pauses: [], // { id, from, to, reason } modo vacaciones o enfermedad
    big3: {}, // { fecha: [{ text, done }] } tus 3 prioridades de ese día
    eventTypes: [], // ámbitos propios de la agenda: { key, name, color, stat, emoji }
    typeEdits: {}, // cambios a los 4 ámbitos de serie: { estudio: { name, color, emoji } }
    atpl: { courses: [], course: null, subjects: [], sessions: [], tests: [], timer: null }, // estudios (se llama atpl por historia); el curso se elige en la bienvenida
    money: defaultMoney(), // gastos con categoría, presupuesto, huchas y suscripciones
    cards: [], // tarjetas de repaso
    reviews: {}, // { fecha: nº de tarjetas repasadas }
    events: [], // agenda
    google: { clientId: '', lastSync: null, events: [], push: true },
    sports: defaultSports(),
    workouts: [],
    customExercises: [],
    gymRoutines: [],
    tasks: [],
    notes: [], // notas libres: { id, title, text, pinned, created, updated }
    trainingPlan: [], // { id, sportId, weekday (1=lunes…7), time, minutes }
    planDone: {}, // { "idPlan|fecha": idEntreno }
    reminders: [],
    history: {}, // { fecha: {} } días en que se ha usado la app
    settings: { sound: true, onboarded: false, lastBackup: null, lastWeekly: null },
  };
  ensureCourses(s, uid);
  return s;
}

/** Lee la memoria. Si solo existe el formato antiguo, lo convierte (sin borrarlo). */
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
    const old = localStorage.getItem(KEY_V1);
    if (old) {
      const migrated = migrate(JSON.parse(old));
      save(migrated);
      return migrated;
    }
  } catch (e) {
    console.warn('No se pudo leer la memoria', e);
    // Antes se empezaba de cero y al guardar se perdía lo de antes para siempre.
    // Ahora el texto original se aparta en otra llave para poder rescatarlo.
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) localStorage.setItem(`${KEY}-estropeado-${new Date().toISOString().slice(0, 19)}`, raw);
      // y si existe la copia del formato antiguo, mejor eso que nada
      const old = localStorage.getItem(KEY_V1);
      if (old) return migrate(JSON.parse(old));
    } catch {
      /* sin espacio o copia antigua ilegible: se sigue con una memoria nueva */
    }
  }
  return defaultState();
}

let mine = null; // lo último que ha guardado (o leído) ESTA pestaña
/** ¿Otra pestaña ha guardado algo después? Devuelve sus datos; si no, null. */
export function savedElsewhere() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw || mine === null || raw === mine) return null;
    const next = normalize(JSON.parse(raw));
    mine = raw;
    return next;
  } catch {
    return null;
  }
}

export function save(state) {
  const json = JSON.stringify(state);
  try {
    localStorage.setItem(KEY, json);
    mine = json;
    return true;
  } catch (e) {
    // Memoria llena: lo primero son tus datos de hoy. Se hace hueco quitando copias de
    // seguridad viejas (de la más prescindible a la menos) y se vuelve a intentar.
    for (const free of FREE_SPACE) {
      try {
        if (!free()) continue;
        localStorage.setItem(KEY, json);
        mine = json;
        return true;
      } catch {
        /* aún no cabe: se quita lo siguiente */
      }
    }
    console.warn('No se pudo guardar', e);
    return false;
  }
}

// Pasos para hacer hueco, en orden. Cada uno devuelve true si ha quitado algo.
const SNAPS = 'mi-vida-copias';
const trimSnaps = (keep) => () => {
  try {
    const list = JSON.parse(localStorage.getItem(SNAPS) || '[]');
    if (list.length <= keep) return false;
    if (keep) localStorage.setItem(SNAPS, JSON.stringify(list.slice(0, keep)));
    else localStorage.removeItem(SNAPS);
    return true;
  } catch {
    localStorage.removeItem(SNAPS);
    return true;
  }
};
const drop = (k) => () => (localStorage.getItem(k) === null ? false : (localStorage.removeItem(k), true));
const FREE_SPACE = [
  drop('mi-vida-antes-de-nube'), // copia antigua de la versión anterior de la nube
  trimSnaps(3),
  drop('mi-vida-base'), // sin base, al juntar con la nube no se borra nada (es lo seguro)
  trimSnaps(1),
  trimSnaps(0),
];

/** Versión 1 → 2: conserva todo lo que había y añade lo nuevo vacío. */
export function migrate(data) {
  const s = normalize(data);
  s.migratedFrom = data?.version ?? 1;
  return s;
}

/** Rellena lo que falte (por si el archivo viene de una versión anterior). */
/** Partes de la app que se pueden apagar (las pestañas desaparecen, los datos se quedan). */
export const MODULES = [
  { key: 'tareas', tab: 'tareas', icon: '📋', name: 'Tareas', desc: 'Apuntas lo que hay que hacer y te propongo huecos' },
  { key: 'notas', tab: 'notas', icon: '📝', name: 'Notas', desc: 'Ideas, listas y cosas que no quieres olvidar' },
  { key: 'estudios', tab: 'atpl', icon: '📚', name: 'Estudios', desc: 'Asignaturas, pomodoro, test y tarjetas' },
  { key: 'entreno', tab: 'entreno', icon: '🏋️', name: 'Entreno', desc: 'Sesiones, récords y plan' },
  { key: 'sueno', tab: 'sueno', icon: '😴', name: 'Sueño', desc: 'Tus noches, deuda de sueño y plan para dormir' },
  { key: 'dinero', tab: 'dinero', icon: '💶', name: 'Dinero', desc: 'Gastos, presupuesto y huchas' },
];
/** ¿Usa esta parte? Por defecto, sí (así nadie pierde nada al actualizar). */
export const uses = (state, key) => state?.settings?.modules?.[key] !== false;

export function normalize(data) {
  const base = defaultState(data?.createdAt);
  const s = { ...base, ...(data || {}) };
  for (const k of ['challenges', 'completions', 'rewards', 'redemptions', 'pauses', 'purchases', 'cards', 'events', 'workouts', 'customExercises', 'gymRoutines', 'trainingPlan', 'reminders', 'sports', 'eventTypes', 'tasks', 'notes']) {
    if (!Array.isArray(s[k])) s[k] = base[k];
  }
  if (typeof s.freezes !== 'number') s.freezes = 0;
  for (const k of ['achievements', 'log', 'learned', 'freezeDays', 'skips', 'freezeWeeks', 'statMap', 'wheel', 'routineDone', 'missions', 'reviews', 'history', 'planDone', 'big3', 'breaths']) {
    if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  }
  s.appearance = { ...base.appearance, ...(s.appearance || {}) };
  s.decay = { ...base.decay, ...(s.decay || {}) };
  s.atpl = { ...base.atpl, ...(s.atpl || {}) };
  if (!Array.isArray(s.atpl.subjects) || !s.atpl.subjects.length) s.atpl.subjects = base.atpl.subjects;
  if (!Array.isArray(s.atpl.sessions)) s.atpl.sessions = [];
  ensureCourses(s, uid);
  s.money = { ...base.money, ...(s.money && typeof s.money === 'object' ? s.money : {}) };
  for (const k of ['expenses', 'incomes', 'goals', 'subs', 'accounts', 'transfers', 'ants', 'cats']) if (!Array.isArray(s.money[k])) s.money[k] = [];
  if (!s.money.budgets || typeof s.money.budgets !== 'object') s.money.budgets = {};
  if (!s.typeEdits || typeof s.typeEdits !== 'object' || Array.isArray(s.typeEdits)) s.typeEdits = {};
  s.google = { ...base.google, ...(s.google || {}) };
  if (!Array.isArray(s.google.events)) s.google.events = [];
  s.settings = { ...base.settings, ...(s.settings || {}) };
  // Dic. 2026: nuevo color de serie «Fuego». Los colores elegidos antes (ámbar, turquesa…) se pasan
  // una sola vez a Fuego para que todos los aparatos se vean igual; luego cada uno puede cambiarlo.
  if (!s.settings.themeV) {
    s.settings.accent = 'fuego';
    s.settings.themeV = 2;
  }
  // Dic. 2026: hábitos por momento del día. Una sola vez, se deduce del nombre (luego lo cambias en Editar).
  if (!s.settings.whenV) {
    for (const c of s.challenges) if ((c.type === 'diario' || c.type === 'semanal') && c.when === undefined) c.when = guessWhen(c.title);
    s.settings.whenV = 1;
  }
  if (!s.sports.length) s.sports = base.sports;
  if (!Array.isArray(s.routines)) s.routines = [];
  // Mejora suave de dos desafíos de ejemplo si siguen tal cual venían
  for (const c of s.challenges) {
    if (c.title === 'Leer 20 páginas' && c.type === 'diario' && !c.goal && c.xp === 30) Object.assign(c, { title: 'Leer', goal: { amount: 20, unit: 'páginas' } });
    if (c.title === '3 entrenos' && c.type === 'semanal' && !c.target && c.xp === 100) Object.assign(c, { title: 'Entrenar', target: 3, xp: 35 });
  }
  // hábitos sin tipo (creados sin elegirlo): lo sugiere su nombre, para el icono y el color
  for (const c of s.challenges) if (!c.stat) c.stat = guessKind(c.title);
  // hábitos de estudio o entreno: se enlazan solos una vez (luego manda lo que elijas en el editor)
  for (const c of s.challenges) if (c.link === undefined && c.type === 'diario') c.link = guessLink(c.title);
  s.version = VERSION;
  return s;
}

/** Comprueba que un archivo importado parece una copia de "Mi vida". */
export function validateImport(data) {
  return (
    !!data &&
    typeof data === 'object' &&
    data.app === 'mi-vida' &&
    !!data.state &&
    Array.isArray(data.state.challenges) &&
    Array.isArray(data.state.completions)
  );
}

export function exportPayload(state) {
  return { app: 'mi-vida', version: VERSION, exportedAt: new Date().toISOString(), state };
}

/** «Descargar mis datos» (derecho de portabilidad): todo lo apuntado + los datos de la cuenta.
 *  Es una copia normal con un apartado «cuenta» más, así que también sirve para recuperarla. */
export function myDataPayload(state, account = null) {
  const p = exportPayload(state);
  if (!account) return p;
  const founder = account.founder?.founder ? { numero: account.founder.no, desde: account.founder.joined_at ?? null } : null;
  return {
    app: p.app,
    version: p.version,
    exportedAt: p.exportedAt,
    cuenta: { correo: account.email ?? null, usuario: account.username ?? null, creada: account.createdAt ?? null, fundador: founder },
    state: p.state,
  };
}

/** Lee una copia exportada (de cualquier versión) y la deja lista para usar. */
export function importPayload(data) {
  if (!validateImport(data)) throw new Error('formato');
  return normalize(data.state);
}

/** Pide al navegador que no borre los datos aunque falte espacio. */
export function requestPersistence() {
  navigator.storage?.persist?.().catch(() => {});
}

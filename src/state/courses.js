// Estudios: cursos (ATPL, una oposición, Selectividad…) con asignaturas de distintos tipos.
//  - 'horas'     → cuentas horas de estudio (como el ATPL de siempre)
//  - 'temas'     → un temario: cada tema se estudia, se repasa… y se dan "vueltas"
//  - 'preguntas' → tu propio banco de preguntas tipo test, con test y repaso de falladas
// Por dentro todo sigue guardado en state.atpl (así no se pierde nada de antes).
import { EASA_SUBJECTS } from './atpl.js';

export const KINDS = [
  { key: 'temas', name: 'Por temas', icon: '📖', desc: 'Un temario: marcas cada tema al estudiarlo y vas dando vueltas' },
  { key: 'preguntas', name: 'Banco de preguntas', icon: '❓', desc: 'Tus preguntas tipo test: haces test y repasas las que fallas' },
  { key: 'horas', name: 'Por horas', icon: '⏱️', desc: 'Solo cuentas las horas que le dedicas' },
];
export const kindOf = (k) => KINDS.find((x) => x.key === k) || KINDS[2];

export const TOPIC_LEVELS = [
  { v: 0, name: 'Sin empezar', icon: '⏳' },
  { v: 1, name: 'Estudiado', icon: '📖' },
  { v: 2, name: 'Repasado', icon: '🔁' },
  { v: 3, name: 'Dominado', icon: '⭐' },
];

export const TOPIC_XP = 10; // por estudiar o repasar un tema
export const TOPIC_XP_CAP = 80; // máximo al día por temas
export const QUESTION_XP = 1; // por pregunta acertada en un test
export const QUESTION_XP_CAP = 50; // máximo al día por test
export const MIN_PER_QUESTION = 1.5; // para el plan: cuánto se tarda en una pregunta

const sub = (name, kind, extra = {}) => ({ code: '', name, kind, ...extra });
const temas = (n, prefix = 'Tema') => Array.from({ length: n }, (_, i) => `${prefix} ${i + 1}`);

/** Plantillas para empezar rápido. Todo se puede cambiar después. */
export const TEMPLATES = [
  {
    key: 'oposicion',
    name: 'Oposición',
    icon: '🏛️',
    desc: 'Temario por temas + test',
    subjects: [sub('Temario', 'temas', { topics: temas(25) }), sub('Test', 'preguntas'), sub('Supuestos prácticos', 'horas')],
  },
  {
    key: 'selectividad',
    name: 'Selectividad (PAU)',
    icon: '🎓',
    desc: 'Las asignaturas comunes de 2º de Bachillerato',
    subjects: [sub('Lengua Castellana y Literatura', 'temas'), sub('Historia de España', 'temas'), sub('Inglés', 'temas'), sub('Matemáticas', 'temas')],
  },
  { key: 'carrera', name: 'Carrera / curso', icon: '📚', desc: 'Vacío: añades tus asignaturas', subjects: [] },
  { key: 'idioma', name: 'Idioma', icon: '🗣️', desc: 'Gramática, vocabulario y práctica', subjects: [sub('Gramática', 'temas'), sub('Vocabulario', 'preguntas'), sub('Escuchar y hablar', 'horas')] },
  { key: 'carnet', name: 'Carnet de conducir', icon: '🚗', desc: 'Temas del teórico y tus preguntas', subjects: [sub('Temario', 'temas', { topics: temas(12) }), sub('Test', 'preguntas')] },
  {
    key: 'atpl',
    name: 'ATPL (piloto)',
    icon: '✈️',
    desc: 'Las 13 asignaturas de EASA + METAR',
    tools: ['meteo'],
    subjects: EASA_SUBJECTS.map(([code, name]) => ({ code, name, kind: 'horas' })),
  },
];
export const templateOf = (k) => TEMPLATES.find((t) => t.key === k);

const newTopic = (uid, title) => ({ id: uid('t'), title: String(title).trim().slice(0, 120), level: 0, passes: 0, log: [] });
const blankSubject = (uid, courseId, s) => ({
  id: uid('s'),
  courseId,
  code: s.code || '',
  name: s.name,
  kind: s.kind || 'horas',
  status: 'pendiente',
  examDate: null,
  grade: null,
  topics: (s.topics || []).map((t) => newTopic(uid, t)),
  questions: [],
});

/** Crea un curso a partir de una plantilla (o vacío) y devuelve su id. */
export function addCourse(state, uid, { template = 'carrera', name, icon, examDate = null } = {}) {
  const t = templateOf(template) || templateOf('carrera');
  const c = { id: uid('c'), name: (name || t.name).trim().slice(0, 40), icon: icon || t.icon, template: t.key, examDate, tools: t.tools || [] };
  state.atpl.courses.push(c);
  for (const s of t.subjects) state.atpl.subjects.push(blankSubject(uid, c.id, s));
  state.atpl.course = c.id;
  return c.id;
}

export function addSubject(state, uid, courseId, data) {
  const s = blankSubject(uid, courseId, data);
  Object.assign(s, { status: data.status || 'pendiente', examDate: data.examDate || null, grade: data.grade ?? null });
  state.atpl.subjects.push(s);
  return s;
}

/** Pasa los datos antiguos (solo ATPL) al formato de cursos, sin perder nada. */
export function ensureCourses(state, uid) {
  const a = state.atpl;
  if (!Array.isArray(a.courses)) a.courses = [];
  if (!Array.isArray(a.tests)) a.tests = [];
  const orphan = a.subjects.filter((s) => !s.courseId || !a.courses.some((c) => c.id === s.courseId));
  if (orphan.length) {
    let c = a.courses.find((x) => x.template === 'atpl');
    if (!c) {
      c = { id: uid('c'), name: 'ATPL', icon: '✈️', template: 'atpl', examDate: null, tools: ['meteo'] };
      a.courses.unshift(c);
    }
    for (const s of orphan) s.courseId = c.id;
  }
  for (const s of a.subjects) {
    if (!s.kind) s.kind = 'horas';
    if (!Array.isArray(s.topics)) s.topics = [];
    if (!Array.isArray(s.questions)) s.questions = [];
  }
  if (!a.courses.some((c) => c.id === a.course)) a.course = a.courses[0]?.id ?? null;
  return state;
}

export const courseOf = (state, id) => state.atpl.courses.find((c) => c.id === id) || null;
export const subjectsOf = (state, courseId) => state.atpl.subjects.filter((s) => s.courseId === courseId);
/** Fecha de examen de una asignatura: la suya o, si no tiene, la del curso (típico de oposiciones). */
export const examOf = (state, s) => s.examDate || courseOf(state, s.courseId)?.examDate || null;

// ---------- Temas ----------
export function addTopics(state, uid, subjectId, titles) {
  const s = state.atpl.subjects.find((x) => x.id === subjectId);
  const list = titles.map((t) => String(t).trim()).filter(Boolean).slice(0, 300);
  for (const t of list) s.topics.push(newTopic(uid, t));
  return list.length;
}

/** "Lo he estudiado / repasado hoy": suma una pasada y sube de nivel (hasta Dominado). */
export function passTopic(state, subjectId, topicId, date) {
  const t = state.atpl.subjects.find((x) => x.id === subjectId)?.topics.find((x) => x.id === topicId);
  if (!t) return null;
  t.passes = (t.passes || 0) + 1;
  t.level = Math.max(t.level || 0, Math.min(3, t.passes));
  t.log.push({ date, level: t.level });
  return t;
}

export function setTopicLevel(state, subjectId, topicId, level) {
  const t = state.atpl.subjects.find((x) => x.id === subjectId)?.topics.find((x) => x.id === topicId);
  if (t) t.level = Math.max(0, Math.min(3, level));
  return t;
}

/** Progreso de un temario: vuelta actual y cuántos temas llevas en ella. */
export function topicProgress(s) {
  const t = s.topics || [];
  if (!t.length) return { total: 0, lap: 1, inLap: 0, studied: 0, mastered: 0, pct: 0 };
  const minPasses = Math.min(...t.map((x) => x.passes || 0));
  const inLap = t.filter((x) => (x.passes || 0) > minPasses).length;
  const studied = t.filter((x) => (x.passes || 0) > 0).length;
  return { total: t.length, lap: minPasses + 1, inLap, studied, mastered: t.filter((x) => x.level >= 3).length, pct: studied / t.length };
}

/** Los siguientes temas que tocan (los de menos pasadas, en orden). */
export function nextTopics(s, n = 2) {
  const t = s.topics || [];
  if (!t.length) return [];
  const min = Math.min(...t.map((x) => x.passes || 0));
  return t.filter((x) => (x.passes || 0) === min).slice(0, n);
}

// ---------- Banco de preguntas ----------
export function addQuestion(state, uid, subjectId, { q, options, answer, explain = '' }) {
  const s = state.atpl.subjects.find((x) => x.id === subjectId);
  const opts = options.map((o) => String(o).trim()).filter(Boolean);
  if (!String(q).trim() || opts.length < 2 || !(answer >= 0 && answer < opts.length)) return null;
  const item = { id: uid('q'), q: String(q).trim(), options: opts, answer, explain: String(explain).trim(), right: 0, wrong: 0, last: null };
  s.questions.push(item);
  return item;
}

/**
 * Lee preguntas pegadas de un Excel / documento. Una por línea, separadas por ; o tabulador:
 *   Pregunta ; opción A ; opción B ; opción C ; opción D ; correcta (A/B/C/D o 1-4) ; explicación (opcional)
 * Devuelve { ok: [...], bad: [números de línea] }.
 */
export function parseQuestions(text) {
  const ok = [];
  const bad = [];
  String(text || '')
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (!line.trim()) return;
      const sep = line.includes('\t') ? '\t' : ';';
      const p = line.split(sep).map((x) => x.trim());
      // la respuesta es la última casilla que parezca A-F o 1-6 (después puede venir la explicación)
      let ai = -1;
      for (let j = p.length - 1; j >= 3; j--) {
        if (/^([A-Fa-f]|[1-6])$/.test(p[j])) {
          ai = j;
          break;
        }
      }
      if (ai < 3) return bad.push(i + 1);
      const options = p.slice(1, ai).filter(Boolean);
      const a = /^[1-6]$/.test(p[ai]) ? +p[ai] - 1 : p[ai].toUpperCase().charCodeAt(0) - 65;
      if (!p[0] || options.length < 2 || a >= options.length) return bad.push(i + 1);
      ok.push({ q: p[0], options, answer: a, explain: p.slice(ai + 1).join(' ').trim() });
    });
  return { ok, bad };
}

export function questionStats(s) {
  const qs = s.questions || [];
  const seen = qs.filter((q) => q.right + q.wrong > 0);
  const right = qs.reduce((a, q) => a + q.right, 0);
  const total = qs.reduce((a, q) => a + q.right + q.wrong, 0);
  return { count: qs.length, seen: seen.length, failed: qs.filter((q) => q.last === 'ko').length, pct: total ? right / total : null };
}

/** Elige preguntas para un test: primero las nunca vistas y las falladas, luego al azar. */
export function pickQuestions(s, n = 10, mode = 'mix', rnd = Math.random) {
  let pool = [...(s.questions || [])];
  if (mode === 'falladas') pool = pool.filter((q) => q.last === 'ko');
  const score = (q) => (mode === 'azar' ? rnd() : (q.last === 'ko' ? 0 : q.right + q.wrong === 0 ? 1 : 2 + q.right / (q.right + q.wrong)) + rnd() * 0.9);
  return pool
    .map((q) => [score(q), q])
    .sort((a, b) => a[0] - b[0])
    .slice(0, n)
    .map(([, q]) => q.id);
}

/** Penalizaciones típicas de los exámenes tipo test (cuánto resta cada fallo). */
export const PENALTIES = [
  { v: 0, name: 'Los fallos no restan' },
  { v: 1 / 3, name: 'Cada 3 fallos restan 1 acierto' },
  { v: 1 / 4, name: 'Cada 4 fallos restan 1 acierto' },
  { v: 1, name: 'Cada fallo resta 1 acierto' },
];

/** Nota de un simulacro sobre 10: (aciertos − fallos × penalización) / total × 10. Las preguntas en blanco no restan. */
export function examScore({ right, wrong, total, penalty = 0 }) {
  if (!total) return 0;
  return Math.max(0, Math.round(((right - wrong * penalty) / total) * 1000) / 100);
}

/** Guarda la respuesta a una pregunta. */
export function answerQuestion(state, subjectId, qid, ok) {
  const q = state.atpl.subjects.find((x) => x.id === subjectId)?.questions.find((x) => x.id === qid);
  if (!q) return;
  if (ok) q.right++;
  else q.wrong++;
  q.last = ok ? 'ok' : 'ko';
}

/** XP de temas y test para el libro de cuentas: [{ date, xp, source }]. */
export function studyKindsXp(state) {
  const out = [];
  const topicDay = {};
  for (const s of state.atpl.subjects) for (const t of s.topics || []) for (const l of t.log || []) topicDay[l.date] = (topicDay[l.date] || 0) + TOPIC_XP;
  for (const [date, xp] of Object.entries(topicDay)) out.push({ date, xp: Math.min(TOPIC_XP_CAP, xp), source: 'temas' });
  const testDay = {};
  for (const t of state.atpl.tests || []) testDay[t.date] = (testDay[t.date] || 0) + t.right * QUESTION_XP;
  for (const [date, xp] of Object.entries(testDay)) out.push({ date, xp: Math.min(QUESTION_XP_CAP, xp), source: 'test' });
  return out;
}

// Entrenamiento: deportes, calorías con valores MET (equivalente metabólico) y récords.
//
// FUENTE de los MET: Compendium of Physical Activities (Ainsworth et al.).
// ⚠️ Los códigos y valores de esta tabla son los de la edición 2011. La edición 2024
// (Herrmann et al., pacompendium.com) mantiene la estructura de códigos, pero no se ha
// podido consultar desde el entorno de desarrollo para confirmar cada valor. Si alguno
// cambia, basta con corregirlo aquí: es el único sitio donde están.
// Fórmula: kcal = MET × peso (kg) × horas. Es una estimación.

export const MET_SOURCE = 'Compendium of Physical Activities (códigos de la edición 2011, pendientes de verificar con la de 2024)';

/** Correr: MET según la velocidad (mph = millas por hora). */
export const RUNNING_METS = [
  { code: '12029', mph: 4.0, met: 6.0, desc: 'correr, 4 mph (≈ 9:19 min/km)' },
  { code: '12030', mph: 5.0, met: 8.3, desc: 'correr, 5 mph (≈ 7:27 min/km)' },
  { code: '12040', mph: 5.2, met: 9.0, desc: 'correr, 5,2 mph (≈ 7:10 min/km)' },
  { code: '12050', mph: 6.0, met: 9.8, desc: 'correr, 6 mph (≈ 6:13 min/km)' },
  { code: '12060', mph: 6.7, met: 10.5, desc: 'correr, 6,7 mph (≈ 5:34 min/km)' },
  { code: '12070', mph: 7.0, met: 11.0, desc: 'correr, 7 mph (≈ 5:20 min/km)' },
  { code: '12080', mph: 7.5, met: 11.5, desc: 'correr, 7,5 mph (≈ 4:58 min/km)' },
  { code: '12090', mph: 8.0, met: 11.8, desc: 'correr, 8 mph (≈ 4:40 min/km)' },
  { code: '12100', mph: 8.6, met: 12.3, desc: 'correr, 8,6 mph (≈ 4:20 min/km)' },
  { code: '12110', mph: 9.0, met: 12.8, desc: 'correr, 9 mph (≈ 4:09 min/km)' },
  { code: '12120', mph: 10.0, met: 14.5, desc: 'correr, 10 mph (≈ 3:44 min/km)' },
  { code: '12130', mph: 11.0, met: 16.0, desc: 'correr, 11 mph (≈ 3:23 min/km)' },
  { code: '12132', mph: 12.0, met: 19.0, desc: 'correr, 12 mph (≈ 3:06 min/km)' },
  { code: '12134', mph: 13.0, met: 19.8, desc: 'correr, 13 mph (≈ 2:52 min/km)' },
  { code: '12135', mph: 14.0, met: 23.0, desc: 'correr, 14 mph (≈ 2:40 min/km)' },
];
/** Correr sin distancia apuntada: según la intensidad elegida. */
const RUN_BY_INTENSITY = {
  suave: { code: '12020', met: 7.0, desc: 'trotar, en general' },
  media: { code: '12050', met: 9.8, desc: 'correr, 6 mph' },
  alta: { code: '12070', met: 11.0, desc: 'correr, 7 mph' },
};

/** MET por deporte e intensidad (suave / media / alta). */
export const SPORT_METS = {
  padel: {
    // El Compendium no tiene una entrada propia para pádel: se usa la de "paddleball".
    suave: { code: '15350', met: 6.0, desc: 'paddleball, informal (equivalente para pádel)' },
    media: { code: '15350', met: 6.0, desc: 'paddleball, informal (equivalente para pádel)' },
    alta: { code: '15360', met: 10.0, desc: 'paddleball, competición (equivalente para pádel)' },
  },
  futbol: {
    suave: { code: '15610', met: 7.0, desc: 'fútbol, informal, en general' },
    media: { code: '15610', met: 7.0, desc: 'fútbol, informal, en general' },
    alta: { code: '15605', met: 10.0, desc: 'fútbol, competición' },
  },
  gimnasio: {
    suave: { code: '02054', met: 3.5, desc: 'pesas, varios ejercicios, 8-15 repeticiones' },
    media: { code: '02052', met: 5.0, desc: 'pesas, sentadillas, lento o explosivo' },
    alta: { code: '02050', met: 6.0, desc: 'pesas, levantamiento o culturismo, intenso' },
  },
  tenis: {
    suave: { code: '15680', met: 6.0, desc: 'tenis, dobles' },
    media: { code: '15675', met: 7.3, desc: 'tenis, en general' },
    alta: { code: '15690', met: 8.0, desc: 'tenis, individual' },
  },
  bici: {
    suave: { code: '01010', met: 4.0, desc: 'bicicleta, paseo, menos de 16 km/h' },
    media: { code: '01015', met: 7.5, desc: 'bicicleta, en general' },
    alta: { code: '01040', met: 10.0, desc: 'bicicleta, 22-25 km/h, esfuerzo intenso' },
  },
  circuito: {
    suave: { code: '02040', met: 8.0, desc: 'circuito con poco descanso, intenso' },
    media: { code: '02040', met: 8.0, desc: 'circuito con poco descanso, intenso' },
    alta: { code: '02040', met: 8.0, desc: 'circuito con poco descanso, intenso' },
  },
  // Dic. 2026: deportes más comunes en España (todos del Compendium, edición 2011).
  natacion: {
    suave: { code: '18300', met: 5.3, desc: 'nadar a braza, recreativo' },
    media: { code: '18240', met: 5.8, desc: 'nadar largos a crol, esfuerzo ligero o moderado' },
    alta: { code: '18230', met: 9.8, desc: 'nadar largos a crol, rápido, esfuerzo intenso' },
  },
  spinning: {
    suave: { code: '02012', met: 6.8, desc: 'bici estática, 90-100 vatios, moderado' },
    media: { code: '02017', met: 8.5, desc: 'clase de spinning / bici estática RPM' },
    alta: { code: '02014', met: 11.0, desc: 'bici estática, 161-200 vatios, intenso' },
  },
  caminar: {
    suave: { code: '17190', met: 3.5, desc: 'caminar, 4,5-5 km/h, ritmo moderado' },
    media: { code: '17200', met: 4.3, desc: 'caminar, 5,6 km/h, ritmo rápido' },
    alta: { code: '17220', met: 5.0, desc: 'caminar, 6,4 km/h, muy rápido' },
  },
  senderismo: {
    suave: { code: '17080', met: 6.0, desc: 'senderismo, campo a través' },
    media: { code: '17080', met: 6.0, desc: 'senderismo, campo a través' },
    alta: { code: '17010', met: 7.0, desc: 'senderismo con mochila de montaña' },
  },
  baloncesto: {
    suave: { code: '15075', met: 4.5, desc: 'baloncesto, tirar a canasta' },
    media: { code: '15055', met: 6.5, desc: 'baloncesto, en general' },
    alta: { code: '15050', met: 8.0, desc: 'baloncesto, partido' },
  },
  balonmano: {
    suave: { code: '15330', met: 8.0, desc: 'balonmano, por equipos' },
    media: { code: '15330', met: 8.0, desc: 'balonmano, por equipos' },
    alta: { code: '15320', met: 12.0, desc: 'balonmano, en general (intenso)' },
  },
  voleibol: {
    suave: { code: '15710', met: 4.0, desc: 'voleibol, informal' },
    media: { code: '15711', met: 6.0, desc: 'voleibol, competición en pabellón' },
    alta: { code: '15725', met: 8.0, desc: 'vóley playa, en arena' },
  },
  yoga: {
    suave: { code: '02150', met: 2.5, desc: 'yoga, hatha' },
    media: { code: '02150', met: 2.5, desc: 'yoga, hatha' },
    alta: { code: '02170', met: 4.0, desc: 'yoga, power yoga' },
  },
  pilates: {
    suave: { code: '02105', met: 3.0, desc: 'pilates, en general' },
    media: { code: '02105', met: 3.0, desc: 'pilates, en general' },
    alta: { code: '02105', met: 3.0, desc: 'pilates, en general' },
  },
  boxeo: {
    suave: { code: '15110', met: 5.5, desc: 'boxeo, saco' },
    media: { code: '15120', met: 7.8, desc: 'boxeo, sparring' },
    alta: { code: '15100', met: 12.8, desc: 'boxeo, en el ring' },
  },
  marciales: {
    suave: { code: '15430', met: 5.3, desc: 'artes marciales, ritmo lento, principiante' },
    media: { code: '15430', met: 5.3, desc: 'artes marciales, ritmo lento, principiante' },
    alta: { code: '15425', met: 10.3, desc: 'artes marciales (judo, kárate, taekwondo…), ritmo moderado' },
  },
  escalada: {
    suave: { code: '15537', met: 5.8, desc: 'escalada, dificultad baja o media' },
    media: { code: '15537', met: 5.8, desc: 'escalada, dificultad baja o media' },
    alta: { code: '15535', met: 7.5, desc: 'escalada, dificultad alta' },
  },
  esqui: {
    suave: { code: '19150', met: 4.3, desc: 'esquí o snowboard, esfuerzo ligero' },
    media: { code: '19160', met: 5.3, desc: 'esquí o snowboard, esfuerzo moderado' },
    alta: { code: '19170', met: 8.0, desc: 'esquí, esfuerzo intenso o competición' },
  },
  surf: {
    suave: { code: '18220', met: 3.0, desc: 'surf o bodyboard, en general' },
    media: { code: '18220', met: 3.0, desc: 'surf o bodyboard, en general' },
    alta: { code: '18225', met: 5.0, desc: 'surf o bodyboard, competición' },
  },
  baile: {
    suave: { code: '03025', met: 4.5, desc: 'baile: salsa, flamenco, swing…' },
    media: { code: '03015', met: 7.3, desc: 'aeróbic / zumba, en general' },
    alta: { code: '03031', met: 7.8, desc: 'baile en general, intenso' },
  },
  remo: {
    suave: { code: '02071', met: 4.8, desc: 'máquina de remo, moderado' },
    media: { code: '02072', met: 7.0, desc: 'máquina de remo, 100 vatios' },
    alta: { code: '02073', met: 8.5, desc: 'máquina de remo, 150 vatios, intenso' },
  },
  golf: {
    suave: { code: '15285', met: 3.5, desc: 'golf, con carrito eléctrico' },
    media: { code: '15265', met: 4.3, desc: 'golf, andando y llevando los palos' },
    alta: { code: '15255', met: 4.8, desc: 'golf, en general' },
  },
  squash: {
    suave: { code: '15652', met: 7.3, desc: 'squash / frontón, en general' },
    media: { code: '15652', met: 7.3, desc: 'squash / frontón, en general' },
    alta: { code: '15650', met: 12.0, desc: 'squash, intenso' },
  },
  badminton: {
    suave: { code: '15030', met: 5.5, desc: 'bádminton, informal' },
    media: { code: '15030', met: 5.5, desc: 'bádminton, informal' },
    alta: { code: '15020', met: 7.0, desc: 'bádminton, competición' },
  },
  pingpong: {
    suave: { code: '15660', met: 4.0, desc: 'tenis de mesa / ping-pong' },
    media: { code: '15660', met: 4.0, desc: 'tenis de mesa / ping-pong' },
    alta: { code: '15660', met: 4.0, desc: 'tenis de mesa / ping-pong' },
  },
  eliptica: {
    suave: { code: '02048', met: 5.0, desc: 'elíptica, esfuerzo moderado' },
    media: { code: '02048', met: 5.0, desc: 'elíptica, esfuerzo moderado' },
    alta: { code: '02048', met: 5.0, desc: 'elíptica, esfuerzo moderado' },
  },
  aquagym: {
    suave: { code: '18355', met: 5.5, desc: 'aquagym, gimnasia en el agua' },
    media: { code: '18355', met: 5.5, desc: 'aquagym, gimnasia en el agua' },
    alta: { code: '18355', met: 5.5, desc: 'aquagym, gimnasia en el agua' },
  },
};

/**
 * Catálogo para añadir deportes con un toque (los más practicados en España).
 * `metKey` apunta a SPORT_METS; los de equipo dan algo de Social y Mente.
 */
export const SPORT_CATALOG = [
  { key: 'natacion', name: 'Natación', icon: '🏊', kind: 'other' },
  { key: 'bici', name: 'Ciclismo', icon: '🚴', kind: 'other' },
  { key: 'spinning', name: 'Spinning', icon: '🚲', kind: 'other' },
  { key: 'caminar', name: 'Caminar', icon: '🚶', kind: 'other' },
  { key: 'senderismo', name: 'Senderismo', icon: '🥾', kind: 'other' },
  { key: 'tenis', name: 'Tenis', icon: '🎾', kind: 'other' },
  { key: 'baloncesto', name: 'Baloncesto', icon: '🏀', kind: 'team' },
  { key: 'balonmano', name: 'Balonmano', icon: '🤾', kind: 'team' },
  { key: 'voleibol', name: 'Voleibol', icon: '🏐', kind: 'team' },
  { key: 'circuito', name: 'CrossFit / HIIT', icon: '🔥', kind: 'other' },
  { key: 'yoga', name: 'Yoga', icon: '🧘', kind: 'other' },
  { key: 'pilates', name: 'Pilates', icon: '🤸', kind: 'other' },
  { key: 'boxeo', name: 'Boxeo', icon: '🥊', kind: 'other' },
  { key: 'marciales', name: 'Artes marciales', icon: '🥋', kind: 'other' },
  { key: 'escalada', name: 'Escalada', icon: '🧗', kind: 'other' },
  { key: 'baile', name: 'Baile / Zumba', icon: '💃', kind: 'other' },
  { key: 'remo', name: 'Remo', icon: '🚣', kind: 'other' },
  { key: 'eliptica', name: 'Elíptica', icon: '🏃‍♀️', kind: 'other' },
  { key: 'esqui', name: 'Esquí / Snow', icon: '⛷️', kind: 'other' },
  { key: 'surf', name: 'Surf', icon: '🏄', kind: 'other' },
  { key: 'golf', name: 'Golf', icon: '⛳', kind: 'other' },
  { key: 'squash', name: 'Squash / Frontón', icon: '🎯', kind: 'other' },
  { key: 'badminton', name: 'Bádminton', icon: '🏸', kind: 'other' },
  { key: 'pingpong', name: 'Ping-pong', icon: '🏓', kind: 'other' },
  { key: 'aquagym', name: 'Aquagym', icon: '💦', kind: 'other' },
];

/** MET genéricos para deportes que añadas tú. */
export const GENERIC_METS = {
  suave: { code: '—', met: 4.0, desc: 'actividad genérica suave (estimación)' },
  media: { code: '—', met: 6.0, desc: 'actividad genérica moderada (estimación)' },
  alta: { code: '—', met: 8.0, desc: 'actividad genérica intensa (estimación)' },
};

export const INTENSITIES = [
  { key: 'suave', name: 'Suave' },
  { key: 'media', name: 'Media' },
  { key: 'alta', name: 'Alta' },
];

export function defaultSports() {
  return [
    { id: 'padel', name: 'Pádel', icon: '🎾', kind: 'team', metKey: 'padel', color: '#338ced' },
    { id: 'futbol', name: 'Fútbol', icon: '⚽', kind: 'team', metKey: 'futbol', color: '#e76624' },
    { id: 'correr', name: 'Correr', icon: '🏃', kind: 'running', metKey: 'correr', color: '#00a888' },
    { id: 'gimnasio', name: 'Gimnasio', icon: '🏋️', kind: 'gym', metKey: 'gimnasio', color: '#d28e05' },
  ];
}

export const DEFAULT_WEIGHT = 75;

export const EXERCISE_LIBRARY = [
  'Press de banca', 'Sentadilla', 'Peso muerto', 'Press militar', 'Dominadas', 'Remo con barra',
  'Jalón al pecho', 'Prensa de piernas', 'Zancadas', 'Hip thrust', 'Curl de bíceps',
  'Extensión de tríceps', 'Fondos', 'Elevaciones laterales', 'Press inclinado con mancuernas',
  'Remo con mancuerna', 'Peso muerto rumano', 'Curl femoral', 'Extensión de cuádriceps', 'Gemelos',
];

/** Velocidad en mph a partir de km y minutos. */
export const mphFrom = (km, minutes) => (km > 0 && minutes > 0 ? (km / 1.609344) / (minutes / 60) : 0);

/** Ritmo en min/km. */
export function paceText(km, minutes) {
  if (!(km > 0 && minutes > 0)) return '';
  const p = minutes / km;
  const m = Math.floor(p);
  const s = Math.round((p - m) * 60);
  return `${m}:${String(s === 60 ? 0 : s).padStart(2, '0')} min/km`;
}

/** Elige la entrada del Compendium para una sesión. */
export function metFor(sport, workout) {
  if (sport?.kind === 'running') {
    const mph = mphFrom(workout.distanceKm, workout.minutes);
    if (mph >= 3.5) {
      let best = RUNNING_METS[0];
      for (const r of RUNNING_METS) if (mph >= r.mph - 0.15) best = r;
      return best;
    }
    return RUN_BY_INTENSITY[workout.intensity] ?? RUN_BY_INTENSITY.media;
  }
  const table = SPORT_METS[sport?.metKey];
  return (table ?? GENERIC_METS)[workout.intensity] ?? GENERIC_METS.media;
}

export function kcalFor(sport, workout, weightKg = DEFAULT_WEIGHT) {
  const m = metFor(sport, workout);
  return Math.round(m.met * weightKg * (workout.minutes / 60));
}

/** Calorías de una sesión: las de tu reloj si las apuntaste; si no, la estimación. */
export function sessionKcal(sport, workout, weightKg = DEFAULT_WEIGHT) {
  const own = +workout.kcalOwn;
  return own > 0 ? Math.round(own) : kcalFor(sport, workout, weightKg);
}

/** XP que da un entreno: Físico siempre; Mente y Social un poco en deportes de equipo. */
export function workoutXp(sport, workout) {
  const rate = { suave: 0.4, media: 0.6, alta: 0.8 }[workout.intensity] ?? 0.6;
  const base = Math.min(120, Math.round(workout.minutes * rate));
  const out = [{ stat: 'fisico', xp: base }];
  if (sport?.kind === 'team') {
    out.push({ stat: 'social', xp: Math.round(base * 0.3) });
    out.push({ stat: 'mente', xp: Math.round(base * 0.2) });
  }
  return out.filter((x) => x.xp > 0);
}

/** Último peso apuntado en el registro diario (o el de por defecto). */
export function currentWeight(state, upTo = '9999-99-99') {
  const days = Object.keys(state.log).filter((d) => d <= upTo && state.log[d]?.weight > 0).sort();
  return days.length ? state.log[days[days.length - 1]].weight : null;
}

/** 1RM (una repetición máxima) estimada con la fórmula de Epley. */
export const oneRepMax = (kg, reps) => (reps <= 1 ? kg : kg * (1 + reps / 30));

/** Récords personales por ejercicio: el mayor peso movido y la mejor 1RM estimada. */
export function personalRecords(state) {
  const prs = {};
  for (const w of state.workouts) {
    for (const ex of w.exercises || []) {
      for (const set of ex.sets || []) {
        const kg = +set.kg || 0;
        const reps = +set.reps || 0;
        if (!kg || !reps) continue;
        const r = (prs[ex.name] ??= { name: ex.name, kg: 0, reps: 0, date: w.date, orm: 0 });
        if (kg > r.kg || (kg === r.kg && reps > r.reps)) Object.assign(r, { kg, reps, date: w.date });
        r.orm = Math.max(r.orm, oneRepMax(kg, reps));
      }
    }
  }
  return Object.values(prs).sort((a, b) => b.orm - a.orm);
}

/** ¿Esta sesión ha batido algún récord? Devuelve los nombres de los ejercicios. */
export function newRecordsIn(state, workout) {
  const before = personalRecords({ workouts: state.workouts.filter((w) => w.id !== workout.id) });
  const map = Object.fromEntries(before.map((r) => [r.name, r]));
  const out = [];
  for (const ex of workout.exercises || []) {
    const best = Math.max(0, ...(ex.sets || []).map((s) => (+s.kg || 0)));
    if (best > 0 && (!map[ex.name] || best > map[ex.name].kg)) out.push(ex.name);
  }
  return out;
}

export function weekStats(state, from, to) {
  const list = state.workouts.filter((w) => w.date >= from && w.date <= to);
  const bySport = {};
  for (const w of list) {
    const b = (bySport[w.sportId] ??= { sessions: 0, minutes: 0, kcal: 0 });
    b.sessions++;
    b.minutes += w.minutes;
    b.kcal += w.kcal || 0;
  }
  return {
    sessions: list.length,
    minutes: list.reduce((a, w) => a + w.minutes, 0),
    kcal: list.reduce((a, w) => a + (w.kcal || 0), 0),
    bySport,
  };
}

/** Colores para deportes que añadas tú (siguen el orden validado de la paleta). */
export const EXTRA_SPORT_COLORS = ['#e24d8b', '#0aac23', '#9887ef', '#eb6263'];

// ---------- Gimnasio (estilo «cuaderno de series») ----------

/** Volumen de una sesión: suma de kg × repeticiones de todas las series. */
export function workoutVolume(workout) {
  let v = 0;
  for (const ex of workout?.exercises || []) for (const s of ex.sets || []) v += (+s.kg || 0) * (+s.reps || 0);
  return Math.round(v);
}

/** Series con datos de una sesión. */
export const setCount = (workout) => (workout?.exercises || []).reduce((a, ex) => a + (ex.sets || []).filter((s) => +s.reps > 0 || +s.kg > 0).length, 0);

/** Las series de la última vez que hiciste ese ejercicio (sin contar la sesión `skipId`). */
export function previousSets(state, name, skipId = null, beforeDate = '9999-99-99') {
  const list = (state.workouts || [])
    .filter((w) => w.id !== skipId && w.date <= beforeDate && (w.exercises || []).some((e) => e.name === name))
    .sort((a, b) => b.date.localeCompare(a.date));
  const ex = list[0]?.exercises.find((e) => e.name === name);
  return ex ? ex.sets.filter((s) => +s.reps > 0 || +s.kg > 0) : [];
}

/** Mejor 1RM estimada de un ejercicio antes de esta sesión. */
export function bestOrm(state, name, skipId = null) {
  let best = 0;
  for (const w of state.workouts || []) {
    if (w.id === skipId) continue;
    for (const ex of w.exercises || []) {
      if (ex.name !== name) continue;
      for (const s of ex.sets || []) if (+s.kg > 0 && +s.reps > 0) best = Math.max(best, oneRepMax(+s.kg, +s.reps));
    }
  }
  return best;
}

/** Plantilla a partir de una sesión: ejercicios con el número de series (sin pesos). */
export function routineFrom(workout, name, id) {
  return {
    id,
    name,
    exercises: (workout.exercises || []).map((ex) => ({ name: ex.name, sets: Math.max(1, (ex.sets || []).length) })),
  };
}

/** Ejercicios listos para rellenar a partir de una plantilla, con el peso de la última vez. */
export function exercisesFromRoutine(state, routine) {
  return (routine.exercises || []).map((ex) => {
    const prev = previousSets(state, ex.name);
    return { name: ex.name, sets: Array.from({ length: ex.sets || 1 }, (_, i) => ({ reps: prev[i]?.reps ?? '', kg: prev[i]?.kg ?? '' })) };
  });
}

/** Tiempos de descanso entre series (segundos). */
export const REST_OPTIONS = [60, 90, 120, 180];

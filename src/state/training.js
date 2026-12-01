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
    suave: { code: '01015', met: 7.5, desc: 'bicicleta, en general' },
    media: { code: '01015', met: 7.5, desc: 'bicicleta, en general' },
    alta: { code: '01015', met: 7.5, desc: 'bicicleta, en general' },
  },
  circuito: {
    suave: { code: '02040', met: 8.0, desc: 'circuito con poco descanso, intenso' },
    media: { code: '02040', met: 8.0, desc: 'circuito con poco descanso, intenso' },
    alta: { code: '02040', met: 8.0, desc: 'circuito con poco descanso, intenso' },
  },
};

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

// Qué sube cada stat. Cada fuente de puntos (un hábito, dormir, estudiar, un deporte…)
// sube una o varias stats. Hay una asociación de serie y cada persona la puede cambiar
// (se guarda en state.statMap; los hábitos la guardan en su propio campo "stats").
//
// Las stats son 6 (las claves internas no cambian para no perder datos):
//   fisico → Físico · mente → Mental · intelecto → Estudio/Trabajo/Foco · social → Energía
//   disciplina → Disciplina · finanzas → Dinero
import { STATS } from './stats.js';

/** Orden del hexágono. */
export const HEX_ORDER = ['fisico', 'mente', 'intelecto', 'social', 'disciplina', 'finanzas'];

/** Fuentes fijas (además de cada hábito, deporte y ámbito de la agenda). */
export const SOURCES = [
  { key: 'estudio', name: 'Estudiar (temporizador o apuntado)', icon: '📚', def: ['intelecto'] },
  { key: 'tarjetas', name: 'Repasar tarjetas', icon: '🃏', def: ['intelecto'] },
  { key: 'temas', name: 'Estudiar temas', icon: '📖', def: ['intelecto'] },
  { key: 'test', name: 'Hacer test', icon: '❓', def: ['intelecto'] },
  { key: 'sueno', name: 'Dormir bien (7 h o más)', icon: '😴', def: ['social'] },
  { key: 'energia', name: 'Apuntar tu energía', icon: '⚡', def: ['social'] },
  { key: 'agua', name: 'Beber agua', icon: '💧', def: ['social', 'fisico'] },
  { key: 'animo', name: 'Apuntar el ánimo', icon: '🙂', def: ['mente'] },
  { key: 'diario', name: 'Escribir en el diario', icon: '📓', def: ['mente'] },
  { key: 'peso', name: 'Apuntar el peso', icon: '⚖️', def: ['fisico'] },
  { key: 'gastos', name: 'Apuntar gastos', icon: '💸', def: ['finanzas'] },
  { key: 'ahorro', name: 'Meter dinero en una hucha', icon: '🐷', def: ['finanzas'] },
  { key: 'dia', name: 'Día cumplido (llegar al mínimo de hábitos)', icon: '✅', def: ['disciplina'] },
  { key: 'bonus', name: 'Bonus de constancia de los hábitos', icon: '🔁', def: ['disciplina'] },
];

/** Antes existía "Social"; ahora esa clave es Energía. Lo social de antes pasa a Mental. */
export const legacy = (stat) => (stat === 'social' ? 'mente' : stat);

const valid = (list) => (Array.isArray(list) ? list.filter((k) => STATS.some((s) => s.key === k)) : []);

/** Stats a las que va una fuente (lo que elegiste, o lo de serie). */
export function statsFor(state, key, fallback) {
  const own = valid(state.statMap?.[key]);
  return own.length ? own : fallback;
}

/** Stats de un hábito. */
export function statsOfChallenge(ch) {
  const own = valid(ch?.stats);
  return own.length ? own : [legacy(ch?.stat || 'disciplina')];
}

/** A qué dedicas la stat "intelecto": estudio, trabajo o las dos cosas. */
export const FOCUS = [
  { key: 'estudio', name: 'Estudio', icon: '📚', area: 'Estudios', label: 'Estudio' },
  { key: 'trabajo', name: 'Trabajo', icon: '💼', area: 'Trabajo', label: 'Trabajo' },
  { key: 'ambos', name: 'Foco', icon: '🎯', area: 'Estudio y trabajo', label: 'Las dos' },
];
export const focusOf = (state) => FOCUS.find((f) => f.key === state?.settings?.focusArea) || FOCUS[0];

/** Nombres de las stats: los tuyos si los cambiaste; si no, los de serie (y Estudio/Trabajo/Foco según elijas). */
const DEFAULTS = Object.fromEntries(STATS.map((s) => [s.key, { name: s.name, icon: s.icon }]));
export function applyStatNames(state) {
  const f = focusOf(state);
  for (const s of STATS) {
    const custom = state?.settings?.statNames?.[s.key];
    const base = s.key === 'intelecto' ? { name: f.name, icon: f.icon } : DEFAULTS[s.key];
    s.name = custom?.trim() || base.name;
    s.icon = base.icon;
  }
}

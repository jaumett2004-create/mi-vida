// Dibujos de deportes y cursos. Los datos no cambian: si la persona puso su emoji, se respeta; si es el que la app
// pone sola (el del catálogo o el de la plantilla), sale el dibujo. En los cursos se puede elegir otro («draw»).
import { esc } from './dom.js';
import { ic, emoIc, sportIcName } from './icons.js';
import { SPORT_CATALOG } from '../state/training.js';
import { TEMPLATES } from '../state/courses.js';

const SPORT_AUTO = new Set(['🏅', '🎾', '⚽', '🏃', '🏋️', ...SPORT_CATALOG.map((c) => c.icon)]);
/** ¿El emoji del deporte lo puso la persona? (solo en los personalizados) */
export const ownSport = (s) => !!s?.icon && !SPORT_AUTO.has(s.icon);
export const sportArt = (s) => (ownSport(s) ? esc(s.icon) : ic(sportIcName(s?.name)));

const COURSE_DRAWS = ['book', 'school', 'temple', 'cap', 'plane', 'speak', 'car', 'law', 'stetho', 'laptop', 'flask', 'ruler', 'palette', 'music', 'globe'];
const tplIcon = (c) => TEMPLATES.find((t) => t.key === c?.template)?.icon || '📚';
export const ownCourse = (c) => !!c?.icon && !c.draw && c.icon !== tplIcon(c);
export const courseArt = (c) => (ownCourse(c) ? esc(c.icon) : ic(c?.draw) || emoIc(tplIcon(c)));
export function coursePicker(c) {
  const own = ownCourse(c);
  const cur = own ? c.icon : c.draw ? `d:${c.draw}` : '';
  const b = (v, html, lab) => `<button type="button" data-v="${esc(v)}" class="${v === cur ? 'on' : ''}" aria-label="${lab}">${html}</button>`;
  return `<div class="chips hb-icons" data-radio="icon">${b('', 'Auto', 'Automático')}${own ? b(c.icon, esc(c.icon), 'El que elegiste') : ''}${COURSE_DRAWS.map((n) => b(`d:${n}`, ic(n), `Dibujo: ${n}`)).join('')}</div><input type="hidden" name="icon" value="${esc(cur)}" />`;
}
/** Lo elegido, para guardar. «icon» nunca queda vacío: lo usan la agenda y los avisos. */
export const readCourseArt = (v, c) => (!v ? { icon: tplIcon(c), draw: '' } : v.startsWith('d:') ? { icon: tplIcon(c), draw: v.slice(2) } : { icon: v, draw: '' });

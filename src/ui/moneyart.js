// Dibujos de Dinero. Los datos no cambian: categorías e ingresos tienen su dibujo fijo; en huchas, fijos, cuentas y
// gastos hormiga manda el emoji que eligió la persona («icon»), luego el dibujo que eligió («draw») y, si no eligió
// nada (o sigue el emoji que la app pone sola), el que pega con el nombre.
import { esc } from './dom.js';
import { ic } from './icons.js';
import { ACCOUNT_SUGG, ANT_IDEAS, catOf } from '../state/money.js';

const CAT = { comida: 'food', super: 'cart', transporte: 'car', ocio: 'ticket', casa: 'home', ropa: 'shirt', salud: 'pill', estudio: 'cap', suscripciones: 'repeat', otros: 'box' };
const INC = { nomina: 'case', bizum: 'phoneIn', venta: 'tag', regalo: 'gift', otros: 'cash' };
/** Dibujo de una categoría: el que elegiste, el suyo de serie o el que pega con el nombre. Vale la categoría o su clave. */
export const catIc = (k, state = null) => {
  const c = k && typeof k === 'object' ? k : catOf(k, state);
  return ic(c.draw) || ic(CAT[c.key]) || ic(byName('cat', c.name));
};
export const incIc = (k) => ic(INC[k] || 'cash');

export const DRAWS = {
  cat: ['paw', 'gift', 'scissors', 'coffee', 'beer', 'smoke', 'phone', 'laptop', 'game', 'music', 'film', 'book', 'dumbbell', 'bike', 'scooter', 'plane', 'beach', 'heart', 'star', 'bolt', 'shield', 'food', 'cart', 'car', 'home', 'shirt', 'pill', 'cap', 'tag'],
  goal: ['piggy', 'plane', 'beach', 'home', 'car', 'cap', 'laptop', 'gift', 'buoy', 'ring', 'phone', 'bike', 'game', 'heart', 'star'],
  sub: ['repeat', 'film', 'music', 'cloud', 'phone', 'dumbbell', 'news', 'game', 'box', 'plane', 'home', 'bolt', 'shield', 'heart'],
  acc: ['bank', 'card', 'cash', 'trend', 'piggy', 'coin', 'globe'],
  ant: ['coffee', 'bun', 'soda', 'candy', 'beer', 'scooter', 'car', 'smoke', 'drop', 'phone', 'icecream', 'dice'],
};
const AUTO = { goal: '🐷', sub: '🎬', acc: '🏦', ant: '☕' }; // lo que la app ponía sola
const BASE = { goal: 'piggy', sub: 'repeat', acc: 'bank', ant: 'coffee', cat: 'tag' };
const RULES = [
  [/mascota|perr[oa]|gat[oa]|veterinari/, 'paw'],
  [/peluquer|barber|belleza|u[ñn]as/, 'scissors'],
  [/netflix|hbo|disney|prime|movistar|filmin|dazn|cine|pel[íi]cula|serie|youtube|twitch|\btv\b/, 'film'],
  [/spotify|m[úu]sica|music|concierto|guitarra|piano/, 'music'],
  [/icloud|nube|drive|dropbox|google one/, 'cloud'],
  [/gimnasio|\bgym\b|crossfit|deporte|p[áa]del/, 'dumbbell'],
  [/peri[óo]dico|revista|prensa|diario/, 'news'],
  [/playstation|xbox|nintendo|\bps ?[45]\b|juego|game|consola|switch/, 'game'],
  [/seguro/, 'shield'],
  [/\bluz\b|electricidad/, 'bolt'],
  [/tel[ée]fono|m[óo]vil|iphone|fibra|internet|vodafone|orange|apps?\b/, 'phone'],
  [/alquiler|hipoteca|\bcasa\b|\bpiso\b|mudanza/, 'home'],
  [/vacaciones|playa|verano/, 'beach'],
  [/viaje|vuelo|avi[óo]n|jap[óo]n|interrail|erasmus/, 'plane'],
  [/taxi|\bvtc\b|uber|cabify|coche|gasolina/, 'car'],
  [/\bmoto\b|domicilio|glovo|just eat/, 'scooter'],
  [/\bbici/, 'bike'],
  [/carnet|m[áa]ster|estudios|universidad|curso|matr[íi]cula/, 'cap'],
  [/ordenador|port[áa]til|macbook|\bmac\b|ipad/, 'laptop'],
  [/boda|anillo/, 'ring'],
  [/regalo|navidad|cumple/, 'gift'],
  [/emergencia|colch[óo]n|imprevisto/, 'buoy'],
  [/efectivo|cartera|monedero/, 'cash'],
  [/tarjeta|visa|revolut/, 'card'],
  [/inversi|bolsa|fondo|acciones|bitcoin|cripto/, 'trend'],
  [/ahorro|hucha/, 'piggy'],
  [/caf[ée]/, 'coffee'],
  [/boller|cruas|croissant|donut|desayuno/, 'bun'],
  [/refresco|coca|zumo|energ[ée]tica/, 'soda'],
  [/snack|chocola|chuche|dulce/, 'candy'],
  [/ca[ñn]a|cerveza|copas/, 'beer'],
  [/tabaco|cigarr|vape/, 'smoke'],
  [/\bagua\b/, 'drop'],
  [/helado/, 'icecream'],
  [/loter|apuesta|quiniela/, 'dice'],
];
const byName = (kind, name) => {
  const n = String(name || '').toLowerCase();
  const hit = RULES.find(([r, d]) => r.test(n) && (kind !== 'acc' || DRAWS.acc.includes(d)));
  return hit ? hit[1] : BASE[kind];
};
/** ¿El emoji lo eligió la persona? (no el que la app pone sola) */
const own = (kind, x) => {
  if (!x?.icon || x.icon === AUTO[kind]) return false;
  const sugg = kind === 'acc' ? ACCOUNT_SUGG : kind === 'ant' ? ANT_IDEAS : [];
  return !sugg.some((s) => s.name === x.name && s.icon === x.icon);
};
/** Dibujo (o emoji propio) de una hucha, un fijo, una cuenta o un gasto hormiga. Es HTML seguro. */
export const moneyArt = (kind, x) => (own(kind, x) ? esc(x.icon) : ic(x?.draw) || ic(byName(kind, x?.name)));

/** Selector de dibujo: Auto, el emoji que ya tenía (si eligió uno) y los dibujos. */
export function artPicker(kind, x) {
  const o = own(kind, x);
  const cur = o ? x.icon : x?.draw ? `d:${x.draw}` : '';
  const b = (v, html, lab = '') => `<button type="button" data-v="${esc(v)}" class="${v === cur ? 'on' : ''}"${lab ? ` aria-label="${lab}"` : ''}>${html}</button>`;
  return `<div class="chips hb-icons" data-radio="icon">${b('', 'Auto')}${o ? b(x.icon, esc(x.icon), 'El que elegiste') : ''}${DRAWS[kind].map((n) => b(`d:${n}`, ic(n), `Dibujo: ${n}`)).join('')}</div><input type="hidden" name="icon" value="${esc(cur)}" />`;
}
export const readArt = (v) => (String(v || '').startsWith('d:') ? { icon: '', draw: v.slice(2) } : { icon: v || '', draw: '' });

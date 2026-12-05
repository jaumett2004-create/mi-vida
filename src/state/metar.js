// Traductor de METAR (el tiempo que hace ahora en un aeropuerto) y TAF (la previsión)
// a español sencillo, trozo a trozo. Sigue el formato de la OMM / OACI que usa AEMET.

const WX_INT = { '-': 'débil', '+': 'fuerte', VC: 'en las cercanías' };
const WX_DESC = { MI: 'baja', BC: 'en bancos', PR: 'parcial', DR: 'levantada por el viento (a ras de suelo)', BL: 'levantada por el viento', SH: 'en chubascos', TS: 'tormenta con', FZ: 'engelante' };
const WX_PHEN = {
  DZ: 'llovizna', RA: 'lluvia', SN: 'nieve', SG: 'cinarra (granitos de nieve)', IC: 'cristales de hielo', PL: 'hielo granulado', GR: 'granizo', GS: 'granizo pequeño', UP: 'precipitación desconocida',
  BR: 'neblina', FG: 'niebla', FU: 'humo', VA: 'ceniza volcánica', DU: 'polvo', SA: 'arena', HZ: 'calima',
  PO: 'remolinos de polvo', SQ: 'turbonada', FC: 'tromba / tornado', SS: 'tempestad de arena', DS: 'tempestad de polvo',
};
const CLOUD = { FEW: 'Pocas nubes (1-2 octavos)', SCT: 'Nubes dispersas (3-4 octavos)', BKN: 'Nubes abundantes (5-7 octavos)', OVC: 'Cielo cubierto (8 octavos)' };
const DIRS = ['norte', 'nordeste', 'este', 'sudeste', 'sur', 'sudoeste', 'oeste', 'noroeste'];
const dirName = (deg) => DIRS[Math.round(deg / 45) % 8];
const n = (s) => (s.startsWith('M') ? -+s.slice(1) : +s);
const grp = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // 5000 → 5.000
const ft = (h) => `${grp(+h * 100)} ft (${grp(Math.round(+h * 30.48))} m)`;
const kmh = (kt) => Math.round(kt * 1.852);
const hhmm = (s) => `${s.slice(0, 2)}:${s.slice(2, 4)}`;

/** Fenómenos de tiempo: -SHRA, +TSRA, VCFG, BR… Devuelve texto o null. */
export function decodeWeather(tok) {
  const m = /^(RE)?([-+]|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)*)$/.exec(tok);
  if (!m || (!m[3] && !m[4]) || tok === 'RE') return null;
  const phen = (m[4].match(/../g) || []).map((p) => WX_PHEN[p]);
  let txt;
  if (m[3] === 'TS') txt = phen.length ? `Tormenta con ${phen.join(' y ')}` : 'Tormenta';
  else if (m[3] === 'SH') txt = `Chubascos de ${phen.join(' y ') || 'precipitación'}`;
  else if (m[3]) txt = `${phen.join(' y ')} ${WX_DESC[m[3]]}`.trim();
  else txt = phen.join(' y ');
  txt = txt.charAt(0).toUpperCase() + txt.slice(1);
  if (m[2]) txt += m[2] === 'VC' ? ' en las cercanías (a 8-16 km)' : ` ${WX_INT[m[2]]}`;
  if (m[1]) txt = `Tiempo reciente (ya ha pasado): ${txt.toLowerCase()}`;
  return txt;
}

/** Explica un trozo suelto (viento, visibilidad, nubes…). Devuelve { text, kind } o null. */
export function decodeToken(tok, ctx = {}) {
  let m;
  if (tok === 'AUTO') return { kind: 'info', text: 'Informe automático (sin observador humano)' };
  if (tok === 'COR') return { kind: 'info', text: 'Informe corregido' };
  if (tok === 'AMD') return { kind: 'info', text: 'Previsión enmendada (actualizada)' };
  if (tok === 'NIL') return { kind: 'info', text: 'Sin datos' };
  if (tok === 'CAVOK') return { kind: 'vis', text: 'CAVOK: visibilidad de 10 km o más, sin nubes por debajo de 5.000 ft ni CB, y sin tiempo significativo. ¡Día perfecto para volar!' };
  if (tok === 'NOSIG') return { kind: 'trend', text: 'Sin cambios importantes previstos en las próximas 2 horas' };
  if (tok === 'NSW') return { kind: 'wx', text: 'Se acaba el tiempo significativo (deja de llover, etc.)' };
  if (tok === 'NSC') return { kind: 'cloud', text: 'Sin nubes significativas (ninguna por debajo de 5.000 ft ni CB)' };
  if (tok === 'NCD' || tok === 'SKC' || tok === 'CLR') return { kind: 'cloud', text: 'Sin nubes detectadas' };
  if ((m = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(tok))) {
    const unit = m[4] === 'MPS' ? 'm/s' : 'nudos';
    const sp = +m[2];
    if (m[1] === '000' && sp === 0) return { kind: 'wind', text: 'Viento en calma' };
    const from = m[1] === 'VRB' ? 'Viento de dirección variable' : `Viento del ${dirName(+m[1])} (${+m[1]}°)`;
    const k = m[4] === 'KT' ? ` (${kmh(sp)} km/h)` : '';
    const g = m[3] ? `, con rachas de ${+m[3]} ${unit}${m[4] === 'KT' ? ` (${kmh(+m[3])} km/h)` : ''}` : '';
    return { kind: 'wind', text: `${from} a ${sp} ${unit}${k}${g}`, wind: { dir: m[1], kt: m[4] === 'KT' ? sp : sp * 1.944, gust: m[3] ? +m[3] : null } };
  }
  if ((m = /^(\d{3})V(\d{3})$/.exec(tok))) return { kind: 'wind', text: `La dirección del viento varía entre ${+m[1]}° y ${+m[2]}°` };
  if ((m = /^(\d{4})(NDV)?$/.exec(tok)) && !ctx.timeLike) {
    const v = +m[1];
    return { kind: 'vis', text: v === 9999 ? 'Visibilidad de 10 km o más' : v < 1000 ? `Visibilidad de solo ${v} m` : `Visibilidad de ${(v / 1000).toLocaleString('es-ES', { useGrouping: 'always' })} km`, vis: v === 9999 ? 10000 : v };
  }
  if ((m = /^(\d{4})(N|NE|E|SE|S|SW|W|NW)$/.exec(tok))) return { kind: 'vis', text: `Visibilidad mínima de ${+m[1]} m hacia el ${{ N: 'norte', NE: 'nordeste', E: 'este', SE: 'sudeste', S: 'sur', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' }[m[2]]}` };
  if ((m = /^(\d{1,2})(?:\/(\d))?SM$/.exec(tok))) return { kind: 'vis', text: `Visibilidad de ${m[2] ? `${m[1]}/${m[2]}` : m[1]} millas terrestres` };
  if ((m = /^R(\d{2}[LCR]?)\/([PM])?(\d{4})(?:V(\d{4}))?([UDN])?$/.exec(tok))) {
    const tr = { U: ', mejorando', D: ', empeorando', N: ', sin cambios' }[m[5]] || '';
    return { kind: 'vis', text: `Alcance visual en la pista ${m[1]} (RVR): ${m[2] === 'P' ? 'más de ' : m[2] === 'M' ? 'menos de ' : ''}${+m[3]} m${m[4] ? ` a ${+m[4]} m` : ''}${tr}` };
  }
  if ((m = /^(FEW|SCT|BKN|OVC)(\d{3}|\/\/\/)(CB|TCU|\/\/\/)?$/.exec(tok))) {
    const type = m[3] === 'CB' ? ' de tipo cumulonimbo (CB, nubes de tormenta ⚠️)' : m[3] === 'TCU' ? ' de tipo cúmulo torreado (TCU, crecen hacia tormenta)' : '';
    return { kind: 'cloud', text: `${CLOUD[m[1]]}${type} ${m[2] === '///' ? 'a altura desconocida' : `a ${ft(m[2])}`}`, cloud: { cover: m[1], base: m[2] === '///' ? null : +m[2] * 100 } };
  }
  if ((m = /^VV(\d{3}|\/\/\/)$/.exec(tok))) return { kind: 'cloud', text: `Cielo oculto (niebla o precipitación); visibilidad vertical ${m[1] === '///' ? 'desconocida' : `de ${ft(m[1])}`}`, cloud: { cover: 'VV', base: m[1] === '///' ? 0 : +m[1] * 100 } };
  if ((m = /^(M?\d{2})\/(M?\d{2})?$/.exec(tok))) {
    const t = n(m[1]);
    const d = m[2] ? n(m[2]) : null;
    const close = d !== null && t - d <= 2 ? ' (muy juntas: posible niebla o nubes bajas)' : '';
    return { kind: 'temp', text: `Temperatura ${t} °C${d !== null ? `, punto de rocío ${d} °C${close}` : ''}` };
  }
  if ((m = /^Q(\d{4})$/.exec(tok))) return { kind: 'pres', text: `QNH ${+m[1]} hPa: la presión que pones en el altímetro para que marque la altitud real` };
  if ((m = /^A(\d{4})$/.exec(tok))) return { kind: 'pres', text: `Altímetro ${m[1].slice(0, 2)},${m[1].slice(2)} pulgadas de mercurio` };
  if ((m = /^WS(R\d{2}[LCR]?|ALL RWY)$/.exec(tok))) return { kind: 'wx', text: `Cizalladura de viento (cambio brusco del viento) en la pista ${m[1].slice(1)} ⚠️` };
  if ((m = /^T([XN])(M?\d{2})\/(\d{2})(\d{2})Z$/.exec(tok))) return { kind: 'temp', text: `Temperatura ${m[1] === 'X' ? 'máxima' : 'mínima'} prevista ${n(m[2])} °C el día ${+m[3]} a las ${m[4]}:00 UTC` };
  const wx = decodeWeather(tok);
  if (wx) return { kind: 'wx', text: wx };
  return null;
}

const timeTxt = (s) => `día ${+s.slice(0, 2)} a las ${hhmm(s.slice(2, 6))} UTC`;
const periodTxt = (s) => {
  const m = /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(s);
  return m ? `del día ${+m[1]} a las ${m[2]}:00 al día ${+m[3]} a las ${m[4]}:00 UTC` : s;
};

/** Categoría de vuelo según el techo de nubes (ft) y la visibilidad (m). */
export function flightCategory(ceiling, vis) {
  const c = ceiling ?? Infinity;
  const v = vis ?? 10000;
  if (c < 500 || v < 1600) return { key: 'LIFR', name: 'LIFR', text: 'Muy malas condiciones (instrumental bajo)', color: '#d946ef' };
  if (c < 1000 || v < 5000) return { key: 'IFR', name: 'IFR', text: 'Solo vuelo instrumental', color: '#e5484d' };
  if (c <= 3000 || v <= 8000) return { key: 'MVFR', name: 'MVFR', text: 'Visual con limitaciones', color: '#338ced' };
  return { key: 'VFR', name: 'VFR', text: 'Buenas condiciones para vuelo visual', color: '#26a372' };
}

/** Explica un METAR completo. Devuelve { station, time, lines: [{ code, text, kind }], cat, wind, temp }. */
export function decodeMetar(raw) {
  const toks = String(raw || '').trim().replace(/=$/, '').split(/\s+/).filter(Boolean);
  const lines = [];
  let i = 0;
  let station = null;
  let time = null;
  let ceiling = null;
  let vis = null;
  let wind = null;
  let cavok = false;
  if (toks[i] === 'METAR' || toks[i] === 'SPECI') {
    lines.push({ code: toks[i], kind: 'info', text: toks[i] === 'SPECI' ? 'Informe especial (algo ha cambiado bastante)' : 'Informe del tiempo actual' });
    i++;
  }
  if (/^[A-Z]{4}$/.test(toks[i] || '')) {
    station = toks[i];
    lines.push({ code: toks[i], kind: 'info', text: `Aeropuerto ${toks[i]} (código OACI)` });
    i++;
  }
  if (/^\d{6}Z$/.test(toks[i] || '')) {
    time = toks[i];
    lines.push({ code: toks[i], kind: 'info', text: `Observado el ${timeTxt(toks[i])} (hora UTC: en España, suma 1 h en invierno y 2 h en verano)` });
    i++;
  }
  for (; i < toks.length; i++) {
    const t = toks[i];
    if (t === 'RMK') {
      lines.push({ code: toks.slice(i).join(' '), kind: 'info', text: 'Observaciones adicionales (remarks) en lenguaje local' });
      break;
    }
    if (t === 'BECMG' || t === 'TEMPO') {
      const rest = [];
      let j = i + 1;
      while (j < toks.length && toks[j] !== 'BECMG' && toks[j] !== 'TEMPO' && toks[j] !== 'RMK') rest.push(toks[j++]);
      const sub = rest.map((r) => (/^(FM|TL|AT)\d{4}$/.test(r) ? `${{ FM: 'desde las', TL: 'hasta las', AT: 'a las' }[r.slice(0, 2)]} ${hhmm(r.slice(2))}` : decodeToken(r)?.text || r));
      lines.push({ code: [t, ...rest].join(' '), kind: 'trend', text: `${t === 'BECMG' ? 'En las próximas 2 h cambiará a' : 'Temporalmente (ratos) en las próximas 2 h'}: ${sub.join('; ').toLowerCase()}` });
      i = j - 1;
      continue;
    }
    if (t === 'WS' && toks[i + 1]) {
      const code = toks[i + 1] === 'ALL' ? `WS ALL RWY` : `WS ${toks[i + 1]}`;
      lines.push({ code, kind: 'wx', text: decodeToken(code.replace(' ', ''))?.text || 'Cizalladura de viento ⚠️' });
      i += toks[i + 1] === 'ALL' ? 2 : 1;
      continue;
    }
    const d = decodeToken(t);
    if (t === 'CAVOK') cavok = true;
    if (d?.wind) wind = d.wind;
    if (d?.vis !== undefined && vis === null) vis = d.vis;
    if (d?.cloud && ['BKN', 'OVC', 'VV'].includes(d.cloud.cover) && d.cloud.base !== null && (ceiling === null || d.cloud.base < ceiling)) ceiling = d.cloud.base;
    lines.push({ code: t, kind: d?.kind || 'unknown', text: d?.text || 'Código no reconocido (consulta el METAR original)' });
  }
  const tl = lines.find((l) => l.kind === 'temp');
  return { station, time, lines, wind, cat: flightCategory(cavok ? null : ceiling, cavok ? 10000 : vis), temp: tl ? +/Temperatura (-?\d+)/.exec(tl.text)?.[1] : null };
}

/** Explica un TAF: cabecera y cada bloque de cambios. Devuelve { station, groups: [{ code, title, lines }] }. */
export function decodeTaf(raw) {
  const toks = String(raw || '').trim().replace(/=$/, '').split(/\s+/).filter(Boolean);
  let i = 0;
  const groups = [];
  let cur = { code: '', title: 'Previsión', lines: [] };
  const push = () => cur.lines.length && groups.push(cur);
  let station = null;
  if (toks[i] === 'TAF') i++;
  while (toks[i] === 'AMD' || toks[i] === 'COR') cur.lines.push({ code: toks[i], text: decodeToken(toks[i++]).text, kind: 'info' });
  if (/^[A-Z]{4}$/.test(toks[i] || '')) {
    station = toks[i];
    cur.lines.push({ code: toks[i], kind: 'info', text: `Aeropuerto ${toks[i]}` });
    i++;
  }
  if (/^\d{6}Z$/.test(toks[i] || '')) cur.lines.push({ code: toks[i], kind: 'info', text: `Emitida el ${timeTxt(toks[i++])}` });
  if (/^\d{4}\/\d{4}$/.test(toks[i] || '')) {
    cur.code = toks[i];
    cur.title = `Válida ${periodTxt(toks[i])}`;
    cur.lines.push({ code: toks[i], kind: 'info', text: `Válida ${periodTxt(toks[i++])}` });
  }
  cur.title = 'Condiciones de partida';
  for (; i < toks.length; i++) {
    const t = toks[i];
    let m;
    if ((m = /^FM(\d{6})$/.exec(t))) {
      push();
      cur = { code: t, title: `A partir del ${timeTxt(m[1])}`, lines: [] };
      continue;
    }
    if (t === 'BECMG' || t === 'TEMPO' || /^PROB\d{2}$/.test(t)) {
      push();
      let code = t;
      let title = t === 'BECMG' ? 'Cambio gradual' : t === 'TEMPO' ? 'Temporalmente (ratos de menos de 1 h)' : `Probabilidad del ${t.slice(4)} %`;
      if (/^PROB/.test(t) && toks[i + 1] === 'TEMPO') {
        code += ' TEMPO';
        title += ', a ratos';
        i++;
      }
      if (/^\d{4}\/\d{4}$/.test(toks[i + 1] || '')) {
        code += ` ${toks[i + 1]}`;
        title += ` ${periodTxt(toks[++i])}`;
      }
      cur = { code, title, lines: [] };
      continue;
    }
    const d = decodeToken(t);
    cur.lines.push({ code: t, kind: d?.kind || 'unknown', text: d?.text || 'Código no reconocido' });
  }
  push();
  return { station, groups };
}

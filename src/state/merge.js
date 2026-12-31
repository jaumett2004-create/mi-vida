// Juntar los datos de dos aparatos sin perder nada.
//
// Antes, si el iPhone y el iPad tenían cambios a la vez, ganaba uno ENTERO y lo del otro
// se perdía (le pasó a un usuario: lo apuntado por la mañana en el iPhone desapareció al
// usar el pomodoro en el iPad). Ahora se juntan pieza a pieza.
//
// Se compara con «base»: cómo estaban los datos la última vez que los dos aparatos coincidían.
//  · Si solo un lado cambió algo, gana ese lado (así también se respetan los borrados).
//  · Si los dos cambiaron lo mismo: las listas se juntan elemento a elemento (por su id),
//    los apartados por día (sueño, notas…) campo a campo, y si chocan dos valores sueltos
//    gana el cambio más reciente («prefer»).
// Sin «base» (no se sabe cómo estaban) se juntan sin borrar nada de ninguno de los dos.

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const withIds = (arr) => Array.isArray(arr) && arr.length > 0 && arr.every((x) => isObj(x) && x.id != null);
const idArray = (...arrs) => arrs.some(withIds) && arrs.every((a) => a === undefined || (Array.isArray(a) && a.every((x) => isObj(x) && x.id != null)));

/** Juntar con base (tres vías). prefer: 'local' | 'remote' = quién gana si chocan dos valores. */
export function merge3(base, local, remote, prefer = 'local') {
  if (same(local, remote)) return local;
  if (base === undefined) return merge2(local, remote, prefer);
  if (same(local, base)) return remote;
  if (same(remote, base)) return local;
  // los dos han cambiado esto
  if (isObj(local) && isObj(remote)) {
    const b = isObj(base) ? base : {};
    const out = {};
    for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) {
      const v = merge3(b[k], local[k], remote[k], prefer);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(local) && Array.isArray(remote)) {
    if (idArray(base, local, remote)) return mergeById(Array.isArray(base) ? base : [], local, remote, prefer);
    if ([...local, ...remote].every((x) => !isObj(x) && !Array.isArray(x))) {
      // listas sencillas (textos, números): se quita lo que alguien quitó y se añade lo que alguien añadió
      const b = Array.isArray(base) ? base : [];
      const removed = new Set([...b.filter((x) => !local.includes(x)), ...b.filter((x) => !remote.includes(x))]);
      return [...new Set([...remote, ...local])].filter((x) => !removed.has(x));
    }
  }
  return prefer === 'local' ? local : remote;
}

function mergeById(base, local, remote, prefer) {
  const B = new Map(base.map((x) => [x.id, x]));
  const L = new Map(local.map((x) => [x.id, x]));
  const R = new Map(remote.map((x) => [x.id, x]));
  const order = [...remote.map((x) => x.id), ...local.map((x) => x.id).filter((id) => !R.has(id))];
  const out = [];
  for (const id of order) {
    const b = B.get(id), l = L.get(id), r = R.get(id);
    if (l && r) out.push(merge3(b, l, r, prefer));
    else if (l) {
      // solo está aquí: o es nuevo, o el otro aparato lo borró (si aquí no se tocó, se respeta el borrado)
      if (!b || !same(l, b)) out.push(l);
    } else if (r) {
      if (!b || !same(r, b)) out.push(r);
    }
  }
  return out;
}

/** Juntar sin base: no se borra nada de ninguno. */
export function merge2(local, remote, prefer = 'local') {
  if (same(local, remote)) return local;
  if (local === undefined) return remote;
  if (remote === undefined) return local;
  if (isObj(local) && isObj(remote)) {
    const out = {};
    for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) out[k] = merge2(local[k], remote[k], prefer);
    return out;
  }
  if (Array.isArray(local) && Array.isArray(remote)) {
    if (idArray(local, remote)) {
      const L = new Map(local.map((x) => [x.id, x]));
      const R = new Map(remote.map((x) => [x.id, x]));
      return [...remote.map((x) => (L.has(x.id) ? merge2(L.get(x.id), x, prefer) : x)), ...local.filter((x) => !R.has(x.id))];
    }
    if ([...local, ...remote].every((x) => !isObj(x) && !Array.isArray(x))) return [...new Set([...remote, ...local])];
  }
  return prefer === 'local' ? local : remote;
}

/** El mismo hábito marcado el mismo día en los dos aparatos es UNA marca (se queda la de más cantidad). */
export function oneMarkADay(completions) {
  if (!Array.isArray(completions)) return completions;
  const at = new Map();
  const out = [];
  for (const c of completions) {
    const k = c?.challengeId != null && c.date ? `${c.challengeId}|${c.date}` : null;
    if (!k || !at.has(k)) {
      if (k) at.set(k, out.length);
      out.push(c);
    } else if ((c.amount || 0) > (out[at.get(k)].amount || 0)) out[at.get(k)] = c;
  }
  return out;
}

/**
 * La primera vez que se encuentran este aparato y la nube, y los dos tienen cosas (p. ej. la bienvenida
 * hecha en Safari y en la app de inicio): no se borra nada. Los hábitos que se llaman igual son el mismo,
 * y sus marcas se juntan. Si chocan dos ajustes, manda la nube.
 */
export function mergeFirst(local, remote) {
  const key = (c) => `${c.type}|${String(c.title).trim().toLowerCase()}`;
  const theirs = new Map((remote.challenges || []).map((c) => [key(c), c.id]));
  const ids = new Set((remote.challenges || []).map((c) => c.id));
  let json = JSON.stringify(local);
  for (const c of local.challenges || []) {
    const id = theirs.get(key(c));
    if (id && !ids.has(c.id)) json = json.split(JSON.stringify(c.id)).join(JSON.stringify(id));
  }
  const mine = JSON.parse(json);
  const out = mergeStates(undefined, mine, remote, 'remote');
  // una parte encendida en cualquiera de los dos sigue encendida
  const a = mine.settings?.modules, b = remote.settings?.modules;
  if (a && b) out.settings.modules = Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, a[k] !== false || b[k] !== false]));
  return out;
}

/**
 * Juntar dos estados completos de la app. Además de lo general, el pomodoro no se
 * mezcla por piezas: se queda el reloj empezado más tarde, salvo que ya se parase
 * (entonces su sesión está guardada y no se resucita).
 */
export function mergeStates(base, local, remote, prefer = 'local') {
  const out = merge3(base, local, remote, prefer);
  if (out?.completions) out.completions = oneMarkADay(out.completions);
  const t0 = (t) => (t ? t.t0 ?? t.startedAt ?? 0 : -1);
  const lt = local?.atpl?.timer || null, rt = remote?.atpl?.timer || null;
  if (out?.atpl && (lt || rt)) {
    let timer = t0(lt) >= t0(rt) ? lt : rt;
    if (base !== undefined && same(lt, base?.atpl?.timer) && !rt) timer = null; // se paró en el otro aparato
    if (base !== undefined && same(rt, base?.atpl?.timer) && !lt) timer = null; // se paró aquí
    if (timer && (out.atpl.sessions || []).some((s) => s.t0 != null && s.t0 === t0(timer))) timer = null;
    out.atpl = { ...out.atpl, timer };
  }
  return out;
}

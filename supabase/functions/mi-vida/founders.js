// Normas de los Fundadores (docs/legal/entrada-directa.md), en un solo sitio.
// Lo usan el robot (index.ts) y las pruebas (tests/legal.test.mjs).
// Entran directamente, sin invitación ni plazo. El día que empiece el cobro, quien no tenga cuenta perderá la plaza
// (aviso 15 días antes): eso se hará una sola vez, entonces. Aquí no está programado.
export const FOUNDERS = 50; // los Nº 1 al 50 (eran 100 hasta el 23 dic 2026)

/** Los Nº que ocupan hoy las 50 plazas: primero quien ya es Fundador; luego, por orden de apuntarse. */
export function founderNos(rows) {
  const list = rows.filter((r) => r.no).sort((a, b) => a.no - b.no);
  const out = new Set(list.filter((r) => r.founder).map((r) => r.no));
  for (const r of list) {
    if (out.size >= FOUNDERS) break;
    out.add(r.no);
  }
  return out;
}

/** ¿Sería Fundador quien se apunte ahora mismo? */
export function seatsOpen(rows) {
  const next = Math.max(0, ...rows.map((r) => r.no || 0)) + 1;
  return founderNos([...rows, { no: next }]).has(next);
}

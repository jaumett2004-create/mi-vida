// Abre la app local con un mes de datos de ejemplo y quita la pantalla de cuenta (solo para capturas)
const { chromium } = require('playwright');
module.exports = async function open(view = 'hoy', w = 390, h = 844, scale = 3) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5199/');
  await p.evaluate(async () => {
    const st = await import('/src/state/store.js');
    const g = await import('/src/state/game.js');
    const m = await import('/src/state/money.js');
    const d = await import('/src/state/dates.js');
    const s = st.defaultState(d.addDays(d.today(), -40));
    s.settings.onboarded = true;
    const now = d.today();
    const rnd = (() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
    const daily = s.challenges.filter((c) => c.type === 'diario');
    for (let i = 34; i >= 0; i--) {
      const day = d.addDays(now, -i);
      const p = i <= 14 ? 1 : 0.6;
      for (const c of daily) if (i === 0 ? !['Entrenar 45 min','Leer','2 h de estudio','Apuntar gastos','Planificar el día siguiente'].includes(c.title) : rnd() < p) { try { g.toggleChallenge(s, c.id, day); } catch {} }
      s.log[day] = { sleep: +(6.2 + 1.8 * rnd()).toFixed(1), mood: 3 + Math.round(rnd() * 2), water: 6 + Math.round(rnd() * 3), weight: +(74 - i * 0.04).toFixed(1) };
      const cats = ['comida', 'super', 'transporte', 'ocio', 'casa'];
      if (rnd() < 0.8) m.addExpense(s, { amount: +(4 + rnd() * 30).toFixed(2), cat: cats[Math.floor(rnd() * 5)], date: day }, st.uid);
      try { s.history[day] = g.snapshot(s, day); } catch {}
    }
    m.addIncome(s, { amount: 1450, kind: 'nomina', date: d.addDays(now, -10) }, st.uid);
    localStorage.setItem('mi-vida', JSON.stringify(s));
  });
  await p.reload();
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('auth-gate')?.remove());
  return { b, p };
};

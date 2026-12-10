// Graba la app de verdad para la versión «nativa» del reel 1. Uso: node rec.cjs habitos|castigo|rango
const lib = require('../tt/lib.cjs');
const scene = process.argv[2];
// racha creíble: todos los diarios hechos los 12 días anteriores
const streak = (day) => (data) => {
  data.settings.lastWeekly = day; const dailies = data.challenges.filter((c) => c.type === 'diario');
  for (let k = 1; k <= 12; k++) {
    const d = new Date(Date.parse(day) - k * 86400000).toISOString().slice(0, 10);
    for (const c of dailies) data.completions.push({ id: `cs_${k}_${c.id}`, challengeId: c.id, title: c.title, stat: c.stat, xp: c.xp, bonus: 5, coins: c.xp, type: 'diario', date: d });
  }
};
(async () => {
  if (scene === 'habitos' || scene === 'rango') {
    const { b, p } = await lib.open('2026-12-16T19:00:00+01:00', streak('2026-12-16'));
    await p.goto('http://localhost:4173/');
    await p.waitForFunction(() => window.miVida?.app); await lib.wait(p, 2200);
    await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove()));
    if (scene === 'habitos') {
      await p.evaluate(() => window.miVida.app.setTab('habitos')); await lib.wait(p, 900);
      await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove()));
      await lib.record(p, 'b_habitos', async () => {
        await lib.wait(p, 150);
        for (let i = 0; i < 3; i++) {
          await p.locator('#view-habitos .hr-check[aria-label^="Marcar hecho"]:visible').first().click({ timeout: 3000 }).catch((e) => console.log('click', e.message.split('\n')[0]));
          await lib.wait(p, 950);
        }
        await lib.wait(p, 600);
      });
    } else {
      await lib.record(p, 'b_rango', async () => {
        await lib.wait(p, 250);
        await p.click('#rank'); await lib.wait(p, 1300);
        await p.evaluate(() => document.querySelector('#sheet-box')?.scrollTo({ top: 260, behavior: 'smooth' })); await lib.wait(p, 1400);
      });
    }
    await b.close();
  } else {
    // se abre la app tras días sin moverse: salta el desgaste
    const { b, p } = await lib.open('2026-12-08T11:00:00+01:00');
    await p.goto('about:blank');
    await lib.record(p, 'b_castigo', async () => { await p.goto('http://localhost:4173/'); await lib.wait(p, 5200); });
    await b.close();
  }
})();

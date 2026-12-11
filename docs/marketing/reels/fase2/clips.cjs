const open = require('./seed.cjs');
const tab = (p, t) => p.evaluate((t) => document.querySelector(`[data-tab="${t}"]`)?.click(), t);
(async () => {
  const { b, p } = await open('hoy', 390, 844, 3);
  await tab(p, 'perfil'); await p.waitForTimeout(1500);
  await p.screenshot({ path: 'crops/radar.png', clip: { x: 14, y: 206, width: 362, height: 352 } });
  await tab(p, 'dinero'); await p.waitForTimeout(1200);
  await p.screenshot({ path: 'crops/dinero_cat.png', clip: { x: 10, y: 642, width: 370, height: 200 } });
  await p.screenshot({ path: 'crops/dinero_top.png', clip: { x: 10, y: 362, width: 370, height: 130 } });
  await b.close();
})();

// Capturas del «antes» (día 1) para el Reel 4: misma app, casi sin datos
const open = require('./seed.cjs');
const fs = require('fs');
fs.mkdirSync('crops', { recursive: true });
const tab = (p, t) => p.evaluate((t) => document.querySelector(`[data-tab="${t}"]`)?.click(), t);
async function card(p, text, minW = 300) {
  const h = await p.evaluateHandle(([text, minW]) => {
    const all = [...document.querySelectorAll('body *')].filter((e) => e.childElementCount === 0 && e.textContent.trim().toLowerCase().includes(text.toLowerCase()));
    let e = all.find((x) => x.offsetParent);
    while (e && !(parseFloat(getComputedStyle(e).borderTopLeftRadius) > 6 && e.getBoundingClientRect().width >= minW)) e = e.parentElement;
    if (e) e.scrollIntoView({ block: 'center' });
    return e;
  }, [text, minW]);
  return h.asElement();
}
(async () => {
  const mode = process.argv[2] === 'antes';
  const suf = mode ? '_antes' : '_despues';
  const { b, p } = await open('hoy', 390, 844, 3, mode);
  await p.screenshot({ path: `crops/full_hoy${suf}.png` });
  const st = await card(p, 'Físico', 300); if (st) { await p.waitForTimeout(400); await st.screenshot({ path: `crops/stats${suf}.png` }); }
  await tab(p, 'habitos'); await p.waitForTimeout(900);
  const h = await card(p, 'días de racha', 300); if (h) { await p.waitForTimeout(400); await h.screenshot({ path: `crops/habitos_cab${suf}.png` }); }
  await tab(p, 'perfil'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `crops/full_perfil${suf}.png` });
  await p.screenshot({ path: `crops/radar${suf}.png`, clip: { x: 14, y: 206, width: 362, height: 352 } });
  await b.close();
})();

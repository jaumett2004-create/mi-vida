const open = require('./seed.cjs');
const fs = require('fs');
fs.mkdirSync('crops', { recursive: true });
// devuelve la tarjeta (antepasado con esquinas redondeadas) que contiene un texto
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
async function snap(p, text, name, minW) {
  await p.waitForTimeout(500);
  const e = await card(p, text, minW);
  if (!e) return console.log('NO', name);
  await p.waitForTimeout(400);
  await e.screenshot({ path: `crops/${name}.png` });
  console.log('ok', name);
}
const tab = (p, t) => p.evaluate((t) => document.querySelector(`[data-tab="${t}"]`)?.click(), t);
(async () => {
  const { b, p } = await open('hoy', 390, 844, 3);
  await snap(p, 'NOTA DE HOY', 'nota');
  await snap(p, 'ORO II', 'stats');
  const lvl = await p.evaluateHandle(() => [...document.querySelectorAll('body *')].find((e) => e.textContent.trim().startsWith('24Nivel 24') && e.getBoundingClientRect().width < 260));
  if (lvl.asElement()) { await lvl.asElement().screenshot({ path: 'crops/nivel.png' }); console.log('ok nivel'); }
  await tab(p, 'habitos'); await p.waitForTimeout(900);
  await snap(p, 'días de racha', 'habitos_cab');
  await snap(p, 'Entrenar 45 min', 'habito_off');
  // marcarlo
  await p.evaluate(() => { const t = [...document.querySelectorAll('body *')].find((e) => e.childElementCount === 0 && e.textContent.trim() === 'Entrenar 45 min'); let e = t; while (e && !e.querySelector('button, [role=button], .check')) e = e.parentElement; (e.querySelector('.check, button, [role=button]') || t).click(); });
  await p.waitForTimeout(1500);
  await snap(p, 'Entrenar 45 min', 'habito_on');
  await snap(p, 'días de racha', 'habitos_cab2');
  await tab(p, 'dinero'); await p.waitForTimeout(900);
  await snap(p, 'Balance', 'dinero_bal', 300);
  await snap(p, 'Ocio', 'dinero_ocio', 300);
  await tab(p, 'perfil'); await p.waitForTimeout(1200);
  await snap(p, 'Hace una semana', 'radar', 250);
  await snap(p, 'Tus mejores días', 'sueno_tip', 300);
  await snap(p, '7,4 h', 'sueno_h', 150);
  await b.close();
})();

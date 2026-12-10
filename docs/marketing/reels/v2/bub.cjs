// Rótulos al estilo de texto nativo de TikTok (cajitas blancas, letra negra), en PNG transparente
const { chromium } = require('playwright');
const B = [
  ['b1', 300, 58, ['POV: tu app te baja las stats', 'si no cumples 💀']],
  ['b2', 300, 58, ['Pero si dejas algo quieto… 📉']],
  ['b3', 300, 62, ['¿Llegarías a Leyenda? 👑']],
  ['b4', 1010, 44, ['Mándaselo a quien dice', '«el lunes empiezo» 😂']],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, top, fs, lines] of B) {
    await p.setContent(`<html><body style="margin:0;background:transparent;width:1080px;height:1920px;font-family:Inter,'Noto Color Emoji',sans-serif">
      <div style="position:absolute;top:${top}px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:0">
      ${lines.map((l) => `<span style="background:#fff;color:#111;font-weight:800;font-size:${fs}px;letter-spacing:-.5px;padding:${fs * 0.22}px ${fs * 0.42}px;border-radius:${fs * 0.32}px;line-height:1.15;margin-top:-${fs * 0.12}px;box-shadow:0 6px 24px rgba(0,0,0,.25)">${l}</span>`).join('')}
      </div></body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${name}.png`, omitBackground: true });
  }
  await b.close(); console.log('ok');
})();

// Foto de perfil y banner de YouTube de Moke. Uso: NODE_PATH=$(npm root -g) node moke.cjs <urbanist.woff2>
const { chromium } = require('playwright'); const fs = require('fs');
const font = fs.readFileSync(process.argv[2]).toString('base64');
const defs = '<defs><linearGradient id="g2" gradientUnits="userSpaceOnUse" x1="120" y1="130" x2="400" y2="390"><stop offset="0" stop-color="#8fa2ff"/><stop offset=".4" stop-color="#5a4dff"/><stop offset=".72" stop-color="#e040e8"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter></defs>';
const P = (w, x) => `<path d="M136 366V160L256 292L376 232V366" fill="none" stroke="url(#g2)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const M = `${P(60, 'filter="url(#b)" opacity=".7"')}${P(58, '')}<circle cx="376" cy="150" r="34" fill="#fff"/>`;
const pages = {
  'perfil-moke.png': [1080, 1080, `<svg width="1080" height="1080" viewBox="0 0 512 512">${defs}<rect width="512" height="512" fill="#08080a"/><g transform="translate(256 256) scale(1.04) translate(-258 -256)">${M}</g></svg>`],
  'banner-youtube-moke.png': [2560, 1440, `<div style="width:2560px;height:1440px;position:relative;overflow:hidden;background:radial-gradient(900px 620px at 22% 8%,rgba(90,77,255,.55),transparent 75%),radial-gradient(900px 620px at 80% 96%,rgba(224,64,232,.42),transparent 75%),radial-gradient(600px 420px at 98% 100%,rgba(255,122,42,.4),transparent 75%),#08080a"><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:44px"><svg width="300" height="300" viewBox="70 70 372 372">${defs}${M}</svg><div style="color:#fff"><div style="font-size:112px;font-weight:400;letter-spacing:-4px;line-height:1.05">Tu día, en un solo sitio</div><div style="color:#b9b9c4;font-size:44px;margin-top:20px">Hábitos, agenda, estudio, entreno y dinero</div></div></div></div>`],
};
(async () => {
  const b = await chromium.launch();
  for (const [f, [width, height, html]] of Object.entries(pages)) {
    const p = await b.newPage({ viewport: { width, height } });
    await p.setContent(`<style>@font-face{font-family:U;src:url(data:font/woff2;base64,${font});font-weight:100 900}body{margin:0;background:#08080a;font-family:U}</style>${html}`);
    await p.evaluate(() => document.fonts.load('400 112px U').then(() => document.fonts.ready)); await p.screenshot({ path: f }); await p.close();
  }
  await b.close();
})();

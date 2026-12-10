// uso: node render.cjs reel1.html 13 salida.mp4   (AT=1,4.5 para fotos sueltas)
const { chromium } = require('playwright');
const fs = require('fs'); const { execSync } = require('child_process');
const D = __dirname, FPS = 30; const [file, dur, outName] = process.argv.slice(2);
const only = process.env.AT ? process.env.AT.split(',').map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + D + '/' + file);
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const fr = D + '/fr'; fs.rmSync(fr, { recursive: true, force: true }); fs.mkdirSync(fr);
  const times = only || [...Array(Math.round(+dur * FPS))].map((_, i) => i / FPS);
  for (const [i, t] of times.entries()) {
    await p.evaluate((t) => window.render(t), t);
    await p.screenshot({ path: only ? `${D}/at_${file.split('.')[0]}_${t}.jpg` : `${fr}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
  }
  await b.close();
  console.log(times.length, 'fotogramas', errs.join('|') || 'sin errores');
  if (!only) execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${fr}/%05d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart ${D}/${outName}`);
})();

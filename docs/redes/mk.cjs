const { chromium } = require('playwright');
const defs = `<defs><radialGradient id="fire" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffe066"/><stop offset=".45" stop-color="#ff8a1f"/><stop offset="1" stop-color="#ff3b2f"/></radialGradient>
<filter id="glow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="9"/></filter>
<radialGradient id="amb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff6a1f" stop-opacity=".22"/><stop offset="1" stop-color="#ff6a1f" stop-opacity="0"/></radialGradient></defs>`;
const logo = (withD=true) => `${withD?`<circle cx="73" cy="104" r="33" fill="none" stroke="#fff" stroke-width="24"/><rect x="94" y="30" width="24" height="119" rx="12" fill="#fff"/>`:''}
<circle cx="142" cy="137" r="22" fill="#ff6a1f" opacity=".6" filter="url(#glow)"/><circle cx="142" cy="137" r="13" fill="url(#fire)"/>`;
const pages = {
 'perfil-datum.png': [1080,1080, `<svg width="1080" height="1080" viewBox="0 0 1080 1080">${defs}<rect width="1080" height="1080" fill="#050507"/>
   <circle cx="760" cy="740" r="420" fill="url(#amb)"/>
   <g transform="translate(540 540) scale(4.6) translate(-95 -93.5)">${logo()}</g></svg>`],
 'perfil-solo-punto.png': [1080,1080, `<svg width="1080" height="1080" viewBox="0 0 1080 1080">${defs}<rect width="1080" height="1080" fill="#050507"/>
   <circle cx="540" cy="540" r="460" fill="url(#amb)"/>
   <g transform="translate(540 540) scale(11) translate(-142 -137)">${logo(false)}</g></svg>`],
 'banner-youtube.png': [2560,1440, `<div style="width:2560px;height:1440px;background:#050507;position:relative;overflow:hidden;font-family:Inter">
   <div style="position:absolute;left:1280px;top:720px;width:1600px;height:1600px;margin:-800px 0 0 -800px;background:radial-gradient(circle,rgba(255,106,31,.16),rgba(255,106,31,0) 60%)"></div>
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:48px">
     <svg width="230" height="230" viewBox="0 0 180 180">${defs}<g transform="translate(90 90) translate(-95 -93.5)">${logo()}</g></svg>
     <div><div style="color:#f5f3f8;font-size:118px;font-weight:800;letter-spacing:-4px;line-height:1">Tu día vale algo<span style="color:#ff7a2a">.</span></div>
     <div style="color:#a29fae;font-size:46px;font-weight:600;margin-top:22px;letter-spacing:-.5px">Pronto. Apúntate en el enlace.</div></div>
   </div></div>`],
};
(async () => {
  const b = await chromium.launch();
  for (const [f,[w,h,html]] of Object.entries(pages)) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<html><body style="margin:0;background:#050507">${html}</body></html>`);
    await p.screenshot({ path: f }); await p.close();
  }
  // check previews: circle crop + banner safe area
  const p = await b.newPage({ viewport: { width: 1200, height: 420 } });
  const fs=require('fs'); const u=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
  await p.setContent(`<body style="margin:0;background:#222;display:flex;gap:20px;padding:20px;align-items:center">
   <img src="${u('perfil-datum.png')}" style="width:160px;border-radius:50%"><img src="${u('perfil-solo-punto.png')}" style="width:160px;border-radius:50%">
   <img src="${u('perfil-datum.png')}" style="width:40px;border-radius:50%">
   <div style="width:773px;height:211px;overflow:hidden;position:relative"><img src="${u('banner-youtube.png')}" style="position:absolute;width:1280px;left:-253.5px;top:-254.5px"></div></body>`);
  await p.screenshot({ path: 'check.png' }); await b.close();
})();

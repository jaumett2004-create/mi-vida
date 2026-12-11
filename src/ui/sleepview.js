// Sueño: la pregunta de cada mañana y la tarjeta "Sueño y rendimiento".
import { sleepInsights, sleepTip, MIN_DAYS, fmtH } from '../state/sleep.js';
import { esc, openSheet, closeSheet, fmt } from './dom.js';

const QUICK = [5, 6, 6.5, 7, 7.5, 8, 8.5, 9];

/** ¿Toca preguntar? Por la mañana (de 4:00 a 14:00), si hoy no está apuntado y no has dicho "ahora no". */
export function wantsMorningSleep(app, now = new Date()) {
  const st = app.state;
  const h = now.getHours();
  if (!st.settings.onboarded || st.settings.sleepPrompt === false) return false;
  if (h < 4 || h >= 14) return false;
  if (+st.log[app.day]?.sleep > 0) return false;
  return st.settings.sleepAsked !== app.day;
}

/** Hoja de la mañana: un toque y listo. Después enseña qué relación tiene tu sueño con tus días. */
export function openMorningSleep(app, { onDone } = {}) {
  let val = 7;
  const box = openSheet({
    title: '😴 ¿Cuánto has dormido hoy?',
    body: `<div class="slp">
        <p class="note">Toca las horas y listo. Con unos días apuntados te diré cómo cambian tus días según lo que duermes.</p>
        <div class="slp-quick">${QUICK.map((h) => `<button type="button" data-h="${h}">${fmt(h, 1)}<small>h</small></button>`).join('')}</div>
        <div class="slp-other"><span>Otra cantidad</span>
          <div class="stepper"><button type="button" data-d="-1" aria-label="Menos">−</button><output>${fmtH(val)}</output><button type="button" data-d="1" aria-label="Más">+</button></div>
          <button type="button" class="btn small primary" data-save>Guardar</button></div>
        <button type="button" class="link" data-detail>Apuntar con detalle (horas y calidad)</button>
        <button type="button" class="link slp-later" data-later>Ahora no</button>
      </div>`,
    footer: false,
  });
  const done = () => {
    closeSheet();
    onDone?.();
  };
  const save = (h) => {
    app.act(
      (s) => {
        const e = (s.log[app.day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
        e.sleep = h;
        s.settings.sleepAsked = app.day;
      },
      { label: `😴 ${fmtH(h)} apuntadas` , silent: true },
    );
    const tip = sleepTip(app.state, app.day, h);
    const ins = sleepInsights(app.state, app.day);
    box.querySelector('.sheet-body').innerHTML = `<div class="slp-done">
        <div class="slp-big"><b>${fmt(h, 1)}</b><span>horas</span></div>
        ${tip ? `<p class="slp-tip">${esc(tip)}</p>` : ''}
        ${ins.ready && ins.lines.length > 1 ? `<button type="button" class="link" data-more>Ver todo lo que he descubierto</button>` : ''}
        <button type="button" class="btn primary" data-ok>¡A por el día!</button></div>`;
  };
  box.querySelector('.sheet-body').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.h) save(+t.dataset.h);
    else if (t.dataset.d) {
      val = Math.max(0, Math.min(14, val + +t.dataset.d * 0.5));
      box.querySelector('.slp-other output').textContent = fmtH(val);
    } else if (t.dataset.save !== undefined) save(val);
    else if (t.dataset.later !== undefined) {
      app.act((s) => void (s.settings.sleepAsked = app.day), { undoable: false, silent: true });
      done();
    } else if (t.dataset.ok !== undefined) done();
    else if (t.dataset.detail !== undefined) {
      app.views.sueno?.openNight(app.day);
      onDone?.();
    }
    else if (t.dataset.more !== undefined) {
      closeSheet();
      app.setTab('sueno');
    }
  });
  // la ✕ cuenta como "ahora no"
  box.querySelector('[data-close]').addEventListener('click', () => {
    if (!(+app.state.log[app.day]?.sleep > 0)) app.act((s) => void (s.settings.sleepAsked = app.day), { undoable: false, silent: true });
    onDone?.();
  });
}

/** Tarjeta para Perfil → Stats (y para el resumen semanal). */
export function sleepCardHtml(app) {
  const ins = sleepInsights(app.state, app.day);
  const head = `<h4 id="sleep-card">😴 Sueño y rendimiento</h4>`;
  if (!ins.ready) {
    const left = Math.max(0, MIN_DAYS - ins.n);
    return `${head}<div class="slp-card"><div class="slp-prog"><i style="width:${(ins.n / MIN_DAYS) * 100}%"></i></div>
      <p class="note">Llevas ${ins.n} de ${MIN_DAYS} días con el sueño apuntado. ${left ? `Faltan ${left}: cada mañana te lo pregunto al abrir la app.` : ''}</p></div>`;
  }
  const cmp = ins.good && ins.bad
    ? `<div class="slp-cmp"><div><b>${fmtH(ins.good.sleep)}</b><small>${ins.good.n} días durmiendo ${fmtH(ins.th)} o más</small></div><div><b>${fmtH(ins.bad.sleep)}</b><small>${ins.bad.n} días durmiendo menos</small></div></div>`
    : '';
  return `${head}<div class="slp-card">${cmp}<div class="wh-ins">${ins.lines.map((l) => `<div class="wh-i wk-${l.kind === 'down' ? 'warn' : 'good'}"><span>${l.icon}</span><p>${esc(l.text)}</p></div>`).join('')}</div>
    <p class="note">Con tus últimos ${ins.n} días con sueño apuntado. Cuantos más días, más fiable.</p></div>`;
}

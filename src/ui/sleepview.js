// Sueño: la pregunta de cada mañana y la tarjeta "Sueño y rendimiento".
import { ic, emoIc } from './icons.js';
import { sleepInsights, sleepTip, MIN_DAYS, fmtH } from '../state/sleep.js';
import { hoursBetween, sleptTimes, guessNight } from '../state/sleepplus.js';
import { addDays } from '../state/dates.js';
import { askHealth, healthOk } from './health.js';
import { uses } from '../state/store.js';
import { esc, openSheet, closeSheet, fmt } from './dom.js';

/** ¿Toca preguntar? Por la mañana (de 4:00 a 14:00), si hoy no está apuntado y no has dicho "ahora no". */
export function wantsMorningSleep(app, now = new Date()) {
  const st = app.state;
  const h = now.getHours();
  if (!st.settings.onboarded || st.settings.sleepPrompt === false) return false;
  if (!healthOk(st) || !uses(st, 'sueno')) return false; // solo si ha dicho que sí a apuntar su bienestar
  if (st.createdAt >= app.day) return false; // tu primer día: anoche aún no tenías la app
  if (h < 4 || h >= 14) return false;
  if (+st.log[app.day]?.sleep > 0) return false;
  return st.settings.sleepAsked !== app.day;
}

/** Guarda la noche de hoy con esas horas (un toque desde Hoy o desde Sueño). Devuelve false si las horas no valen. */
export function saveNight(app, bed, wake) {
  if (!healthOk(app.state)) return void askHealth(app, () => saveNight(app, bed, wake));
  const h = hoursBetween(bed, wake);
  if (!(h > 0)) return false;
  const m = Math.round((h % 1) * 60);
  app.act(
    (s) => {
      Object.assign((s.log[app.day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null }), { sleep: h, bed, wake });
      s.settings.sleepAsked = app.day;
      s.settings.sleepStart = null;
    },
    { label: `${ic('moon')} Noche guardada: ${Math.floor(h)} h${m ? ` ${m} min` : ''}` },
  );
}

/** La noche que se propone en Hoy por la mañana (hasta las 14:00), o null si no toca. ready: ya ha pasado tu hora de levantarte. */
export function morningNight(app, now = new Date()) {
  const h = now.getHours();
  if (!uses(app.state, 'sueno') || h < 4 || h >= 14 || +app.state.log[app.day]?.sleep > 0) return null;
  const g = guessNight(app.state, app.day);
  return { ...g, ready: now.toTimeString().slice(0, 5) >= g.wake };
}

/** Hoja de la mañana: a qué hora te acostaste y te levantaste (ya vienen puestas las de siempre).
 *  Las horas dormidas salen solas, y así el gráfico de Sueño dibuja tu noche de verdad. */
export function openMorningSleep(app, { onDone } = {}) {
  const slept = sleptTimes(app.state, app.day);
  const { bed: bed0, wake: wake0 } = guessNight(app.state, app.day);
  const box = openSheet({
    title: `${ic('moon')} ¿Qué tal la noche?`,
    body: `<div class="slp">
        <div class="row2 slp-times"><label class="field">${ic('bed')} Me acosté<input type="time" data-mbed value="${bed0}" /></label>
        <label class="field">${ic('bell')} Me levanté<input type="time" data-mwake value="${wake0}" /></label></div>
        <p class="slp-sum">Has dormido <b data-sum></b></p>
        <button type="button" class="btn primary slp-save" data-save>Guardar</button>
        <button type="button" class="link" data-detail>Añadir cómo dormí (calidad, café, pantallas…)</button>
        <button type="button" class="link slp-later" data-later>Ahora no</button>
      </div>`,
    footer: false,
  });
  const bedIn = box.querySelector('[data-mbed]');
  const wakeIn = box.querySelector('[data-mwake]');
  const sum = () => {
    const h = hoursBetween(bedIn.value, wakeIn.value);
    box.querySelector('[data-sum]').textContent = h ? `${Math.floor(h)} h${h % 1 ? ` ${Math.round((h % 1) * 60)} min` : ''}` : '—';
    return h;
  };
  bedIn.addEventListener('input', sum);
  wakeIn.addEventListener('input', sum);
  sum();
  const done = () => {
    closeSheet();
    onDone?.();
  };
  const save = () => {
    const h = sum();
    if (!(h > 0)) return;
    app.act(
      (s) => {
        const e = (s.log[app.day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
        e.sleep = h;
        e.bed = bedIn.value;
        e.wake = wakeIn.value;
        s.settings.sleepAsked = app.day;
        if (slept) s.settings.sleepStart = null;
      },
      { label: `${ic('moon')} ${fmtH(h)} apuntadas` , silent: true },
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
    if (t.dataset.save !== undefined) save();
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

/** Tarjeta «Sueño y rendimiento». */
export function sleepCardHtml(app) {
  const ins = sleepInsights(app.state, app.day);
  const head = `<h4 id="sleep-card">${ic('moon')} Sueño y rendimiento</h4>`;
  if (!ins.ready) {
    return `${head}<div class="slp-card"><div class="slp-prog"><i style="width:${(ins.n / MIN_DAYS) * 100}%"></i></div>
      <p class="note">${ins.n}/${MIN_DAYS} días apuntados</p></div>`;
  }
  const cmp = ins.good && ins.bad
    ? `<div class="slp-cmp"><div><b>${fmtH(ins.good.sleep)}</b><small>${ins.good.n} días durmiendo ${fmtH(ins.th)} o más</small></div><div><b>${fmtH(ins.bad.sleep)}</b><small>${ins.bad.n} días durmiendo menos</small></div></div>`
    : '';
  return `${head}<div class="slp-card">${cmp}<div class="wh-ins">${ins.lines.map((l) => `<div class="wh-i wk-${l.kind === 'down' ? 'warn' : 'good'}"><span>${emoIc(l.icon)}</span><p>${esc(l.text)}</p></div>`).join('')}</div>
    <p class="note">Con tus últimos ${ins.n} días con sueño apuntado. Cuantos más días, más fiable.</p></div>`;
}

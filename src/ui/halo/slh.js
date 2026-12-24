// «Sueño» de Halo, en este orden: cómo dormiste (la luna), esta noche, tu semana y ayuda para dormir mejor.
// La ficha para apuntar una noche es la de siempre (app.views.sueno.openNight) y las cuentas, las de
// state/sleepplus.js. Clases con «mo-» para no chocar.
import { ic as dib, emoIc } from '../icons.js';
import { askHealth, healthOk } from '../health.js';
import { openBreathe } from '../breathe.js';
import * as S from '../../state/sleepplus.js';
import { sleepInsights } from '../../state/sleep.js';
import { addDays } from '../../state/dates.js';
import { esc, fmt, toast, openSheet } from '../dom.js';
import { buzz, RM } from '../motion.js';
import { notifyCfg } from '../notify.js';
import { drawMoon, phaseOf } from './moon.js';

const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const INI = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const dow = (d) => new Date(d + 'T12:00').getDay();
const hTxt = (h) => {
  const m = Math.round(h * 60);
  const [a, b] = [Math.floor(m / 60), m % 60];
  return [a ? `${a} h` : '', b || !a ? `${b} min` : ''].filter(Boolean).join(' ');
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function mountSuenoH(app) {
  const view = document.getElementById('view-sueno');
  const base = app.views.sueno;
  const root = document.createElement('div');
  root.id = 'slh';
  view.innerHTML = '';
  view.appendChild(root);
  root.innerHTML = `
    <div class="ax-top"><b>Sueño</b></div>
    <div class="mo-wk" data-wk aria-label="Tus noches"></div>
    <button class="mo-moon" data-night><canvas></canvas></button>
    <div class="mo-say" data-say aria-live="polite"></div>
    <div class="mo-card" data-card></div>
    <div class="mo-h" data-wh><h3></h3><p></p></div>
    <div class="mo-ch" data-ch></div>
    <div class="mo-h"><h3>Para dormir mejor</h3></div>
    <div data-rows></div>`;
  const q = (s) => root.querySelector(s);
  const wk = q('[data-wk]');
  const big = q('.mo-moon canvas');
  // los toques se quedan aquí: la pestaña de siempre también escucha en #view-sueno
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());

  let sel = app.day; // noche elegida (el día en que te despertaste)
  let today = app.day;
  let sig = '';

  // ---------- la luna grande: pasa de una fase a otra ----------
  let shown = -1;
  let raf = 0;
  function moonTo(f, anim = true) {
    cancelAnimationFrame(raf);
    if (f === shown) return;
    if (!anim || RM || shown < 0 || !root.offsetWidth) return drawMoon(big, (shown = f));
    const from = shown;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 650));
      shown = k === 1 ? f : from + (f - from) * (1 - (1 - k) ** 3);
      drawMoon(big, shown);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  // por la mañana propone tus horas de siempre: un toque y guardada. Antes de esa hora no, que aún no ha pasado
  function ask() {
    const g = S.guessNight(app.state, app.day);
    if (new Date().toTimeString().slice(0, 5) < g.wake) return '<button class="mo-go" data-night>Apuntar la noche</button>';
    return `<button class="mo-go" data-quick="${g.bed} ${g.wake}" aria-label="Guardar: de ${g.bed} a ${g.wake}">De ${g.bed} a ${g.wake}</button><button class="mo-lk" data-night>Fue a otra hora</button>`;
  }

  function quick(bed, wake) {
    if (!healthOk(app.state)) return askHealth(app, () => quick(bed, wake));
    const h = S.hoursBetween(bed, wake);
    if (!(h > 0)) return base.openNight(app.day);
    buzz();
    app.act(
      (st) => {
        Object.assign((st.log[app.day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null }), { sleep: h, bed, wake });
        st.settings.sleepAsked = app.day;
        st.settings.sleepStart = null;
      },
      { label: `${dib('moon')} Noche guardada: ${hTxt(h)}` },
    );
  }

  function drawSel(anim) {
    const goal = S.sleepGoal(app.state);
    const n = S.night(app.state, sel);
    const now = sel === app.day;
    const day = `El ${DIA[dow(sel)]}`;
    wk.querySelectorAll('[data-n]').forEach((e) => {
      e.classList.toggle('s', e.dataset.n === sel);
      e.setAttribute('aria-pressed', e.dataset.n === sel);
    });
    const has = n.h > 0;
    const f = has ? phaseOf(n.h, goal) : 0;
    moonTo(f, anim);
    q('.mo-moon').classList.toggle('no', !has);
    q('.mo-moon').setAttribute('aria-label', has ? 'Cambiar esta noche' : 'Apuntar esta noche');
    const qu = S.QUALITY.find((x) => x.v === n.q);
    const facts = [n.bed && n.wake ? `De ${n.bed} a ${n.wake}` : '', qu ? `Descanso: ${qu.name.toLowerCase()}` : ''].filter(Boolean).join('. ');
    q('[data-say]').innerHTML = has
      ? `<h2>${now ? `Dormiste ${hTxt(n.h)}` : `${day}: ${hTxt(n.h)}`}</h2><p>${f === 1 ? `Luna llena: llegaste a tus ${hTxt(goal)}.` : `Te faltó ${hTxt(goal - n.h)} para la luna llena.`.replace(/^Te faltó (?!1 h )/, 'Te faltaron ')}</p><button class="mo-pill" data-night>${facts ? `${facts}` : 'Horas y descanso'} ${dib('pencil')}</button>`
      : now
        ? `<h2>¿Cuánto has dormido?</h2><p>La luna se llena con las horas que duermes.</p>${ask()}`
        : `<h2>${day}, sin apuntar</h2><p>Si te acuerdas, aún puedes apuntarla.</p><button class="mo-pill" data-night>Apuntar la noche</button>`;
  }

  function drawCard() {
    const st = app.state;
    const p = S.tonightPlan(st, app.day);
    const nc = notifyCfg(st);
    const el = q('[data-card]');
    if (el.contains(document.activeElement) && document.activeElement.type === 'time') return; // no cerrar el reloj del móvil
    el.innerHTML = `<div class="mo-ct"><h3>Esta noche</h3><button class="mo-pill" data-opt aria-label="Cambiar las horas que quieres dormir">Dormir ${hTxt(p.goal)} ${dib('pencil')}</button></div>
        <div class="mo-bar"></div>
        <div class="mo-ends"><div>${dib('moon')}<span>A la cama<b>${p.bed}</b></span></div><label>${dib('sun')}<span>Despertar<b class="mo-pill">${p.wake} ${dib('pencil')}</b></span><input type="time" data-wi value="${p.wake}" aria-label="Hora a la que te quieres despertar"></label></div>${nc.on && nc.bed_on !== false ? `
        <p>Te aviso a las ${S.fromNightMin(S.nightMin(p.bed) - (+nc.bed_min || 60))} para ir acabando el día.</p>` : ''}`;
  }

  /** Siete barras: de la hora de acostarte a la de levantarte. */
  function drawWeek(s) {
    const w = s.nights.slice(7);
    const t = w.filter((n) => n.h > 0 && n.bed && n.wake).map((n) => {
      const b = S.nightMin(n.bed);
      const e = S.nightMin(n.wake);
      return { d: n.date, b, e: e < b ? e + 1440 : e };
    });
    q('[data-wh]').hidden = s.n7 < 2;
    q('[data-ch]').hidden = t.length < 3;
    if (s.n7 >= 2) {
      const add = Math.ceil((s.debt * 60) / 7 / 15) * 15;
      const ok = s.debt <= 0.2;
      q('[data-wh] h3').textContent = ok ? 'Esta semana vas al día' : `Te faltan ${hTxt(s.debt)} esta semana`;
      q('[data-wh] p').textContent = `Duermes ${hTxt(s.avg7)} de media.${ok ? '' : add <= 60 ? ` Con ${add} min más cada noche lo recuperas.` : ' Empieza por acostarte media hora antes.'}`;
    }
    if (t.length < 3) return;
    const lo = Math.floor(Math.min(...t.map((x) => x.b)) / 60) * 60;
    const hi = Math.ceil(Math.max(...t.map((x) => x.e)) / 60) * 60;
    const y = (m) => ((m - lo) / (hi - lo)) * 100;
    const mid = Math.round((lo + hi) / 120) * 60;
    q('[data-ch]').innerHTML = `<div class="g">${[lo, mid, hi].map((m) => `<em style="top:${y(m)}%">${S.fromNightMin(m)}</em>`).join('')}${w.map((n) => {
      const x = t.find((k) => k.d === n.date);
      return `<span>${x ? `<i class="${n.date === app.day ? 's' : ''}" style="top:${y(x.b)}%;height:${y(x.e) - y(x.b)}%"></i>` : ''}</span>`;
    }).join('')}</div><div class="l" aria-hidden="true">${w.map((n) => `<b class="${n.date === app.day ? 's' : ''}">${INI[dow(n.date)]}</b>`).join('')}</div>`;
    q('[data-ch]').setAttribute('role', 'img');
    q('[data-ch]').setAttribute('aria-label', `A qué hora dormiste: ${t.map((x) => `${DIA[dow(x.d)]}, de ${S.fromNightMin(x.b)} a ${S.fromNightMin(x.e)}`).join('; ')}`);
  }

  const partsOf = (f) => [Math.abs(f.dh) >= 0.25 ? `duermes ${hTxt(Math.abs(f.dh))} ${f.dh < 0 ? 'menos' : 'más'}` : '', f.dq != null && Math.abs(f.dq) >= 0.3 ? `descansas ${f.dq < 0 ? 'peor' : 'mejor'}` : ''].filter(Boolean).join(' y ');

  function drawRows() {
    const st = app.state;
    const fx = S.factorEffects(st, app.day);
    const worst = fx.list.find((f) => f.dh <= -0.25 || f.dq <= -0.3);
    const next = S.tonightPlan(st, app.day).steps;
    const few = Object.values(st.log).filter((x) => +x.sleep > 0).length < 5; // con pocas noches no dice nada
    const row = (k, icon, c, t, s) => `<button class="ha-row ${c}" data-row="${k}"><i>${dib(icon)}</i><span>${t}<small>${s}</small></span><em aria-hidden="true">›</em></button>`;
    q('[data-rows]').innerHTML =
      row('air', 'wind', 'ice', 'Respirar 1 minuto', 'Para bajar el ritmo en la cama') +
      row('plan', 'clock', 'violet', 'Tu plan para esta noche', `Último café a las ${next[0].time}`) +
      (few ? '' : row('fx', 'coffee', 'sand', 'Qué te quita sueño', worst ? `${esc(worst.name)}: ${partsOf(worst)}` : 'Café, móvil, estrés…')) +
      row('tips', 'bulb', 'mint', 'Consejos', 'Ocho cosas que funcionan');
  }

  function render() {
    const s = S.sleepStats(app.state, app.day);
    if (today !== app.day || sel > app.day || sel < s.nights[0].date) sel = today = app.day; // día nuevo: otra vez anoche
    const now = JSON.stringify(s.nights.map((n) => [n.date, n.h])) + s.goal;
    if (now !== sig) {
      sig = now;
      wk.innerHTML = s.nights.map((n) => `<button data-n="${n.date}" aria-label="${cap(DIA[dow(n.date)])}: ${n.h > 0 ? hTxt(n.h) : 'sin apuntar'}">${n.h > 0 ? '<canvas></canvas>' : '<i></i>'}${INI[dow(n.date)]}</button>`).join('');
      s.nights.forEach((n, i) => n.h > 0 && drawMoon(wk.children[i].firstChild, phaseOf(n.h, s.goal), 102));
      wk.scrollLeft = wk.scrollWidth;
    }
    drawSel(true);
    drawCard();
    drawWeek(s);
    drawRows();
  }

  // ---------- hojas ----------
  const step = (l, t, s) => `<div class="mo-st">${l ? `<em>${l}</em>` : ''}<span>${t}${s ? `<small>${s}</small>` : ''}</span></div>`;
  function openRow(k) {
    const st = app.state;
    if (k === 'air') return openBreathe(app);
    if (k === 'plan') {
      const p = S.tonightPlan(st, app.day);
      return openSheet({ title: 'Tu plan para esta noche', footer: false, body: p.steps.map((s) => step(s.time, `${emoIc(s.icon)} ${s.text}`, s.why)).join('') });
    }
    if (k === 'tips')
      return openSheet({
        title: 'Dormir mejor',
        footer: false,
        body: `<div class="sl-tips">${S.SLEEP_TIPS.map((t) => `<details class="sl-tip"><summary><span>${emoIc(t.icon)}</span>${t.title}</summary><p>${t.text}</p><small>Fuente: ${t.src}</small></details>`).join('')}</div>
          <p class="dh-note">Esto no sustituye al médico. Si roncas mucho, te despiertas ahogándote o estás cansado aunque duermas bien, consúltalo.</p>`,
      });
    const fx = S.factorEffects(st, app.day);
    const ins = sleepInsights(st, app.day);
    openSheet({
      title: 'Qué te quita sueño',
      footer: false,
      body: `${!fx.ready
        ? `<p class="dh-note">Cuando apuntes una noche, marca si hubo café, móvil, alcohol… Con ${fx.need} noches empiezo a comparar. Llevas ${fx.n}.</p>`
        : fx.list.length
          ? fx.list.map((f) => step('', `${emoIc(f.icon)} ${f.name}`, `${partsOf(f) ? `Esas noches ${partsOf(f)}` : 'Casi no te cambia nada'} (${f.n} noches)`)).join('')
          : '<p class="dh-note">Aún faltan noches para comparar.</p>'}
        <h5>Cómo te afecta dormir</h5>${ins.ready && ins.lines.length ? ins.lines.map((l) => step('', `${emoIc(l.icon)} ${esc(l.text)}`)).join('') : `<p class="dh-note">Apunta tus noches y te diré cómo cambian tus días cuando duermes más. Llevas ${ins.n}.</p>`}`,
    });
  }

  function openGoal() {
    let g = S.sleepGoal(app.state);
    openSheet({
      title: '¿Cuántas horas quieres dormir?',
      submitLabel: 'Guardar',
      body: `<div class="nh-goal"><button type="button" data-g="-0.5" aria-label="Media hora menos">−</button><b data-gv></b><button type="button" data-g="0.5" aria-label="Media hora más">+</button></div>
        <p class="dh-note" style="text-align:center">Los expertos aconsejan de 7 a 9 h para adultos. Cuento 15 minutos para quedarte dormido.</p>`,
      onMount: (box) => {
        const draw = () => (box.querySelector('[data-gv]').textContent = `${fmt(g, 1)} h`);
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-g]');
          if (!b) return;
          g = Math.max(5, Math.min(11, g + +b.dataset.g));
          buzz(4);
          draw();
        });
        draw();
      },
      onSubmit: () => {
        if (g !== S.sleepGoal(app.state)) app.act((st) => void (st.settings.score = { ...(st.settings.score || {}), goals: { ...(st.settings.score?.goals || {}), suenoH: g } }), { label: `Objetivo: ${fmt(g, 1)} h` });
      },
    });
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    buzz(5);
    if (d.n) return d.n === sel ? base.openNight(sel) : ((sel = d.n), drawSel(true));
    if (d.night !== undefined) return base.openNight(sel);
    if (d.row) return openRow(d.row);
    if (d.opt !== undefined) return openGoal();
    if (d.quick) return quick(...d.quick.split(' '));
  });
  root.addEventListener('change', (e) => {
    const v = e.target.value;
    if (!e.target.matches('[data-wi]') || !/^\d{2}:\d{2}$/.test(v)) return;
    e.target.blur();
    app.act((st) => void (st.settings.sleepWake = v), { silent: true, undoable: false });
  });

  return {
    render,
    show() {
      sel = app.day;
      if (!RM) shown = 0; // al entrar, la luna se llena
      render();
      wk.scrollLeft = wk.scrollWidth;
    },
  };
}

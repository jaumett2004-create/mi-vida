// «Sueño» de Halo: la nota de cada noche en puntos (se desliza), despertar, empezar a dormir y tu plan.
// La ficha para apuntar una noche es la de siempre (app.views.sueno.openNight) y las cuentas, las de
// state/sleepplus.js. Clases con «nh-» para no chocar.
import { ic as dib, emoIc, moodIc } from '../icons.js';
import { askHealth, healthOk } from '../health.js';
import { openBreathe } from '../breathe.js';
import * as S from '../../state/sleepplus.js';
import { sleepInsights } from '../../state/sleep.js';
import { addDays } from '../../state/dates.js';
import { esc, fmt, toast, openSheet } from '../dom.js';
import { buzz, RM } from '../motion.js';
import { notifyCfg } from '../notify.js';
import { dm } from './dots.js';

const DIA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const word = (n) => (n >= 85 ? 'MUY BIEN' : n >= 70 ? 'BIEN' : n >= 50 ? 'REGULAR' : 'FLOJO');
const split = (h) => {
  const m = Math.round(h * 60);
  return [Math.floor(m / 60), String(m % 60).padStart(2, '0')];
};
const hTxt = (h) => {
  const [a, b] = split(h);
  return `${a} h${b === '00' ? '' : ` ${b} min`}`;
};
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">${d}</svg>`;

export function mountSuenoH(app) {
  const view = document.getElementById('view-sueno');
  const base = app.views.sueno;
  const root = document.createElement('div');
  root.id = 'slh';
  view.innerHTML = '';
  view.appendChild(root);
  root.innerHTML = `
    <div class="ax-top"><b>Sueño</b><button class="ax-cb" data-opt aria-label="Horas que quieres dormir y consejos"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="6" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18" r="1.6"/></svg></button></div>
    <div class="nh-sc" data-sc aria-label="Nota de cada noche"></div>
    <button class="hh nh-moon" data-night></button>
    <div class="nh-two" data-two></div>
    <div class="nh-sec">Despertar</div>
    <div class="nh-wake"><button class="ax-cb" data-w="-15" aria-label="15 minutos antes">${ic('<path d="M6 12h12"/>')}</button><div class="tm"><span data-wt></span><input type="time" data-wi aria-label="Hora a la que te quieres despertar"></div><button class="ax-cb" data-w="15" aria-label="15 minutos después">${ic('<path d="M6 12h12M12 6v12"/>')}</button></div>
    <p class="nh-hint" data-hint></p>
    <button class="hh nh-go" data-go></button>
    <button class="nh-2nd" data-cancel hidden>No estaba durmiendo</button>
    <button class="nh-2nd" data-hand>Apuntar una noche a mano</button>
    <button class="hh hx-brt nh-br" data-breathe><span class="hx-mini"></span><span><b>Respirar 1 minuto</b><small>Para bajar el ritmo antes de dormir</small></span></button>
    <div data-extra><div class="nh-sec">Para saber más</div>
    <details><summary>Tu plan para esta noche</summary><div data-plan></div></details>
    <details><summary>Qué te quita sueño</summary><div data-fx></div></details>
    <details><summary>Cómo te afecta dormir</summary><div data-ins></div></details></div>`;
  const q = (s) => root.querySelector(s);
  const sc = q('[data-sc]');
  // los toques se quedan aquí: la pestaña de siempre también escucha en #view-sueno
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());

  let sel = app.day; // noche elegida (el día en que te despertaste)
  let sig = '';
  let today = app.day;
  const label = (d) => (d === app.day ? 'Anoche' : d === addDays(app.day, -1) ? 'Anteanoche' : `${DIA[new Date(d + 'T12:00').getDay()]} ${+d.slice(8)}`);
  const at = (t) => new Date(t).toTimeString().slice(0, 5);

  function center(smooth) {
    const el = sc.querySelector(`[data-n="${sel}"]`);
    if (el && sc.clientWidth) sc.scrollTo({ left: el.offsetLeft - sc.offsetLeft + el.offsetWidth / 2 - sc.clientWidth / 2, behavior: smooth && !RM ? 'smooth' : 'instant' });
  }
  function drawSel() {
    const goal = S.sleepGoal(app.state);
    const n = S.night(app.state, sel);
    sc.querySelectorAll('[data-n]').forEach((e) => {
      e.classList.toggle('c', e.dataset.n === sel);
      e.setAttribute('aria-current', e.dataset.n === sel);
    });
    const pl = (t) => `<span class="pl">${t}</span>`;
    if (!(n.h > 0)) {
      q('[data-night]').innerHTML = `${sel === app.day ? '¿Qué tal has dormido?' : 'Esta noche no la apuntaste.'}<small>Toca para apuntarla</small>`;
      return;
    }
    const [h, m] = split(n.h);
    const qu = S.QUALITY.find((x) => x.v === n.q);
    q('[data-night]').innerHTML = `Dormiste ${pl(`${h} H ${m}`)} y fue ${pl(word(S.nightScore(n, goal)))}${goal - n.h >= 0.5 ? `. Te faltaron ${hTxt(goal - n.h)}.` : '.'}<small>${[n.bed && n.wake ? `De ${n.bed} a ${n.wake}` : '', qu ? `${moodIc(qu.v)} ${qu.name}` : '', 'Toca para cambiarla'].filter(Boolean).join(' · ')}</small>`;
  }

  function drawWake() {
    const st = app.state;
    const p = S.tonightPlan(st, app.day);
    const since = S.sleepingSince(st);
    dm(q('[data-wt]'), p.wake);
    q('[data-wi]').value = p.wake;
    const nc = notifyCfg(st);
    q('[data-hint]').textContent = `Para dormir ${fmt(p.goal, 1)} h, a la cama a las ${p.bed}.${nc.on && nc.bed_on !== false ? ` Te aviso a las ${S.fromNightMin(S.nightMin(p.bed) - (+nc.bed_min || 60))}.` : ''}`;
    const go = q('[data-go]');
    go.classList.toggle('on', !!since);
    go.innerHTML = since ? `<span>Ya me he despertado<small>Durmiendo desde las ${at(since)}</small></span>` : '<svg viewBox="0 0 24 24" width="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg><span>Empezar a dormir</span>';
    q('[data-cancel]').hidden = !since;
    q('[data-hand]').hidden = !!since;
    q('[data-plan]').innerHTML = p.steps.map((s) => `<div class="nh-st"><em>${s.time}</em><span>${emoIc(s.icon)} ${s.text}<small>${s.why}</small></span></div>`).join('');
  }

  function drawMore() {
    const st = app.state;
    q('[data-extra]').hidden = Object.values(st.log).filter((x) => +x.sleep > 0).length < 5; // con pocas noches no dicen nada
    const fx = S.factorEffects(st, app.day);
    const parts = (f) => [Math.abs(f.dh) >= 0.25 ? `duermes ${hTxt(Math.abs(f.dh))} ${f.dh < 0 ? 'menos' : 'más'}` : '', f.dq != null && Math.abs(f.dq) >= 0.3 ? `descansas ${f.dq < 0 ? 'peor' : 'mejor'}` : ''].filter(Boolean).join(' y ');
    q('[data-fx]').innerHTML = !fx.ready
      ? `<p>Cuando apuntes una noche, marca si hubo café, móvil, alcohol… Con ${fx.need} noches empiezo a comparar. Llevas ${fx.n}.</p>`
      : fx.list.length
        ? fx.list.map((f) => `<div class="nh-st"><span>${emoIc(f.icon)} ${f.name}<small>${parts(f) ? `Esas noches ${parts(f)}` : 'Casi no te cambia nada'} (${f.n} noches)</small></span></div>`).join('')
        : '<p>Aún faltan noches para comparar.</p>';
    const ins = sleepInsights(st, app.day);
    q('[data-ins]').innerHTML = ins.ready && ins.lines.length ? ins.lines.map((l) => `<div class="nh-st"><span>${emoIc(l.icon)} ${esc(l.text)}</span></div>`).join('') : `<p>Apunta tus noches y te diré cómo cambian tus días cuando duermes más. Llevas ${ins.n}.</p>`;
  }

  function render() {
    const s = S.sleepStats(app.state, app.day);
    if (today !== app.day || sel > app.day || sel < s.nights[0].date) sel = today = app.day; // día nuevo: otra vez «Anoche»
    const now = JSON.stringify(s.nights.map((n) => [n.date, n.h, n.q])) + s.goal;
    if (now !== sig) {
      sig = now;
      sc.innerHTML = s.nights.map((n) => `<button class="nh-n" data-n="${n.date}"><span ${n.h > 0 ? 'data-dm' : 'class="no" aria-label="Sin apuntar"'}>${n.h > 0 ? '' : dib('moon')}</span><small>${label(n.date)}</small><small class="k" aria-hidden="true">${label(n.date)}</small></button>`).join('');
      s.nights.forEach((n, i) => n.h > 0 && dm(sc.children[i].querySelector('[data-dm]'), S.nightScore(n, s.goal)));
      center();
    }
    drawSel();
    q('[data-two]').hidden = !s.n7;
    q('[data-two]').innerHTML = s.n7 ? `<div>Media esta semana<b>${hTxt(s.avg7)}</b></div><div>${s.debt > 0.2 ? `Te faltan esta semana<b>${hTxt(s.debt)}</b>` : 'Sueño esta semana<b>Al día</b>'}</div>` : '';
    drawWake();
    drawMore();
  }

  let raf = 0;
  sc.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = sc.getBoundingClientRect();
        const m = r.left + r.width / 2;
        let best = null;
        let bd = 1e9;
        for (const e of sc.children) {
          const b = e.getBoundingClientRect();
          const d = Math.abs(b.left + b.width / 2 - m);
          if (d < bd) {
            bd = d;
            best = e;
          }
        }
        if (best && r.width && best.dataset.n !== sel) {
          sel = best.dataset.n;
          buzz(4);
          drawSel();
        }
      });
    },
    { passive: true },
  );

  const setWake = (v) => /^\d{2}:\d{2}$/.test(v) && app.act((st) => void (st.settings.sleepWake = v), { silent: true, undoable: false });

  function options() {
    let g = S.sleepGoal(app.state);
    openSheet({
      title: 'Tu sueño',
      submitLabel: 'Guardar',
      body: `<h5 style="text-align:center">¿Cuántas horas quieres dormir?</h5><div class="nh-goal"><button type="button" data-g="-0.5" aria-label="Media hora menos">−</button><b data-gv></b><button type="button" data-g="0.5" aria-label="Media hora más">+</button></div>
        <p class="dh-note">Cuento 15 minutos para quedarte dormido.</p>
        <h5>Consejos para dormir mejor</h5><div class="sl-tips">${S.SLEEP_TIPS.map((t) => `<details class="sl-tip"><summary><span>${emoIc(t.icon)}</span>${t.title}</summary><p>${t.text}</p><small>Fuente: ${t.src}</small></details>`).join('')}</div>
        <p class="dh-note">Esto no sustituye al médico. Si roncas mucho, te despiertas ahogándote o estás cansado aunque duermas bien, consúltalo.</p>`,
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
    if (d.n) return d.n === sel ? base.openNight(sel) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    if (d.night !== undefined) return base.openNight(sel);
    if (d.breathe !== undefined) return openBreathe(app);
    if (d.opt !== undefined) return options();
    if (d.hand !== undefined) return base.openNight(app.day);
    if (d.w) {
      const [h, m] = S.tonightPlan(app.state, app.day).wake.split(':').map(Number);
      const x = (h * 60 + m + +d.w + 1440) % 1440;
      return setWake(`${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`);
    }
    if (d.cancel !== undefined) return app.act((st) => void (st.settings.sleepStart = null), { silent: true, undoable: false });
    if (d.go !== undefined) {
      if (!healthOk(app.state)) return askHealth(app, () => render());
      const since = S.sleepingSince(app.state);
      if (!since) {
        app.act((st) => void (st.settings.sleepStart = Date.now()), { silent: true, undoable: false });
        return toast('Buenas noches. Al despertar, toca el botón y te relleno las horas.');
      }
      if (!S.sleptTimes(app.state, app.day)) return toast('Te acabas de acostar. Si no estabas durmiendo, toca el botón de abajo.');
      sel = app.day;
      base.openNight(app.day);
    }
  });
  q('[data-wi]').addEventListener('change', (e) => setWake(e.target.value));

  return {
    render,
    show() {
      sel = app.day;
      render();
      center();
      drawSel();
    },
  };
}

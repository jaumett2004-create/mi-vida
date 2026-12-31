// Bienvenida (solo la primera vez): el orbe delante, una cosa que mejorar, de 1 a 3 hábitos
// y el primero ya marcado, para que la nota no empiece en cero.
import { uid } from '../state/store.js';
import * as G from '../state/game.js';
import { noteOfDay } from '../state/dayscore.js';
import { habitLook, haloPair } from '../state/habitlook.js';
import { AREAS, MAX_FIRST, applyStart, canBeDone, isFresh } from '../state/start.js';
import { TEMPLATES, addCourse } from '../state/courses.js';
import { today } from '../state/dates.js';
import { maybeTour } from './tour.js';
import { showOverlay, hideOverlay, esc, toast } from './dom.js';
import { HEALTH_TEXT } from './health.js';
import { habitArt } from './habitrow.js';
import { sfx } from './fx.js';
import { ic } from './icons.js';
import { buzz, RM } from './motion.js';
import { mountOrb, orbTone } from './halo/orb.js';
import { dm } from './halo/dots.js';

const TPL_IC = { clase: 'school', oposicion: 'temple', selectividad: 'cap', carrera: 'book', idioma: 'speak', carnet: 'car', atpl: 'plane' };

export function showOnboarding(app) {
  // quien ya tiene cosas apuntadas no pasa por aquí: no se le cambia nada
  if (!isFresh(app.state)) {
    app.act((s) => void (s.settings.onboarded = true), { undoable: false, silent: true });
    return;
  }
  let step = 'area';
  let area = null;
  let sleepOk = false;
  const picked = new Set();
  const own = [];
  const A = () => AREAS.find((a) => a.key === area);
  const order = () => ['area', area === 'sueno' && 'salud', area === 'estudio' && 'curso', 'habitos', 'hoy'].filter(Boolean);
  let tpl = '';

  const o = showOverlay('<div class="ob ob2"><div class="ob-in"><div class="nk-orb ob-orb2" aria-hidden="true"><span class="hx-dm"></span></div><div class="ob-card"></div></div></div>', null, 'onboarding');
  const card = o.querySelector('.ob-card');
  const orbEl = o.querySelector('.ob-orb2');
  const live = mountOrb(orbEl, { poke: () => buzz(8) });
  if (orbEl.querySelector('canvas')) orbEl.classList.add('gl');
  const paintOrb = (n) => {
    orbTone(n ?? 86).forEach((c, i) => orbEl.style.setProperty(`--o${i + 1}`, c));
    const dl = step === 'hoy' ? app.state.challenges.filter((c) => G.isDone(app.state, c, app.day)) : [];
    live.set({ score: n ?? 86, colors: orbTone(n ?? 86), sparks: dl.map((c) => habitLook(c).color) });
    const num = orbEl.querySelector('.hx-dm');
    num.hidden = n === undefined;
    if (n !== undefined) dm(num, n);
  };

  const dots = () => { const l = order(); return `<div class="ob-dots" aria-hidden="true">${l.map((k) => `<i class="${k === step ? 'on' : ''}"></i>`).join('')}</div>`; };
  const foot = (label, off = false, back = true) => `${dots()}<div class="ob-actions">${back ? '<button class="btn" data-back>Atrás</button>' : ''}<button class="btn primary big" data-next${off ? ' disabled' : ''}>${label}</button></div>`;

  function paint(slide = 0) {
    o.querySelector('.ob2').dataset.step = step;
    if (step === 'area')
      card.innerHTML = `${app._mail === 'signup' ? `<p class="ob-ok">${ic('check')}<span><b>Correo confirmado.</b> Si tienes Konsta en la pantalla de inicio, ábrela y entra ahí.</span></p>` : ''}<h2>¿Qué quieres mejorar primero?</h2><p>Elige una. El resto te espera, sin prisa.</p>
        <div class="ob-pick">${AREAS.map((a) => `<button data-area="${a.key}"><i>${ic(a.icon)}</i><b>${a.name}</b></button>`).join('')}</div>
        <button class="link" data-skip>Prefiero mirar primero</button>`;
    else if (step === 'salud')
      card.innerHTML = `<h2>Tus noches son datos de salud</h2><p>¿Quieres apuntar aquí tu sueño, ánimo, agua y peso? ${HEALTH_TEXT}</p>
        <p class="note">Konsta no es una app médica. <a href="./privacidad.html" target="_blank" rel="noopener">Privacidad</a></p>
        ${dots()}<div class="ob-actions col"><button class="btn primary big" data-sleep="1">Sí, quiero apuntarlo</button><button class="btn" data-sleep="0">No, solo los hábitos</button></div><button class="link" data-back>Atrás</button>`;
    else if (step === 'curso')
      card.innerHTML = `<h2>¿Qué estudias?</h2><p>Te preparo las asignaturas. Puedes dejarlo para luego.</p>
        <div class="ob-tpls">${TEMPLATES.map((t) => `<button data-tpl="${t.key}" class="${t.key === tpl ? 'on' : ''}" aria-pressed="${t.key === tpl}"><span>${ic(TPL_IC[t.key]) || t.icon}</span>${t.name}</button>`).join('')}</div>${foot(tpl ? 'Seguir' : 'Luego lo pongo')}`;
    else if (step === 'habitos') {
      const all = [...A().habits, ...own];
      card.innerHTML = `<h2>Elige de 1 a 3 hábitos</h2><p>Pequeños y fáciles. Ya habrá tiempo de más.</p>
        <div class="ob-hab">${all.map((t) => `<button data-hab="${esc(t)}" class="${picked.has(t) ? 'on' : ''}" aria-pressed="${picked.has(t)}"><i>${picked.has(t) ? ic('check') : ''}</i>${esc(t)}</button>`).join('')}</div>
        <form class="ob-own"><input maxlength="60" placeholder="O escribe el tuyo" aria-label="Tu propio hábito" enterkeyhint="done" /><button aria-label="Añadir">＋</button></form>
        ${foot('Seguir', !picked.size)}`;
    } else {
      const st = app.state;
      const done = st.challenges.some((c) => G.isDone(st, c, app.day));
      const hour = new Date().getHours();
      const now = st.challenges.filter((c) => canBeDone(c.title, hour) || G.isDone(st, c, app.day)); // no se pregunta por lo que aún no toca
      const later = st.challenges.filter((c) => !now.includes(c));
      const names = later.map((c) => `«${esc(c.title)}»`).join(' y ');
      const h = done ? ['Así de fácil', 'El orbe es tu día: crece con lo que haces.'] : now.length ? ['¿Has hecho ya alguno hoy?', 'Tócalo y mira el orbe. Si no, también vale: hoy empiezas.'] : ['Todo listo', 'El orbe es tu día: crece con lo que haces.'];
      card.innerHTML = `<h2>${h[0]}</h2><p>${h[1]}</p>${later.length ? `<p class="note">${names}: márcalo${later.length > 1 ? 's' : ''} esta noche, cuando toque.</p>` : ''}
        <div class="ob-hab go">${now.map((c) => { const [a, b] = haloPair(habitLook(c).color); const d = G.isDone(st, c, app.day); return `<button data-do="${c.id}" class="${d ? 'on' : ''}" aria-pressed="${d}" style="--c1:${a};--c2:${b}"><i>${d ? ic('check') : habitArt(c)}</i>${esc(c.title)}</button>`; }).join('')}</div>
        ${foot('Entrar en Konsta', false, false)}`;
    }
    paintOrb(step === 'hoy' ? noteOfDay(app.state, app.day).score : undefined);
    if (slide && !RM) card.animate([{ translate: `${slide * 60}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (slide) o.scrollTo?.({ top: 0 });
  }

  /** Se guarda antes del último paso: si se cierra la app ahí, no hay que repetir nada. */
  function commit() {
    app.act((s) => {
      s.settings.sleepAsked = app.day; // la primera noche no se pregunta: aún no tenías la app
      if (area === 'sueno') {
        s.settings.health = sleepOk;
        s.settings.healthAt = today();
      }
      if (area === 'estudio' && tpl && !s.atpl.courses.length) addCourse(s, uid, { template: tpl });
      s.settings.guided = 1; // ha pasado por la bienvenida guiada (welcome.js)
      applyStart(s, { area, habits: [...picked], sleepOk }, uid);
    }, { undoable: false, silent: true });
  }
  const to = (d) => {
    const l = order();
    const n = l[l.indexOf(step) + d];
    if (n === 'hoy') commit();
    step = n;
    paint(d);
  };
  const close = () => {
    hideOverlay();
    app.setTab('hoy');
    sfx.achievement();
    setTimeout(() => maybeTour(app, 'hoy'), 900);
  };

  o.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || !o.querySelector('.ob2')) return;
    buzz(6);
    const d = b.dataset;
    if (d.area) {
      if (area !== d.area) picked.clear();
      area = d.area;
      sfx.tap();
      to(1);
    } else if (d.sleep !== undefined) {
      sleepOk = d.sleep === '1';
      to(1);
    } else if (d.tpl) {
      tpl = tpl === d.tpl ? '' : d.tpl;
      sfx.tap();
      paint();
    } else if (d.hab !== undefined) {
      if (picked.has(d.hab)) picked.delete(d.hab);
      else if (picked.size >= MAX_FIRST) return toast('Con 3 basta para empezar. Luego puedes añadir más.');
      else picked.add(d.hab);
      sfx.tap();
      paint();
    } else if (d.do) {
      app.act((s) => void G.toggleChallenge(s, d.do, app.day), { undoable: false, silent: true });
      if (app.state.challenges.some((c) => c.id === d.do && G.isDone(app.state, c, app.day))) {
        sfx.complete();
        buzz([10, 30, 14]);
      }
      paint();
    } else if (d.skip !== undefined) {
      commit();
      close();
    } else if (d.back !== undefined) to(-1);
    else if (d.next !== undefined) step === 'hoy' ? close() : to(1);
  };
  o.onsubmit = (e) => {
    if (!e.target.matches('.ob-own')) return;
    e.preventDefault();
    const t = e.target.querySelector('input').value.trim();
    if (!t) return;
    if (picked.size >= MAX_FIRST) return toast('Con 3 basta para empezar. Quita uno para poner este.');
    if (![...A().habits, ...own].includes(t)) own.push(t);
    picked.add(t);
    paint();
  };
  paint();
}

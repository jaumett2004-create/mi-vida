// «Hoy» de Halo: la esfera con la nota, la semana en círculos, los hábitos que se llenan de color
// y las baldosas de tu día. Marcar usa las mismas funciones de siempre (toggleHabit, bumpHabit…).
import * as G from '../../state/game.js';
import { habitLook, haloPair } from '../../state/habitlook.js';
import { habitStats } from '../../state/habits.js';
import { noteOfDay, activeParts, wholePoints } from '../../state/dayscore.js';
import { itemsInRange } from '../../state/agenda.js';
import { addDays, weekStart } from '../../state/dates.js';
import { canMarkOn } from '../../state/habitplus.js';
import { budgetSummary } from '../../state/money.js';
import { nextExam } from '../../state/atpl.js';
import { uses } from '../../state/store.js';
import { toggleHabit, bumpHabit, openHabitCard, habitState, habitArt } from '../habitrow.js';
import { openPastDay, yesterdayInfo } from '../pastday.js';
import { esc, fmt, toast, sheetOpen } from '../dom.js';
import { ic } from '../icons.js';
import { evName } from '../evart.js';
import { buzz, RM } from '../motion.js';
import { orbSfx, haptic } from '../fx.js';
import { dm } from './dots.js';
import { mountOrb, orbTone } from './orb.js';
import { openScoreSheet } from './scoresheet.js';
import { openParts, partsOff } from './parts.js';
import { morningNight, saveNight } from '../sleepview.js';

const NOTE = [
  { key: 'habitos', name: 'Hábitos', verb: 'marcar hábitos' },
  { key: 'sueno', name: 'Sueño', verb: 'dormir bien' },
  { key: 'foco', name: 'Estudio', verb: 'estudiar' },
  { key: 'entreno', name: 'Entreno', verb: 'entrenar' },
];
const DL = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const FULL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const dowOf = (k) => (new Date(k + 'T12:00').getDay() + 6) % 7;
const hm = (h) => {
  const m = Math.round((+h || 0) * 60);
  return [Math.floor(m / 60), String(m % 60).padStart(2, '0')];
};
const toMin = (t) => (t ? +t.slice(0, 2) * 60 + +t.slice(3, 5) : null);

/** Fracción de hábitos diarios hechos un día (0 a 1), o null si ese día no había hábitos. */
function dayFrac(st, d) {
  const dl = G.dailiesOn(st, d);
  if (!dl.length) return null;
  return dl.filter((c) => G.isDone(st, c, d)).length / dl.length;
}

export function mountHoyH(app) {
  const view = document.getElementById('view-hoy');
  const root = document.createElement('div');
  root.id = 'hoyh';
  view.prepend(root);
  root.innerHTML = `
    <div class="hx-top"><b data-date></b>
      <button class="hx-cb hx-set" data-tab="ajustes">${ic('gear')}Ajustes</button>
      <button class="hx-cb" data-plus aria-label="Apuntar algo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 6v12M6 12h12"/></svg></button>
      <button class="hx-cb" data-tab="perfil" data-av aria-label="Tu perfil"></button></div>
    <div class="hx-wk" data-wk></div>
    <div class="hx-orbw"><button class="hx-orb" data-orb aria-label="Nota de hoy"><i></i><span class="hx-dm" data-score></span></button></div>
    <div class="hx-nt">
      <p class="hx-nq" data-nq></p><p class="hx-nf" data-nf hidden></p>
      <button class="hx-nb" data-why data-nb></button>
      <button class="hx-why" data-why>Cómo sale tu nota <span aria-hidden="true">›</span></button></div>
    <p class="hx-say" data-say></p>
    <div data-noche></div>
    <div class="hx-sec"><span>Hábitos</span><button class="hx-more" data-tab="habitos" data-hc></button></div>
    <button class="hx-dl" data-hechos hidden></button>
    <div class="hx-hab hx-hd2" data-hab2 hidden></div>
    <div class="hx-hab" data-hab></div>
    <div data-ayer></div>
    <div class="hx-sec"><span>Tu día</span></div>
    <div class="hx-grid" data-tiles></div>`;
  const q = (s) => root.querySelector(s);

  // el orbe vivo: se toca por gusto (suena, tiembla y, si lo mantienes, se carga y estalla)
  let hum = null;
  let humT = 0;
  const quiet = () => {
    clearTimeout(humT);
    hum?.();
    hum = null;
  };
  const live = mountOrb(root.querySelector('[data-orb]'), {
    poke() {
      quiet();
      orbSfx.poke();
      buzz(8);
      if (!RM) humT = setTimeout(() => (hum = orbSfx.hold()), 260);
    },
    drag: quiet,
    release(power, cancelled, tap) {
      quiet();
      if (cancelled) return;
      if (tap && !power) setTimeout(() => app.tab === 'hoy' && !sheetOpen() && openScoreSheet(app, live), RM ? 0 : 280); // que se vea el rebote
      if (power) orbSfx.burst(power);
      haptic(power ? [18, 30, 30] : 8);
    },
  });

  // Los hábitos hechos se juntan en una línea. El recién marcado se queda un momento donde está
  // (para ver cómo se llena) y, mientras sigas tocando, no se mueve nada: así no te equivocas de botón.
  const recent = new Set();
  let tidy = 0;
  let openDone = false;
  const later = (id) => {
    recent.add(id);
    clearTimeout(tidy);
    tidy = setTimeout(() => {
      recent.clear();
      if (app.tab === 'hoy') drawHab(true);
    }, 1600);
  };

  // ---- toques ----
  let press = null;
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.hx-hb');
    if (!b) return;
    clearTimeout(press);
    press = setTimeout(() => {
      press = 'long';
      buzz(12);
      openHabitCard(app, b.dataset.id);
    }, 550);
  });
  const cancel = () => press !== 'long' && clearTimeout(press);
  root.addEventListener('pointerup', cancel);
  root.addEventListener('pointercancel', cancel);
  root.addEventListener('contextmenu', (e) => e.target.closest('.hx-hb') && e.preventDefault());
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.ficha) return buzz(6), openHabitCard(app, t.dataset.ficha);
    if (t.dataset.parts !== undefined) return buzz(5), openParts(app);
    if (t.classList.contains('hx-hb')) {
      if (press === 'long') return void (press = null);
      clearTimeout(press);
      const ch = app.state.challenges.find((c) => c.id === t.dataset.id);
      if (!ch) return;
      const h = habitState(app, ch);
      if (t.closest('[data-hab]')) later(ch.id);
      buzz(h.done ? 6 : [6, 30, 10]);
      if (h.kind === 'count') bumpHabit(app, ch.id, t);
      else toggleHabit(app, ch.id, t);
      return;
    }
    if (t.dataset.hechos !== undefined) {
      openDone = !openDone;
      buzz(5);
      return drawHab();
    }
    if (t.dataset.tab) {
      buzz(5);
      return app.setTab(t.dataset.tab);
    }
    if (t.dataset.dormi) {
      buzz();
      const [bed, wake] = t.dataset.dormi.split(' ');
      if (saveNight(app, bed, wake) === false) app.views.sueno.openNight(app.day);
      return;
    }
    if (t.dataset.otra !== undefined) return app.views.sueno.openNight(app.day);
    if (t.dataset.plus !== undefined) return app.views.hoy.entry();
    if (t.dataset.orb !== undefined) return t.classList.contains('gl') ? undefined : openScoreSheet(app, live); // sin orbe vivo, el toque normal
    if (t.dataset.why !== undefined) return openScoreSheet(app, live);
    if (t.dataset.d) {
      const d = t.dataset.d;
      if (d === app.day) return;
      if (d > app.day) return toast('Este día aún no ha llegado');
      if (canMarkOn(app.state, d, app.day)) return openPastDay(app, d);
      return toast('Ese día ya queda lejos para cambiarlo.');
    }
    if (t.dataset.ayer !== undefined) return openPastDay(app);
  });

  /** Pinta los hábitos: los hechos, en una línea que se abre al tocarla (arriba, para que siempre se vea), y debajo los que faltan. */
  function drawHab(move) {
    const st = app.state;
    const day = app.day;
    const dl = G.dailiesOn(st, day);
    const idx = G.doneIndex(st);
    const pill = (ch) => {
      const h = habitState(app, ch, idx);
      const [c1, c2] = haloPair(habitLook(ch).color);
      const s = habitStats(st, ch, day);
      const sub = h.kind === 'count' ? `${fmt(h.p.done)} de ${fmt(h.p.goal)} ${esc(ch.goal?.unit || '')}` : h.kind === 'multi' ? `${h.p.done} de ${h.p.goal}` : s?.streak ? `${s.streak} ${s.streak === 1 ? 'día' : 'días'}` : h.done ? 'Hecho' : '';
      return `<div class="hx-hw" data-k="${ch.id}"><button class="hx-hb${h.done ? ' d' : ''}" data-id="${ch.id}" aria-pressed="${!!h.done}" aria-label="${esc(ch.title)}: ${h.done ? 'hecho. Toca para desmarcar' : h.kind === 'count' ? 'toca para sumar' : 'toca para marcar'}" style="--c1:${c1};--c2:${c2};--f:${h.frac}"><i aria-hidden="true">${habitArt(ch)}</i><span><b${ch.title.length > 24 ? ' class="l"' : ''}>${esc(ch.title)}</b>${sub ? `<small>${sub}</small>` : ''}</span></button><button class="hx-inf" data-ficha="${ch.id}" aria-label="Ver cómo vas con ${esc(ch.title)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="18.5" r="1.7"/></svg></button></div>`;
    };
    const isD = (c) => !!habitState(app, c, idx).done;
    const doneL = dl.filter((c) => isD(c) && !recent.has(c.id));
    const todo = dl.filter((c) => !doneL.includes(c));
    const box = q('[data-hab]');
    const before = new Map([...box.children].map((el) => [el.dataset.k, el.getBoundingClientRect()]));
    box.innerHTML = dl.length ? todo.map(pill).join('') : `<p style="grid-column:1/-1;color:var(--mut);margin:0 4px">Elige algo pequeño y empieza hoy.</p><button class="hx-dl" data-tab="habitos"><b>Crear mi primer hábito</b></button>`;
    box.hidden = !!dl.length && !todo.length;
    const L = q('[data-hechos]');
    L.hidden = !doneL.length;
    if (!doneL.length) openDone = false;
    L.setAttribute('aria-expanded', openDone);
    L.innerHTML = `<span class="hx-ics" aria-hidden="true">${doneL.slice(0, 5).map((c) => `<i style="--c1:${haloPair(habitLook(c).color)[0]};--c2:${haloPair(habitLook(c).color)[1]}">${habitArt(c)}</i>`).join('')}</span><b>${todo.length ? `${doneL.length} ${doneL.length === 1 ? 'hecho' : 'hechos'}` : '¡Todo hecho!'}</b><em>${openDone ? 'Ocultar' : 'Ver'}</em>`;
    const B2 = q('[data-hab2]');
    B2.hidden = !openDone;
    B2.innerHTML = openDone ? doneL.map(pill).join('') : '';
    if (!move || RM) return;
    // los que quedan se deslizan a su sitio nuevo
    for (const el of box.children) {
      const o = before.get(el.dataset.k);
      if (!o) continue;
      const n = el.getBoundingClientRect();
      if (o.left !== n.left || o.top !== n.top) el.animate([{ transform: `translate(${o.left - n.left}px, ${o.top - n.top}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.22,1.18,.36,1)' });
    }
    if (doneL.length) L.animate([{ transform: 'scale(.96)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' });
  }

  /** Debajo del orbe: qué nota es y de dónde sale, con una barrita por cada parte que cuenta. */
  function drawNote(st, nd) {
    const on = NOTE.filter((n) => activeParts(st).some((p) => p.key === n.key) && nd.parts[n.key].max > 0);
    const { pts, max } = wholePoints(nd, on.map((n) => n.key));
    q('[data-nq]').innerHTML = `Tu nota: ${nd.score} <small>de 100</small>`;
    // la frase, solo hasta que abre «Cómo sale tu nota», y como mucho los 3 primeros días
    const f = q('[data-nf]');
    const V = on.map((n) => n.verb);
    f.hidden = !!st.settings.noteSeen || addDays(st.createdAt, 3) <= app.day;
    f.textContent = `Tu nota sube al ${V.length > 1 ? `${V.slice(0, -1).join(', ')} y ${V.at(-1)}` : V[0]}.`;
    const b = q('[data-nb]');
    const sig = on.map((n) => n.key).join();
    if (b.dataset.sig !== sig) {
      // solo se rehace si cambian las partes: así, al marcar algo, la barra crece en vez de saltar
      b.dataset.sig = sig;
      b.style.setProperty('--n', on.length);
      b.innerHTML = on.map((n) => `<span class="${n.key}"><b>${n.name}</b><i></i><em></em></span>`).join('');
    }
    on.forEach((n, i) => {
      const el = b.children[i];
      el.style.setProperty('--fr', nd.parts[n.key].frac);
      el.querySelector('em').innerHTML = `<u>${pts[n.key]}</u> de ${max[n.key]}`;
    });
    b.setAttribute('aria-label', `De dónde sale: ${on.map((n) => `${n.name.toLowerCase()}, ${pts[n.key]} de ${max[n.key]}`).join('; ')}`);
  }

  function render() {
    const st = app.state;
    const day = app.day;
    const di = dowOf(day);
    q('[data-date]').textContent = `${FULL[di]} ${+day.slice(8)}`;
    q('[data-av]').textContent = ((st.settings.name || '').trim()[0] || 'T').toUpperCase();

    // semana
    const ws = weekStart(day);
    q('[data-wk]').innerHTML = DL.map((l, i) => {
      const d = addDays(ws, i);
      const p = d > day ? null : dayFrac(st, d);
      const f = p || 0;
      const k = f >= 0.8 ? 'lime' : f >= 0.6 ? 'cyan' : 'fire';
      return `<button class="hx-lq ${k}${d === day ? ' t' : ''}${f ? '' : ' z'}" data-d="${d}" aria-label="${FULL[i]} ${+d.slice(8)}${p === null ? '' : `: ${Math.round(f * 100)} % de hábitos`}"${d === day ? ' aria-current="date"' : ''}><b><em style="--o:${f ? 0.35 + f * 0.65 : 0};--z:${f ? 0.9 + f * 0.1 : 0.8}"></em><span>${l}</span></b></button>`;
    }).join('');

    // nota y frase
    const nd = noteOfDay(st, day);
    dm(q('[data-score]'), nd.score);
    const [o1, o2, o3] = orbTone(nd.score);
    const orb = q('[data-orb]');
    orb.style.setProperty('--o1', o1);
    orb.style.setProperty('--o2', o2);
    orb.style.setProperty('--o3', o3);
    orb.setAttribute('aria-label', `Orbe. Tu nota de hoy: ${nd.score} de 100. Toca para ver cómo sale`);
    drawNote(st, nd);
    const dl = G.dailiesOn(st, day);
    live.set({ score: nd.score, colors: [o1, o2, o3], sparks: dl.filter((c) => G.isDone(st, c, day)).map((c) => habitLook(c).color) });
    const done = dl.filter((c) => G.isDone(st, c, day)).length;
    const left = dl.length - done;
    const pl = (t) => `<span class="hx-pl">${esc(t)}</span>`;
    let say = !dl.length ? 'Hoy' : left ? (left === 1 ? 'Te queda un hábito' : `Te quedan ${pl(`${left} HÁBITOS`)}`) : 'Has completado tus hábitos de hoy';
    const now = new Date().getHours() * 60 + new Date().getMinutes();
    const ag = itemsInRange(st, day, day).filter((i) => i.date === day && i.source !== 'exam' && !i.done);
    const next = ag.filter((i) => !i.allDay && toMin(i.start) !== null && (toMin(i.end || i.start) > now || toMin(i.start) >= now)).sort((a, b) => a.start.localeCompare(b.start))[0];
    const live2 = next && toMin(next.start) <= now && next.end; // ya ha empezado: se dice hasta cuándo dura
    say += !next ? '.' : live2 ? `. Ahora: ${evName(next, st)}, hasta las ${pl(next.end)}.` : `. A las ${pl(next.start)} tienes ${evName(next, st)}.`;
    q('[data-say]').innerHTML = say;

    // por la mañana: la noche, a un toque
    const nn = morningNight(app);
    q('[data-noche]').innerHTML = nn ? `<div class="hx-nc"><h3>${ic('moon')}¿Cuánto dormiste?</h3><div>${nn.ready ? `<button class="hx-go" data-dormi="${nn.bed} ${nn.wake}" aria-label="Guardar: dormí de ${nn.bed} a ${nn.wake}">De ${nn.bed} a ${nn.wake}</button><button data-otra>Otra hora</button>` : '<button class="hx-go" data-otra>Apuntar la noche</button>'}</div></div>` : '';

    // hábitos
    q('[data-hc]').textContent = dl.length ? `${done} de ${dl.length} · Ver mes ›` : 'Ver hábitos ›';
    drawHab();
    const y = yesterdayInfo(app);
    q('[data-ayer]').innerHTML = y && y.n < y.total ? `<button class="hx-ayer" data-ayer><span><b>Ayer: ${y.n} de ${y.total}</b><small>${y.n >= y.total ? '¡Día completo! Toca para revisarlo' : '¿Se te olvidó apuntar algo?'}</small></span><em>Apuntar ›</em></button>` : '';

    // baldosas
    const T = [];
    const tile = (tab, k, html, extra = '') => T.push(`<button class="hh hx-tl ${k}" data-tab="${tab}" ${extra}>${html}</button>`);
    if (uses(st, 'sueno')) {
      const sl = st.log[day]?.sleep;
      const bars = Array.from({ length: 7 }, (_, i) => +st.log[addDays(day, i - 6)]?.sleep || 0);
      const [a, b] = hm(sl);
      tile('sueno', 'ice', `<p>Sueño</p><div class="hx-bars">${bars.map((v) => `<i style="height:${Math.min(100, (v / 9) * 100)}%"></i>`).join('')}</div>${sl ? `<span class="hx-n">${a}<small>h</small> ${b}<small>min</small></span>` : '<p>Apunta tu noche</p>'}`);
    }
    if (uses(st, 'dinero')) {
      const bs = budgetSummary(st, day.slice(0, 7), day);
      tile('dinero', 'fire', `<p>Este mes</p><span class="hx-n">${Math.round(bs.total).toLocaleString('es-ES')}<small>€</small></span><p>${bs.budget ? `de ${Math.round(bs.budget).toLocaleString('es-ES')} €` : 'gastados'}</p>`, 'style="--at:50% 20%"');
    }
    if (next) tile('agenda', 'plum hx-w', `<p>${live2 ? `Ahora, hasta las ${esc(next.end)}` : `A las ${esc(next.start)}`}</p><span class="hx-n">${esc(next.title)}</span><p>${ag.length} ${ag.length === 1 ? 'plan' : 'planes'} hoy por hacer</p>`, 'style="--sh:75% 70%"');
    else tile('agenda', 'plum hx-w', `<p>Agenda</p><span class="hx-n">${ag.length ? `${ag.length} por hacer` : 'Día libre'}</span><p>Toca para ver tu día</p>`, 'style="--sh:75% 70%"');
    if (app.d.streak > 1) tile('habitos', 'mint', `<p>Racha</p><span class="hx-n">${app.d.streak}<small>${app.d.streak === 1 ? 'día' : 'días'}</small></span><p>Días seguidos</p>`, 'style="--at:50% 0%"');
    if (uses(st, 'tareas')) {
      const pend = (st.tasks || []).filter((t) => !t.done);
      tile('tareas', 'cyan', `<p>Tareas</p><span class="hx-n">${pend.length}<small>por hacer</small></span><p>${esc(pend[0]?.title || 'Nada pendiente')}</p>`, 'style="--at:30% 30%"');
    }
    if (uses(st, 'estudios')) {
      const ex = nextExam(st, day);
      tile('atpl', 'lime', ex ? `<p>Examen</p><span class="hx-n">${ex.days}<small>${ex.days === 1 ? 'día' : 'días'}</small></span><p>${esc(ex.subject.name || '')}</p>` : `<p>Estudios</p><span class="hx-n">${ic('book')}</span><p>Toca para estudiar</p>`, 'style="--at:70% 70%"');
    }
    if (uses(st, 'entreno')) {
      const ws2 = weekStart(day);
      const n = (st.workouts || []).filter((w) => w.date >= ws2 && w.date <= day).length;
      tile('entreno', 'ice', `<p>Entreno</p><span class="hx-n">${n}<small>esta semana</small></span><p>Toca para empezar</p>`, 'style="--at:30% 70%"');
    }
    if (uses(st, 'notas') && (st.notes || []).length) tile('notas', 'plum', `<p>Notas</p><span class="hx-n">${(st.notes || []).length}<small>notas</small></span><p>Ideas, listas y diario</p>`, 'style="--at:70% 30%"');
    const off = partsOff(st);
    if (off.length) T.push(`<button class="hx-add" data-parts><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg></i><span><b>Añadir más</b><small>${off.map((m) => m.name).join(', ')}</small></span></button>`);
    q('[data-tiles]').innerHTML = T.join('');
  }
  return { render, orb: live };
}

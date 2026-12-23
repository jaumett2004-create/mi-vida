// «Hábitos» de Halo: el mes por colores, la lista para marcar (con su racha y su semana en puntitos) y el año.
// Marcar, sumar, plan B, ficha y editor son los de siempre (habitrow.js y hoy.js). Clases con «bh-» para no chocar.
import * as G from '../../state/game.js';
import { habitLook, haloPair } from '../../state/habitlook.js';
import { habitDots, habitStats, monthGrid, yearGrid, yearSummary } from '../../state/habits.js';
import { canMarkOn } from '../../state/habitplus.js';
import { addDays, weekStart } from '../../state/dates.js';
import { habitState, bindHabitList, habitArt } from '../habitrow.js';
import { openPastDay, yesterdayInfo } from '../pastday.js';
import { esc, fmt } from '../dom.js';
import { buzz, RM } from '../motion.js';

const DS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const TIER = { perfect: 'lime', p80: 'lime', p50: 'cyan', low: 'fire' };
const STATE = { done: 'hecho', part: 'a medias', miss: 'sin hacer', skip: 'saltado', off: 'en pausa', frozen: 'con comodín', future: 'pendiente', na: 'sin apuntar' };
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const dt = (d) => new Date(`${d}T12:00`);
const name = (d) => `${DIAS[dt(d).getDay()]} ${dt(d).getDate()}`;
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

export function mountHabitosH(app) {
  const view = document.getElementById('view-habitos');
  const root = document.createElement('div');
  root.id = 'hbh';
  view.append(root);
  root.innerHTML = `
    <div class="ax-top"><b>Hábitos</b><button class="ax-cb" data-edit aria-label="Ordenar y editar" aria-pressed="false">${ic('<path d="M5 19l1-4L16 5l3 3L9 18z"/>')}</button><button class="ax-cb" data-new aria-label="Hábito nuevo">${ic('<path d="M12 6v12M6 12h12"/>')}</button></div>
    <div class="bh-mo"><b data-mn></b><button class="ax-cb" data-mo="-1" aria-label="Mes anterior">${ic('<path d="M15 6l-6 6 6 6"/>')}</button><button class="ax-cb" data-mo="1" aria-label="Mes siguiente">${ic('<path d="M9 6l6 6-6 6"/>')}</button></div>
    <div class="bh-f" data-f></div>
    <div class="bh-g" data-g></div>
    <p class="bh-leg" data-leg aria-live="polite"></p>
    <div class="bh-key" data-key><span class="lime"><i></i>80 % o más</span><span class="cyan"><i></i>50 % o más</span><span class="fire"><i></i>Algo</span></div>
    <button class="bh-past" data-past></button>
    <div data-list></div>
    <div class="bh-sec">Tu año</div>
    <div class="bh-kp" data-kp></div>
    <div class="bh-y" data-y role="img" aria-label="Tu año en hábitos, un cuadrito por día"></div>
    <p class="bh-leg" data-yt>Un cuadrito por día. Toca uno para verlo.</p>`;
  const q = (s) => root.querySelector(s);
  const list = q('[data-list]');
  for (const ev of ['click', 'change', 'input', 'submit']) root.addEventListener(ev, (e) => e.stopPropagation());

  let month = null; // 'aaaa-mm', o null = este mes
  let pick = null; // un solo hábito en el calendario, o null = todos
  let edit = false;
  let late = 0;
  let sunk = new Set(); // hechos que ya han bajado al final. El recién marcado espera un momento donde está
  let tidy = 0;

  const nowM = () => app.day.slice(0, 7);
  const tint = (c) => `--c1:${haloPair(c)[0]};--c2:${haloPair(c)[1]}`;

  function drawMonth(wave = false) {
    const st = app.state;
    const m = month && month < nowM() ? month : nowM();
    const [y, mm] = m.split('-').map(Number);
    const habs = st.challenges.filter((c) => c.type === 'diario' || c.type === 'semanal');
    const one = habs.find((c) => c.id === pick) || null;
    if (!one) pick = null;
    q('[data-mn]').textContent = MESES[mm - 1] + (y === +nowM().slice(0, 4) ? '' : ` ${y}`);
    q('[data-mo="1"]').disabled = m === nowM();
    q('[data-mo="-1"]').disabled = m <= st.createdAt.slice(0, 7);
    const F = q('[data-f]');
    const x = F.scrollLeft;
    F.innerHTML = `<button class="lime${one ? '' : ' on'}" data-pick="" aria-pressed="${!one}">Todos</button>${habs.map((c) => `<button class="${c === one ? 'on' : ''}" data-pick="${c.id}" aria-pressed="${c === one}" style="${tint(habitLook(c).color)}">${esc(c.title)}</button>`).join('')}`;
    F.scrollLeft = x;

    const g = monthGrid(st, m, app.day);
    const dots = one ? habitDots(st, one, g.days[0].date, g.days.at(-1).date, app.day) : null;
    const cells = g.days.map((d, i) => {
      const s = dots?.[i].st;
      const col = one ? '' : TIER[d.tier] || '';
      const fill = one ? s === 'done' || s === 'part' : !!col;
      const o = one ? (s === 'part' ? 0.5 : 1) : d.tier === 'perfect' ? 1 : 0.5 + d.frac * 0.4;
      const rest = one ? ['skip', 'off', 'frozen'].includes(s) : d.tier === 'paused' || d.tier === 'frozen';
      const what = one ? STATE[s] : d.tier === 'paused' ? 'en pausa' : d.tier === 'frozen' ? 'salvado con un comodín' : d.date > app.day ? 'aún no ha llegado' : d.total ? `${d.n} de ${pl(d.total, 'hábito', 'hábitos')}` : 'nada apuntado';
      const cls = [fill && `f ${col}`, rest && 'z', d.date === app.day && 't', d.date > app.day && 'fu'].filter(Boolean).join(' ');
      return `<button class="${cls}" data-day="${d.date}" data-tip="${name(d.date)}: ${what}" aria-label="${name(d.date)}: ${what}${canMarkOn(st, d.date, app.day) ? '. Toca para apuntar' : ''}" style="--o:${o.toFixed(2)}${one ? `;${tint(habitLook(one).color)}` : ''}">${d.day}</button>`;
    });
    q('[data-g]').innerHTML = DS.map((d) => `<span>${d}</span>`).join('') + '<i></i>'.repeat(g.lead) + cells.join('');
    if (one) {
      const n = dots.filter((d) => d.st === 'done').length;
      q('[data-leg]').textContent = `${pl(n, 'día', 'días')} este mes`.replace('este mes', m === nowM() ? 'este mes' : 'en el mes');
    } else {
      const good = g.count.perfect + g.count.p80;
      q('[data-leg]').textContent = g.counted ? `${pl(good, 'día', 'días')} con el 80 % o más · media del ${Math.round(g.avg * 100)} %` : 'Marca hoy tus hábitos y aquí se irá pintando el mes.';
    }
    q('[data-key]').hidden = !!one || !g.days.some((d) => TIER[d.tier]);
    if (wave && !RM) q('[data-g]').querySelectorAll('button').forEach((b, i) => b.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: getComputedStyle(b).opacity }], { duration: 480, delay: (((i + g.lead) % 7) + Math.floor((i + g.lead) / 7)) * 26, easing: 'cubic-bezier(.22,1.18,.36,1)', fill: 'backwards' }));
  }

  function row(ch, idx) {
    const st = app.state;
    const h = habitState(app, ch, idx);
    const look = habitLook(ch);
    const icon = habitArt(ch);
    const style = `style="${tint(look.color)};--f:${h.frac || 0}"`;
    if (edit) return `<div class="bh-r" data-hid="${ch.id}" ${style}><span class="bh-i" aria-hidden="true"><em>${icon}</em></span><span class="bh-n"><b>${esc(ch.title)}</b></span><span class="bh-t"><button data-up aria-label="Subir ${esc(ch.title)}">↑</button><button data-down aria-label="Bajar ${esc(ch.title)}">↓</button><button data-ed aria-label="Editar ${esc(ch.title)}">${ic('<path d="M5 19l1-4L16 5l3 3L9 18z"/>')}</button></span></div>`;
    if (h.kind === 'dejar')
      return `<div class="bh-r" data-hid="${ch.id}" ${style}><span class="bh-i" data-hopen aria-hidden="true"><em>${icon}</em></span><button class="bh-n" data-hopen><b>${esc(ch.title)}</b><small>${h.next ? `Próxima meta: ${pl(h.next, 'día', 'días')}` : '¡Más de un año!'}</small></button><span class="bh-s" data-hopen><b>${h.n}</b><small>${h.n === 1 ? 'día sin' : 'días sin'}</small></span></div>`;
    const ws = weekStart(app.day);
    const s = ch.type === 'epico' ? null : habitStats(st, ch, app.day);
    const wk = s ? habitDots(st, ch, ws, addDays(ws, 6), app.day) : [];
    let sub;
    if (h.skip) sub = 'Saltado hoy, no cuenta';
    else if (h.kind === 'count') sub = `${fmt(h.p.done)} de ${fmt(h.p.goal)} ${esc(ch.goal?.unit || '')}`;
    else if (h.kind === 'multi') sub = `${h.p.done} de ${h.p.goal} esta semana`;
    else if (h.mini) sub = 'Plan B hecho';
    else if (h.warn) sub = 'Ayer no: que no sean dos';
    else if (ch.type === 'epico') sub = h.done ? 'Conseguido' : 'Toca cuando lo consigas';
    else {
      const mo = habitDots(st, ch, `${nowM()}-01`, app.day, app.day).filter((d) => ['done', 'miss', 'part'].includes(d.st) || d.date === app.day);
      sub = ch.type === 'semanal' ? (h.done ? 'Hecho esta semana' : 'Una vez por semana') : `${mo.filter((d) => d.st === 'done').length} de ${pl(mo.length, 'día', 'días')} este mes`;
    }
    const act = h.kind === 'count' ? `Sumar ${fmt(G.stepOf(ch))} a ${esc(ch.title)}. Mantén pulsado para poner la cantidad` : `${h.done ? 'Desmarcar' : 'Marcar'} ${esc(ch.title)}`;
    return `<div class="bh-r${h.done ? ` d${sunk.has(ch.id) ? '' : ' now'}` : ''}${h.skip ? ' sk' : ''}" data-hid="${ch.id}" ${style}>
      <button class="bh-i" data-hcheck${h.kind === 'count' ? ' data-hcount' : ''} aria-pressed="${!!h.done}" aria-label="${act}"><em aria-hidden="true">${h.done ? ic('<path d="M5.5 12.5l4.2 4.2L18.5 8"/>') : icon}</em></button>
      <button class="bh-n" data-hopen aria-label="Ver ${esc(ch.title)}"><b>${esc(ch.title)}</b><small class="${h.warn && sub.startsWith('Ayer') ? 'w' : ''}">${sub}</small>${wk.length ? `<span class="bh-w" aria-hidden="true">${wk.map((d) => `<i class="${d.st}${d.date === app.day ? ' t' : ''}"></i>`).join('')}</span>` : ''}</button>
      ${s ? `<span class="bh-s${s.streak ? '' : ' z'}" data-hopen><b>${s.streak}</b><small>${ch.type === 'semanal' ? (s.streak === 1 ? 'semana' : 'semanas') : s.streak === 1 ? 'seguido' : 'seguidos'}</small></span>` : ''}
      ${h.warn && ch.mini ? `<button class="bh-b" data-hmini>Plan B: ${esc(ch.mini)}</button>` : ''}</div>`;
  }

  const isLow = (c, idx) => c.type !== 'dejar' && !!habitState(app, c, idx).done;

  /** Baja los hechos y sube los que faltan, deslizándose a su sitio. */
  function settle(move) {
    clearTimeout(tidy);
    const idx = G.doneIndex(app.state);
    sunk = new Set(app.state.challenges.filter((c) => isLow(c, idx)).map((c) => c.id));
    if (!move) return;
    const at = new Map([...list.querySelectorAll('[data-hid]')].map((el) => [el.dataset.hid, el.getBoundingClientRect().top]));
    drawList();
    if (RM) return;
    for (const el of list.querySelectorAll('[data-hid]')) {
      const dy = at.get(el.dataset.hid) - el.getBoundingClientRect().top;
      if (dy) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.22,1.18,.36,1)' });
    }
  }

  function drawList() {
    const st = app.state;
    const idx = G.doneIndex(st);
    clearTimeout(tidy);
    if (st.challenges.some((c) => isLow(c, idx) !== sunk.has(c.id))) tidy = setTimeout(() => app.tab === 'habitos' && !edit && settle(true), 1600);
    list.classList.toggle('editing', edit);
    q('[data-edit]').classList.toggle('on', edit);
    q('[data-edit]').setAttribute('aria-pressed', edit);
    list.innerHTML =
      G.TYPES.map((t) => {
        const l = st.challenges.filter((c) => c.type === t.key);
        if (!l.length) return '';
        const n = l.filter((c) => G.isDone(st, c, app.day)).length;
        return `<div class="bh-sec">${t.name}<span>${t.key === 'dejar' ? '' : `${n} de ${l.length}`}</span></div>${(edit ? l : [...l.filter((c) => !sunk.has(c.id)), ...l.filter((c) => sunk.has(c.id))]).map((c) => row(c, idx)).join('')}`;
      }).join('') || '<p class="bh-no">Aún no tienes hábitos. Crea el primero con ＋: algo pequeño, como beber un vaso de agua al levantarte.</p>';
    const y = yesterdayInfo(app);
    const p = q('[data-past]');
    p.hidden = !y || edit;
    if (y) p.innerHTML = `<span><b>Ayer: ${y.n} de ${y.total}</b><small>${y.n >= y.total ? 'Día completo' : '¿Se te olvidó apuntar algo?'}</small></span><em>${y.n >= y.total ? 'Revisar' : 'Apuntar'}</em>`;
  }

  function drawYear() {
    const g = yearGrid(app.state, app.day, 53);
    const s = yearSummary(app.state, app.day);
    q('[data-kp]').innerHTML = [[s.perfect, 'días perfectos', 'lime'], [s.any, 'días con algo', 'cyan'], [`${Math.round(s.avg * 100)} %`, 'de media', 'fire']].map(([n, t, c]) => `<div class="hh ${c}"><b>${n}</b><small>${t}</small></div>`).join('');
    const box = q('[data-y]');
    const fresh = !box.firstChild;
    const x = box.scrollLeft;
    let mo = -1;
    box.innerHTML = g.weeks
      .map((w) => {
        const k = dt(w[0].date).getMonth();
        const lab = k !== mo ? MESES[k].slice(0, 3).toLowerCase() : '';
        mo = k;
        return `<div><small>${lab}</small>${w.map((c) => `<i class="l${c.level < 0 ? -1 : !c.n ? 0 : c.frac >= 0.8 ? 3 : c.frac >= 0.5 ? 2 : 1}${c.date === app.day ? ' t' : ''}" data-yd="${c.date}" data-n="${c.n}" data-t="${c.total}"></i>`).join('')}</div>`;
      })
      .join('');
    box.scrollLeft = fresh ? box.scrollWidth : x;
  }

  function draw() {
    drawMonth();
    drawList();
    clearTimeout(late); // el año son 371 días: se calcula aparte para que marcar vaya instantáneo
    late = setTimeout(() => app.tab === 'habitos' && drawYear(), 250);
  }

  bindHabitList(app, list, {
    onTools: (e, id) => {
      buzz(5);
      const dir = e.target.closest('[data-up]') ? -1 : e.target.closest('[data-down]') ? 1 : 0;
      if (dir) app.act((st) => G.moveChallenge(st, id, dir), { silent: true });
      else app.views.hoy.openChallengeEditor(id);
    },
  });

  root.addEventListener('click', (e) => {
    const yd = e.target.closest('[data-yd]');
    if (yd) {
      root.querySelectorAll('.bh-y .sel').forEach((x) => x.classList.remove('sel'));
      yd.classList.add('sel');
      const m = MESES[dt(yd.dataset.yd).getMonth()].toLowerCase();
      q('[data-yt]').textContent = yd.classList.contains('l-1') ? 'Ese día no hay datos.' : `${name(yd.dataset.yd)} de ${m}: ${yd.dataset.n} de ${yd.dataset.t}`;
      return;
    }
    const b = e.target.closest('button');
    if (!b || list.contains(b)) return;
    const d = b.dataset;
    buzz(5);
    if (d.new !== undefined) return app.views.hoy.openChallengeEditor(null);
    if (d.edit !== undefined) {
      edit = !edit;
      drawList();
      if (edit) list.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (d.past !== undefined) return openPastDay(app);
    if (d.pick !== undefined) {
      pick = d.pick || null;
      return drawMonth(true);
    }
    if (d.mo) {
      const [y, m] = (month || nowM()).split('-').map(Number);
      const x = new Date(y, m - 1 + +d.mo, 1);
      month = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
      if (month >= nowM()) month = null;
      return drawMonth(true);
    }
    if (d.day) {
      if (canMarkOn(app.state, d.day, app.day)) return openPastDay(app, d.day);
      root.querySelectorAll('.bh-g .sel').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel');
      q('[data-leg]').textContent = d.tip;
    }
  });

  return {
    render: () => app.tab === 'habitos' && draw(),
    show() {
      edit = false;
      settle();
      draw();
    },
  };
}

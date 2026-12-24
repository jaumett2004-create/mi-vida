// «Agenda» de Halo: día con horas fijas y huecos, semana y mes. Abrir, crear, editar, borrar, repetir
// y avisos usan la ficha de la Agenda de siempre (app.views.agenda.openEvent / setDone / openItemAt),
// así que los datos son los mismos con un diseño u otro. Clases con «ax-» para no chocar.
import { itemsInRange, toMin, fromMin, typesOf } from '../../state/agenda.js';
import { addDays, weekStart } from '../../state/dates.js';
import { esc, toast } from '../dom.js';
import { evTitle } from '../evart.js';
import { buzz, RM } from '../motion.js';

const DS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DN = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const HP = 56; // px por hora en Día
const PH = 30; // px por hora en Semana
const END = 24 * 60;
const dowOf = (k) => (new Date(k + 'T12:00').getDay() + 6) % 7;
const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const hrs = (m) => `${String(Math.round(m / 30) / 2).replace('.', ',')} h`;
const IDEAS = [['Estudiar', 'estudio'], ['Gimnasio', 'entreno'], ['Descansar', 'personal']];
const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const pair = (c) => `--c1:color-mix(in srgb,${c || '#8b8fa8'} 72%,#fff);--c2:${c || '#8b8fa8'}`;

export function mountAgendaH(app) {
  const view = document.getElementById('view-agenda');
  const root = document.createElement('div');
  root.id = 'agh';
  view.innerHTML = '';
  view.appendChild(root);
  let day = app.day;
  let pane = 0;
  let gap = null; // minuto del hueco tocado
  const wkMap = new Map(); // planes de la semana pintada, para la vista previa
  root.innerHTML = `
    <div class="ax-top"><b data-t></b><button class="ax-cb" data-today aria-label="Volver a hoy">Hoy</button><button class="ax-cb" data-add aria-label="Plan nuevo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 6v12M6 12h12"/></svg></button></div>
    <div class="ax-seg" role="tablist"><i></i><button class="on" data-p="0" role="tab">Día</button><button data-p="1" role="tab">Semana</button><button data-p="2" role="tab">Mes</button></div>
    <div class="ax-pane on" data-pane="0"><div class="ax-days" data-days></div><div data-allday></div><div data-grid></div></div>
    <div class="ax-pane" data-pane="1"><div class="ax-wnav"><button class="ax-cb" data-wk="-7" aria-label="Semana anterior">‹</button><b data-wt></b><button class="ax-cb" data-wk="7" aria-label="Semana siguiente">›</button></div><div class="ax-week" data-week></div><p class="ax-hint">Toca un día para abrirlo · mantén un plan para verlo</p></div>
    <div class="ax-pane" data-pane="2"><div class="hh fire ax-mon"><div class="ax-wnav"><button class="ax-cb" data-mo="-1" aria-label="Mes anterior">‹</button><b data-mt></b><button class="ax-cb" data-mo="1" aria-label="Mes siguiente">›</button></div><div class="ax-cal" data-cal></div></div><div class="ax-md" data-mdl></div></div>`;
  const q = (s) => root.querySelector(s);
  // La Agenda de siempre escucha toques en #view-agenda y, si los oye, se vuelve a pintar encima.
  // Los toques de Halo se quedan aquí dentro para que nunca le lleguen.
  for (const ev of ['click', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'keydown', 'dblclick', 'contextmenu']) root.addEventListener(ev, (e) => e.stopPropagation());

  const items = (from, to) => itemsInRange(app.state, from, to);
  const timed = (list) => list.filter((i) => !i.allDay && i.start).map((i) => ({ ...i, s: toMin(i.start), e: Math.max(toMin(i.end || i.start), toMin(i.start) + 20) })).sort((a, b) => a.s - b.s);
  const dayList = (d) => items(d, d).filter((i) => i.date === d);
  function freeMin(d, list = timed(dayList(d))) {
    const from = 8 * 60;
    const to = 23 * 60;
    let c = from;
    let free = 0;
    for (const e of list) {
      if (e.e <= from || e.s >= to) continue;
      if (e.s > c) free += Math.min(e.s, to) - c;
      c = Math.max(c, e.e);
    }
    return free + Math.max(0, to - c);
  }
  const nowMin = () => new Date().getHours() * 60 + new Date().getMinutes();

  function drawDay() {
    const st = app.state;
    const ws = weekStart(day);
    q('[data-t]').textContent = pane === 2 ? 'Agenda' : `${DN[dowOf(day)]} ${+day.slice(8)}`;
    q('[data-days]').innerHTML = DS.map((l, i) => {
      const d = addDays(ws, i);
      return `<button data-d="${d}" class="${d === day ? 's' : ''}${d === app.day ? ' ax-hoy' : ''}" aria-label="${DN[i]} ${+d.slice(8)}"${d === day ? ' aria-current="date"' : ''}>${l}<b>${+d.slice(8)}</b></button>`;
    }).join('');
    const all = dayList(day);
    const tl = timed(all);
    const ad = all.filter((i) => i.allDay || !i.start);
    q('[data-allday]').innerHTML = ad.length ? `<div class="ax-ad">${ad.map((i) => `<button class="hh ax-adc" data-k="${esc(i.key)}" style="${pair(i.color)}">${evTitle(i, app.state)}</button>`).join('')}</div>` : '';
    const H0 = Math.min(8, ...tl.map((e) => Math.floor(e.s / 60))) * 60;
    const y = (m) => ((m - H0) / 60) * HP;
    let g = `<div class="ax-tg" style="height:${y(END) + 16}px"><div class="ax-tap" data-tap></div>`;
    for (let h = H0 / 60; h <= 24; h++) g += `<div class="ax-hl" style="top:${y(h * 60)}px"><span>${String(h % 24).padStart(2, '0')}:00</span></div>`;
    // planes que se pisan: uno al lado del otro
    const cols = [];
    for (const e of tl) {
      let c = cols.findIndex((end) => end <= e.s);
      if (c < 0) c = cols.push(0) - 1;
      cols[c] = e.e;
      e.col = c;
    }
    for (const e of tl) e.n = Math.max(1, ...tl.filter((o) => o.s < e.e && o.e > e.s).map((o) => o.col + 1));
    g += tl
      .map((e) => {
        const hh = Math.max(26, ((Math.min(e.e, END) - e.s) / 60) * HP - 4);
        const w = 100 / e.n;
        return `<div class="hh ax-pb${e.done ? ' d' : ''}${hh < 50 ? ' sh' : ''}" data-k="${esc(e.key)}" role="button" tabindex="0" style="${pair(e.color)};top:${y(e.s) + 2}px;height:${hh}px;left:calc(54px + (100% - 54px) * ${(e.col * w) / 100});width:calc((100% - 54px) * ${w / 100} - 4px)"><b>${evTitle(e, app.state)}<small>${hm(e.s)} a ${hm(Math.min(e.e, END - 1))}</small></b>${e.source !== 'exam' ? `<button class="ax-ck" data-ck="${esc(e.key)}" aria-label="${e.done ? 'Desmarcar' : 'Marcar hecho'}: ${esc(e.title)}">${CHK}</button>` : ''}</div>`;
      })
      .join('');
    if (day === app.day && nowMin() >= H0) g += `<div class="ax-now" style="top:${y(nowMin())}px"></div>`;
    if (gap !== null) g += `<div class="ax-chips" style="top:${y(gap)}px">${IDEAS.map(([t, k], i) => `<button data-idea="${i}" style="${pair(typesOf(st).find((x) => x.key === k)?.color)}">${t}</button>`).join('')}<button data-idea="otro">Otro…</button></div>`;
    const grid = q('[data-grid]');
    // los planes que ya estaban a la vista no repiten su entrada: si no, al marcar uno parpadean todos
    const seen = new Set(grid.dataset.day === day ? [...grid.querySelectorAll('.ax-pb')].map((e) => e.dataset.k) : []);
    grid.innerHTML = g + '</div>';
    grid.dataset.day = day;
    grid.querySelectorAll('.ax-pb').forEach((e) => seen.has(e.dataset.k) && (e.style.animation = 'none'));
    q('[data-grid]').dataset.h0 = H0;
  }

  function drawWeek() {
    const ws = weekStart(day);
    const H0 = 8 * 60;
    const H = ((END - H0) / 60) * PH;
    const we = addDays(ws, 6);
    q('[data-wt]').textContent = `${+ws.slice(8)} ${MES[+ws.slice(5, 7) - 1].slice(0, 3)} – ${+we.slice(8)} ${MES[+we.slice(5, 7) - 1].slice(0, 3)}`;
    const list = items(ws, we);
    wkMap.clear();
    let h = '<span></span>' + DS.map((l, i) => { const d = addDays(ws, i); return `<div class="ax-hd${d === day ? ' s' : ''}${d === app.day ? ' h' : ''}"${d === app.day ? ' aria-label="Hoy"' : ''}>${l}<b>${+d.slice(8)}</b></div>`; }).join('');
    h += `<div class="ax-ax" style="height:${H}px">${[8, 12, 16, 20].map((hr) => `<span style="top:${(hr - 8) * PH}px">${hr}</span>`).join('')}</div>`;
    h += DS.map((_, i) => {
      const d = addDays(ws, i);
      const tl = timed(list.filter((x) => x.date === d));
      return `<button class="ax-col${d === day ? ' s' : ''}" data-col="${d}" aria-label="${DN[i]} ${+d.slice(8)}: ${tl.length} planes" style="height:${H}px;--ph:${PH}px">${tl.map((e) => { wkMap.set(e.key, e); const nx = tl.find((o) => o.s >= e.e || o.s > e.s); const top = Math.max(e.s, H0); const lim = nx && nx.s >= toMin(e.end || e.start) ? ((Math.max(nx.s, H0) - top) / 60) * PH - 3 : 999; const hh = Math.max(5, Math.min(lim, Math.max(12, ((Math.min(e.e, END) - top) / 60) * PH - 4))); return `<i data-pk="${esc(e.key)}" class="${e.done ? 'd' : ''}${hh >= 22 ? ' ck' : ''}" style="${pair(e.color)};top:${((Math.max(e.s, H0) - H0) / 60) * PH + 1}px;height:${hh}px"></i>`; }).join('')}</button>`;
    }).join('');
    q('[data-week]').innerHTML = h;
  }

  function drawMonth() {
    const m = day.slice(0, 7);
    const first = m + '-01';
    const n = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
    q('[data-mt]').textContent = `${MES[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
    const list = items(first, `${m}-${String(n).padStart(2, '0')}`);
    let h = DS.map((d) => `<span>${d}</span>`).join('') + '<i></i>'.repeat(dowOf(first));
    for (let i = 1; i <= n; i++) {
      const d = `${m}-${String(i).padStart(2, '0')}`;
      const l = list.filter((x) => x.date === d);
      const c = l.length;
      const dots = [...new Set(l.map((x) => x.color || '#888'))].slice(0, 3).map((x) => `<u style="background:${x}"></u>`).join('');
      h += `<button data-md="${d}" class="${d === day ? 's' : ''}${d === app.day ? ' ax-hoy' : ''}" style="--a:${Math.min(0.5, 0.1 + c * 0.08)}" aria-label="${i} de ${MES[+m.slice(5, 7) - 1]}, ${c} ${c === 1 ? 'plan' : 'planes'}"${d === day ? ' aria-current="date"' : ''}>${i}${dots ? `<em aria-hidden="true">${dots}</em>` : ''}</button>`;
    }
    q('[data-cal]').innerHTML = h;
    const all = dayList(day);
    const L = [...all.filter((x) => x.allDay || !x.start), ...timed(all)];
    q('[data-mdl]').innerHTML = `<div class="ax-mdh"><b>${day === app.day ? 'Hoy' : DN[dowOf(day)]} ${+day.slice(8)}</b><button data-dia>Ver el día ›</button></div>${
      L.map((x) => `<button class="ax-mdr${x.done ? ' d' : ''}" data-k="${esc(x.key)}"><i style="background:${x.color || '#888'}"></i><em>${x.s === undefined ? 'Todo el día' : hm(x.s)}</em><span>${evTitle(x, app.state)}</span></button>`).join('') || '<button class="ax-mdr no" data-add><span>Día libre</span><em>+ Añadir plan</em></button>'
    }`;
  }

  function render() {
    drawDay();
    if (pane === 1) drawWeek();
    if (pane === 2) drawMonth();
  }
  function setPane(p) {
    pane = p;
    root.querySelectorAll('[data-pane]').forEach((x) => x.classList.toggle('on', +x.dataset.pane === p));
    root.querySelectorAll('.ax-seg button').forEach((b) => b.classList.toggle('on', +b.dataset.p === p));
    q('.ax-seg i').style.transform = `translateX(${p * 100}%)`;
    render();
  }
  const goDay = (d) => {
    day = d;
    gap = null;
    setPane(0);
  };
  const open = (key) => {
    const it = items(addDays(day, -1), addDays(day, 1)).find((i) => i.key === key);
    if (!it) return;
    buzz(5);
    if (it.source === 'app') app.views.agenda.openEvent(it.ref);
    else app.views.agenda.openItemAt(key, it.date);
  };

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-k], [data-tap]');
    if (!t) return;
    if (t.dataset.p) return buzz(5), setPane(+t.dataset.p);
    if (t.dataset.d) return buzz(5), (day = t.dataset.d), (gap = null), render();
    if (t.dataset.today !== undefined) return buzz(5), goDay(app.day);
    if (t.dataset.add !== undefined) {
      buzz(5);
      const h = day === app.day ? Math.min(22, new Date().getHours() + 1) : 10;
      return app.views.agenda.openEvent(null, { date: day, start: `${String(h).padStart(2, '0')}:00`, end: `${String(h + 1).padStart(2, '0')}:00` });
    }
    if (t.dataset.amb !== undefined) return buzz(5), app.views.agenda.openTypeManager();
    if (t.dataset.wk) return buzz(4), (day = addDays(day, +t.dataset.wk)), render();
    if (t.dataset.mo) {
      const [y, m] = day.slice(0, 7).split('-').map(Number);
      const nd = new Date(y, m - 1 + +t.dataset.mo, 1);
      day = `${nd.getFullYear()}-${String(nd.getMonth() + 1).padStart(2, '0')}-01`;
      return buzz(4), render();
    }
    if (t.dataset.col) return goDay(t.dataset.col);
    if (t.dataset.md) return buzz(5), (day = t.dataset.md), (gap = null), render(); // sus planes salen debajo
    if (t.dataset.dia !== undefined) return buzz(5), goDay(day);
    if (t.dataset.ck) {
      const it = items(day, day).find((i) => i.key === t.dataset.ck);
      if (!it) return;
      if (it.source !== 'app') return open(it.key);
      buzz(it.done ? 6 : [8, 40, 12]);
      t.closest('.ax-pb')?.classList.toggle('d', !it.done);
      return setTimeout(() => app.views.agenda.setDone(it.ref, !it.done), RM ? 0 : 320);
    }
    if (t.dataset.idea) {
      const s = gap;
      gap = null;
      const nx = timed(dayList(day)).find((x) => x.s > s);
      const end = Math.min(s + 60, nx ? nx.s : END - 1);
      const idea = IDEAS[t.dataset.idea];
      drawDay();
      return app.views.agenda.openEvent(null, { date: day, start: fromMin(s), end: fromMin(end), ...(idea ? { title: idea[0], type: idea[1] } : {}) });
    }
    if (t.dataset.k) return open(t.dataset.k);
    if (t.dataset.tap !== undefined) {
      const H0 = +q('[data-grid]').dataset.h0;
      const r = t.getBoundingClientRect();
      const m = H0 + Math.floor(((e.clientY - r.top) / HP) * 2) * 30;
      if (m >= END) return;
      const busy = timed(dayList(day)).some((x) => m >= x.s && m < x.e);
      gap = busy || gap === m ? null : m;
      buzz(5);
      return drawDay();
    }
  });
  root.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.k && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      open(e.target.dataset.k);
    }
  });

  // ---------- vista previa al mantener pulsado un bloque de la semana o un día del mes ----------
  const pv = document.createElement('div');
  pv.id = 'axpv';
  pv.hidden = true;
  pv.innerHTML = '<div class="ax-pvbg"></div><div class="hh ax-pvc"><div class="ax-pvi"></div></div>';
  document.body.appendChild(pv);
  const card = pv.querySelector('.ax-pvc');
  const inner = pv.querySelector('.ax-pvi');
  let hold = null; // { timer, x, y, el, open }
  let swallowClick = false;
  let closing = 0;
  const dur = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`);
  const HOLD = '#agh i[data-pk], #agh [data-md]';
  /** Lo que hay en un día del mes: hasta 5 planes, y cuántos más. */
  function fillDay(d) {
    const all = dayList(d);
    const L = [...all.filter((i) => i.allDay || !i.start), ...timed(all)];
    inner.innerHTML = `<small class="ax-pvd">${DN[dowOf(d)]} ${+d.slice(8)} de ${MES[+d.slice(5, 7) - 1]}</small>
      <b class="ax-pvt">${L.length ? `${L.length} ${L.length === 1 ? 'plan' : 'planes'}` : 'Día libre'}</b>
      ${L.slice(0, 5).map((e) => `<span class="ax-pvl${e.done ? ' d' : ''}"><i style="background:${e.color || '#888'}"></i><em>${e.s === undefined ? 'Todo el día' : hm(e.s)}</em><span>${evTitle(e, app.state)}</span></span>`).join('')}${L.length > 5 ? `<small class="ax-pvd">y ${L.length - 5} más</small>` : ''}`;
    card.setAttribute('style', pair('#ff5a1a'));
  }
  /** Rellena la tarjeta según lo que toques; devuelve false si no hay nada que enseñar. */
  function show(el) {
    if (el.dataset.md) return fillDay(el.dataset.md), true;
    const e = wkMap.get(el.dataset.pk);
    return e ? (fill(e), true) : false;
  }
  function fill(e) {
    const t = typesOf(app.state).find((x) => x.key === e.type);
    const dd = new Date(e.date + 'T12:00');
    inner.innerHTML = `<small class="ax-pvd">${DN[dowOf(e.date)]} ${dd.getDate()} de ${MES[dd.getMonth()]}</small>
      <b class="ax-pvt">${evTitle(e, app.state)}</b>
      <span class="ax-pvh">${hm(e.s)} – ${hm(Math.min(e.e, END - 1))}<em>${dur(Math.min(e.e, END) - e.s)}</em></span>
      <span class="ax-pvtags">${t ? `<i>${t.emoji ? t.emoji + ' ' : ''}${esc(t.name)}</i>` : ''}${e.done ? '<i class="ok">✓ Hecho</i>' : e.source === 'exam' ? '<i>Examen</i>' : ''}</span>`;
    card.setAttribute('style', pair(e.color));
  }
  function place(el) {
    const r = el.getBoundingClientRect();
    const W = Math.min(320, innerWidth - 40);
    card.style.width = W + 'px';
    const H = card.offsetHeight;
    let top = r.top - H - 18;
    if (top < 60) top = Math.min(innerHeight - H - 110, r.bottom + 18);
    const left = Math.max(20, Math.min(innerWidth - W - 20, r.left + r.width / 2 - W / 2));
    card.style.left = left + 'px';
    card.style.top = Math.max(20, top) + 'px';
    return { r, left, top: Math.max(20, top), W, H };
  }
  function from(el, g) {
    // la tarjeta nace del propio bloque: misma posición y tamaño, y crece con muelle
    const { r, left, top, W, H } = g;
    card.style.transition = 'none';
    inner.style.transition = 'none';
    card.style.transform = `translate(${r.left - left}px, ${r.top - top}px) scale(${r.width / W}, ${r.height / H})`;
    card.style.borderRadius = '40px';
    inner.style.opacity = '0';
    inner.style.transform = 'translateY(10px)';
    card.getBoundingClientRect();
    card.style.transition = '';
    inner.style.transition = '';
    card.style.transform = '';
    inner.style.opacity = '';
    inner.style.transform = '';
  }
  function openPv(el) {
    if (!show(el)) return;
    clearTimeout(closing);
    root.querySelectorAll('.lift').forEach((x) => x.classList.remove('lift'));
    inner.style.opacity = '';
    hold.open = true;
    hold.el = el;
    swallowClick = true;
    buzz(12);
    pv.hidden = false;
    root.classList.add('ax-peek');
    el.classList.add('lift');
    const g = place(el);
    if (RM) return pv.classList.add('in');
    from(el, g);
    requestAnimationFrame(() => pv.classList.add('in'));
  }
  function swap(el) {
    if (el === hold.el) return;
    if (!show(el)) return;
    hold.el.classList.remove('lift');
    el.classList.add('lift');
    hold.el = el;
    buzz(4);
    place(el);
    if (RM) return;
    inner.animate([{ opacity: 0, transform: 'translateY(6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    card.animate([{ scale: '0.96' }, { scale: '1.02' }, { scale: '1' }], { duration: 380, easing: 'ease-out' });
  }
  function closePv() {
    if (!hold) return;
    clearTimeout(hold.timer);
    const h = hold;
    hold = null;
    if (!h.open) return;
    root.classList.remove('ax-peek');
    pv.classList.remove('in');
    const el = h.el;
    if (!RM && el?.isConnected) {
      const r = el.getBoundingClientRect();
      card.style.transform = `translate(${r.left - parseFloat(card.style.left)}px, ${r.top - parseFloat(card.style.top)}px) scale(${r.width / card.offsetWidth}, ${r.height / card.offsetHeight})`;
      inner.style.opacity = '0';
    }
    closing = setTimeout(() => {
      el?.classList.remove('lift');
      pv.hidden = true;
    }, RM ? 0 : 300);
    setTimeout(() => (swallowClick = false), 60);
  }
  for (const week of [q('[data-week]'), q('[data-cal]')]) {
    week.addEventListener('pointerdown', (e) => {
      const el = e.target.closest(HOLD);
      if (!el || e.button > 0) return;
      hold = { x: e.clientX, y: e.clientY, el, open: false, timer: setTimeout(() => hold && openPv(el), 380) };
    });
    week.addEventListener('pointermove', (e) => {
      if (!hold) return;
      if (!hold.open) {
        if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) closePv();
        return;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(HOLD);
      if (el) swap(el);
    });
    for (const t of ['pointerup', 'pointercancel']) week.addEventListener(t, () => closePv());
    // con la vista previa abierta, el dedo no mueve la pantalla
    week.addEventListener('touchmove', (e) => hold?.open && e.preventDefault(), { passive: false });
    week.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  root.addEventListener('click', (e) => {
    if (swallowClick && e.target.closest('[data-week], [data-cal]')) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);

  return {
    render,
    show() {
      render();
      if (pane === 0 && day === app.day) {
        const H0 = +q('[data-grid]').dataset.h0;
        const top = ((Math.max(H0, nowMin() - 90) - H0) / 60) * HP;
        requestAnimationFrame(() => view.scrollTo({ top: Math.max(0, top + q('[data-grid]').offsetTop - 20), behavior: 'auto' }));
      }
    },
  };
}

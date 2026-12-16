// «Agenda» nueva (Diseño nuevo, fase 2). Sale de la maqueta «Datum · Agenda nueva» (docs/app/maquetas/agenda-nueva.html).
// Solo cambia cómo se ve y se mueve: abrir, editar y marcar hecho usan las funciones de la Agenda de siempre
// (app.views.agenda.openEvent / setDone / openItemAt), así que los datos son los mismos con un diseño u otro.
// Todo vive dentro de #ag2 y sus clases empiezan por «zg» para no chocar con las de siempre.
import { itemsInRange, layoutDay, toMin, fromMin } from '../state/agenda.js';
import { addDays, weekStart, parseDay } from '../state/dates.js';
import { suggestTasks, scheduleTask } from '../state/organizer.js';
import { uid } from '../state/store.js';
import { esc, toast } from './dom.js';
import { odo } from './hoy2.js';
import { Spr, RM, buzz, clamp, liquid, scrub } from './motion.js';

const DIAS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
const FULLD = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const HD = 56; // px por hora en la vista Día
const HW = 24; // px por hora en la vista Semana
const END = 24 * 60;
const P = {
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
  gym: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  people: '<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.5"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M14.5 15c2.6-.4 4.8.8 5.5 3.5"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.6 3.8-5.5 7-5.5s6 1.9 7 5.5"/>',
  exam: '<path d="M7 3.5h7l4 4V20.5H6.5V3.5z"/><path d="M9.5 13l2 2 3.5-4"/>',
  tag: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  pen: '<path d="M14.5 5.5l4 4L9 19H5v-4z"/>',
};
const sv = (p) => `<svg class="zgi" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const TYPE_IC = { estudio: P.book, entreno: P.gym, social: P.people, personal: P.user };
const iconOf = (it) => (it.source === 'exam' ? P.exam : it.source === 'study' ? P.book : it.source === 'plan' ? P.gym : TYPE_IC[it.type] || P.tag);
const EMOJI = /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D|\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*/u;
const clean = (t) => String(t || '').replace(EMOJI, '');
const hm = (m) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
const fmtD = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`);
const fmtH = (m) => (m ? `${String(Math.round(m / 30) / 2).replace('.', ',')} h` : '–');
const remTxt = (m) => (m < 60 ? `${m} min` : '1 h');
const nowMin = () => {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
};
const STK = '<svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M1 5.2C14 3.6 27 4.8 41 3.9S69 3.1 83 4.2 95 3.6 99 3.2"/></svg>';
const wd = (d) => (parseDay(d).getDay() + 6) % 7; // 0 = lunes

export function mountAgenda2(app) {
  const root = document.getElementById('view-agenda');
  if (!root) return null;
  let zm = 'd'; // d · w · m
  let zd = app.day;
  let built = false;
  let SELID = null;
  let ringId = null;
  let growId = null;
  let swallow = false;
  let ast = 8 * 60; // primera hora de la rejilla (baja si hay algo antes)
  let shown = false;
  let lastSig = '';
  const visible = () => app.tab === 'agenda' && root.offsetParent !== null;
  const q = (s) => root.querySelector(s);

  // ---------- datos ----------
  const timedOf = (list) => list.filter((i) => !i.allDay && i.start).map((i) => ({ ...i, s: toMin(i.start), e: Math.max(toMin(i.end || i.start), toMin(i.start) + 20) }));
  const bState = (it, now) => (it.date < app.day || (it.date === app.day && it.e <= now) ? 'past' : it.date === app.day && it.s <= now ? 'cur' : 'fut');
  const weekDays = () => Array.from({ length: 7 }, (_, i) => addDays(weekStart(zd), i));
  const isApp = (it) => it.source === 'app';
  const findItem = (key, date) => itemsInRange(app.state, addDays(date, -1), addDays(date, 1)).find((i) => i.key === key);

  function gapsOf(day, timed, now) {
    if (day < app.day) return [];
    let cur = day === app.day ? Math.max(9 * 60, Math.ceil(now / 15) * 15) : 9 * 60;
    const out = [];
    for (const b of [...timed].sort((a, b) => a.s - b.s)) {
      if (b.e <= cur) continue;
      if (b.s - cur >= 45) out.push([cur, b.s - cur]);
      cur = Math.max(cur, b.e);
    }
    if (22 * 60 - cur >= 45) out.push([cur, 22 * 60 - cur]);
    return out;
  }

  // ---------- esqueleto ----------
  function build() {
    root.innerHTML = `<div id="ag2">
      <nav class="hz-week zg-week" aria-label="Días de la semana"><i class="hz-tile" aria-hidden="true"><i class="pg"></i><i class="tg"></i></i></nav>
      <div class="zg-seg" role="tablist" aria-label="Vista"><i class="zg-lens" aria-hidden="true"></i>${[['d', 'Día'], ['w', 'Semana'], ['m', 'Mes']].map(([k, n]) => `<button role="tab" data-zm="${k}">${n}</button>`).join('')}</div>
      <h2 class="zg-title"></h2>
      <div class="zg-row"><p class="zg-sum"></p><button class="zg-org" data-zorg>${sv(P.spark)}Organizar</button></div>
      <div class="zg-view"></div>
      <div class="zg-tip" aria-hidden="true"></div>
    </div>`;
    const nav = q('.zg-week');
    const tile = liquid(nav.querySelector('.hz-tile'), 'x', { soft: true });
    weekLens = { nav, tile };
    scrub(nav, () => [...nav.querySelectorAll('.hz-day')], { axis: 'x', go: (x, w) => tile.go(x + 3, w - 6) }, { sel: (b) => goDay(b.dataset.zd), cancel: () => placeTile() });
    const seg = q('.zg-seg');
    const sl = liquid(seg.querySelector('.zg-lens'), 'x', { soft: true });
    segLens = sl;
    scrub(seg, () => [...seg.querySelectorAll('button')], sl, { pad: 3, sel: (b) => setMode(b.dataset.zm), cancel: () => placeSeg() });
    q('[data-zorg]').addEventListener('click', () => {
      buzz(8);
      import('./planner.js').then((m) => m.openPlanner(app, { mode: zm === 'd' ? 'dia' : 'semana' }));
    });
    bindView(q('.zg-view'));
    built = true;
  }
  let weekLens = null;
  let segLens = null;

  // ---------- semana de arriba ----------
  function paintWeek() {
    const nav = weekLens.nav;
    const days = weekDays();
    const k = days[0] + zd + app.day;
    if (nav.dataset.k !== k) {
      const fresh = nav.dataset.w !== days[0];
      nav.dataset.k = k;
      nav.dataset.w = days[0];
      nav.querySelectorAll('.hz-day').forEach((b) => b.remove());
      nav.insertAdjacentHTML(
        'beforeend',
        days.map((d, i) => `<button class="hz-day${d === zd ? ' on' : ''}${d === app.day ? ' zg-today' : ''}" data-zd="${d}" aria-label="${FULLD[(i + 1) % 7]} ${+d.slice(8)}"${d === zd ? ' aria-current="date"' : ''}><small>${DIAS[i]}</small><b>${+d.slice(8)}</b><i></i></button>`).join(''),
      );
      requestAnimationFrame(() => placeTile(fresh));
    } else placeTile();
  }
  function placeTile(inst) {
    const b = weekLens.nav.querySelector('.hz-day.on');
    if (b) weekLens.tile.go(b.offsetLeft + 3, b.offsetWidth - 6, inst);
  }
  function placeSeg(inst) {
    const b = q(`.zg-seg [data-zm="${zm}"]`);
    q('.zg-seg').querySelectorAll('button').forEach((x) => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-selected', x === b);
    });
    if (b) segLens.go(b.offsetLeft, b.offsetWidth, inst);
  }

  // ---------- vistas ----------
  function dayHTML(now) {
    const all = itemsInRange(app.state, zd, zd).filter((i) => i.date === zd);
    const timed = layoutDay(all.filter((i) => !i.allDay && i.start));
    const allDay = all.filter((i) => i.allDay);
    ast = Math.min(8 * 60, ...timed.map((i) => Math.floor(i.s / 60) * 60));
    const yD = (m) => ((m - ast) / 60) * HD;
    let h = '';
    for (let t = ast; t <= END; t += 60) h += `<div class="zg-hl" style="top:${yD(t)}px"><span>${(t / 60) % 24}</span></div>`;
    const sug = zd >= app.day ? suggestTasks(app.state, zd, 3) : [];
    h += gapsOf(zd, timed, now)
      .map(([s, g], i) => {
        const sg = sug.length ? sug[i % sug.length] : null;
        const sm = g < 70;
        return `<button class="zg-gap${sm ? ' sm' : ''}" data-zgap="${s},${g}"${sg ? ` data-ztask="${sg.task.id}"` : ''} style="top:${yD(s) + 2}px;height:${(g / 60) * HD - 4}px"><span>${fmtD(g)} libre${g >= 120 ? 's' : ''}</span><small>${sv(P.spark)}${sg ? `¿${esc(sg.task.title)}?` : 'Toca para apuntar algo'}</small></button>`;
      })
      .join('');
    h += timed.map((it) => blkHTML(it, now, yD)).join('');
    if (zd === app.day && now >= ast) h += `<div class="zg-now" style="top:${yD(now)}px"><b>${hm(now)}</b><i></i><u></u></div>`;
    const ad = allDay.length ? `<div class="zg-ad">${allDay.map((i) => `<button class="zg-chip${i.done ? ' on' : ''}" data-zk="${esc(i.key)}" style="--c:${i.color}">${sv(iconOf(i))}${esc(clean(i.title))}</button>`).join('')}</div>` : '';
    return `${ad}<div class="zg-dayv" style="height:${yD(END) + 16}px">${h}</div>`;
  }

  function blkHTML(it, now, yD) {
    const s = bState(it, now);
    const d = it.e - it.s;
    const sm = d <= 50;
    const app1 = isApp(it);
    const col = it.ncols > 1 ? `left:calc(40px + (100% - 40px) * ${it.col / it.ncols});width:calc((100% - 40px) / ${it.ncols} - 3px);` : '';
    const rem = app1 && s !== 'past' && it.ncols < 3 ? remHTML(it) : '';
    const cls = `zg-blk ${s}${sm ? ' sm' : ''}${it.done ? ' on' : ''}${app1 ? ' mv' : ''}${it.key === SELID ? ' sel' : ''}${it.key === growId ? ' grow' : ''}`;
    return `<div class="${cls}" data-zk="${esc(it.key)}" role="button" tabindex="0" aria-pressed="${!!it.done}" aria-label="${esc(clean(it.title))}, ${hm(it.s)} a ${hm(it.e)}${it.done ? ', hecho' : ''}" style="--c:${it.color};${s === 'cur' ? `--el:${((now - it.s) / d) * 100}%;` : ''}${col}top:${yD(it.s) + 2}px;height:${(d / 60) * HD - 4}px">
      <div class="zg-bt"><span class="zg-t"><span class="zg-ci">${sv(iconOf(it))}</span><span class="zg-tx">${esc(clean(it.title))}${STK}</span></span><small>${hm(it.s)} – ${hm(it.e)}</small></div>${rem}${app1 ? `<button class="zg-ed" data-zedit aria-label="Editar">${sv(P.pen)}Editar</button><i class="zg-rz" aria-hidden="true"></i>` : ''}</div>`;
  }

  function remHTML(it) {
    const r = +it.ref?.remindMin || 0;
    return `<div class="zg-rem${r ? ' set' : ''}${it.key === ringId ? ' ring' : ''}" data-zrem><button class="zg-rb" aria-label="${r ? `Te aviso ${remTxt(r)} antes. Cambiar` : 'Recuérdamelo'}">${sv(P.bell)}<span class="zg-rl"><span>${r ? remTxt(r) : ''}</span></span></button><span class="zg-rc"><span>${[5, 15, 60].map((m) => `<button data-zrm="${m}">${remTxt(m)}</button>`).join('')}${r ? '<button data-zrm="0" aria-label="Quitar aviso">✕</button>' : ''}</span></span></div>`;
  }

  let wst = 8 * 60;
  function weekHTML(now) {
    const days = weekDays();
    const items = itemsInRange(app.state, days[0], days[6]);
    const timed = timedOf(items);
    wst = Math.min(8 * 60, ...timed.map((i) => Math.floor(i.s / 60) * 60));
    const yW = (m) => ((m - wst) / 60) * HW;
    let h = '';
    for (let t = Math.ceil((wst + 60) / 180) * 180; t < END; t += 180) h += `<div class="zg-hlw" style="top:${yW(t)}px"><span>${t / 60}</span></div>`;
    h += days
      .map((d, k) => {
        const its = timed.filter((i) => i.date === d);
        const tot = its.reduce((a, b) => a + (b.e - b.s), 0);
        return `<button class="zg-col${d === app.day ? ' td' : ''}" data-zcol="${d}" aria-label="${FULLD[(k + 1) % 7]} ${+d.slice(8)}: ${its.length} planes" style="left:${(k * 100) / 7}%">${its
          .map((b) => `<i class="zg-wb ${bState(b, now)}" data-zk="${esc(b.key)}" style="--c:${b.color};top:${yW(b.s)}px;height:${Math.max(((b.e - b.s) / 60) * HW - 2, 5)}px">${b.e - b.s >= 60 ? sv(iconOf(b)) : ''}</i>`)
          .join('')}${d === app.day ? `<u class="zg-wnow" style="top:${yW(now)}px"></u>` : ''}<small>${fmtH(tot)}</small></button>`;
      })
      .join('');
    return `<div class="zg-wkv" style="height:${yW(END) + 34}px">${h}</div>`;
  }

  function monthHTML() {
    const first = `${zd.slice(0, 8)}01`;
    const last = addDays(`${zd.slice(0, 5)}${String(+zd.slice(5, 7) + 1).padStart(2, '0')}-01`.replace(/-13-01$/, '-01-01').replace(/^(\d{4})-01-01$/, (m, y) => m), -1);
    const end = zd.slice(5, 7) === '12' ? `${zd.slice(0, 4)}-12-31` : last;
    const items = itemsInRange(app.state, first, end);
    let c = 'LMXJVSD'.split('').map((x) => `<em>${x}</em>`).join('') + '<span></span>'.repeat(wd(first));
    for (let d = first; d <= end; d = addDays(d, 1)) {
      const cols = [...new Set(items.filter((i) => i.date === d).map((i) => i.color))].slice(0, 4);
      c += `<button class="zg-md${d === app.day ? ' td' : ''}${d < app.day ? ' past' : ''}${d === zd ? ' sel' : ''}" data-zmd="${d}" aria-label="${+d.slice(8)} de ${MESES[+d.slice(5, 7) - 1]}: ${items.filter((i) => i.date === d).length} planes"><b>${+d.slice(8)}</b><span class="zg-dt">${cols.map((x) => `<i style="--c:${x}"></i>`).join('')}</span></button>`;
    }
    return `<div class="zg-mgrid">${c}</div>`;
  }

  // ---------- título y resumen ----------
  const nCosas = (n) => (n === 1 ? 'cosa' : 'cosas');
  function head(now) {
    if (zm === 'w') {
      const days = weekDays();
      const t = timedOf(itemsInRange(app.state, days[0], days[6]));
      const tot = t.reduce((a, b) => a + (b.e - b.s), 0);
      const est = t.filter((b) => b.type === 'estudio' || b.source === 'study').reduce((a, b) => a + (b.e - b.s), 0);
      const thisWeek = days.includes(app.day);
      return [`${thisWeek ? 'Esta semana' : 'Esa semana'} tienes<br><em><span class="hzo" data-zn></span> h</em> planeadas.`, Math.round(tot / 60), `${est ? `<b>${fmtH(est)}</b> de estudio · ` : ''}mantén pulsado y desliza para ver cada bloque`];
    }
    if (zm === 'm') {
      const first = `${zd.slice(0, 8)}01`;
      const n = itemsInRange(app.state, first, addDays(first, 30)).filter((i) => i.date.slice(0, 7) === zd.slice(0, 7)).length;
      const mes = MESES[+zd.slice(5, 7) - 1];
      return [`${mes[0].toUpperCase() + mes.slice(1)}.<br><em><span class="hzo" data-zn></span> ${n === 1 ? 'plan' : 'planes'}</em> en tu agenda.`, n, 'Toca un día para verlo'];
    }
    const all = itemsInRange(app.state, zd, zd).filter((i) => i.date === zd);
    const t = timedOf(all);
    const done = all.filter((i) => i.done).length;
    const tot = t.reduce((a, b) => a + (b.e - b.s), 0);
    const dn = parseDay(zd);
    const name = `${FULLD[dn.getDay()]} ${dn.getDate()}`;
    if (zd === app.day) {
      const cur = t.find((b) => bState(b, now) === 'cur');
      const left = t.filter((b) => bState(b, now) === 'fut' && !b.done).length;
      const free = gapsOf(zd, t, now).reduce((a, g) => a + g[1], 0);
      const sum = all.length ? `<b>${done} de ${all.length}</b> hechos · ${free ? `<b>${fmtD(free)}</b> libres` : 'sin huecos libres'}` : free ? `<b>${fmtD(free)}</b> libres: toca un hueco para apuntar algo` : '';
      if (cur) return [`Ahora: <em>${esc(clean(cur.title).toLowerCase())}</em>.<br>${left ? `Luego <span class="hzo" data-zn></span> ${nCosas(left)} más.` : 'Y luego, libre.'}`, left || null, sum];
      if (left) return [`Te quedan<br><em><span class="hzo" data-zn></span> ${nCosas(left)}</em> hoy.`, left, sum];
      return [all.length ? 'Hoy,<br><em>todo hecho</em>.' : 'Hoy.<br><em>Día libre</em>.', null, sum];
    }
    if (zd < app.day) return all.length ? [`${name}.<br>Hiciste <em><span class="hzo" data-zn></span> de ${all.length}</em>.`, done, `${fmtD(tot)} en planes`] : [`${name}.<br><em>Día libre</em>.`, null, ''];
    if (!all.length) return [`${name}.<br><em>Día libre</em>.`, null, 'Toca un hueco para apuntar algo'];
    const hh = Math.round(tot / 30) / 2;
    return [`${name}.<br><em><span class="hzo" data-zn></span> h</em> ocupadas.`, String(hh).replace('.', ','), `${all.length} ${all.length === 1 ? 'plan' : 'planes'}${t.length ? ` · empiezas a las ${hm(Math.min(...t.map((b) => b.s)))}` : ''}`];
  }
  function paintHead(now) {
    const [t, n, s] = head(now);
    const T = q('.zg-title');
    if (T.dataset.k !== t) {
      T.dataset.k = t;
      T.innerHTML = t;
    }
    const o = T.querySelector('[data-zn]');
    if (o && n != null) odo(o, n);
    q('.zg-sum').innerHTML = s;
  }

  // ---------- pintar (con transición) ----------
  const vHTML = (now) => (zm === 'd' ? dayHTML(now) : zm === 'w' ? weekHTML(now) : monthHTML());
  function paint(anim, dir = 0, flip = false) {
    const now = nowMin();
    paintWeek();
    placeSeg(!shown);
    paintHead(now);
    const V = q('.zg-view');
    const html = vHTML(now);
    const sig = html;
    if (!anim && !flip && sig === lastSig) return;
    lastSig = sig;
    const first = {};
    if (flip) V.querySelectorAll('[data-zk]').forEach((e) => (first[e.dataset.zk] = e.getBoundingClientRect()));
    const swap = () => {
      V.innerHTML = html;
      ringId = null;
      growId = null;
      if (RM) return;
      if (flip) {
        let n = 0;
        V.querySelectorAll('[data-zk]').forEach((e) => {
          const a = first[e.dataset.zk];
          const b = e.getBoundingClientRect();
          if (a && b.width) {
            e.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.9,.25,1)' });
            e.firstElementChild?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 620 });
          } else e.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + (n++ % 12) * 16, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
        });
        V.querySelectorAll('.zg-hl,.zg-hlw,.zg-gap,.zg-now,.zg-col small,.zg-ad').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 260, fill: 'backwards' }));
      } else if (anim) {
        V.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
        if (zm !== 'd') [...V.querySelectorAll('.zg-col,.zg-md')].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 12, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
      }
    };
    if (anim && dir && !RM && !flip) V.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 24}px)` }], { duration: 140, easing: 'ease-in' }).onfinish = swap;
    else swap();
    if (zm === 'd' && flip) scrollToNow();
  }
  function scrollToNow() {
    const V = q('.zg-view');
    const m = zd === app.day ? nowMin() - 100 : 9 * 60 - 30;
    const y = V.offsetTop + ((Math.max(m, ast) - ast) / 60) * HD - 90;
    root.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
  }

  function goDay(d) {
    if (!d) return;
    if (d === zd && zm === 'd') return placeTile();
    const dir = d > zd ? 1 : -1;
    buzz(8);
    zd = d;
    SELID = null;
    if (zm !== 'd') return setMode('d');
    paint(true, dir);
  }
  function setMode(m) {
    if (m === zm) return placeSeg();
    const fl = (m === 'd' || m === 'w') && (zm === 'd' || zm === 'w');
    zm = m;
    SELID = null;
    buzz(6);
    paint(true, 0, fl);
  }
  function shift(n) {
    if (zm === 'd') return goDay(addDays(zd, n));
    if (zm === 'w') {
      zd = addDays(zd, 7 * n);
      buzz(8);
      return paint(true, n);
    }
    const d = parseDay(zd);
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    zd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    buzz(8);
    paint(true, n);
  }

  // ---------- tocar ----------
  function closeRems(ex) {
    root.querySelectorAll('.zg-rem.open').forEach((r) => r !== ex && r.classList.remove('open'));
  }
  function bindView(V) {
    V.addEventListener('click', (e) => {
      if (swallow) {
        swallow = false;
        return;
      }
      const rm = e.target.closest('[data-zrm]');
      if (rm) {
        const key = rm.closest('[data-zk]').dataset.zk;
        const m = +rm.dataset.zrm;
        ringId = m ? key : null;
        app.act(
          (st) => {
            const x = st.events.find((y) => y.id === key);
            if (!x) return;
            if (m) x.remindMin = m;
            else delete x.remindMin;
            x.dirty = true;
          },
          { label: m ? `🔔 Te aviso ${remTxt(m)} antes` : 'Aviso quitado', undoable: false },
        );
        buzz(m ? [6, 40, 6] : 5);
        if (m && !app.state.settings.notify?.on) setTimeout(() => toast('Para que te llegue, activa los avisos en ⚙️ Ajustes → Avisos en el iPhone'), 1400);
        return;
      }
      const rb = e.target.closest('.zg-rb');
      if (rb) {
        const r = rb.closest('.zg-rem');
        closeRems(r);
        r.classList.toggle('open');
        buzz(5);
        return;
      }
      closeRems();
      const ed = e.target.closest('[data-zedit]');
      if (ed) {
        const it = findItem(ed.closest('[data-zk]').dataset.zk, zd);
        SELID = null;
        if (it?.ref) app.views.agenda.openEvent(it.ref);
        return;
      }
      if (SELID) {
        const was = SELID;
        SELID = null;
        root.querySelectorAll('.zg-blk.sel').forEach((x) => x.classList.remove('sel'));
        // con uno elegido, tocar fuera solo lo suelta (como en la maqueta)
        if (!e.target.closest('.zg-blk') || e.target.closest('.zg-blk').dataset.zk === was) return;
      }
      const g = e.target.closest('.zg-gap');
      if (g) {
        const [s, l] = g.dataset.zgap.split(',').map(Number);
        const task = g.dataset.ztask && (app.state.tasks || []).find((t) => t.id === g.dataset.ztask);
        if (task) {
          const left = Math.max(15, (task.minutes || 60) - (task.doneMin || 0));
          const m = Math.min(l, Math.max(30, Math.min(left, 90)));
          let made = null;
          app.act((st) => (made = scheduleTask(st, task.id, { date: zd, start: fromMin(s), end: fromMin(s + m) }, uid)), { label: `Puesto: ${esc(task.title)}, ${hm(s)}–${hm(s + m)}` });
          if (made) growId = made.id;
          buzz([6, 30, 8]);
        } else app.views.agenda.openEvent(null, { date: zd, start: fromMin(s), end: fromMin(Math.min(s + 60, s + l)) });
        return;
      }
      const chip = e.target.closest('.zg-chip');
      if (chip) return openIt(chip.dataset.zk);
      const bl = e.target.closest('.zg-blk');
      if (bl) {
        const it = findItem(bl.dataset.zk, zd);
        if (!it) return;
        if (!isApp(it)) return openIt(it.key);
        const on = !it.done;
        bl.classList.toggle('on', on);
        bl.setAttribute('aria-pressed', on);
        buzz(on ? [8, 30, 8] : 5);
        setTimeout(() => app.views.agenda.setDone(it.ref, on), RM ? 0 : 480);
        return;
      }
      const col = e.target.closest('[data-zcol]');
      if (col) {
        zd = col.dataset.zcol;
        return setMode('d');
      }
      const md = e.target.closest('[data-zmd]');
      if (md) {
        zd = md.dataset.zmd;
        return setMode('d');
      }
      // hueco sin nada (antes de las 9, después de las 22…): nuevo evento a esa media hora
      const dv = e.target.closest('.zg-dayv');
      if (dv && zm === 'd') {
        const r = dv.getBoundingClientRect();
        const m = clamp(ast + Math.floor((((e.clientY - r.top) / HD) * 60) / 30) * 30, 0, END - 30);
        app.views.agenda.openEvent(null, { date: zd, start: fromMin(m), end: fromMin(Math.min(m + 60, END - 1)) });
      }
    });
    // tocar fuera de la vista (título, semana…) también suelta el bloque elegido
    root.addEventListener('click', (e) => {
      if (!SELID || V.contains(e.target)) return;
      SELID = null;
      root.querySelectorAll('.zg-blk.sel').forEach((x) => x.classList.remove('sel'));
    });
    V.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('zg-blk')) {
        e.preventDefault();
        e.target.click();
      }
    });

    // mantener pulsado = mover (de 15 en 15); asa = alargar; deslizar de lado = otro día
    let BD = null;
    let SW = null;
    let TP = null;
    const tip = q('.zg-tip');
    V.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      if (zm === 'w') return tipStart(e);
      SW = { x: e.clientX, y: e.clientY, id: e.pointerId };
      if (zm !== 'd') return;
      const bl = e.target.closest('.zg-blk.mv');
      if (!bl || e.target.closest('[data-zrem],[data-zedit]')) return;
      const it = findItem(bl.dataset.zk, zd);
      if (!it?.ref) return;
      const s0 = toMin(it.start);
      const d0 = Math.max(15, toMin(it.end) - s0);
      const rz = !!e.target.closest('.zg-rz') && bl.classList.contains('sel');
      BD = { el: bl, key: it.key, s: s0, d: d0, s0, d0, y0: e.clientY, x0: e.clientX, id: e.pointerId, mode: rz ? 'rz' : 'mv', lifted: false };
      const lift = () => {
        if (!BD) return;
        BD.lifted = true;
        SW = null;
        bl.classList.add('lift');
        buzz(12);
        try {
          V.setPointerCapture(BD.id);
        } catch {
          /* sin captura también funciona */
        }
        swallow = true;
      };
      if (rz) {
        e.preventDefault();
        lift();
      } else BD.t = setTimeout(lift, 320);
    });
    V.addEventListener('pointermove', (e) => {
      if (TP) return tipMove(e);
      if (!BD || e.pointerId !== BD.id) return;
      if (!BD.lifted) {
        if (Math.hypot(e.clientX - BD.x0, e.clientY - BD.y0) > 8) {
          clearTimeout(BD.t);
          BD = null;
        }
        return;
      }
      const dy = e.clientY - BD.y0;
      const yD = (m) => ((m - ast) / 60) * HD;
      const tm = BD.el.querySelector('small');
      if (BD.mode === 'mv') {
        const raw = BD.s0 + (dy / HD) * 60;
        const max = END - 15 - BD.d;
        const vis = raw < 0 ? raw * 0.25 : raw > max ? max + (raw - max) * 0.25 : raw;
        BD.el.style.top = yD(vis) + 2 + 'px';
        const sn = clamp(Math.round(raw / 15) * 15, 0, max);
        if (sn !== BD.s) {
          BD.s = sn;
          buzz(3);
          tm.textContent = `${hm(BD.s)} – ${hm(BD.s + BD.d)}`;
        }
        BD.vis = vis;
      } else {
        const raw = BD.d0 + (dy / HD) * 60;
        const max = END - 1 - BD.s;
        const vis = raw < 15 ? 15 + (raw - 15) * 0.25 : raw > max ? max + (raw - max) * 0.25 : raw;
        BD.el.style.height = (vis / 60) * HD - 4 + 'px';
        const sn = clamp(Math.round(raw / 15) * 15, 15, max);
        if (sn !== BD.d) {
          BD.d = sn;
          buzz(3);
          tm.textContent = `${hm(BD.s)} – ${hm(BD.s + BD.d)} · ${fmtD(BD.d)}`;
        }
        BD.vis = vis;
      }
    });
    const end = (e) => {
      if (TP) return tipEnd(e);
      if (SW && e.pointerId === SW.id && e.type === 'pointerup' && !(BD && BD.lifted)) {
        const dx = e.clientX - SW.x;
        const dy = e.clientY - SW.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) {
          swallow = true;
          setTimeout(() => (swallow = false), 350);
          shift(dx < 0 ? 1 : -1);
        }
      }
      SW = null;
      if (!BD || e.pointerId !== BD.id) return;
      clearTimeout(BD.t);
      const g = BD;
      BD = null;
      if (!g.lifted) return;
      g.el.classList.remove('lift');
      setTimeout(() => (swallow = false), 350);
      SELID = g.key;
      const changed = g.s !== g.s0 || g.d !== g.d0;
      const save = () => {
        if (!changed) {
          lastSig = '';
          return paint(false);
        }
        app.act(
          (st) => {
            const x = st.events.find((y) => y.id === g.key);
            if (!x) return;
            Object.assign(x, { start: fromMin(g.s), end: fromMin(g.s + g.d), dirty: true });
          },
          { label: g.mode === 'mv' ? `Movido a las ${hm(g.s)}` : `Ahora dura ${fmtD(g.d)}`, silent: true },
        );
      };
      if (g.vis == null || RM) return save();
      const yD = (m) => ((m - ast) / 60) * HD;
      const sp = new Spr(g.vis, { k: 520, c: 30 }, (v) => {
        if (g.mode === 'mv') g.el.style.top = yD(v) + 2 + 'px';
        else g.el.style.height = (v / 60) * HD - 4 + 'px';
      });
      sp.to(g.mode === 'mv' ? g.s : g.d);
      setTimeout(save, 420);
      buzz(6);
    };
    V.addEventListener('pointerup', end);
    V.addEventListener('pointercancel', end);
    root.addEventListener(
      'touchmove',
      (e) => {
        if ((BD && BD.lifted) || TP?.on) e.preventDefault();
      },
      { passive: false },
    );

    // Semana: mantener y deslizar enseña un globito con qué es cada bloque o cuánto hueco libre hay
    function tipStart(e) {
      TP = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
      TP.t = setTimeout(() => {
        if (!TP) return;
        TP.on = true;
        swallow = true;
        buzz(10);
        try {
          V.setPointerCapture(TP.id);
        } catch {
          /* sin captura también funciona */
        }
        tipAt(TP.x, TP.y);
      }, 260);
    }
    function tipMove(e) {
      if (e.pointerId !== TP.id) return;
      if (!TP.on) {
        if (Math.hypot(e.clientX - TP.x, e.clientY - TP.y) > 8) {
          clearTimeout(TP.t);
          TP = null;
        }
        return;
      }
      tipAt(e.clientX, e.clientY);
    }
    function tipEnd(e) {
      if (e.pointerId !== TP.id) return;
      clearTimeout(TP.t);
      const was = TP.on;
      TP = null;
      tip.classList.remove('on');
      V.querySelectorAll('.zg-wb.hi').forEach((x) => x.classList.remove('hi'));
      if (was) setTimeout(() => (swallow = false), 350);
      else if (Math.abs(e.clientX - (e.clientX || 0)) === 0) {
        /* toque normal: lo atiende el click */
      }
    }
    function tipAt(x, y) {
      const W = V.querySelector('.zg-wkv');
      if (!W) return;
      const r = W.getBoundingClientRect();
      const A = q('#ag2').getBoundingClientRect();
      const days = weekDays();
      const k = clamp(Math.floor((x - r.left) / (r.width / 7)), 0, 6);
      const m = clamp(Math.round((((y - r.top - 6) / HW) * 60 + wst) / 15) * 15, wst, END);
      const its = timedOf(itemsInRange(app.state, days[k], days[k])).sort((a, b) => a.s - b.s);
      const b = its.find((i) => m >= i.s && m < i.e);
      V.querySelectorAll('.zg-wb.hi').forEach((x) => x.classList.remove('hi'));
      let html;
      if (b) {
        V.querySelector(`.zg-col[data-zcol="${days[k]}"] [data-zk="${CSS.escape(b.key)}"]`)?.classList.add('hi');
        html = `<b>${sv(iconOf(b))}${esc(clean(b.title))}</b><small>${DIAS[k][0] + DIAS[k].slice(1).toLowerCase()} · ${hm(b.s)} – ${hm(b.e)}</small>`;
      } else {
        let a = wst;
        let z = END;
        for (const i of its) {
          if (i.e <= m) a = Math.max(a, i.e);
          else if (i.s > m) {
            z = i.s;
            break;
          }
        }
        html = `<b class="fr">${fmtD(z - a)} libre${z - a >= 120 ? 's' : ''}</b><small>${DIAS[k][0] + DIAS[k].slice(1).toLowerCase()} · ${hm(a)} – ${hm(z % 1440)}</small>`;
      }
      if (tip.dataset.h !== html) {
        tip.dataset.h = html;
        tip.innerHTML = html;
        buzz(3);
      }
      tip.style.left = clamp(x - A.left, 90, A.width - 90) + 'px';
      tip.style.top = y - A.top - 26 + 'px';
      tip.classList.add('on');
    }
  }

  function openIt(key) {
    const it = findItem(key, zd);
    if (!it) return;
    if (isApp(it)) return app.views.agenda.openEvent(it.ref);
    app.views.agenda.openItemAt(key, it.date);
  }

  // ---------- desde fuera ----------
  function render() {
    if (!built) build();
    if (!visible() && shown) {
      lastSig = ''; // se repinta al volver
      return;
    }
    paint(false);
  }
  function show() {
    if (!built) build();
    const first = !shown;
    shown = true;
    if (first) zd = app.day;
    lastSig = '';
    requestAnimationFrame(() => {
      paint(false);
      placeTile(true);
      placeSeg(true);
    });
  }
  addEventListener('resize', () => built && (placeTile(true), placeSeg(true)));
  return { render, show };
}

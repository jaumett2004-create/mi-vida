// «Estudios» de Halo: tu estantería (cada asignatura, un libro), el tiempo y a estudiar. Mientras corre
// el temporizador no se ve nada más. Lo de dentro (plan,
// tarjetas, test, progreso) lo pinta la pestaña de siempre (views/atpl.js → .halo), con sus
// mismas funciones y datos. Clases con «sd-» para no chocar.
import { courseArt } from '../studyart.js';
import { ic as dib } from '../icons.js';
import { dropTimer } from '../views/atpl.js';
import * as A from '../../state/atpl.js';
import * as C from '../../state/courses.js';
import { uid } from '../../state/store.js';
import { dueCards } from '../../state/srs.js';
import { addDays, weekStart, diffDays } from '../../state/dates.js';
import { esc, hm, toast } from '../dom.js';
import { sfx } from '../fx.js';
import { buzz, RM } from '../motion.js';
import { dm } from './dots.js';

const DS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const COLS = ['lime', 'ice', 'sand', 'plum', 'mint', 'violet', 'fire', 'cyan'];
const LENS = [15, 25, 45, 60];
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const inDays = (n) => (n === 0 ? '¡hoy!' : n === 1 ? 'mañana' : `en ${n} días`);

export function mountEstudiosH(app) {
  const view = document.getElementById('view-atpl');
  const base = app.views.atpl;
  const H = base.halo;
  const [baseRender, baseShow] = [base.render, base.onShow]; // las de siempre, antes de cambiarlas
  const root = document.createElement('div');
  root.id = 'sth';
  const old = document.createElement('div');
  old.id = 'sd-old';
  const head = document.createElement('div');
  head.className = 'ax-top sd-back';
  head.innerHTML = `<button class="ax-cb" aria-label="Volver a Estudios">${ic('<path d="M15 6l-6 6 6 6"/>')}</button><b></b>`;
  const inner = document.createElement('div');
  old.append(head, inner);
  view.innerHTML = '';
  view.append(root, old);
  root.innerHTML = `
    <div class="ax-top"><b>Estudios</b></div>
    <div class="sd-row sd-cs" data-cs></div>
    <div data-none hidden><h2 class="sd-h">¿Qué estás estudiando?</h2><p class="sd-p">Empieza ya con el cronómetro. El curso y las asignaturas, cuando quieras.</p><button class="bo-go lime" data-quick>Empezar 25 minutos</button><button class="sd-alt" data-ncourse>Crear mi curso con asignaturas</button></div>
    <div data-main>
      <div class="bo-run" data-run>
        <h2 data-lbl></h2><p data-end></p>
        <div class="sd-tmr" data-tmr><svg data-w viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="M0 26C50 6 90 6 140 24S240 44 290 24 370 8 400 26C450 6 490 6 540 24S640 44 690 24 770 8 800 26V400H0z"/><path d="M0 34C60 50 100 48 150 32S250 12 300 30 370 42 400 34C460 50 500 48 550 32S650 12 700 30 770 42 800 34V400H0z"/></svg><span data-clk></span></div>
        <div data-bt></div>
      </div>
      <div data-idle>
        <div class="bo-sh" data-sh role="group" aria-label="Tus asignaturas"></div>
        <div data-det></div>
        <div data-pickers><div class="bo-seg" data-lens role="group" aria-label="Cuánto tiempo"></div><button class="bo-go" data-start></button><div class="bo-lk"><button data-rest></button><button data-pomo>Cambiar tiempos</button></div></div>
      </div>
      <div class="bo-wk" data-week><div class="mo-h"><h3></h3><p></p></div><div class="bo-w" data-wk></div></div>
      <div data-more><div class="mo-h"><h3>Más para estudiar</h3></div><div data-tools></div>
      <div class="sd-two"><button data-ecourse>Editar curso</button><button data-ncourse>Otro curso</button></div></div>
    </div>`;
  const q = (s) => root.querySelector(s);
  // los toques de la portada se quedan aquí: la pestaña de siempre también escucha en #view-atpl
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());
  H.into(inner);

  let free = false; // sin límite de tiempo
  let tick = 0;
  let was = null;
  const main = q('[data-main]');
  const colorOf = (id) => COLS[Math.max(0, H.subjects().findIndex((s) => s.id === id)) % COLS.length];
  const timer = () => app.state.atpl.timer;

  /** Portada u otra pantalla: lo decide lo que tenga abierto la pestaña de siempre. */
  function screen() {
    const s = H.screen();
    view.classList.toggle('sd-in', !!s);
    head.querySelector('b').textContent = s || '';
    if (s !== was) view.scrollTo?.({ top: 0, behavior: 'instant' });
    was = s;
    return s;
  }
  H.onPaint(() => !screen() && draw());

  function clock() {
    const t = timer();
    if (!t) return;
    const ms = A.timerElapsedMs(t);
    const len = A.timerLen(app.state, t);
    if (len !== null && ms >= len * 60000) return H.finishTimer(true);
    const sec = Math.floor((len !== null ? Math.max(0, len * 60000 - ms) : ms) / 1000);
    const h = Math.floor(sec / 3600);
    const p2 = (n) => String(n).padStart(2, '0');
    dm(q('[data-clk]'), `${h ? `${h}:` : ''}${p2(Math.floor((sec % 3600) / 60))}:${p2(sec % 60)}`);
    q('[data-clk]').classList.toggle('long', h > 0);
    // el círculo se va llenando; sin límite de tiempo, se llena cada hora
    const p = len !== null ? ms / (len * 60000) : (ms % 3600000) / 3600000;
    q('[data-w]').style.setProperty('--y', `${Math.round((1 - Math.min(1, p)) * 1000) / 10}%`);
    q('[data-end]').textContent = t.pausedAt ? 'En pausa' : len === null ? 'Sin límite de tiempo' : `Acabas a las ${new Date(Date.now() + sec * 1000).toTimeString().slice(0, 5)}`;
  }

  function draw() {
    const st = app.state;
    const cur = H.course();
    q('[data-none]').hidden = !!cur;
    q('[data-main]').hidden = !cur;
    const cs = q('[data-cs]');
    cs.hidden = st.atpl.courses.length < 2;
    cs.innerHTML = st.atpl.courses.map((c) => `<button data-course="${c.id}" class="${c.id === cur?.id ? 'on' : ''}">${courseArt(c)} ${esc(c.name)}</button>`).join('');
    if (!cur) return;
    const list = H.subjects();
    const t = timer();
    const rest = t?.mode === 'descanso';
    const pick = H.pick();
    const tint = rest ? 'sand' : pick ? colorOf(pick) : 'lime';
    main.classList.remove(...COLS);
    main.classList.add(tint);
    document.getElementById('app').dataset.tint = tint;
    root.classList.toggle('on', !!t);
    q('[data-run]').hidden = !t;
    for (const k of ['idle', 'week', 'more']) q(`[data-${k}]`).hidden = !!t;
    if (t) {
      q('[data-lbl]').textContent = rest ? 'Descanso' : H.subjName(t.subjectId);
      q('[data-tmr]').classList.toggle('run', !t.pausedAt);
      q('[data-bt]').innerHTML = rest
        ? '<button class="bo-go w" data-stop>Terminar descanso</button>'
        : `<button class="bo-go w" ${t.pausedAt ? 'data-resume>Seguir' : 'data-pause>Pausa'}</button><div class="bo-lk"><button data-stop>Terminar y guardar</button><button data-drop>Descartar</button></div>`;
      return clock();
    }
    drawShelf(list, pick);
    drawDetail(list, pick);

    // tiempo
    const po = A.pomoOf(st);
    const lens = LENS.includes(po.work) ? LENS : [...LENS, po.work].sort((a, b) => a - b);
    const lb = q('[data-lens]');
    lb.style.setProperty('--n', lens.length + 1);
    lb.innerHTML = `${lens.map((m) => `<button data-len="${m}" class="${!free && m === po.work ? 'on' : ''}" aria-pressed="${!free && m === po.work}">${m} min</button>`).join('')}<button data-free class="${free ? 'on' : ''}" aria-pressed="${free}">Sin límite</button>`;
    q('[data-pickers] [data-start]').textContent = free ? 'Estudiar sin límite' : `Estudiar ${po.work} min`;
    q('[data-rest]').textContent = `Descanso de ${po.rest} min`;

    drawWeek(list);

    const due = dueCards(st.cards, app.day).length;
    const T = [['plan', 'calendar', 'ice', 'Plan', 'Qué toca cada día'], ['tarjetas', 'journal', 'plum', 'Tarjetas', due ? `${due} para repasar hoy` : 'Preguntas y respuestas para memorizar'], ['progreso', 'trend', 'mint', 'Progreso', 'Tus horas y semanas']];
    q('[data-tools]').innerHTML = T.map(([k, i, c, n, d]) => `<button class="ha-row ${c}" data-open="${k}"><i>${dib(i)}</i><span>${n}<small>${d}</small></span><em aria-hidden="true">›</em></button>`).join('');
  }

  const examIn = (s) => {
    const d = C.examOf(app.state, s);
    return s.status !== 'aprobada' && d && d >= app.day ? diffDays(app.day, d) : null;
  };
  let sig = '';
  function drawShelf(list, pick) {
    const box = q('[data-sh]');
    const books = [...list].sort((a, b) => (a.status === 'aprobada') - (b.status === 'aprobada')); // las aprobadas, al final
    const now = JSON.stringify(books.map((s) => [s.id, s.name, s.status, examIn(s)]));
    if (now !== sig) {
      sig = now;
      box.innerHTML = `${books.map((s) => {
        const n = examIn(s);
        return `<button class="bo-b ${colorOf(s.id)}${s.name.length > 16 ? ' xl' : s.name.length > 10 ? ' lg' : ''}" data-pick="${s.id}"><small>${s.status === 'aprobada' ? '✓' : n === null ? '' : `Examen<b>${n ? `${n} d` : 'hoy'}</b>`}</small><span>${esc(s.name)}</span></button>`;
      }).join('')}<button class="bo-b add" data-new>${ic('<path d="M12 6v12M6 12h12"/>')}<small>Nueva</small></button>`;
      requestAnimationFrame(() => {
        const on = box.querySelector('.on');
        if (on && on.offsetLeft + on.offsetWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - 60;
      });
    }
    box.querySelectorAll('[data-pick]').forEach((b) => {
      b.classList.toggle('on', b.dataset.pick === pick);
      b.setAttribute('aria-pressed', b.dataset.pick === pick);
    });
  }

  function drawDetail(list, pick) {
    const st = app.state;
    const s = list.find((x) => x.id === pick);
    q('[data-pickers]').hidden = !s;
    if (!s) {
      q('[data-det]').innerHTML = '<div class="bo-d"><h2>Tu estantería está vacía</h2><p>Pon tu primera asignatura con «Nueva», o empieza a estudiar ya.</p></div><button class="bo-go" data-quick>Empezar 25 minutos</button>';
      return;
    }
    const mins = A.minutesBySubject(st)[s.id];
    const n = examIn(s);
    let meta = '';
    if (s.kind === 'temas') {
      const p = C.topicProgress(s);
      meta = p.total ? `${p.studied} de ${p.total} temas` : '';
    } else if (s.kind === 'preguntas') {
      const x = C.questionStats(s);
      meta = x.count ? `${x.count} preguntas` : '';
    }
    const done = [mins ? `Llevas ${hm(mins)}` : 'Aún sin horas', meta].filter(Boolean).join(' y ');
    const first = s.status === 'aprobada' ? `Aprobada${s.grade ? ` con ${esc(String(s.grade))}` : ''}.` : n === null ? '' : `Examen ${inDays(n)}.`;
    q('[data-det]').innerHTML = `<div class="bo-d${list.some((x) => x.name.length > 16) ? ' two' : ''}"><h2${s.name.length > 16 ? ' class="xl"' : ''}>${esc(s.name)}</h2><button class="mo-pill" data-subj="${s.id}" aria-label="Abrir ${esc(s.name)}">Abrir ›</button><p>${first ? `<b>${first}</b> ` : ''}${done}.</p></div>`;
  }

  /** La semana: cada día, los minutos de cada asignatura con el color de su libro. */
  function drawWeek(list) {
    const ws = weekStart(app.day);
    const by = {};
    const days = DS.map((_, i) => {
      const d = addDays(ws, i);
      const m = {};
      for (const x of app.state.atpl.sessions) if (x.date === d) by[x.subjectId] = (by[x.subjectId] || 0) + x.minutes, (m[x.subjectId] = (m[x.subjectId] || 0) + x.minutes);
      return { d, m: Object.entries(m), sum: Object.values(m).reduce((a, b) => a + b, 0) };
    });
    // de otro curso: el color que tiene su libro allí
    const other = (id) => {
      const x = app.state.atpl.subjects.find((s) => s.id === id);
      return x ? COLS[Math.max(0, C.subjectsOf(app.state, x.courseId).findIndex((s) => s.id === id)) % COLS.length] : 'otra';
    };
    const total = days.reduce((a, x) => a + x.sum, 0);
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]);
    q('[data-week] h3').textContent = total ? `${hm(total)} esta semana` : 'Esta semana aún no has estudiado';
    q('[data-week] p').textContent = !total ? 'Con 15 minutos ya empiezas.' : top.length > 1 ? `Lo que más, ${H.subjName(top[0][0])}.` : '';
    const wk = q('[data-wk]');
    wk.hidden = !total;
    const mx = Math.max(60, ...days.map((x) => x.sum));
    wk.innerHTML = days.map((x, i) => `<div class="${x.sum ? '' : 'z'}${x.d === app.day ? ' s' : ''}"${x.sum ? ` title="${hm(x.sum)}"` : ''}><small>${x.sum ? (x.sum < 60 ? `${x.sum} min` : `${Math.floor(x.sum / 60)}:${String(x.sum % 60).padStart(2, '0')} h`) : ''}</small>${x.sum ? x.m.map(([id, m]) => `<i class="${list.some((s) => s.id === id) ? colorOf(id) : other(id)}" style="height:${Math.max(6, (m / mx) * 88)}px"></i>`).join('') : '<i></i>'}${DS[i]}</div>`).join('');
  }

  head.querySelector('button').addEventListener('click', (e) => {
    e.stopPropagation();
    buzz(5);
    H.open('asignaturas');
  });

  const quiet = { undoable: false, silent: true };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    buzz(5);
    if (d.course) return app.act((st) => void (st.atpl.course = d.course), quiet);
    if (d.new !== undefined) return H.openSubjectEditor(null);
    if (d.ncourse !== undefined) return H.openNewCourse();
    if (d.ecourse !== undefined) return H.openCourseEditor();
    if (d.open) return H.open(d.open);
    if (d.subj) return H.open('asignaturas', d.subj);
    if (d.pick) {
      if (d.pick === H.pick()) return;
      H.setPick(d.pick);
      draw();
      if (!RM) q('[data-det]').animate([{ opacity: 0.2 }, { opacity: 1 }], 220);
      return b.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
    }
    if (d.len) {
      free = false;
      const work = +d.len;
      if (work === A.pomoOf(app.state).work) return draw();
      return app.act((st) => void (st.atpl.pomo = { ...A.pomoOf(st), work }), quiet);
    }
    if (d.free !== undefined) return (free = true), draw();
    if (d.pomo !== undefined) return (free = false), H.openPomo();
    if (d.start !== undefined) {
      const id = H.pick();
      if (!id) return toast('Añade primero una asignatura.');
      H.setPick(id);
      app.act((st) => void A.startTimer(st, id, free ? 'libre' : 'pomodoro'), quiet);
      return sfx.complete();
    }
    if (d.quick !== undefined) {
      // sin curso o sin asignaturas: se crea una sencilla para que los minutos queden apuntados
      app.act((st) => {
        const cid = C.courseOf(st, st.atpl.course)?.id ?? C.addCourse(st, uid, { template: 'carrera', name: 'Mis estudios' });
        const s = C.subjectsOf(st, cid)[0] ?? C.addSubject(st, uid, cid, { name: 'Estudio', kind: 'horas', status: 'estudiando' });
        A.startTimer(st, s.id, 'pomodoro').len = 25;
      }, quiet);
      return sfx.complete();
    }
    if (d.rest !== undefined) return H.startRest();
    if (d.pause !== undefined) return app.act((st) => A.pauseTimer(st), quiet);
    if (d.resume !== undefined) return app.act((st) => A.resumeTimer(st), quiet);
    if (d.stop !== undefined) return H.finishTimer(false);
    if (d.drop !== undefined) dropTimer(app);
  });

  return {
    render() {
      baseRender(); // al acabar avisa (onPaint) y se pinta la portada
    },
    show() {
      baseShow(); // guarda el pomodoro que terminó con la app cerrada
      if (!screen()) draw();
      clearInterval(tick);
      tick = setInterval(() => {
        const t = timer();
        if (app.tab !== 'atpl') return clearInterval(tick);
        H.keepAwake(!!t && !t.pausedAt); // pantalla encendida mientras estudias
        if (t && !H.screen()) clock();
        else if (t && A.timerLen(app.state, t) !== null && A.timerElapsedMs(t) >= A.timerLen(app.state, t) * 60000) H.finishTimer(true);
      }, 500);
    },
  };
}

// «Estudios» de Halo: portada con el temporizador, exámenes, semana y asignaturas. Lo de dentro (plan,
// tarjetas, test, progreso, METAR) lo pinta la pestaña de siempre (views/atpl.js → .halo), con sus
// mismas funciones y datos. Clases con «sd-» para no chocar.
import { courseArt } from '../studyart.js';
import { dropTimer } from '../views/atpl.js';
import * as A from '../../state/atpl.js';
import * as C from '../../state/courses.js';
import { uid } from '../../state/store.js';
import { dueCards } from '../../state/srs.js';
import { addDays, weekStart, diffDays, shortDate } from '../../state/dates.js';
import { esc, fmt, hm, toast } from '../dom.js';
import { sfx } from '../fx.js';
import { buzz } from '../motion.js';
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
    <div class="ax-top"><b>Estudios</b><button class="ax-cb" data-new aria-label="Asignatura nueva">${ic('<path d="M12 6v12M6 12h12"/>')}</button></div>
    <div class="sd-row sd-cs" data-cs></div>
    <div data-none hidden><h2 class="sd-h">¿Qué estás estudiando?</h2><p class="sd-p">Empieza ya con el cronómetro. El curso y las asignaturas, cuando quieras.</p><button class="hh lime sd-go" data-quick>Empezar 25 minutos</button><button class="sd-alt" data-ncourse>Crear mi curso con asignaturas</button></div>
    <div data-main>
      <div class="sd-tmr" data-tmr><i class="ring" data-ring></i><div class="in"><span data-clk></span><small data-lbl></small></div></div>
      <div data-pickers><div class="sd-row" data-subs></div><div class="sd-row sd-len" data-lens></div></div>
      <div class="sd-bt" data-bt></div>
      <div data-exs><div class="sd-sec">Próximos exámenes</div><div class="sd-row" data-ex></div></div>
      <div class="sd-tools" data-tools></div>
      <div class="sd-sec">Esta semana<span data-wt></span></div><div class="sd-bar" data-wk></div>
      <div class="sd-sec">Asignaturas<span data-ap></span></div><div data-list></div>
      <div class="sd-two"><button data-ecourse>Editar curso</button><button data-ncourse>Otro curso</button></div>
    </div>`;
  const q = (s) => root.querySelector(s);
  // los toques de la portada se quedan aquí: la pestaña de siempre también escucha en #view-atpl
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());
  H.into(inner);

  let free = false; // sin límite de tiempo
  let tick = 0;
  let was = null;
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
    const ms = A.timerElapsedMs(t);
    const len = t ? A.timerLen(app.state, t) : free ? null : A.pomoOf(app.state).work;
    if (t && len !== null && ms >= len * 60000) return H.finishTimer(true);
    const sec = Math.floor((len !== null ? Math.max(0, len * 60000 - ms) : ms) / 1000);
    const h = Math.floor(sec / 3600);
    const p2 = (n) => String(n).padStart(2, '0');
    dm(q('[data-clk]'), `${h ? `${h}:` : ''}${p2(Math.floor((sec % 3600) / 60))}:${p2(sec % 60)}`);
    q('[data-clk]').classList.toggle('long', h > 0);
    q('[data-ring]').style.setProperty('--p', `${Math.min(100, (len !== null ? ms / (len * 60000) : (ms % 3600000) / 3600000) * 100)}%`);
  }

  function buttons(t, rest) {
    if (!t) return `<button class="hh lime sd-go" data-start>Empezar</button><button data-rest>Descanso de ${A.pomoOf(app.state).rest} min</button>`;
    if (rest) return '<button class="hh sand sd-go" data-stop>Terminar descanso</button>';
    return `<button class="hh lime sd-go" ${t.pausedAt ? 'data-resume>Seguir' : 'data-pause>Pausa'}</button><div class="sd-two"><button data-stop>Terminar y guardar</button><button data-drop>Descartar</button></div>`;
  }

  function draw() {
    const st = app.state;
    const cur = H.course();
    q('[data-none]').hidden = !!cur;
    q('[data-main]').hidden = !cur;
    q('[data-new]').hidden = !cur;
    const cs = q('[data-cs]');
    cs.hidden = st.atpl.courses.length < 2;
    cs.innerHTML = st.atpl.courses.map((c) => `<button data-course="${c.id}" class="${c.id === cur?.id ? 'on' : ''}">${courseArt(c)} ${esc(c.name)}</button>`).join('');
    if (!cur) return;
    const list = H.subjects();
    const t = timer();
    const rest = t?.mode === 'descanso';
    const pick = H.pick();

    // temporizador
    q('[data-tmr]').className = `sd-tmr${t && !t.pausedAt ? ' run' : ''}${rest ? ' rest' : ''}`;
    q('[data-lbl]').textContent = rest ? 'Descanso' : t?.pausedAt ? 'En pausa' : pick ? H.subjName(pick) : 'Añade una asignatura';
    q('[data-pickers]').hidden = !!t;
    if (!t) {
      const po = A.pomoOf(st);
      const lens = LENS.includes(po.work) ? LENS : [...LENS, po.work].sort((a, b) => a - b);
      const box = q('[data-subs]');
      const x = box.scrollLeft;
      box.innerHTML = list.filter((s) => s.status !== 'aprobada' || s.id === pick).map((s) => `<button data-pick="${s.id}" class="${colorOf(s.id)}${s.id === pick ? ' on' : ''}" aria-pressed="${s.id === pick}"><i></i>${esc(s.name)}</button>`).join('');
      box.scrollLeft = x;
      q('[data-lens]').innerHTML = `${lens.map((m) => `<button data-len="${m}" class="${!free && m === po.work ? 'on' : ''}">${m} min</button>`).join('')}<button data-free class="${free ? 'on' : ''}">Libre</button><button data-pomo aria-label="Elegir otros tiempos de estudio y descanso">Otro…</button>`;
    }
    q('[data-bt]').innerHTML = pick || t ? buttons(t, rest) : '<button class="hh lime sd-go" data-quick>Empezar 25 minutos</button><button data-new>Añadir asignatura</button>';
    clock();

    // exámenes
    const ex = list.filter((s) => s.status !== 'aprobada').map((s) => ({ s, d: C.examOf(st, s) })).filter((x) => x.d && x.d >= app.day).sort((a, b) => a.d.localeCompare(b.d));
    q('[data-exs]').hidden = !ex.length;
    q('[data-ex]').innerHTML = ex.slice(0, 8).map(({ s, d }) => `<button class="hh sd-ex ${colorOf(s.id)}" data-subj="${s.id}"><small>${shortDate(d)}</small><b>${esc(s.name)}</b><small>${inDays(diffDays(app.day, d))}</small></button>`).join('');

    // lo de dentro
    const due = dueCards(st.cards, app.day).length;
    const T = [['plan', 'Plan', 'Qué toca cada día', 'ice'], ['tarjetas', 'Tarjetas', due ? `${due} para hoy` : 'Para memorizar', 'plum'], ['progreso', 'Progreso', 'Tus horas y semanas', 'mint']];
    if (H.airTools()) T.push(['meteo', 'METAR', 'El tiempo en tus aeropuertos', 'cyan']);
    q('[data-tools]').innerHTML = T.map(([k, n, d, c]) => `<button class="hh ${c}${T.length % 2 && k === 'progreso' ? ' w' : ''}" data-open="${k}"><b>${n}</b><small>${d}</small></button>`).join('');

    // semana
    const ws = weekStart(app.day);
    const mins = DS.map((_, i) => A.minutesBetween(st, addDays(ws, i), addDays(ws, i)));
    const mx = Math.max(60, ...mins);
    q('[data-wt]').textContent = hm(mins.reduce((a, b) => a + b, 0));
    q('[data-wk]').innerHTML = mins.map((m, i) => `<div class="${m ? '' : 'z'}${addDays(ws, i) === app.day ? ' s' : ''}"${m ? ` title="${hm(m)}"` : ''}><small>${m ? (m < 60 ? `${m} min` : `${fmt(m / 60, 1)} h`) : ''}</small><i style="height:${Math.max(6, (m / mx) * 92)}px"></i>${DS[i]}</div>`).join('');

    // asignaturas
    const by = A.minutesBySubject(st);
    const ap = list.filter((s) => s.status === 'aprobada').length;
    q('[data-ap]').textContent = list.length ? `${ap} de ${list.length} aprobadas` : '';
    q('[data-list]').innerHTML = list.map((s) => {
      const d = C.examOf(st, s);
      let pct = null;
      let meta = '';
      if (s.kind === 'temas') {
        const p = C.topicProgress(s);
        pct = p.total ? p.studied / p.total : 0;
        meta = p.total ? `${p.studied} de ${p.total} temas` : 'Sin temas aún';
      } else if (s.kind === 'preguntas') {
        const x = C.questionStats(s);
        pct = x.pct;
        meta = x.count ? `${x.count} preguntas` : 'Sin preguntas aún';
      } else meta = by[s.id] ? `${hm(by[s.id])} estudiadas` : 'Sin horas aún';
      const ok = s.status === 'aprobada';
      if (ok) meta = s.grade ? `Aprobada con ${esc(String(s.grade))}` : 'Aprobada';
      else if (d && d >= app.day) meta += ` · examen ${inDays(diffDays(app.day, d))}`;
      return `<button class="sd-su ${colorOf(s.id)}${ok ? ' ok' : ''}" data-subj="${s.id}"><i>${ok ? '✓' : ''}</i><span><b>${esc(s.name)}</b><small>${meta}</small></span>${pct !== null && !ok ? `<span class="mb" role="img" aria-label="${Math.round(pct * 100)} %"><em style="width:${Math.round(pct * 100)}%"></em></span>` : ''}</button>`;
    }).join('') || '<p class="sd-p">Aún no hay asignaturas en este curso. Añade la primera con ＋.</p>';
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
    if (d.pick) return H.setPick(d.pick), draw();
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

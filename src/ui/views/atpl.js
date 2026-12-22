// Pestaña ESTUDIOS (antes ATPL): cursos con asignaturas por temas, por preguntas o por horas;
// plan automático, temporizador, tarjetas de repaso, progreso y, en cursos de aviación, METAR.
import { ic, emoIc } from '../icons.js';
import { courseArt, coursePicker, readCourseArt } from '../studyart.js';
import * as A from '../../state/atpl.js';
import { GRADES, newCard, review, dueCards, previewIntervals } from '../../state/srs.js';
import { uid } from '../../state/store.js';
import { shortDate, weekStart, addDays, diffDays } from '../../state/dates.js';
import { $, esc, fmt, hm, toast, openSheet, closeSheet, ask } from '../dom.js';
import { sfx, haptic, confetti } from '../fx.js';
import { barChart, hbars, dataTable } from '../charts.js';
import { bindRadios } from './hoy.js';
import * as SP from '../../state/studyplan.js';
import * as C from '../../state/courses.js';
import { createKinds } from '../study-kinds.js';
import { loadWeather, meteoHtml, openAirports, DEFAULT_AIRPORTS } from '../meteo.js';

const AQUA = '#00a888';
const SUBS = [
  { key: 'asignaturas', name: 'Materias' },
  { key: 'plan', name: 'Plan' },
  { key: 'estudiar', name: 'Estudiar' },
  { key: 'tarjetas', name: 'Tarjetas' },
  { key: 'progreso', name: 'Progreso' },
  { key: 'meteo', name: 'METAR' },
];

/** Pregunta antes de tirar la sesión que está en marcha. */
export async function dropTimer(app) {
  if (await ask('¿Descartar esta sesión?', { text: 'No se guardarán los minutos.', ok: 'Descartar', cancel: 'Seguir', danger: true })) app.act((st) => void (st.atpl.timer = null), { undoable: false, silent: true });
}

export function createAtpl(app) {
  let sub = 'asignaturas';
  // última asignatura elegida para el pomodoro: se recuerda en este aparato (no va en tus datos)
  const LAST_KEY = 'datum-ultima-asignatura';
  let pickSubject = (() => {
    try {
      return localStorage.getItem(LAST_KEY);
    } catch {
      return null;
    }
  })();
  const rememberSubject = (id) => {
    try {
      if (id) localStorage.setItem(LAST_KEY, id);
    } catch {}
  };
  let mode = 'pomodoro';
  let tick = null;
  let session = null; // repaso en curso: { queue, i, shown, done, xpFrom }
  let detail = null; // asignatura abierta (temas o preguntas)
  const root = $('view-atpl');
  let box = root; // dónde se dibuja (en Halo, un hueco dentro de la pestaña)
  let painted = null; // Halo: aviso de que se ha repintado

  const course = () => C.courseOf(app.state, app.state.atpl.course) || app.state.atpl.courses[0] || null;
  const subjects = () => (course() ? C.subjectsOf(app.state, course().id) : []);
  const subjectById = (id) => app.state.atpl.subjects.find((x) => x.id === id);
  const subjName = (id) => {
    const s = subjectById(id);
    return s ? `${s.code ? `${s.code} ` : ''}${s.name}` : 'Asignatura borrada';
  };
  const kinds = createKinds(app, { rerender: () => render(), subjectById, close: () => ((detail = null), render()) });
  const subsFor = () => SUBS.filter((s) => s.key !== 'meteo' || course()?.tools?.includes('meteo'));

  // METAR (solo cursos de aviación)
  let wx = null;
  let wxStatus = 'idle';
  let wxAt = 0;
  let apt = null;
  const airports = () => app.state.settings.airports || DEFAULT_AIRPORTS;
  async function loadWx(force = false) {
    if (wxStatus === 'loading' || (!force && wx && Date.now() - wxAt < 15 * 60000)) return;
    wxStatus = 'loading';
    render();
    try {
      wx = await loadWeather(airports());
      wxStatus = 'ok';
      wxAt = Date.now();
    } catch {
      wxStatus = 'error';
    }
    if (sub === 'meteo') render();
  }

  // ---------- Pintar ----------
  function render() {
    const st = app.state;
    const cur = course();
    if (!subsFor().some((s) => s.key === sub)) sub = 'asignaturas';
    const next = cur ? A.nextExam(st, app.day, cur.id) : null;
    const week = A.weekMinutes(st, app.day);
    const total = st.atpl.sessions.reduce((a, s) => a + s.minutes, 0);
    const due = dueCards(st.cards, app.day).length;
    const approved = subjects().filter((s) => s.status === 'aprobada').length;
    const courses = st.atpl.courses;
    const focus = kinds.inQuiz() || session || (sub === 'asignaturas' && detail);
    box.innerHTML = `
      <div class="page${focus ? ' focus' : ''}">
        <div class="page-head st-head"><h2>${cur ? `${courseArt(cur)} ${esc(cur.name)}` : 'Estudios'}</h2><span class="sub-title">${cur ? `${approved}/${subjects().length} aprobadas` : ''}</span><span class="spacer"></span>${cur ? `<button class="icon-btn" data-course-edit aria-label="Editar curso">✎</button>` : ''}</div>
        <div class="st-courses">${courses.map((c) => `<button class="${c.id === cur?.id ? 'on' : ''}" data-course="${c.id}">${courseArt(c)} ${esc(c.name)}</button>`).join('')}<button data-course-new>＋ Curso</button></div>
        ${(() => {
          // Resumen visual: anillo de aprobadas + tres datos clave, sin frases
          const list = subjects();
          const n = list.length || 1;
          const ap = list.filter((x) => x.status === 'aprobada').length;
          const es = list.filter((x) => x.status === 'estudiando').length;
          const a1 = (ap / n) * 100;
          const a2 = a1 + (es / n) * 100;
          return `<div class="st-over">
            <div class="st-ring" style="background:conic-gradient(var(--accent) 0 ${a1}%, var(--accent-soft) ${a1}% ${a2}%, rgba(243,236,226,.1) ${a2}% 100%)"><span><b>${ap}/${list.length}</b><small>aprobadas</small></span></div>
            <div class="st-kpis">
              <div title="Próximo examen"><span>${ic('doc')}</span><b>${next ? (next.days === 0 ? '¡Hoy!' : `${next.days} d`) : '—'}</b><small>examen</small></div>
              <div title="Estudio esta semana"><span>${ic('clock')}</span><b>${fmt(week / 60, 1)} h</b><small>semana</small></div>
              <div title="Tarjetas para hoy"><span>🃏</span><b>${due}</b><small>tarjetas</small></div>
            </div>
          </div>`;
        })()}
        <div class="seg" data-seg>${subsFor().map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}${s.key === 'tarjetas' && due ? ` <small>${due}</small>` : ''}${s.key === 'estudiar' && st.atpl.timer ? ' <small>●</small>' : ''}</button>`).join('')}</div>
        <div class="page-body" data-body></div>
      </div>`;
    const body = box.querySelector('[data-body]');
    if (!cur) body.innerHTML = `<div class="sp-empty"><span>${ic('book')}</span><b>¿Qué estás estudiando?</b><p>Crea tu primer curso: una oposición, Selectividad, la carrera, un idioma…</p><button class="btn primary" data-course-new>＋ Crear curso</button></div>`;
    else if (kinds.inQuiz()) body.innerHTML = kinds.quizHtml();
    else if (session) body.innerHTML = reviewHtml();
    else if (sub === 'meteo') body.innerHTML = meteoHtml({ airports: airports(), sel: (apt = airports().includes(apt) ? apt : airports()[0]), wx, status: wxStatus });
    else if (sub === 'asignaturas' && detail && subjectById(detail)) {
      const ds = subjectById(detail);
      body.innerHTML = ds.kind === 'horas' ? horasHtml(ds) : kinds.detailHtml(ds);
      // estado de un toque, con su color
      body.querySelector('.kd-head')?.insertAdjacentHTML(
        'afterend',
        `<div class="st-status">${A.SUBJECT_STATUS.map((x) => `<button class="${x.key} ${ds.status === x.key ? 'on' : ''}" data-set-status="${x.key}">${emoIc(x.icon)} ${x.name}</button>`).join('')}</div>`,
      );
    }
    else if (sub === 'asignaturas') body.innerHTML = subjectsHtml();
    else if (sub === 'estudiar') body.innerHTML = timerHtml();
    else if (sub === 'plan') body.innerHTML = planHtml();
    else if (sub === 'tarjetas') body.innerHTML = cardsHtml();
    else {
      body.innerHTML = progressHtml();
      drawProgress();
    }
    if (sub === 'estudiar') updateClock();
    painted?.();
  }

  function subjectsHtml() {
    const mins = A.minutesBySubject(app.state);
    const list = subjects();
    return `<div class="st-gallery">${list
      .map((s) => {
        const k = C.kindOf(s.kind);
        const days = s.examDate ? diffDays(app.day, s.examDate) : null;
        let pct = null;
        let meta = '';
        if (s.kind === 'temas') {
          const p = C.topicProgress(s);
          pct = p.total ? p.studied / p.total : 0;
          meta = p.total ? `${p.studied}/${p.total} temas` : 'Sin temas';
        } else if (s.kind === 'preguntas') {
          const q = C.questionStats(s);
          pct = q.pct;
          meta = q.count ? `${q.count} preguntas` : 'Sin preguntas';
        } else meta = mins[s.id] ? hm(mins[s.id]) : '';
        if (s.status === 'aprobada') meta = s.grade ? `Nota ${s.grade}` : 'Aprobada';
        return `<button class="st-tile ${s.status}" data-subj="${s.id}">
          <span class="st-tile-top"><span class="st-badge">${s.code ? esc(s.code) : emoIc(k.icon)}</span>${s.status === 'aprobada' ? '<span class="st-ok">✓</span>' : days !== null && days >= 0 ? `<span class="st-days ${days <= 14 ? 'hot' : ''}">${days} d</span>` : ''}</span>
          <b class="st-name">${esc(s.name)}</b>
          ${pct !== null && s.status !== 'aprobada' ? `<span class="st-bar"><i style="width:${Math.round(pct * 100)}%"></i></span>` : ''}
          <small class="st-meta">${meta}</small>
        </button>`;
      })
      .join('')}<button class="st-tile add" data-new-subj><span>＋</span><small>Asignatura</small></button></div>
      <div class="st-legend"><span><i class="aprobada"></i>Aprobada</span><span><i class="estudiando"></i>Estudiando</span><span><i class="pendiente"></i>Pendiente</span></div>`;
  }

  /** Ficha visual de una asignatura por horas: lo importante en grande, sin formularios. */
  function horasHtml(s) {
    const mins = A.minutesBySubject(app.state)[s.id] || 0;
    const goal = SP.hoursOf(app.state, s) * 60;
    const last = A.lastStudyDate(app.state, s.id);
    const ex = C.examOf(app.state, s);
    const days = ex ? diffDays(app.day, ex) : null;
    const cards = app.state.cards.filter((c) => c.subjectId === s.id);
    const due = dueCards(app.state.cards, app.day, s.id).length;
    const pct = goal ? Math.min(1, mins / goal) : 0;
    return `<div data-kd-subject="${s.id}">
      <div class="kd-head"><button class="icon-btn" data-kd-back aria-label="Volver">‹</button><div><h3>${esc(s.name)}</h3><small>${s.code ? `${esc(s.code)} · ` : ''}${ic('clock')} Por horas</small></div><span class="spacer"></span><button class="btn small" data-kd-edit="${s.id}">✎ Editar</button></div>
      <div class="hz-hero">
        <div class="st-ring" style="background:conic-gradient(var(--accent) 0 ${pct * 100}%, rgba(243,236,226,.1) ${pct * 100}% 100%)"><span><b>${Math.round(pct * 100)}%</b><small>de ${fmt(goal / 60)} h</small></span></div>
        <div class="st-kpis">
          <div><span>${ic('clock')}</span><b>${hm(mins)}</b><small>estudiadas</small></div>
          <div><span>${ic('doc')}</span><b>${days === null ? '—' : days >= 0 ? `${days} d` : 'pasado'}</b><small>examen</small></div>
          <div><span>${s.grade ? ic('medal') : ic('calendar')}</span><b>${s.grade ?? (last ? shortDate(last) : '—')}</b><small>${s.grade ? 'nota' : 'última vez'}</small></div>
        </div>
      </div>
      <div class="hz-actions">
        <button class="btn primary big" data-study-now="${s.id}">Estudiar ahora</button>
        <button class="btn big" ${cards.length ? `data-cards-of="${s.id}"` : 'data-new-card'}>🃏 ${cards.length ? `Tarjetas${due ? ` · ${due} hoy` : ''}` : 'Crear tarjetas'}</button>
      </div>
    </div>`;
  }

  // ---------- Cursos ----------
  function openNewCourse() {
    openSheet({
      title: `${ic('book')} Nuevo curso`,
      body: `
        <div class="field">¿Qué estudias?<div class="st-tpls" data-radio="template">${C.TEMPLATES.map((t, i) => `<button type="button" data-v="${t.key}" class="${i === 0 ? 'on' : ''}"><span>${emoIc(t.icon)}</span><b>${t.name}</b><small>${t.desc}</small></button>`).join('')}</div><input type="hidden" name="template" value="${C.TEMPLATES[0].key}" /></div>
        <div class="row2"><label class="field">Nombre<input name="name" maxlength="40" placeholder="Ej.: 3º de ESO" /></label>
        <label class="field">Fecha del examen (opcional)<input name="examDate" type="date" min="${app.day}" /></label></div>
        <p class="note">La plantilla solo te da un punto de partida: luego puedes cambiar, añadir o borrar asignaturas y temas.</p>`,
      submitLabel: 'Crear curso',
      onMount: bindRadios,
      onSubmit: (f) => {
        const t = C.templateOf(f.get('template'));
        app.act((st) => void C.addCourse(st, uid, { template: t.key, name: String(f.get('name') || '').trim() || t.name, examDate: f.get('examDate') || null }), { label: `${emoIc(t.icon)} Curso creado` });
        sub = 'asignaturas';
        detail = null;
      },
    });
  }

  function openCourseEditor() {
    const c = course();
    openSheet({
      title: `✎ ${esc(c.name)}`,
      body: `
        <label class="field">Nombre<input name="name" maxlength="40" required value="${esc(c.name)}" /></label>
        <div class="field">Icono${coursePicker(c)}</div>
        <label class="field">Fecha del examen del curso<input name="examDate" type="date" value="${c.examDate || ''}" /></label>
        <label class="sp-check"><input type="checkbox" name="meteo" ${c.tools?.includes('meteo') ? 'checked' : ''} /> Incluir METAR y TAF (cursos de aviación)</label>
        <p class="note">La fecha del curso vale para todas sus asignaturas que no tengan una fecha propia (típico de las oposiciones: un único examen).</p>`,
      onMount: bindRadios,
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        if (!name) return false;
        app.act(
          (st) => {
            const x = st.atpl.courses.find((y) => y.id === c.id);
            Object.assign(x, { name, ...readCourseArt(f.get('icon'), c), examDate: f.get('examDate') || null, tools: f.get('meteo') ? ['meteo'] : [] });
          },
          { label: 'Curso guardado.' },
        );
      },
      onDelete: async () => {
        if (!(await ask(`¿Borrar «${c.name}»?`, { text: 'Se borra el curso con sus asignaturas. Las horas que estudiaste se quedan en tu historial.', ok: 'Borrar', danger: true }))) return false;
        app.act(
          (st) => {
            st.atpl.subjects = st.atpl.subjects.filter((s) => s.courseId !== c.id);
            st.atpl.courses = st.atpl.courses.filter((x) => x.id !== c.id);
            st.atpl.course = st.atpl.courses[0]?.id ?? null;
          },
          { label: 'Curso borrado.' },
        );
      },
    });
  }

  // ---------- Plan de estudio automático ----------
  const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const DOW_LONG = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const subjOf = (id) => subjectById(id);

  const badge = (x) => (x?.code ? esc(x.code) : emoIc(C.kindOf(x?.kind).icon));
  const shortName = (x) => (x?.code ? esc(x.code) : esc((x?.name || '').split(' ').slice(0, 2).join(' ')));
  /** Qué significa un bloque del plan según el tipo: temas concretos, nº de preguntas o tiempo. */
  function blockWhat(x, minutes) {
    if (x?.kind === 'temas' && x.topics?.length) {
      const per = (SP.hoursOf(app.state, x) * 60) / x.topics.length;
      const n = Math.max(1, Math.round(minutes / per));
      const t = C.nextTopics(x, n);
      return t.length ? `${n === 1 ? 'Tema' : 'Temas'}: ${t.map((y) => esc(y.title)).join(', ')}` : '';
    }
    if (x?.kind === 'preguntas') return `≈ ${Math.round(minutes / C.MIN_PER_QUESTION)} preguntas de test`;
    return '';
  }

  function planHtml() {
    const st = app.state;
    const tp = SP.todayPlan(st, app.day);
    const { plan } = tp;
    const cfg = plan.cfg;
    if (!plan.subjects.length) {
      return `<div class="sp-empty"><span>${ic('calendar')}</span><b>Pon la fecha de tus exámenes y te monto el plan</b>
        <p>Toca una asignatura en «Asignaturas» y añade la fecha del examen. El plan reparte las horas que te faltan entre los días que quedan, según el tiempo que tienes cada día.</p>
        <button class="btn primary" data-sub="asignaturas">Ir a Asignaturas</button></div>`;
    }
    const today = tp.blocks.length
      ? tp.blocks
          .map((b) => {
            const s = subjOf(b.subjectId);
            return `<div class="sp-block ${b.complete ? 'done' : ''}"><span class="subj-code">${badge(s)}</span><span class="row-main"><b>${esc(s.name)}</b><small>${b.complete ? '✓ Hecho' : `${hm(b.done)} de ${hm(b.minutes)}${blockWhat(s, b.minutes) ? ` · ${blockWhat(s, b.minutes)}` : ''}`}</small><span class="sp-bar"><i style="width:${(b.done / b.minutes) * 100}%"></i></span></span>${b.complete ? '' : `<button class="btn small primary" data-study-now="${b.subjectId}">Empezar</button>`}</div>`;
          })
          .join('')
      : `<p class="empty small">${(+cfg.avail[(new Date(`${app.day}T12:00`).getDay() + 6) % 7] || 0) ? 'Hoy no te toca nada: ¡vas al día!' : 'Hoy es tu día libre según tu plan.'}</p>`;
    const next = [];
    for (let i = 1; i <= 14; i++) {
      const d = addDays(app.day, i);
      const bl = plan.days[d];
      if (!bl?.length) continue;
      next.push(`<div class="sp-day"><b>${shortDate(d)}</b><span>${bl.map((b) => `<i>${shortName(subjOf(b.subjectId))}</i> ${hm(b.minutes)}`).join(' · ')}</span></div>`);
    }
    const warn = plan.warnings.length
      ? `<div class="sp-warn"><b>${ic('warn')} Con tu tiempo actual no llegas a ${plan.warnings.length === 1 ? '1 asignatura' : `${plan.warnings.length} asignaturas`}</b>
          <ul>${plan.warnings.map((w) => `<li><b>${esc(w.subject.name)}</b>: faltarían <b>${hm(w.short)}</b> · examen ${shortDate(w.exam)} (≈ ${hm(Math.ceil(w.short / Math.max(1, diffDays(app.day, w.exam)) / 5) * 5)} más al día)</li>`).join('')}</ul>
          <small>Soluciones: sube tu tiempo algún día (abajo), baja las horas estimadas de la asignatura o mueve el examen.</small></div>`
      : '';
    const weekMin = cfg.avail.reduce((a, b) => a + (+b || 0), 0);
    return `
      <div class="sp-today"><div class="panel-row"><h4>${ic('target')} Hoy te toca</h4><span class="spacer"></span>${tp.total ? `<span class="tag ${tp.doneMin >= tp.total ? 'ok' : ''}">${hm(tp.doneMin)} / ${hm(tp.total)}</span>` : ''}</div>${today}</div>
      ${warn}
      <h4>Tus asignaturas con examen</h4>
      <div class="list">${plan.subjects
        .sort((a, b) => a.exam.localeCompare(b.exam))
        .map((t) => {
          const pct = t.total ? Math.min(1, t.studied / t.total) : 1;
          return `<div class="row sp-subj ${t.short ? 'short' : ''}" data-sp-hours="${t.subject.id}" role="button" tabindex="0"><span class="subj-code">${badge(t.subject)}</span><span class="row-main"><b>${esc(t.subject.name)}</b><small>${hm(t.studied)} de ${hm(t.total)} · examen ${shortDate(t.exam)}${t.remaining === 0 ? ` · ${ic('checkCircle')} horas cubiertas` : t.finish ? ` · acabas el ${shortDate(t.finish)}` : ''}</small><span class="sp-bar"><i style="width:${pct * 100}%"></i></span></span><span class="tag">${fmt(SP.hoursOf(st, t.subject))} h ✎</span></div>`;
        })
        .join('')}</div>
      <h4>Próximos 14 días</h4>
      <div class="sp-days">${next.join('') || '<p class="empty small">Nada planificado.</p>'}</div>
      <h4>Tu tiempo para estudiar</h4>
      <div class="sp-avail">${cfg.avail.map((m, i) => `<button class="sp-dow" data-avail="${i}" aria-label="${DOW_LONG[i]}: ${hm(m)}"><small>${DOW[i]}</small><b>${m ? fmt(m / 60, 1) : '—'}</b><small>h</small></button>`).join('')}</div>
      <div class="sp-cfg"><span>${fmt(weekMin / 60, 1)} h a la semana · empiezo a las</span><input type="time" data-sp-start value="${cfg.start}" /><label class="sp-check"><input type="checkbox" data-sp-agenda ${cfg.agenda ? 'checked' : ''}/> Ver en la agenda</label></div>
      <p class="note">Se reajusta solo. Toca un día o una asignatura para cambiarlo.</p>`;
  }

  const setPlan = (fn) => app.act((st) => void fn((st.atpl.plan = { ...SP.defaultPlanSettings(), ...(st.atpl.plan || {}) })), { undoable: false, silent: true });

  function openAvail(i) {
    const cur = app.state.atpl.plan?.avail?.[i] ?? SP.DEFAULT_AVAIL[i];
    openSheet({
      title: `${ic('clock')} Tiempo de estudio los ${DOW_LONG[i]}`,
      body: `<div class="chips" data-radio="m">${[0, 30, 60, 90, 120, 150, 180, 240, 300, 360, 480].map((m) => `<button type="button" data-v="${m}" class="${m === cur ? 'on' : ''}">${m ? hm(m) : 'Libre'}</button>`).join('')}</div><input type="hidden" name="m" value="${cur}" />`,
      submitLabel: 'Guardar',
      onMount: bindRadios,
      onSubmit: (f) => setPlan((p) => (p.avail = p.avail.map((x, j) => (j === i ? +f.get('m') : x)))),
    });
  }

  function openHours(id) {
    const s = subjOf(id);
    const cur = SP.hoursOf(app.state, s);
    openSheet({
      title: `${ic('hour')} ${esc(subjName(s.id))}`,
      body: `<label class="field">Horas que crees que necesitas en total<input name="h" type="number" inputmode="numeric" min="1" max="500" value="${cur}" /></label><p class="note">Valor orientativo de partida: ${SP.DEFAULT_HOURS[s.code] ?? 40} h. Ya llevas ${hm(A.minutesBySubject(app.state)[s.id] || 0)}.</p>`,
      submitLabel: 'Guardar',
      onSubmit: (f) => {
        const h = Math.max(1, Math.min(500, +f.get('h') || cur));
        setPlan((p) => (p.hours = { ...p.hours, [s.id]: h }));
      },
    });
  }

  function studyNow(subjectId) {
    const x = subjectById(subjectId);
    if (x && x.courseId !== app.state.atpl.course) app.act((st) => void (st.atpl.course = x.courseId), { undoable: false, silent: true });
    detail = null;
    kinds.endQuiz();
    if (x && x.kind !== 'horas') {
      // temas y preguntas se estudian desde su ficha
      sub = 'asignaturas';
      detail = x.id;
      if (app.tab !== 'atpl') app.setTab('atpl');
      else render();
      return;
    }
    pickSubject = subjectId;
    sub = 'estudiar';
    session = null;
    if (app.tab !== 'atpl') app.setTab('atpl');
    else render();
  }

  function timerHtml() {
    const t = app.state.atpl.timer;
    const sel = t?.subjectId ?? (pickSubject && subjectById(pickSubject) ? pickSubject : null) ?? subjects().find((s) => s.status === 'estudiando')?.id ?? subjects()[0]?.id;
    pickSubject = sel;
    const today = app.state.atpl.sessions.filter((s) => s.date === app.day);
    const po = A.pomoOf(app.state);
    const resting = t?.mode === 'descanso';
    return `
      <div class="timer-wrap">
        <div class="timer-left">
          <label class="field">Asignatura
            <select data-pick ${t ? 'disabled' : ''}>${subjects().map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(subjName(s.id))}</option>`).join('')}</select></label>
          <div class="field">Modo<div class="chips" data-mode>${[
            ['pomodoro', `${ic('clock')} Pomodoro ${po.work} min`],
            ['libre', `${ic('clock')} Libre`],
          ]
            .map(([k, n]) => `<button type="button" data-m="${k}" class="${(t?.mode ?? mode) === k ? 'on' : ''}" ${t ? 'disabled' : ''}>${n}</button>`)
            .join('')}<button type="button" data-pomo-cfg ${t ? 'disabled' : ''}>Tiempos</button></div></div>
          <p class="note">${po.work} min de estudio · ${po.rest} de descanso</p>
          <h4>Hoy</h4>
          <div class="mini-list">${today.map((s) => `<div><span>${esc(subjName(s.subjectId))}</span><b>${hm(s.minutes)}</b></div>`).join('') || '<p class="empty small">Aún no has estudiado hoy.</p>'}</div>
        </div>
        <div class="timer-right">
          <div class="clock ${t ? (t.pausedAt ? 'paused' : 'running') : ''}">
            <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="clock-bg"/><circle cx="100" cy="100" r="88" class="clock-fg" data-ring stroke-dasharray="553" stroke-dashoffset="553"/></svg>
            <div class="clock-text"><b data-time>00:00</b><small data-label>${resting ? `${ic('coffee')} Descanso` : t ? esc(subjName(t.subjectId)) : 'Listo para empezar'}</small></div>
          </div>
          <div class="timer-btns">${
            !t
              ? `<button class="btn primary big" data-start>Empezar</button><button class="btn big" data-rest>${ic('coffee')} Descanso ${po.rest} min</button>`
              : resting
                ? `<button class="btn primary big" data-end-rest>Terminar descanso</button>`
                : `${t.pausedAt ? '<button class="btn big" data-resume>Seguir</button>' : '<button class="btn big" data-pause>Pausa</button>'}<button class="btn primary big" data-stop>■ Terminar y guardar</button>`
          }</div>
          ${t && !resting ? '<button class="link" data-discard>Descartar sin guardar</button>' : ''}
        </div>
      </div>`;
  }

  // Pantalla encendida mientras estudias (como Forest): el iPhone no se bloquea a mitad de pomodoro
  let wake = null;
  async function keepAwake(on) {
    try {
      if (on && !wake && navigator.wakeLock && document.visibilityState === 'visible') {
        wake = await navigator.wakeLock.request('screen');
        wake.addEventListener('release', () => (wake = null));
      } else if (!on && wake) {
        await wake.release();
        wake = null;
      }
    } catch {
      wake = null; // no disponible: no pasa nada
    }
  }

  function updateClock() {
    const t = app.state.atpl.timer;
    keepAwake(!!t && !t.pausedAt);
    const el = box.querySelector('[data-time]');
    if (!el) return;
    const ms = A.timerElapsedMs(t);
    const len = t ? A.timerLen(app.state, t) : mode === 'pomodoro' ? A.pomoOf(app.state).work : null;
    const isPomo = len !== null;
    const show = isPomo ? Math.max(0, len * 60000 - ms) : ms;
    const sec = Math.floor(show / 1000);
    const h = Math.floor(sec / 3600);
    el.textContent = `${h ? `${h}:` : ''}${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const frac = isPomo ? ms / (len * 60000) : (ms % 3600000) / 3600000;
    box.querySelector('[data-ring]').setAttribute('stroke-dashoffset', String(553 * (1 - Math.min(1, frac))));
    if (t && isPomo && ms >= len * 60000) finishTimer(true);
  }

  function cardsHtml() {
    const st = app.state;
    const due = dueCards(st.cards, app.day);
    const rows = subjects()
      .map((s) => {
        const all = st.cards.filter((c) => c.subjectId === s.id).length;
        const d = due.filter((c) => c.subjectId === s.id).length;
        if (!all) return '';
        return `<div class="row" data-cards-of="${s.id}" role="button" tabindex="0"><span class="subj-code">${badge(s)}</span><span class="row-main"><b>${esc(s.name)}</b><small>${all} tarjetas</small></span>${d ? `<button class="btn small primary" data-review="${s.id}">Repasar ${d}</button>` : '<span class="tag ok">Al día ✓</span>'}</div>`;
      })
      .join('');
    return `
      <div class="panel-row"><button class="btn primary big" data-review="" ${due.length ? '' : 'disabled'}>🃏 Repasar todas (${due.length})</button><span class="spacer"></span><button class="btn" data-new-card>＋ Tarjeta</button></div>
      <div class="list">${rows || '<p class="empty">Crea tu primera tarjeta: una pregunta por delante y la respuesta por detrás. La app te la volverá a enseñar justo cuando la estés olvidando.</p>'}</div>
      `;
  }

  function reviewHtml() {
    const s = session;
    if (s.i >= s.queue.length) {
      return `<div class="review-end"><span class="ob-big">${ic('sparkle')}</span><h3>¡Repaso terminado!</h3><p>${s.done} tarjetas repasadas</p><button class="btn primary big" data-review-close>Volver</button></div>`;
    }
    const card = app.state.cards.find((c) => c.id === s.queue[s.i]);
    const prev = previewIntervals(card, app.day);
    return `<div class="review">
      <div class="review-top"><span>${esc(subjName(card.subjectId))}</span><span>${s.i + 1} / ${s.queue.length}</span><button class="link" data-review-close>Salir</button></div>
      <div class="flash ${s.shown ? 'flipped' : ''}">
        <div class="flash-q">${esc(card.front)}</div>
        ${s.shown ? `<div class="flash-a">${esc(card.back)}</div>` : ''}
      </div>
      ${
        s.shown
          ? `<div class="grades">${GRADES.map((g) => `<button class="grade" style="--c:${g.color}" data-grade="${g.key}"><b>${g.name}</b><small>${prev[g.key]}</small></button>`).join('')}</div>`
          : `<button class="btn primary big wide" data-show>Mostrar respuesta</button>`
      }
    </div>`;
  }

  function progressHtml() {
    const mins = A.minutesBySubject(app.state);
    const items = subjects()
      .map((s) => ({ label: `${s.code} ${s.name}`, value: (mins[s.id] || 0) / 60 }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value);
    return `
      <h4>Horas de estudio por semana</h4><div id="atpl-weeks"></div>
      <h4>Horas por asignatura</h4>
      ${items.length ? hbars(items, { color: AQUA, unit: ' h' }) : '<p class="empty small">Usa el temporizador para ver aquí tus horas por asignatura.</p>'}
      <div id="atpl-table"></div>`;
  }

  function drawProgress() {
    const weeks = A.weeklyHours(app.state, 8, app.day);
    const el = box.querySelector('#atpl-weeks');
    if (!el) return;
    barChart(el, { items: weeks.map((w) => ({ label: shortDate(w.week), title: `Semana del ${shortDate(w.week)}`, value: w.hours })), color: AQUA, unit: ' h' });
    box.querySelector('#atpl-table').innerHTML = dataTable(['Semana', 'Horas'], weeks.map((w) => [shortDate(w.week), fmt(w.hours, 1)]));
  }

  // ---------- Pomodoro: tiempos y descanso ----------
  function startRest() {
    app.act((st) => void A.startTimer(st, pickSubject, 'descanso'), { undoable: false, silent: true });
    sfx.tap();
  }
  function startPomo() {
    mode = 'pomodoro';
    app.act((st) => void A.startTimer(st, pickSubject, 'pomodoro'), { undoable: false, silent: true });
    sfx.complete();
  }
  function openPomo() {
    const p = A.pomoOf(app.state);
    const opts = (list, cur, unit) => list.map((m) => `<button type="button" data-v="${m}" class="${m === cur ? 'on' : ''}">${m} ${unit}</button>`).join('');
    openSheet({
      title: `${ic('clock')} Tiempos del pomodoro`,
      body: `
        <div class="field">${ic('book')} Estudio<div class="chips" data-radio="work">${opts([15, 20, 25, 30, 40, 45, 50, 60, 90], p.work, 'min')}</div><input type="hidden" name="work" value="${p.work}" /></div>
        <div class="field">${ic('coffee')} Descanso<div class="chips" data-radio="rest">${opts([3, 5, 10, 15, 20, 30], p.rest, 'min')}</div><input type="hidden" name="rest" value="${p.rest}" /></div>
        <div class="row2"><label class="field">…u otro estudio (min)<input name="work2" type="number" inputmode="numeric" min="1" max="180" placeholder="${p.work}" /></label><label class="field">…u otro descanso (min)<input name="rest2" type="number" inputmode="numeric" min="1" max="60" placeholder="${p.rest}" /></label></div>
        <p class="note">El clásico es 25 + 5. Si te concentras bien, prueba 50 + 10.</p>`,
      submitLabel: 'Guardar',
      onMount: bindRadios,
      onSubmit: (f) => {
        const work = Math.max(1, Math.min(180, +f.get('work2') || +f.get('work') || 25));
        const rest = Math.max(1, Math.min(60, +f.get('rest2') || +f.get('rest') || 5));
        app.act((st) => void (st.atpl.pomo = { work, rest }), { undoable: false, label: `${ic('clock')} Pomodoro: ${work} min de estudio + ${rest} de descanso` });
      },
    });
  }

  // ---------- Acciones ----------
  function finishTimer(auto = false) {
    if (app.state.atpl.timer?.mode === 'descanso') {
      app.act((st) => void A.stopTimer(st, uid, Date.now(), app.day), { undoable: false, silent: true });
      if (auto) {
        sfx.pomodoro();
        haptic([200, 100, 200]);
        toast(`${ic('coffee')} ¡Fin del descanso! A por el siguiente pomodoro.`, { kind: 'ok', action: { label: 'Empezar', onClick: () => startPomo() } });
      }
      return;
    }
    let ses = null;
    app.act((st) => {
      ses = A.stopTimer(st, uid, Date.now(), app.day);
    }, { label: null });
    if (auto) {
      sfx.pomodoro();
      haptic([200, 100, 200]);
    }
    if (ses) {
      app.smallWin(document.querySelector('#sth .sd-tmr') || box.querySelector('.clock'), AQUA);
      if (auto) confetti({ count: 100 });
      const rest = A.pomoOf(app.state).rest;
      toast(
        `${auto ? `${ic('clock')} ¡Pomodoro completado! ` : `${ic('clock')} `}${hm(ses.minutes)} de ${esc(subjName(ses.subjectId))}`,
        auto ? { kind: 'ok', duration: 8000, action: { label: `Descanso ${rest} min`, onClick: () => startRest() } } : { kind: 'ok', action: { label: 'Deshacer', onClick: () => app.undo() } },
      );
    } else toast('Sesión de menos de 1 minuto: no se ha guardado.');
  }

  function openSubjectEditor(id) {
    const s = subjectById(id);
    const v = s ?? { code: '', name: '', kind: 'temas', status: 'pendiente', examDate: '', grade: '' };
    const hours = s ? SP.hoursOf(app.state, s) : '';
    openSheet({
      title: s ? `✎ ${esc(subjName(s.id))}` : 'Nueva asignatura',
      body: `
        <div class="row2"><label class="field">Nombre<input name="name" required maxlength="60" value="${esc(v.name)}" placeholder="Ej.: Derecho Constitucional" /></label>
        <label class="field">Código (opcional)<input name="code" maxlength="8" value="${esc(v.code)}" placeholder="—" /></label></div>
        <div class="field">Tipo<div class="st-kinds" data-radio="kind">${C.KINDS.map((k) => `<button type="button" data-v="${k.key}" class="${k.key === (v.kind || 'horas') ? 'on' : ''}"><b>${emoIc(k.icon)} ${k.name}</b><small>${k.desc}</small></button>`).join('')}</div><input type="hidden" name="kind" value="${v.kind || 'horas'}" /></div>
        <div class="field">Estado<div class="chips" data-radio="status">${A.SUBJECT_STATUS.map((x) => `<button type="button" data-v="${x.key}" class="${x.key === v.status ? 'on' : ''}">${emoIc(x.icon)} ${x.name}</button>`).join('')}</div><input type="hidden" name="status" value="${v.status}" /></div>
        <div class="row2"><label class="field">Fecha del examen<input name="examDate" type="date" value="${v.examDate ?? ''}" /></label>
        <label class="field">Nota<input name="grade" type="number" inputmode="decimal" min="0" max="100" step="0.01" value="${v.grade ?? ''}" placeholder="—" /></label></div>
        <label class="field">Horas que crees que necesitas (para el plan)<input name="hours" type="number" inputmode="numeric" min="1" max="999" value="${hours}" placeholder="Automático" /></label>
        <p class="note">Si no pones fecha, se usa la del curso. El tipo se puede cambiar cuando quieras: no se borra nada.</p>`,
      onMount: bindRadios,
      onSubmit: (f) => {
        const data = { code: f.get('code').trim(), name: f.get('name').trim(), kind: f.get('kind'), status: f.get('status'), examDate: f.get('examDate') || null, grade: f.get('grade') ? +f.get('grade') : null };
        if (!data.name) return false;
        const h = +f.get('hours');
        const passed = s && s.status !== 'aprobada' && data.status === 'aprobada';
        let newId = null;
        app.act((st) => {
          let x = s ? st.atpl.subjects.find((y) => y.id === s.id) : null;
          if (x) Object.assign(x, data);
          else {
            x = C.addSubject(st, uid, course().id, data);
            newId = x.id;
          }
          if (h > 0 && h !== hours) st.atpl.plan = { ...SP.defaultPlanSettings(), ...(st.atpl.plan || {}), hours: { ...(st.atpl.plan?.hours || {}), [x.id]: h } };
        }, { label: passed ? null : 'Asignatura guardada.' });
        if (passed) celebratePass(data);
        if (newId && data.kind !== 'horas') {
          detail = newId;
          render();
        }
      },
      onDelete: s
        ? async () => ((await ask(`¿Borrar ${s.name}?`, { text: 'Sus horas se quedan en tu historial.', ok: 'Borrar', danger: true })) ? app.act((st) => void (st.atpl.subjects = st.atpl.subjects.filter((x) => x.id !== s.id)), { label: 'Asignatura borrada.' }) && (detail = null) : false)
        : null,
    });
  }

  function celebratePass(s) {
    sfx.achievement();
    confetti({ count: 220, power: 1.4 });
    toast(`${ic('sparkle')} <b>¡${esc(s.name)} aprobada!</b> Si lo tenías como objetivo en Hábitos, márcalo también.`, { kind: 'gold', duration: 6000 });
  }

  function openCardEditor(cardId, subjectId) {
    const c = app.state.cards.find((x) => x.id === cardId);
    const sid = c?.subjectId ?? subjectId ?? (pickSubject && subjectById(pickSubject) ? pickSubject : null) ?? subjects()[0]?.id;
    openSheet({
      title: c ? 'Editar tarjeta' : 'Nueva tarjeta',
      body: `
        <label class="field">Asignatura<select name="subject">${subjects().map((s) => `<option value="${s.id}" ${s.id === sid ? 'selected' : ''}>${esc(subjName(s.id))}</option>`).join('')}</select></label>
        <label class="field">Pregunta (delante)<textarea name="front" rows="3" required maxlength="400" placeholder="¿Qué es el QNH?">${esc(c?.front ?? '')}</textarea></label>
        <label class="field">Respuesta (detrás)<textarea name="back" rows="3" required maxlength="600" placeholder="La presión reducida al nivel del mar…">${esc(c?.back ?? '')}</textarea></label>`,
      onSubmit: (f) => {
        const front = f.get('front').trim();
        const back = f.get('back').trim();
        if (!front || !back) return false;
        app.act((st) => {
          if (c) Object.assign(st.cards.find((x) => x.id === c.id), { front, back, subjectId: f.get('subject') });
          else st.cards.push(newCard(uid, f.get('subject'), front, back, app.day));
        }, { label: c ? 'Tarjeta guardada.' : '🃏 Tarjeta creada. Saldrá hoy en el repaso.', silent: true });
        if (!c) setTimeout(() => openCardEditor(null, f.get('subject')), 260);
      },
      submitLabel: c ? 'Guardar' : 'Guardar y crear otra',
      onDelete: c ? () => app.act((st) => void (st.cards = st.cards.filter((x) => x.id !== c.id)), { label: 'Tarjeta borrada.' }) : null,
    });
  }

  function openCardsOf(subjectId) {
    const list = app.state.cards.filter((c) => c.subjectId === subjectId);
    openSheet({
      title: esc(subjName(subjectId)),
      footer: false,
      body: `<div class="list">${list.map((c) => `<div class="row" data-card="${c.id}" role="button"><span class="row-main"><b>${esc(c.front)}</b><small>Vuelve el ${shortDate(c.due)} · ${c.reps} aciertos seguidos</small></span><span class="ch-tools"><button aria-label="Editar tarjeta">✎</button></span></div>`).join('')}</div>
        <button class="btn" data-add-here>＋ Tarjeta en esta asignatura</button>`,
      onMount: (box) =>
        box.addEventListener('click', (e) => {
          const r = e.target.closest('[data-card]');
          if (r) {
            closeSheet();
            setTimeout(() => openCardEditor(r.dataset.card), 240);
          } else if (e.target.closest('[data-add-here]')) {
            closeSheet();
            setTimeout(() => openCardEditor(null, subjectId), 240);
          }
        }),
    });
  }

  function startReview(subjectId) {
    const queue = dueCards(app.state.cards, app.day, subjectId || null).map((c) => c.id);
    if (!queue.length) return toast('No hay tarjetas pendientes. ¡Vas al día!');
    session = { queue, i: 0, shown: false, done: 0 };
    render();
  }

  function grade(g) {
    const id = session.queue[session.i];
    app.act((st) => void review(st, id, g, app.day), { silent: true, label: null });
    session.done++;
    if (g === 'otra') session.queue.push(id);
    session.i++;
    session.shown = false;
    sfx.tap();
    if (session.i >= session.queue.length) {
      sfx.achievement();
      confetti({ count: 80 });
      app.commit();
    }
    render();
  }

  // ---------- Eventos ----------
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-subj], [data-cards-of], [data-sp-hours], [data-topic], [data-q]');
    if (!t) return;
    if (t.dataset.course) {
      app.act((st) => void (st.atpl.course = t.dataset.course), { undoable: false, silent: true });
      detail = null;
      session = null;
      kinds.endQuiz();
      return render();
    }
    if (t.dataset.courseNew !== undefined) return openNewCourse();
    if (t.dataset.courseEdit !== undefined) return openCourseEditor();
    if (t.dataset.kdEdit) return openSubjectEditor(t.dataset.kdEdit);
    if (kinds.onClick(t)) return;
    const wb = t.closest('[data-apt], [data-apt-add], [data-meteo-reload]');
    if (wb) {
      if (wb.dataset.apt) {
        apt = wb.dataset.apt;
        return render();
      }
      if (wb.dataset.meteoReload !== undefined) return loadWx(true);
      return openAirports(app, (added) => {
        if (added) apt = added;
        loadWx(true);
      });
    }
    if (t.dataset.sub) {
      sub = t.dataset.sub;
      session = null;
      detail = null;
      kinds.endQuiz();
      if (sub === 'meteo') loadWx(false);
      return render();
    }
    if (t.dataset.setStatus) {
      const s = subjectById(detail);
      const next = t.dataset.setStatus;
      if (!s || s.status === next) return;
      app.act((st) => void (st.atpl.subjects.find((x) => x.id === s.id).status = next), { silent: true });
      if (next === 'aprobada') celebratePass(s);
      return;
    }
    if (t.dataset.cycle) {
      const s = subjects().find((x) => x.id === t.dataset.cycle);
      const order = A.SUBJECT_STATUS.map((x) => x.key);
      const next = order[(order.indexOf(s.status) + 1) % order.length];
      app.act((st) => void (st.atpl.subjects.find((x) => x.id === s.id).status = next), { silent: true });
      if (next === 'aprobada') celebratePass(s);
      return;
    }
    if (t.dataset.studyNow) return studyNow(t.dataset.studyNow);
    if (t.dataset.avail) return openAvail(+t.dataset.avail);
    if (t.dataset.spHours) return openHours(t.dataset.spHours);
    if (t.dataset.subj) {
      const x = subjectById(t.dataset.subj);
      detail = x.id;
      return render();
    }
    if (t.dataset.newSubj !== undefined) return openSubjectEditor(null);
    if (t.dataset.m) {
      mode = t.dataset.m;
      return render();
    }
    if (t.dataset.pomoCfg !== undefined) return openPomo();
    if (t.dataset.rest !== undefined) return startRest();
    if (t.dataset.endRest !== undefined) return finishTimer(false);
    if (t.dataset.start !== undefined) {
      rememberSubject(pickSubject);
      app.act((st) => void A.startTimer(st, pickSubject, mode), { undoable: false, silent: true });
      sfx.complete();
      return;
    }
    if (t.dataset.pause !== undefined) return app.act((st) => A.pauseTimer(st), { undoable: false, silent: true });
    if (t.dataset.resume !== undefined) return app.act((st) => A.resumeTimer(st), { undoable: false, silent: true });
    if (t.dataset.stop !== undefined) return finishTimer(false);
    if (t.dataset.discard !== undefined) {
      return dropTimer(app);
    }
    if (t.dataset.review !== undefined) return startReview(t.dataset.review);
    if (t.dataset.newCard !== undefined) return openCardEditor(null, detail || undefined);
    if (t.dataset.cardsOf) return openCardsOf(t.dataset.cardsOf);
    if (t.dataset.show !== undefined) {
      session.shown = true;
      sfx.tap();
      return render();
    }
    if (t.dataset.grade) return grade(t.dataset.grade);
    if (t.dataset.reviewClose !== undefined) {
      session = null;
      return render();
    }
  });
  root.addEventListener('change', (e) => {
    if (e.target.matches('[data-pick]')) {
      pickSubject = e.target.value;
      rememberSubject(pickSubject);
    }
    if (e.target.matches('[data-sp-start]') && e.target.value) setPlan((p) => (p.start = e.target.value));
    if (e.target.matches('[data-sp-agenda]')) setPlan((p) => (p.agenda = e.target.checked));
  });

  /** Acceso rápido: si hay un pomodoro en marcha, ve a él; si no, empieza uno con lo que toca hoy. */
  function quickPomodoro() {
    // primero la pantalla de destino, para que al guardar ya se pinte el reloj
    detail = null;
    session = null;
    kinds.endQuiz();
    sub = 'estudiar';
    if (!app.state.atpl.timer) {
      const plan = SP.todayPlan(app.state, app.day).blocks.find((b) => !b.complete && subjectById(b.subjectId)?.kind === 'horas');
      const sid = plan?.subjectId ?? (pickSubject && subjectById(pickSubject) ? pickSubject : null) ?? subjects().find((s) => s.status === 'estudiando')?.id ?? subjects()[0]?.id;
      if (!sid) {
        app.setTab('atpl');
        return toast('Crea primero un curso o una asignatura para estudiar.');
      }
      pickSubject = sid;
      rememberSubject(sid);
      mode = 'pomodoro';
      app.act((st) => void A.startTimer(st, sid, 'pomodoro'), { undoable: false, silent: true });
      sfx.complete();
      toast(`${ic('clock')} Pomodoro de ${A.pomoOf(app.state).work} min · ${esc(subjName(sid))}`, { kind: 'ok' });
    }
    if (app.tab !== 'atpl') app.setTab('atpl');
    else render();
  }

  /** Lo que necesita la portada de Halo: mismas funciones, otro dibujo. */
  const halo = {
    into: (el) => (box = el),
    onPaint: (fn) => (painted = fn),
    course,
    subjects,
    subjName,
    airTools: () => subsFor().some((s) => s.key === 'meteo'),
    /** null = la portada; si no, el nombre de la pantalla abierta */
    screen: () => (kinds.inQuiz() ? 'Test' : session ? 'Repaso' : sub === 'estudiar' ? null : sub === 'asignaturas' ? (detail && subjectById(detail) ? 'Asignatura' : null) : SUBS.find((s) => s.key === sub).name),
    open(key, id = null) {
      sub = key;
      detail = id;
      session = null;
      kinds.endQuiz();
      if (key === 'meteo') loadWx(false);
      render();
    },
    pick: () => {
      const t = app.state.atpl.timer;
      return t?.subjectId ?? (subjects().some((s) => s.id === pickSubject) ? pickSubject : null) ?? subjects().find((s) => s.status === 'estudiando')?.id ?? subjects()[0]?.id ?? null;
    },
    setPick: (id) => rememberSubject((pickSubject = id)),
    finishTimer,
    startRest,
    keepAwake,
    openPomo,
    openNewCourse,
    openCourseEditor,
    openSubjectEditor,
  };

  return {
    render,
    halo,
    studyNow,
    quickPomodoro,
    onShow() {
      clearInterval(tick);
      // si un pomodoro terminó con la app cerrada, se guarda al volver
      const t = app.state.atpl.timer;
      if (t && A.timerLen(app.state, t) !== null && A.timerElapsedMs(t) >= A.timerLen(app.state, t) * 60000) finishTimer(true);
      tick = setInterval(() => {
        if (app.tab !== 'atpl') {
          keepAwake(false);
          return clearInterval(tick);
        }
        if (sub === 'estudiar' && !session) updateClock();
      }, 500);
      if (sub === 'progreso') drawProgress();
    },
  };
}

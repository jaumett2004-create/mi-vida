// Pestaña ATPL: asignaturas, temporizador de estudio, tarjetas de repaso y progreso.
import * as A from '../../state/atpl.js';
import { GRADES, newCard, review, dueCards, previewIntervals } from '../../state/srs.js';
import { uid } from '../../state/store.js';
import { shortDate, weekStart, addDays, diffDays } from '../../state/dates.js';
import { $, esc, fmt, hm, toast, openSheet, closeSheet } from '../dom.js';
import { sfx, haptic, confetti } from '../fx.js';
import { barChart, hbars, dataTable } from '../charts.js';
import { bindRadios } from './hoy.js';
import * as SP from '../../state/studyplan.js';

const AQUA = '#00a888';
const SUBS = [
  { key: 'asignaturas', name: 'Materias' },
  { key: 'plan', name: 'Plan' },
  { key: 'estudiar', name: 'Estudiar' },
  { key: 'tarjetas', name: 'Tarjetas' },
  { key: 'progreso', name: 'Progreso' },
];

export function createAtpl(app) {
  let sub = 'asignaturas';
  let pickSubject = null;
  let mode = 'pomodoro';
  let tick = null;
  let session = null; // repaso en curso: { queue, i, shown, done, xpFrom }
  const root = $('view-atpl');

  const subjects = () => app.state.atpl.subjects;
  const subjName = (id) => {
    const s = subjects().find((x) => x.id === id);
    return s ? `${s.code} ${s.name}` : 'Asignatura borrada';
  };

  // ---------- Pintar ----------
  function render() {
    const st = app.state;
    const next = A.nextExam(st, app.day);
    const week = A.weekMinutes(st, app.day);
    const total = st.atpl.sessions.reduce((a, s) => a + s.minutes, 0);
    const due = dueCards(st.cards, app.day).length;
    const approved = subjects().filter((s) => s.status === 'aprobada').length;
    root.innerHTML = `
      <div class="page">
        <div class="page-head"><h2>ATPL</h2><span class="sub-title">${approved}/${subjects().length} aprobadas</span></div>
        <div class="hero-row">
          <div class="hero exam">${
            next
              ? `<span class="kicker">✈️ Próximo examen</span><b class="hero-big">${next.days === 0 ? '¡Hoy!' : `${next.days} ${next.days === 1 ? 'día' : 'días'}`}</b><small>${esc(next.subject.code)} ${esc(next.subject.name)} · ${shortDate(next.subject.examDate)}${next.sameDay.length > 1 ? ` (+${next.sameDay.length - 1})` : ''}</small>`
              : `<span class="kicker">✈️ Próximo examen</span><b class="hero-big small">Sin fecha</b><small>Ponla en la asignatura</small>`
          }</div>
          <div class="hero"><span class="kicker">⏱️ Esta semana</span><b class="hero-big">${fmt(week / 60, 1)} h</b><small>${hm(total)} en total</small></div>
          <div class="hero"><span class="kicker">🃏 Tarjetas hoy</span><b class="hero-big">${due}</b><small>${st.cards.length} en total</small></div>
        </div>
        <div class="seg" data-seg>${SUBS.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}${s.key === 'tarjetas' && due ? ` <small>${due}</small>` : ''}${s.key === 'estudiar' && st.atpl.timer ? ' <small>●</small>' : ''}</button>`).join('')}</div>
        <div class="page-body" data-body></div>
      </div>`;
    const body = root.querySelector('[data-body]');
    if (session) body.innerHTML = reviewHtml();
    else if (sub === 'asignaturas') body.innerHTML = subjectsHtml();
    else if (sub === 'estudiar') body.innerHTML = timerHtml();
    else if (sub === 'plan') body.innerHTML = planHtml();
    else if (sub === 'tarjetas') body.innerHTML = cardsHtml();
    else {
      body.innerHTML = progressHtml();
      drawProgress();
    }
    if (sub === 'estudiar') updateClock();
  }

  function subjectsHtml() {
    const mins = A.minutesBySubject(app.state);
    return `<div class="list">${subjects()
      .map((s) => {
        const st = A.SUBJECT_STATUS.find((x) => x.key === s.status);
        const last = A.lastStudyDate(app.state, s.id);
        const days = s.examDate ? diffDays(app.day, s.examDate) : null;
        return `<div class="row subj ${s.status}" data-subj="${s.id}" role="button" tabindex="0">
          <span class="subj-code">${esc(s.code)}</span>
          <span class="row-main"><b>${esc(s.name)}</b><small>${hm(mins[s.id] || 0)} estudiadas${last ? ` · última ${shortDate(last)}` : ''}${s.grade ? ` · nota ${s.grade} %` : ''}</small></span>
          ${s.examDate && s.status !== 'aprobada' ? `<span class="tag ${days !== null && days <= 14 ? 'hot' : ''}">${days >= 0 ? `📅 ${days} d` : 'Examen pasado'}</span>` : ''}
          <button class="status-chip ${s.status}" data-cycle="${s.id}" aria-label="Cambiar estado">${st.icon} ${st.name}</button>
        </div>`;
      })
      .join('')}</div>
      <div class="row-actions"><button class="btn small" data-new-subj>＋ Asignatura</button><span class="note">Toca el estado para cambiarlo; toca la fila para poner la fecha del examen o la nota.</span></div>`;
  }

  // ---------- Plan de estudio automático ----------
  const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const DOW_LONG = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const subjOf = (id) => subjects().find((x) => x.id === id);

  function planHtml() {
    const st = app.state;
    const tp = SP.todayPlan(st, app.day);
    const { plan } = tp;
    const cfg = plan.cfg;
    if (!plan.subjects.length) {
      return `<div class="sp-empty"><span>🗓️</span><b>Pon la fecha de tus exámenes y te monto el plan</b>
        <p>Toca una asignatura en «Asignaturas» y añade la fecha del examen. El plan reparte las horas que te faltan entre los días que quedan, según el tiempo que tienes cada día.</p>
        <button class="btn primary" data-sub="asignaturas">Ir a Asignaturas</button></div>`;
    }
    const today = tp.blocks.length
      ? tp.blocks
          .map((b) => {
            const s = subjOf(b.subjectId);
            return `<div class="sp-block ${b.complete ? 'done' : ''}"><span class="subj-code">${esc(s.code)}</span><span class="row-main"><b>${esc(s.name)}</b><small>${b.complete ? '✓ Hecho' : `${hm(b.done)} de ${hm(b.minutes)}`}</small><span class="sp-bar"><i style="width:${(b.done / b.minutes) * 100}%"></i></span></span>${b.complete ? '' : `<button class="btn small primary" data-study-now="${b.subjectId}">▶︎ Empezar</button>`}</div>`;
          })
          .join('')
      : `<p class="empty small">${(+cfg.avail[(new Date(`${app.day}T12:00`).getDay() + 6) % 7] || 0) ? 'Hoy no te toca nada: ¡vas al día!' : 'Hoy es tu día libre según tu plan. 😌'}</p>`;
    const next = [];
    for (let i = 1; i <= 14; i++) {
      const d = addDays(app.day, i);
      const bl = plan.days[d];
      if (!bl?.length) continue;
      next.push(`<div class="sp-day"><b>${shortDate(d)}</b><span>${bl.map((b) => `<i>${esc(subjOf(b.subjectId).code)}</i> ${hm(b.minutes)}`).join(' · ')}</span></div>`);
    }
    const warn = plan.warnings.length
      ? `<div class="sp-warn"><b>⚠️ Con tu tiempo actual no llegas a ${plan.warnings.length === 1 ? '1 asignatura' : `${plan.warnings.length} asignaturas`}</b>
          <ul>${plan.warnings.map((w) => `<li><b>${esc(w.subject.code)}</b> ${esc(w.subject.name)}: faltarían <b>${hm(w.short)}</b> · examen ${shortDate(w.exam)} (≈ ${hm(Math.ceil(w.short / Math.max(1, diffDays(app.day, w.exam)) / 5) * 5)} más al día)</li>`).join('')}</ul>
          <small>Soluciones: sube tu tiempo algún día (abajo), baja las horas estimadas de la asignatura o mueve el examen.</small></div>`
      : '';
    const weekMin = cfg.avail.reduce((a, b) => a + (+b || 0), 0);
    return `
      <div class="sp-today"><div class="panel-row"><h4>📍 Hoy te toca</h4><span class="spacer"></span>${tp.total ? `<span class="tag ${tp.doneMin >= tp.total ? 'ok' : ''}">${hm(tp.doneMin)} / ${hm(tp.total)}</span>` : ''}</div>${today}</div>
      ${warn}
      <h4>Tus asignaturas con examen</h4>
      <div class="list">${plan.subjects
        .sort((a, b) => a.exam.localeCompare(b.exam))
        .map((t) => {
          const pct = t.total ? Math.min(1, t.studied / t.total) : 1;
          return `<div class="row sp-subj ${t.short ? 'short' : ''}" data-sp-hours="${t.subject.id}" role="button" tabindex="0"><span class="subj-code">${esc(t.subject.code)}</span><span class="row-main"><b>${esc(t.subject.name)}</b><small>${hm(t.studied)} de ${hm(t.total)} · examen ${shortDate(t.exam)}${t.remaining === 0 ? ' · ✅ horas cubiertas' : t.finish ? ` · acabas el ${shortDate(t.finish)}` : ''}</small><span class="sp-bar"><i style="width:${pct * 100}%"></i></span></span><span class="tag">${fmt(SP.hoursOf(st, t.subject))} h ✎</span></div>`;
        })
        .join('')}</div>
      <h4>Próximos 14 días</h4>
      <div class="sp-days">${next.join('') || '<p class="empty small">Nada planificado.</p>'}</div>
      <h4>Tu tiempo para estudiar</h4>
      <div class="sp-avail">${cfg.avail.map((m, i) => `<button class="sp-dow" data-avail="${i}" aria-label="${DOW_LONG[i]}: ${hm(m)}"><small>${DOW[i]}</small><b>${m ? fmt(m / 60, 1) : '—'}</b><small>h</small></button>`).join('')}</div>
      <div class="sp-cfg"><span>${fmt(weekMin / 60, 1)} h a la semana · empiezo a las</span><input type="time" data-sp-start value="${cfg.start}" /><label class="sp-check"><input type="checkbox" data-sp-agenda ${cfg.agenda ? 'checked' : ''}/> Ver en la agenda</label></div>
      <p class="note">Se recalcula solo: si un día estudias más, los siguientes se aligeran; si no estudias, se reparte lo que falta. Toca un día para cambiar tus horas, o una asignatura para cambiar las horas que crees que necesitas.</p>`;
  }

  const setPlan = (fn) => app.act((st) => void fn((st.atpl.plan = { ...SP.defaultPlanSettings(), ...(st.atpl.plan || {}) })), { undoable: false, silent: true });

  function openAvail(i) {
    const cur = app.state.atpl.plan?.avail?.[i] ?? SP.DEFAULT_AVAIL[i];
    openSheet({
      title: `🕒 Tiempo de estudio los ${DOW_LONG[i]}`,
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
      title: `⏳ ${esc(s.code)} ${esc(s.name)}`,
      body: `<label class="field">Horas que crees que necesitas en total<input name="h" type="number" inputmode="numeric" min="1" max="500" value="${cur}" /></label><p class="note">Valor orientativo de partida: ${SP.DEFAULT_HOURS[s.code] ?? 40} h. Ya llevas ${hm(A.minutesBySubject(app.state)[s.id] || 0)}.</p>`,
      submitLabel: 'Guardar',
      onSubmit: (f) => {
        const h = Math.max(1, Math.min(500, +f.get('h') || cur));
        setPlan((p) => (p.hours = { ...p.hours, [s.id]: h }));
      },
    });
  }

  function studyNow(subjectId) {
    pickSubject = subjectId;
    sub = 'estudiar';
    session = null;
    if (app.tab !== 'atpl') app.setTab('atpl');
    else render();
  }

  function timerHtml() {
    const t = app.state.atpl.timer;
    const sel = t?.subjectId ?? pickSubject ?? subjects().find((s) => s.status === 'estudiando')?.id ?? subjects()[0]?.id;
    pickSubject = sel;
    const today = app.state.atpl.sessions.filter((s) => s.date === app.day);
    return `
      <div class="timer-wrap">
        <div class="timer-left">
          <label class="field">Asignatura
            <select data-pick ${t ? 'disabled' : ''}>${subjects().map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.code)} · ${esc(s.name)}</option>`).join('')}</select></label>
          <div class="field">Modo<div class="chips" data-mode>${[
            ['pomodoro', '🍅 Pomodoro 25 min'],
            ['libre', '⏱️ Libre'],
          ]
            .map(([k, n]) => `<button type="button" data-m="${k}" class="${(t?.mode ?? mode) === k ? 'on' : ''}" ${t ? 'disabled' : ''}>${n}</button>`)
            .join('')}</div></div>
          <p class="note">Cada minuto de estudio da ${fmt(A.XP_PER_MINUTE, 1)} XP a 📚 Intelecto (25 min ≈ ${A.studyXp(25)} XP). El temporizador sigue contando aunque cierres la app.</p>
          <h4>Hoy</h4>
          <div class="mini-list">${today.map((s) => `<div><span>${esc(subjName(s.subjectId))}</span><b>${hm(s.minutes)}</b></div>`).join('') || '<p class="empty small">Aún no has estudiado hoy.</p>'}</div>
        </div>
        <div class="timer-right">
          <div class="clock ${t ? (t.pausedAt ? 'paused' : 'running') : ''}">
            <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="clock-bg"/><circle cx="100" cy="100" r="88" class="clock-fg" data-ring stroke-dasharray="553" stroke-dashoffset="553"/></svg>
            <div class="clock-text"><b data-time>00:00</b><small data-label>${t ? esc(subjName(t.subjectId)) : 'Listo para empezar'}</small></div>
          </div>
          <div class="timer-btns">${
            !t
              ? `<button class="btn primary big" data-start>▶︎ Empezar</button>`
              : `${t.pausedAt ? '<button class="btn big" data-resume>▶︎ Seguir</button>' : '<button class="btn big" data-pause>❚❚ Pausa</button>'}<button class="btn primary big" data-stop>■ Terminar y guardar</button>`
          }</div>
          ${t ? '<button class="link" data-discard>Descartar sin guardar</button>' : ''}
        </div>
      </div>`;
  }

  function updateClock() {
    const t = app.state.atpl.timer;
    const el = root.querySelector('[data-time]');
    if (!el) return;
    const ms = A.timerElapsedMs(t);
    const isPomo = t ? t.mode === 'pomodoro' : mode === 'pomodoro';
    const show = isPomo ? Math.max(0, A.POMODORO_MIN * 60000 - ms) : ms;
    const sec = Math.floor(show / 1000);
    const h = Math.floor(sec / 3600);
    el.textContent = `${h ? `${h}:` : ''}${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const frac = isPomo ? ms / (A.POMODORO_MIN * 60000) : (ms % 3600000) / 3600000;
    root.querySelector('[data-ring]').setAttribute('stroke-dashoffset', String(553 * (1 - Math.min(1, frac))));
    if (t && isPomo && ms >= A.POMODORO_MIN * 60000) finishTimer(true);
  }

  function cardsHtml() {
    const st = app.state;
    const due = dueCards(st.cards, app.day);
    const rows = subjects()
      .map((s) => {
        const all = st.cards.filter((c) => c.subjectId === s.id).length;
        const d = due.filter((c) => c.subjectId === s.id).length;
        if (!all) return '';
        return `<div class="row" data-cards-of="${s.id}" role="button" tabindex="0"><span class="subj-code">${esc(s.code)}</span><span class="row-main"><b>${esc(s.name)}</b><small>${all} tarjetas</small></span>${d ? `<button class="btn small primary" data-review="${s.id}">Repasar ${d}</button>` : '<span class="tag ok">Al día ✓</span>'}</div>`;
      })
      .join('');
    return `
      <div class="panel-row"><button class="btn primary big" data-review="" ${due.length ? '' : 'disabled'}>🃏 Repasar todas (${due.length})</button><span class="spacer"></span><button class="btn" data-new-card>＋ Tarjeta</button></div>
      <div class="list">${rows || '<p class="empty">Crea tu primera tarjeta: una pregunta por delante y la respuesta por detrás. La app te la volverá a enseñar justo cuando la estés olvidando.</p>'}</div>
      <p class="note">Repetición espaciada (como Anki): «Otra vez» la repite hoy; «Difícil», «Bien» y «Fácil» la alejan cada vez más días. Cada tarjeta repasada da 1 XP (hasta 50 al día).</p>`;
  }

  function reviewHtml() {
    const s = session;
    if (s.i >= s.queue.length) {
      return `<div class="review-end"><span class="ob-big">🎉</span><h3>¡Repaso terminado!</h3><p>${s.done} tarjetas repasadas · +${Math.min(50, s.done)} XP 📚</p><button class="btn primary big" data-review-close>Volver</button></div>`;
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
    const el = root.querySelector('#atpl-weeks');
    if (!el) return;
    barChart(el, { items: weeks.map((w) => ({ label: shortDate(w.week), title: `Semana del ${shortDate(w.week)}`, value: w.hours })), color: AQUA, unit: ' h' });
    root.querySelector('#atpl-table').innerHTML = dataTable(['Semana', 'Horas'], weeks.map((w) => [shortDate(w.week), fmt(w.hours, 1)]));
  }

  // ---------- Acciones ----------
  function finishTimer(auto = false) {
    let ses = null;
    app.act((st) => {
      ses = A.stopTimer(st, uid, Date.now(), app.day);
    }, { label: null });
    if (auto) {
      sfx.pomodoro();
      haptic([200, 100, 200]);
    }
    if (ses) {
      const xp = A.studyXp(ses.minutes);
      app.smallWin(root.querySelector('.clock'), `+${xp} XP`, AQUA);
      if (auto) confetti({ count: 100 });
      toast(`${auto ? '🍅 ¡Pomodoro completado! ' : '⏱️ '}${hm(ses.minutes)} de ${esc(subjName(ses.subjectId))} · +${xp} XP 📚 · toma 5 min de descanso`, { kind: 'ok', action: { label: 'Deshacer', onClick: () => app.undo() } });
    } else toast('Sesión de menos de 1 minuto: no se ha guardado.');
  }

  function openSubjectEditor(id) {
    const s = subjects().find((x) => x.id === id);
    const v = s ?? { code: '', name: '', status: 'pendiente', examDate: '', grade: '' };
    openSheet({
      title: s ? `${esc(s.code)} · ${esc(s.name)}` : 'Nueva asignatura',
      body: `
        <div class="row2"><label class="field">Código<input name="code" maxlength="6" value="${esc(v.code)}" placeholder="050" /></label>
        <label class="field">Nombre<input name="name" required maxlength="50" value="${esc(v.name)}" /></label></div>
        <div class="field">Estado<div class="chips" data-radio="status">${A.SUBJECT_STATUS.map((x) => `<button type="button" data-v="${x.key}" class="${x.key === v.status ? 'on' : ''}">${x.icon} ${x.name}</button>`).join('')}</div><input type="hidden" name="status" value="${v.status}" /></div>
        <div class="row2"><label class="field">Fecha del examen<input name="examDate" type="date" value="${v.examDate ?? ''}" /></label>
        <label class="field">Nota (%)<input name="grade" type="number" inputmode="numeric" min="0" max="100" value="${v.grade ?? ''}" placeholder="—" /></label></div>
        <p class="note">En EASA se aprueba con un 75 %. Las fechas de examen salen en la Agenda y en la cuenta atrás.</p>`,
      onMount: bindRadios,
      onSubmit: (f) => {
        const data = { code: f.get('code').trim(), name: f.get('name').trim(), status: f.get('status'), examDate: f.get('examDate') || null, grade: f.get('grade') ? +f.get('grade') : null };
        if (!data.name) return false;
        const passed = s && s.status !== 'aprobada' && data.status === 'aprobada';
        app.act((st) => {
          if (s) Object.assign(st.atpl.subjects.find((x) => x.id === s.id), data);
          else st.atpl.subjects.push({ id: uid('s'), ...data });
        }, { label: passed ? null : 'Asignatura guardada.' });
        if (passed) celebratePass(data);
      },
      onDelete: s ? () => (confirm(`¿Borrar ${s.name}? Sus horas se quedan en tu historial.`) ? app.act((st) => void (st.atpl.subjects = st.atpl.subjects.filter((x) => x.id !== s.id)), { label: 'Asignatura borrada.' }) : false) : null,
    });
  }

  function celebratePass(s) {
    sfx.rank();
    confetti({ count: 220, power: 1.4 });
    app.stage.celebrate?.('brazo');
    toast(`✈️ <b>¡${esc(s.name)} aprobada!</b> Márcalo también en el desafío épico «Aprobar un examen del ATPL».`, { kind: 'gold', duration: 6000 });
  }

  function openCardEditor(cardId, subjectId) {
    const c = app.state.cards.find((x) => x.id === cardId);
    const sid = c?.subjectId ?? subjectId ?? pickSubject ?? subjects()[0]?.id;
    openSheet({
      title: c ? 'Editar tarjeta' : 'Nueva tarjeta',
      body: `
        <label class="field">Asignatura<select name="subject">${subjects().map((s) => `<option value="${s.id}" ${s.id === sid ? 'selected' : ''}>${esc(s.code)} · ${esc(s.name)}</option>`).join('')}</select></label>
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
      body: `<div class="list">${list.map((c) => `<div class="row" data-card="${c.id}" role="button"><span class="row-main"><b>${esc(c.front)}</b><small>Vuelve el ${shortDate(c.due)} · ${c.reps} aciertos seguidos</small></span><span class="ch-tools"><button>✎</button></span></div>`).join('')}</div>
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
    const t = e.target.closest('button, [data-subj], [data-cards-of], [data-sp-hours]');
    if (!t) return;
    if (t.dataset.sub) {
      sub = t.dataset.sub;
      session = null;
      return render();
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
    if (t.dataset.subj) return openSubjectEditor(t.dataset.subj);
    if (t.dataset.newSubj !== undefined) return openSubjectEditor(null);
    if (t.dataset.m) {
      mode = t.dataset.m;
      return render();
    }
    if (t.dataset.start !== undefined) {
      app.act((st) => void A.startTimer(st, pickSubject, mode), { undoable: false, silent: true });
      sfx.complete();
      return;
    }
    if (t.dataset.pause !== undefined) return app.act((st) => A.pauseTimer(st), { undoable: false, silent: true });
    if (t.dataset.resume !== undefined) return app.act((st) => A.resumeTimer(st), { undoable: false, silent: true });
    if (t.dataset.stop !== undefined) return finishTimer(false);
    if (t.dataset.discard !== undefined) {
      if (confirm('¿Descartar esta sesión sin guardarla?')) app.act((st) => void (st.atpl.timer = null), { undoable: false, silent: true });
      return;
    }
    if (t.dataset.review !== undefined) return startReview(t.dataset.review);
    if (t.dataset.newCard !== undefined) return openCardEditor(null);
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
    if (e.target.matches('[data-pick]')) pickSubject = e.target.value;
    if (e.target.matches('[data-sp-start]') && e.target.value) setPlan((p) => (p.start = e.target.value));
    if (e.target.matches('[data-sp-agenda]')) setPlan((p) => (p.agenda = e.target.checked));
  });

  return {
    render,
    studyNow,
    onShow() {
      clearInterval(tick);
      // si un pomodoro terminó con la app cerrada, se guarda al volver
      const t = app.state.atpl.timer;
      if (t?.mode === 'pomodoro' && A.timerElapsedMs(t) >= A.POMODORO_MIN * 60000) finishTimer(true);
      tick = setInterval(() => {
        if (app.tab !== 'atpl') return clearInterval(tick);
        if (sub === 'estudiar' && !session) updateClock();
      }, 500);
      if (sub === 'progreso') drawProgress();
    },
  };
}

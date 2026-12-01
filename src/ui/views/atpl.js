// Pestaña ATPL: asignaturas, temporizador de estudio, tarjetas de repaso y progreso.
import * as A from '../../state/atpl.js';
import { GRADES, newCard, review, dueCards, previewIntervals } from '../../state/srs.js';
import { uid } from '../../state/store.js';
import { shortDate, weekStart, addDays, diffDays } from '../../state/dates.js';
import { $, esc, fmt, hm, toast, openSheet, closeSheet } from '../dom.js';
import { sfx, haptic, confetti } from '../fx.js';
import { barChart, hbars, dataTable } from '../charts.js';
import { bindRadios } from './hoy.js';

const AQUA = '#00a888';
const SUBS = [
  { key: 'asignaturas', name: 'Asignaturas' },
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
    const t = e.target.closest('button, [data-subj], [data-cards-of]');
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
  });

  return {
    render,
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

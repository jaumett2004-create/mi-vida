// Pantallas de las asignaturas "por temas" y "banco de preguntas", y el test.
import { ic, emoIc } from './icons.js';
import * as C from '../state/courses.js';
import { uid } from '../state/store.js';
import { shortDate } from '../state/dates.js';
import { esc, toast, openSheet, closeSheet, ask } from './dom.js';
import { sfx, confetti } from './fx.js';

export function createKinds(app, { rerender, subjectById, close }) {
  let quiz = null; // { subjectId, ids, i, picked, right, mode }

  // ---------- Por temas ----------
  function temasHtml(s) {
    const p = C.topicProgress(s);
    const nxt = C.nextTopics(s, 2).map((t) => t.id);
    return `
      <div class="kd-head"><button class="icon-btn" data-kd-back aria-label="Volver">‹</button><div><h3>${esc(s.name)}</h3><small>${ic('book')} Por temas · ${p.total} temas</small></div><span class="spacer"></span><button class="btn small" data-kd-edit="${s.id}">✎ Editar</button></div>
      ${
        p.total
          ? `<div class="kd-lap"><div><b>Vuelta ${p.lap}</b><small>${p.inLap} de ${p.total} temas en esta vuelta · ${p.studied} estudiados alguna vez · ${p.mastered} dominados ${ic('star')}</small></div><span class="kd-lapbar"><i style="width:${(p.inLap / p.total) * 100}%"></i></span></div>`
          : ''
      }
      <div class="kd-topics">${s.topics
        .map((t, i) => {
          const lv = C.TOPIC_LEVELS[t.level || 0];
          const last = t.log?.length ? t.log[t.log.length - 1].date : null;
          const today = last === app.day;
          return `<div class="kd-topic lv${t.level || 0} ${nxt.includes(t.id) ? 'next' : ''}" data-topic="${t.id}" role="button" tabindex="0">
            <span class="kd-n">${i + 1}</span>
            <span class="row-main"><b>${esc(t.title)}</b><small>${emoIc(lv.icon)} ${lv.name}${t.passes ? ` · ${t.passes} ${t.passes === 1 ? 'pasada' : 'pasadas'}` : ''}${last ? ` · ${today ? 'hoy' : shortDate(last)}` : ''}${nxt.includes(t.id) ? ' · <em>te toca</em>' : ''}</small></span>
            <button class="kd-pass ${today ? 'done' : ''}" data-pass="${t.id}" ${today ? 'disabled' : ''} aria-label="Lo he estudiado hoy">${today ? '✓' : t.passes ? ic('repeat') : ic('book')}</button>
          </div>`;
        })
        .join('')}</div>
      ${!p.total ? '<p class="empty small">Aún no hay temas. Añádelos uno a uno o pega el índice de tu temario.</p>' : ''}
      <div class="row-actions"><button class="btn small primary" data-add-topics="${s.id}">＋ Añadir temas</button><span class="note">Toca ${ic('book')} cuando estudies un tema y ${ic('repeat')} cada vez que lo repases.</span></div>`;
  }

  function openAddTopics(s) {
    openSheet({
      title: `＋ Temas de ${esc(s.name)}`,
      body: `
        <label class="field">Pega el índice (un tema por línea)<textarea name="list" rows="7" placeholder="La Constitución Española de 1978&#10;La Corona&#10;Las Cortes Generales"></textarea></label>
        <p class="note">…o créalos numerados y ponles nombre después:</p>
        <div class="row2"><label class="field">Del tema<input name="from" type="number" inputmode="numeric" min="1" value="${s.topics.length + 1}" /></label><label class="field">al tema<input name="to" type="number" inputmode="numeric" min="1" placeholder="${s.topics.length + 10}" /></label></div>`,
      submitLabel: 'Añadir',
      onSubmit: (f) => {
        let titles = String(f.get('list') || '')
          .split(/\r?\n/)
          .map((x) => x.replace(/^\s*(tema\s*)?\d+[.)\-:]?\s*/i, '').trim())
          .filter(Boolean);
        const from = +f.get('from');
        const to = +f.get('to');
        if (!titles.length && to >= from && from > 0) titles = Array.from({ length: Math.min(300, to - from + 1) }, (_, i) => `Tema ${from + i}`);
        if (!titles.length) return toast('Pega los temas o indica del tema X al Y'), false;
        app.act((st) => void C.addTopics(st, uid, s.id, titles), { label: `${ic('book')} ${titles.length} ${titles.length === 1 ? 'tema añadido' : 'temas añadidos'}` });
      },
    });
  }

  function openTopic(s, tid) {
    const t = s.topics.find((x) => x.id === tid);
    openSheet({
      title: '✎ Tema',
      body: `
        <label class="field">Nombre<input name="title" maxlength="120" value="${esc(t.title)}" /></label>
        <div class="field">Cómo lo llevas<div class="chips" data-radio="level">${C.TOPIC_LEVELS.map((l) => `<button type="button" data-v="${l.v}" class="${l.v === (t.level || 0) ? 'on' : ''}">${emoIc(l.icon)} ${l.name}</button>`).join('')}</div><input type="hidden" name="level" value="${t.level || 0}" /></div>
        <p class="note">${t.passes || 0} pasadas${t.log?.length ? ` · la última el ${shortDate(t.log[t.log.length - 1].date)}` : ''}.</p>`,
      onMount: (box) =>
        box.querySelector('[data-radio]').addEventListener('click', (e) => {
          const b = e.target.closest('[data-v]');
          if (!b) return;
          box.querySelectorAll('[data-radio] [data-v]').forEach((x) => x.classList.toggle('on', x === b));
          box.querySelector('[name=level]').value = b.dataset.v;
        }),
      onSubmit: (f) =>
        app.act(
          (st) => {
            const x = st.atpl.subjects.find((y) => y.id === s.id).topics.find((y) => y.id === tid);
            x.title = String(f.get('title') || x.title).trim().slice(0, 120) || x.title;
            x.level = +f.get('level');
          },
          { label: 'Tema guardado.' },
        ),
      onDelete: () => app.act((st) => void (st.atpl.subjects.find((y) => y.id === s.id).topics = st.atpl.subjects.find((y) => y.id === s.id).topics.filter((y) => y.id !== tid)), { label: 'Tema borrado.' }),
    });
  }

  // ---------- Banco de preguntas ----------
  function preguntasHtml(s) {
    const st = C.questionStats(s);
    const tests = (app.state.atpl.tests || []).filter((t) => t.subjectId === s.id).slice(-6).reverse();
    return `
      <div class="kd-head"><button class="icon-btn" data-kd-back aria-label="Volver">‹</button><div><h3>${esc(s.name)}</h3><small>${ic('help')} Banco de preguntas · ${st.count} preguntas</small></div><span class="spacer"></span><button class="btn small" data-kd-edit="${s.id}">✎ Editar</button></div>
      <div class="hero-row kd-stats">
        <div class="hero"><span class="kicker">${ic('help')} Preguntas</span><b class="hero-big">${st.count}</b><small>${st.seen} ya vistas</small></div>
        <div class="hero"><span class="kicker">${ic('target')} Aciertos</span><b class="hero-big">${st.pct === null ? '—' : `${Math.round(st.pct * 100)} %`}</b><small>de todas tus respuestas</small></div>
        <div class="hero"><span class="kicker">${ic('cross')} Falladas</span><b class="hero-big">${st.failed}</b><small>pendientes de repasar</small></div>
      </div>
      ${
        st.count
          ? `<div class="kd-quiz-btns">${[...new Set([10, 20, 30].map((n) => Math.min(n, st.count)))].map((n, i) => `<button class="btn ${i === 0 ? 'primary' : ''}" data-quiz="${s.id}" data-n="${n}">▶︎ Test de ${n}</button>`).join('')}${st.failed ? `<button class="btn" data-quiz="${s.id}" data-n="50" data-mode="falladas">${ic('repeat')} Repasar falladas (${st.failed})</button>` : ''}<button class="btn" data-exam-cfg="${s.id}">${ic('target')} Simulacro de examen</button></div>`
          : '<p class="empty small">Tu banco está vacío. Escribe preguntas o pega muchas de golpe desde un Excel o un documento.</p>'
      }
      ${tests.length ? `<h4>Últimos test</h4><div class="kd-tests">${tests.map((t) => `<span>${t.mode === 'simulacro' ? `${ic('target')} <b>${String(t.grade).replace('.', ',')}</b>/10` : `<b>${Math.round((t.right / t.total) * 100)} %</b>`} ${t.right}/${t.total} · ${shortDate(t.date)}${t.mode === 'falladas' ? ' · falladas' : ''}</span>`).join('')}</div>` : ''}
      <div class="row-actions"><button class="btn small primary" data-add-q="${s.id}">＋ Pregunta</button><button class="btn small" data-paste-q="${s.id}">${ic('list')} Pegar varias</button></div>
      ${
        st.count
          ? `<h4>Tus preguntas</h4><div class="list">${s.questions
              .map((q) => `<div class="row" data-q="${q.id}" role="button" tabindex="0"><span class="kd-qmark ${q.last || ''}">${q.last === 'ok' ? '✓' : q.last === 'ko' ? '✗' : '·'}</span><span class="row-main"><b>${esc(q.q)}</b><small>${q.right} aciertos · ${q.wrong} fallos</small></span></div>`)
              .join('')}</div>`
          : ''
      }`;
  }

  function openQuestion(s, qid = null) {
    const q = qid ? s.questions.find((x) => x.id === qid) : null;
    const opts = q ? [...q.options] : ['', '', '', ''];
    while (opts.length < 4) opts.push('');
    const L = 'ABCDEF';
    openSheet({
      title: q ? '✎ Pregunta' : `${ic('help')} Nueva pregunta`,
      body: `
        <label class="field">Pregunta<textarea name="q" rows="3" maxlength="600" required placeholder="¿En qué año se aprobó la Constitución Española?">${esc(q?.q || '')}</textarea></label>
        <div class="field">Respuestas (marca la correcta)<div class="kd-opts" data-radio="answer">${opts.map((o, i) => `<div class="kd-opt"><button type="button" data-v="${i}" class="${(q?.answer ?? 0) === i ? 'on' : ''}" aria-label="Correcta: ${L[i]}">${L[i]}</button><input name="o${i}" maxlength="300" value="${esc(o)}" placeholder="Opción ${L[i]}${i > 1 ? ' (opcional)' : ''}" /></div>`).join('')}</div><input type="hidden" name="answer" value="${q?.answer ?? 0}" /></div>
        <label class="field">Explicación (opcional)<textarea name="explain" rows="2" maxlength="600" placeholder="Se ve al responder: ayuda a no volver a fallarla">${esc(q?.explain || '')}</textarea></label>`,
      submitLabel: q ? 'Guardar' : 'Guardar y crear otra',
      onMount: (box) =>
        box.querySelector('[data-radio]').addEventListener('click', (e) => {
          const b = e.target.closest('[data-v]');
          if (!b) return;
          box.querySelectorAll('[data-radio] [data-v]').forEach((x) => x.classList.toggle('on', x === b));
          box.querySelector('[name=answer]').value = b.dataset.v;
        }),
      onSubmit: (f) => {
        const raw = [0, 1, 2, 3].map((i) => String(f.get(`o${i}`) || '').trim());
        const ans = +f.get('answer');
        if (!raw[ans]) return toast('La respuesta marcada como correcta está vacía'), false;
        // quitamos huecos vacíos sin perder cuál es la correcta
        const options = [];
        let answer = 0;
        raw.forEach((o, i) => {
          if (!o) return;
          if (i === ans) answer = options.length;
          options.push(o);
        });
        const data = { q: f.get('q'), options, answer, explain: f.get('explain') || '' };
        if (!String(data.q).trim() || options.length < 2) return toast('Escribe la pregunta y al menos 2 respuestas'), false;
        if (q) app.act((st) => void Object.assign(st.atpl.subjects.find((y) => y.id === s.id).questions.find((y) => y.id === q.id), { ...data, q: String(data.q).trim() }), { label: 'Pregunta guardada.' });
        else {
          app.act((st) => void C.addQuestion(st, uid, s.id, data), { label: `${ic('help')} Pregunta añadida`, silent: true });
          setTimeout(() => openQuestion(subjectById(s.id)), 260);
        }
      },
      onDelete: q ? () => app.act((st) => void (st.atpl.subjects.find((y) => y.id === s.id).questions = st.atpl.subjects.find((y) => y.id === s.id).questions.filter((y) => y.id !== q.id)), { label: 'Pregunta borrada.' }) : null,
    });
  }

  function openPaste(s) {
    openSheet({
      title: `${ic('list')} Pegar preguntas`,
      body: `
        <p class="note">Una pregunta por línea. Separa con <b>;</b> (o copia las columnas tal cual desde Excel): <br/><code>Pregunta ; respuesta A ; B ; C ; D ; letra correcta ; explicación (opcional)</code></p>
        <label class="field">Preguntas<textarea name="text" rows="8" placeholder="¿Capital de Portugal?;Oporto;Lisboa;Faro;Braga;B;Lisboa es la capital desde 1255"></textarea></label>
        <p class="note" data-preview></p>`,
      submitLabel: 'Añadir',
      onMount: (box) =>
        box.querySelector('[name=text]').addEventListener('input', (e) => {
          const r = C.parseQuestions(e.target.value);
          box.querySelector('[data-preview]').textContent = e.target.value.trim() ? `✓ ${r.ok.length} preguntas listas${r.bad.length ? ` · no entiendo las líneas ${r.bad.slice(0, 8).join(', ')}${r.bad.length > 8 ? '…' : ''}` : ''}` : '';
        }),
      onSubmit: (f) => {
        const r = C.parseQuestions(f.get('text'));
        if (!r.ok.length) return toast('No he encontrado preguntas con el formato indicado'), false;
        app.act(
          (st) => {
            for (const q of r.ok) C.addQuestion(st, uid, s.id, q);
          },
          { label: `${ic('help')} ${r.ok.length} preguntas añadidas${r.bad.length ? ` (${r.bad.length} líneas no se entendieron)` : ''}` },
        );
      },
    });
  }

  // ---------- El test ----------
  function startQuiz(subjectId, n, mode = 'mix') {
    const s = subjectById(subjectId);
    const ids = C.pickQuestions(s, n, mode);
    if (!ids.length) return toast('No hay preguntas para este test');
    quiz = { subjectId, ids, i: 0, picked: null, right: 0, mode, order: {} };
    rerender();
  }

  function shuffled(q) {
    // barajamos las respuestas una vez por pregunta (así no te aprendes "la C")
    if (!quiz.order[q.id]) quiz.order[q.id] = q.options.map((_, i) => i).sort(() => Math.random() - 0.5);
    return quiz.order[q.id];
  }

  function quizHtml() {
    if (quiz.exam) return examHtml();
    const s = subjectById(quiz.subjectId);
    if (quiz.i >= quiz.ids.length) {
      const pct = Math.round((quiz.right / quiz.ids.length) * 100);
      return `<div class="kd-result"><span>${pct >= 80 ? ic('trophy') : pct >= 50 ? ic('mood4') : ic('dumbbell')}</span><h3>${quiz.right} de ${quiz.ids.length} · ${pct} %</h3><p>${pct >= 80 ? '¡Muy bien!' : pct >= 50 ? 'Vas por buen camino.' : 'Las falladas volverán a salir hasta que las domines.'}</p>
        <div class="kd-quiz-btns">${quiz.right < quiz.ids.length ? `<button class="btn primary" data-quiz="${s.id}" data-n="${quiz.ids.length - quiz.right}" data-mode="falladas">${ic('repeat')} Repasar las ${quiz.ids.length - quiz.right} falladas</button>` : ''}<button class="btn ${quiz.right < quiz.ids.length ? '' : 'primary'}" data-quiz="${s.id}" data-n="${quiz.ids.length}">▶︎ Otro test</button><button class="btn" data-quiz-close>Volver</button></div></div>`;
    }
    const q = s.questions.find((x) => x.id === quiz.ids[quiz.i]);
    const L = 'ABCDEF';
    const order = shuffled(q);
    const answered = quiz.picked !== null;
    return `
      <div class="kd-quiz">
        <div class="kd-quiz-top"><button class="icon-btn" data-quiz-close aria-label="Salir">✕</button><span class="kd-qbar"><i style="width:${(quiz.i / quiz.ids.length) * 100}%"></i></span><small>${quiz.i + 1}/${quiz.ids.length}</small></div>
        <p class="kd-q">${esc(q.q)}</p>
        <div class="kd-answers">${order
          .map((oi, k) => {
            const cls = !answered ? '' : oi === q.answer ? 'right' : oi === quiz.picked ? 'wrong' : 'dim';
            return `<button class="kd-ans ${cls}" data-ans="${oi}" ${answered ? 'disabled' : ''}><b>${L[k]}</b><span>${esc(q.options[oi])}</span></button>`;
          })
          .join('')}</div>
        ${answered ? `<div class="kd-feedback ${quiz.picked === q.answer ? 'ok' : 'ko'}"><b>${quiz.picked === q.answer ? '✓ ¡Correcta!' : '✗ Fallada'}</b>${q.explain ? `<p>${esc(q.explain)}</p>` : ''}</div><button class="btn primary big kd-next" data-quiz-next>${quiz.i + 1 < quiz.ids.length ? 'Siguiente →' : 'Ver resultado'}</button>` : ''}
      </div>`;
  }

  function answer(oi) {
    const s = subjectById(quiz.subjectId);
    const q = s.questions.find((x) => x.id === quiz.ids[quiz.i]);
    quiz.picked = oi;
    const ok = oi === q.answer;
    if (ok) quiz.right++;
    ok ? sfx.complete() : sfx.tap();
    app.act((st) => void C.answerQuestion(st, s.id, q.id, ok), { undoable: false, silent: true });
  }

  function next() {
    quiz.i++;
    quiz.picked = null;
    if (quiz.i >= quiz.ids.length) {
      const r = { id: uid('x'), subjectId: quiz.subjectId, date: app.day, right: quiz.right, total: quiz.ids.length, mode: quiz.mode };
      app.act((st) => void st.atpl.tests.push(r), { undoable: false, silent: true });
      if (quiz.right / quiz.ids.length >= 0.8) confetti({ count: 120 });
      app.commit();
    } else rerender();
  }

  // ---------- Simulacro de examen (como en las oposiciones) ----------
  let examTick = null;
  function openExamCfg(s) {
    const n = s.questions.length;
    const counts = [...new Set([10, 25, 50, 100].filter((x) => x < n).concat(n))];
    const chips = (name, list, cur) => `<div class="chips" data-radio="${name}">${list.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</div><input type="hidden" name="${name}" value="${cur}" />`;
    openSheet({
      title: `${ic('target')} Simulacro de examen`,
      body: `
        <p class="note">Como el examen de verdad: con reloj, sin ver si aciertas hasta el final, y puedes dejar preguntas en blanco.</p>
        <div class="field">Preguntas${chips('n', counts.map((c) => [c, c === n ? `Todas (${c})` : String(c)]), Math.min(n, counts.includes(25) ? 25 : n))}</div>
        <div class="field">Tiempo${chips('min', [[0, 'Sin límite'], [15, '15 min'], [30, '30 min'], [60, '60 min'], [90, '90 min'], [120, '120 min']], 30)}</div>
        <div class="field">Fallos${chips('pen', C.PENALTIES.map((p, i) => [i, p.name]), 1)}</div>`,
      submitLabel: 'Empezar simulacro',
      onMount: (box) =>
        box.querySelectorAll('[data-radio]').forEach((g) =>
          g.addEventListener('click', (e) => {
            const b = e.target.closest('[data-v]');
            if (!b) return;
            g.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
            box.querySelector(`[name=${g.dataset.radio}]`).value = b.dataset.v;
          }),
        ),
      onSubmit: (f) => {
        const ids = C.pickQuestions(s, +f.get('n'), 'azar');
        const min = +f.get('min');
        quiz = { subjectId: s.id, ids, i: 0, picked: null, right: 0, mode: 'simulacro', order: {}, exam: { answers: {}, penalty: C.PENALTIES[+f.get('pen')].v, endsAt: min ? Date.now() + min * 60000 : null, done: false } };
        startExamClock();
        setTimeout(rerender, 0);
      },
    });
  }

  const mmss = (ms) => {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  };
  function startExamClock() {
    clearInterval(examTick);
    if (!quiz?.exam?.endsAt) return;
    examTick = setInterval(() => {
      if (!quiz?.exam || quiz.exam.done) return clearInterval(examTick);
      const left = quiz.exam.endsAt - Date.now();
      document.querySelectorAll('[data-exam-clock]').forEach((el) => {
        el.innerHTML = `${ic('clock')} ${mmss(left)}`;
        el.classList.toggle('low', left < 60000);
      });
      if (left <= 0) {
        toast(`${ic('bell')} ¡Tiempo! Se entrega el simulacro.`);
        submitExam();
      }
    }, 500);
  }

  function examHtml() {
    const s = subjectById(quiz.subjectId);
    const ex = quiz.exam;
    const L = 'ABCDEF';
    if (ex.done) {
      const r = ex.result;
      return `<div class="kd-result"><span>${r.grade >= 5 ? ic('sparkle') : ic('dumbbell')}</span><h3>Nota: ${String(r.grade).replace('.', ',')} / 10</h3>
        <p>${r.right} aciertos · ${r.wrong} fallos · ${r.blank} en blanco${ex.penalty ? ` · ${C.PENALTIES.find((p) => p.v === ex.penalty).name.toLowerCase()}` : ''}</p>
        <p>${r.grade >= 5 ? '¡Aprobado!' : 'Aún no: repasa las falladas y vuelve a intentarlo.'}</p>
        <div class="kd-quiz-btns">${r.wrong ? `<button class="btn primary" data-quiz="${s.id}" data-n="${r.wrong}" data-mode="falladas">${ic('repeat')} Repasar las falladas</button>` : ''}<button class="btn" data-quiz-close>Volver</button></div></div>
        <h4>Corrección</h4>
        <ol class="kd-review">${quiz.ids
          .map((id) => {
            const q = s.questions.find((x) => x.id === id);
            const a = ex.answers[id];
            const st = a === undefined || a === null ? 'blank' : a === q.answer ? 'ok' : 'ko';
            return `<li class="${st}"><b>${esc(q.q)}</b><small>${st === 'ok' ? '✓ ' : st === 'ko' ? `✗ Pusiste: ${esc(q.options[a])} · ` : '— En blanco · '}${st === 'ok' ? esc(q.options[q.answer]) : `Correcta: ${esc(q.options[q.answer])}`}</small>${q.explain && st !== 'ok' ? `<small class="kd-exp">${esc(q.explain)}</small>` : ''}</li>`;
          })
          .join('')}</ol>`;
    }
    const q = s.questions.find((x) => x.id === quiz.ids[quiz.i]);
    const order = shuffled(q);
    const mine = ex.answers[q.id];
    const answered = Object.values(ex.answers).filter((v) => v !== null && v !== undefined).length;
    return `
      <div class="kd-quiz">
        <div class="kd-quiz-top"><button class="icon-btn" data-quiz-close aria-label="Salir">✕</button><span class="kd-qbar"><i style="width:${(answered / quiz.ids.length) * 100}%"></i></span><small>${quiz.i + 1}/${quiz.ids.length}</small>${ex.endsAt ? `<b class="kd-clock" data-exam-clock>${ic('clock')} ${mmss(ex.endsAt - Date.now())}</b>` : ''}</div>
        <p class="kd-q">${esc(q.q)}</p>
        <div class="kd-answers">${order.map((oi, k) => `<button class="kd-ans ${mine === oi ? 'sel' : ''}" data-exam-ans="${oi}"><b>${L[k]}</b><span>${esc(q.options[oi])}</span></button>`).join('')}</div>
        <div class="kd-exam-nav">
          <button class="btn" data-exam-go="-1" ${quiz.i === 0 ? 'disabled' : ''}>← Anterior</button>
          ${mine !== undefined && mine !== null ? '<button class="btn" data-exam-blank>Borrar respuesta</button>' : ''}
          <button class="btn ${quiz.i + 1 < quiz.ids.length ? 'primary' : ''}" data-exam-go="1" ${quiz.i + 1 >= quiz.ids.length ? 'disabled' : ''}>${mine === undefined || mine === null ? 'Dejar en blanco →' : 'Siguiente →'}</button>
        </div>
        <button class="btn ${quiz.i + 1 >= quiz.ids.length ? 'primary' : ''} kd-submit" data-exam-submit>Entregar (${answered}/${quiz.ids.length} respondidas)</button>
      </div>`;
  }

  function submitExam() {
    const ex = quiz.exam;
    if (ex.done) return;
    clearInterval(examTick);
    const s = subjectById(quiz.subjectId);
    let right = 0;
    let wrong = 0;
    for (const id of quiz.ids) {
      const a = ex.answers[id];
      if (a === undefined || a === null) continue;
      if (a === s.questions.find((x) => x.id === id).answer) right++;
      else wrong++;
    }
    const blank = quiz.ids.length - right - wrong;
    const grade = C.examScore({ right, wrong, total: quiz.ids.length, penalty: ex.penalty });
    ex.done = true;
    ex.result = { right, wrong, blank, grade };
    app.act(
      (st) => {
        for (const id of quiz.ids) {
          const a = ex.answers[id];
          if (a !== undefined && a !== null) C.answerQuestion(st, s.id, id, a === s.questions.find((x) => x.id === id).answer);
        }
        st.atpl.tests.push({ id: uid('x'), subjectId: s.id, date: app.day, right, wrong, blank, total: quiz.ids.length, grade, mode: 'simulacro' });
      },
      { undoable: false, silent: true },
    );
    if (grade >= 5) confetti({ count: 140 });
    sfx.achievement?.();
    app.commit();
  }

  /** Clics de estas pantallas. Devuelve true si lo ha gestionado. */
  function onClick(t) {
    const d = t.dataset;
    const s = d.kdEdit || d.addTopics || d.addQ || d.pasteQ ? subjectById(d.kdEdit || d.addTopics || d.addQ || d.pasteQ) : null;
    if (d.kdBack !== undefined) return close(), true;
    if (d.addTopics) return openAddTopics(s), true;
    if (d.pass) {
      const sid = t.closest('[data-kd-subject]')?.dataset.kdSubject;
      app.act((st) => void C.passTopic(st, sid, d.pass, app.day), { label: `${ic('book')} Tema estudiado` });
      app.smallWin(t, '#00a888');
      return true;
    }
    if (d.topic) return openTopic(subjectById(t.closest('[data-kd-subject]').dataset.kdSubject), d.topic), true;
    if (d.addQ) return openQuestion(s), true;
    if (d.pasteQ) return openPaste(s), true;
    if (d.q) return openQuestion(subjectById(t.closest('[data-kd-subject]').dataset.kdSubject), d.q), true;
    if (d.examCfg) return openExamCfg(subjectById(d.examCfg)), true;
    if (d.examAns !== undefined && quiz?.exam && !quiz.exam.done) {
      quiz.exam.answers[quiz.ids[quiz.i]] = +d.examAns;
      sfx.tap();
      // pasa sola a la siguiente (como en las apps de test)
      if (quiz.i + 1 < quiz.ids.length) setTimeout(() => quiz?.exam && !quiz.exam.done && (quiz.i++, rerender()), 220);
      return rerender(), true;
    }
    if (d.examGo !== undefined && quiz?.exam) return (quiz.i = Math.max(0, Math.min(quiz.ids.length - 1, quiz.i + +d.examGo))), rerender(), true;
    if (d.examBlank !== undefined && quiz?.exam) return (quiz.exam.answers[quiz.ids[quiz.i]] = null), rerender(), true;
    if (d.examSubmit !== undefined && quiz?.exam) {
      const blank = quiz.ids.filter((id) => quiz.exam.answers[id] === undefined || quiz.exam.answers[id] === null).length;
      if (!blank) return submitExam(), true;
      const mine = quiz;
      ask('¿Entregar ya?', { text: `Tienes ${blank} ${blank === 1 ? 'pregunta' : 'preguntas'} en blanco.`, ok: 'Entregar', cancel: 'Seguir' }).then((y) => y && quiz === mine && !quiz.exam.done && submitExam());
      return true;
    }
    if (d.quiz) return startQuiz(d.quiz, +d.n || 10, d.mode || 'mix'), true;
    if (d.ans !== undefined) return quiz && quiz.picked === null && answer(+d.ans), true;
    if (d.quizNext !== undefined) return next(), true;
    if (d.quizClose !== undefined) {
      const leave = () => {
        clearInterval(examTick);
        quiz = null;
        rerender();
      };
      const mine = quiz;
      if (quiz?.exam && !quiz.exam.done) ask('¿Salir del simulacro?', { text: 'No se guardará.', ok: 'Salir', cancel: 'Seguir', danger: true }).then((y) => y && quiz === mine && leave());
      else leave();
      return true;
    }
    return false;
  }

  return {
    detailHtml: (s) => `<div data-kd-subject="${s.id}">${s.kind === 'temas' ? temasHtml(s) : preguntasHtml(s)}</div>`,
    quizHtml: () => quizHtml(),
    inQuiz: () => !!quiz,
    endQuiz: () => (clearInterval(examTick), (quiz = null)),
    onClick,
    closeSheet,
  };
}

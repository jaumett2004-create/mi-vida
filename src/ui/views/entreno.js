// Pestaña ENTRENO: registrar sesiones, historial, récords del gimnasio y plan semanal.
import * as T from '../../state/training.js';
import { uid } from '../../state/store.js';
import { shortDate, weekStart, addDays } from '../../state/dates.js';
import { WEEKDAYS } from '../../state/reminders.js';
import { $, esc, fmt, hm, toast, openSheet } from '../dom.js';
import { sfx, confetti } from '../fx.js';
import { barChart, dataTable } from '../charts.js';
import { bindRadios } from './hoy.js';

const ORANGE = '#e76624';
const SUBS = [
  { key: 'registrar', name: 'Registrar' },
  { key: 'historial', name: 'Historial' },
  { key: 'records', name: 'Récords' },
  { key: 'plan', name: 'Plan semanal' },
];

export function createEntreno(app) {
  let sub = 'registrar';
  const root = $('view-entreno');
  const sportOf = (id) => app.state.sports.find((s) => s.id === id);
  const weight = () => T.currentWeight(app.state) ?? T.DEFAULT_WEIGHT;

  function render() {
    const st = app.state;
    const ws = weekStart(app.day);
    const w = T.weekStats(st, ws, addDays(ws, 6));
    root.innerHTML = `
      <div class="page">
        <div class="page-head"><h2>Entreno</h2><span class="sub-title">Semana del ${shortDate(ws)}</span></div>
        <div class="hero-row">
          <div class="hero"><span class="kicker">🏅 Sesiones</span><b class="hero-big">${w.sessions}</b><small>esta semana</small></div>
          <div class="hero"><span class="kicker">⏱️ Tiempo</span><b class="hero-big">${fmt(w.minutes / 60, 1)} h</b><small>${w.minutes} min</small></div>
          <div class="hero"><span class="kicker">🔥 Calorías</span><b class="hero-big">${fmt(w.kcal)}</b><small>kcal estimadas</small></div>
        </div>
        <div class="seg">${SUBS.map((s) => `<button data-sub="${s.key}" class="${s.key === sub ? 'on' : ''}">${s.name}</button>`).join('')}</div>
        <div class="page-body" data-body>${sub === 'registrar' ? registrar() : sub === 'historial' ? historial(w) : sub === 'records' ? records() : plan()}</div>
      </div>`;
    if (sub === 'historial') drawHistory();
  }

  function registrar() {
    const st = app.state;
    const last = [...st.workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    return `
      <div class="sports">${st.sports
        .map((s) => `<button class="sport" style="--c:${s.color}" data-log="${s.id}"><span class="sport-icon">${s.icon}</span><b>${esc(s.name)}</b><small>Registrar</small></button>`)
        .join('')}<button class="sport add" data-add-sport><span class="sport-icon">＋</span><b>Otro deporte</b><small>Añadir</small></button></div>
      <h4>Últimas sesiones</h4>
      <div class="list">${last.map(workoutRow).join('') || '<p class="empty small">Aún no has registrado entrenos. Toca un deporte para empezar.</p>'}</div>
      <p class="note">Peso usado para las calorías: <b>${fmt(weight(), 1)} kg</b>${T.currentWeight(st) ? ' (de tu registro diario)' : ' (por defecto: apunta tu peso en el registro diario de Hoy)'}.</p>`;
  }

  function workoutRow(w) {
    const s = sportOf(w.sportId);
    const extra = w.distanceKm ? ` · ${fmt(w.distanceKm, 2)} km · ${T.paceText(w.distanceKm, w.minutes)}` : w.exercises?.length ? ` · ${w.exercises.length} ejercicios` : '';
    return `<div class="row" data-workout="${w.id}" role="button" tabindex="0" style="--c:${s?.color ?? ORANGE}"><span class="row-dot"></span><span class="row-main"><b>${s?.icon ?? '🏅'} ${esc(s?.name ?? 'Entreno')}</b><small>${shortDate(w.date)} · ${hm(w.minutes)} · ${T.INTENSITIES.find((i) => i.key === w.intensity)?.name ?? ''}${extra}</small></span><span class="tag">🔥 ${fmt(w.kcal)} kcal</span></div>`;
  }

  function historial(w) {
    const list = [...app.state.workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
    const by = Object.entries(w.bySport)
      .map(([id, b]) => {
        const s = sportOf(id);
        return `<div class="by-sport" style="--c:${s?.color ?? ORANGE}"><span>${s?.icon ?? '🏅'} ${esc(s?.name ?? id)}</span><b>${b.sessions}</b><small>${hm(b.minutes)} · ${fmt(b.kcal)} kcal</small></div>`;
      })
      .join('');
    return `
      <h4>Minutos de entreno por semana</h4><div id="tr-weeks"></div><div id="tr-table"></div>
      ${by ? `<h4>Esta semana por deporte</h4><div class="by-sports">${by}</div>` : ''}
      <h4>Sesiones</h4><div class="list">${list.map(workoutRow).join('') || '<p class="empty small">Sin sesiones todavía.</p>'}</div>`;
  }

  function drawHistory() {
    const el = root.querySelector('#tr-weeks');
    if (!el) return;
    const weeks = [];
    let ws = weekStart(app.day);
    for (let i = 0; i < 8; i++) {
      const s = T.weekStats(app.state, ws, addDays(ws, 6));
      weeks.unshift({ label: shortDate(ws), title: `Semana del ${shortDate(ws)} · ${s.sessions} sesiones · ${fmt(s.kcal)} kcal`, value: s.minutes });
      ws = addDays(ws, -7);
    }
    barChart(el, { items: weeks, color: ORANGE, unit: ' min', decimals: 0 });
    root.querySelector('#tr-table').innerHTML = dataTable(['Semana', 'Minutos'], weeks.map((w) => [w.label, fmt(w.value)]));
  }

  function records() {
    const prs = T.personalRecords(app.state);
    return prs.length
      ? `<div class="list">${prs
          .map((r) => `<div class="row pr"><span class="medal-mini">🏆</span><span class="row-main"><b>${esc(r.name)}</b><small>${fmt(r.kg, 1)} kg × ${r.reps} · ${shortDate(r.date)}</small></span><span class="tag">1RM ≈ ${fmt(r.orm, 1)} kg</span></div>`)
          .join('')}</div><p class="note">1RM (una repetición máxima) estimada con la fórmula de Epley: peso × (1 + repeticiones / 30).</p>`
      : '<p class="empty">Registra una sesión de Gimnasio con ejercicios y series para ver aquí tus récords personales.</p>';
  }

  function plan() {
    const st = app.state;
    return `<div class="week-plan">${WEEKDAYS.map((d) => {
      const items = st.trainingPlan.filter((p) => p.weekday === d.n).sort((a, b) => a.time.localeCompare(b.time));
      const names = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
      return `<div class="wp-day"><b>${names[d.n - 1]}</b><div class="wp-items">${items
        .map((p) => {
          const s = sportOf(p.sportId);
          return `<button class="wp-item" style="--c:${s?.color ?? ORANGE}" data-plan="${p.id}">${s?.icon ?? '🏅'} ${esc(s?.name ?? '')} · ${p.time} · ${p.minutes} min</button>`;
        })
        .join('')}<button class="wp-add" data-plan-add="${d.n}" aria-label="Añadir entreno el ${names[d.n - 1]}">＋</button></div></div>`;
    }).join('')}</div><p class="note">Los entrenos planificados aparecen en la Agenda cada semana. Márcalos como hechos allí y sumarán XP.</p>`;
  }

  // ---------- Hoja de registro de una sesión ----------
  function openWorkout(sportId, workoutId, preset = {}) {
    const w = app.state.workouts.find((x) => x.id === workoutId);
    const sport = sportOf(w?.sportId ?? sportId);
    const v = w ?? { date: app.day, minutes: 60, intensity: 'media', notes: '', distanceKm: '', exercises: [], ...preset };
    let exercises = JSON.parse(JSON.stringify(v.exercises || []));
    const lib = [...T.EXERCISE_LIBRARY, ...app.state.customExercises];
    const exHtml = () =>
      exercises
        .map(
          (ex, i) => `<div class="ex" data-ex="${i}"><div class="ex-head"><b>${esc(ex.name)}</b><button type="button" class="link" data-ex-del="${i}">Quitar</button></div>
          ${ex.sets.map((s, j) => `<div class="set"><span>Serie ${j + 1}</span><input type="number" inputmode="numeric" min="0" placeholder="reps" value="${s.reps ?? ''}" data-set="${i}|${j}|reps" /><span>×</span><input type="number" inputmode="decimal" min="0" step="0.5" placeholder="kg" value="${s.kg ?? ''}" data-set="${i}|${j}|kg" /><span>kg</span></div>`).join('')}
          <button type="button" class="link" data-set-add="${i}">＋ Serie</button></div>`,
        )
        .join('');
    openSheet({
      title: `${sport.icon} ${esc(sport.name)}`,
      wide: sport.kind === 'gym',
      body: `
        <div class="row2"><label class="field">Fecha<input name="date" type="date" value="${v.date}" /></label>
        <label class="field">Duración (min)<input name="minutes" type="number" inputmode="numeric" min="1" max="600" value="${v.minutes}" /></label></div>
        <div class="chips quick-min">${[30, 45, 60, 90].map((m) => `<button type="button" data-min="${m}">${m} min</button>`).join('')}</div>
        <div class="field">Intensidad<div class="chips" data-radio="intensity">${T.INTENSITIES.map((x) => `<button type="button" data-v="${x.key}" class="${x.key === v.intensity ? 'on' : ''}">${x.name}</button>`).join('')}</div><input type="hidden" name="intensity" value="${v.intensity}" /></div>
        ${sport.kind === 'running' ? `<label class="field">Distancia (km)<input name="distanceKm" type="number" inputmode="decimal" min="0" step="0.01" value="${v.distanceKm ?? ''}" placeholder="Ej.: 5" /></label>` : ''}
        ${
          sport.kind === 'gym'
            ? `<div class="field">Ejercicios<div data-exs>${exHtml()}</div>
               <div class="ex-add"><select data-ex-pick><option value="">＋ Añadir ejercicio…</option>${lib.map((n) => `<option>${esc(n)}</option>`).join('')}<option value="__otro">Otro (escribir)…</option></select></div></div>`
            : ''
        }
        <label class="field">Notas<input name="notes" maxlength="140" value="${esc(v.notes ?? '')}" placeholder="Cómo te has sentido, con quién…" /></label>
        <div class="kcal-box" data-kcal></div>`,
      submitLabel: w ? 'Guardar' : 'Registrar entreno',
      onMount: (box) => {
        bindRadios(box);
        const update = () => {
          const f = new FormData(box.querySelector('form'));
          const probe = { minutes: +f.get('minutes') || 0, intensity: f.get('intensity'), distanceKm: +String(f.get('distanceKm') ?? '').replace(',', '.') || 0 };
          const m = T.metFor(sport, probe);
          const pace = sport.kind === 'running' && probe.distanceKm ? ` · ritmo ${T.paceText(probe.distanceKm, probe.minutes)}` : '';
          box.querySelector('[data-kcal]').innerHTML = `🔥 ≈ <b>${fmt(T.kcalFor(sport, probe, weight()))} kcal</b>${pace}<small>MET ${fmt(m.met, 1)} · código ${m.code} (${esc(m.desc)}) × ${fmt(weight(), 1)} kg × ${fmt(probe.minutes / 60, 2)} h. Estimación; fuente: Compendium of Physical Activities.</small>`;
        };
        box.addEventListener('input', update);
        box.addEventListener('change', update);
        box.addEventListener('click', (e) => {
          const t = e.target.closest('button');
          if (!t) return;
          if (t.dataset.min) {
            box.querySelector('[name=minutes]').value = t.dataset.min;
            update();
          } else if (t.dataset.exDel) {
            exercises.splice(+t.dataset.exDel, 1);
            box.querySelector('[data-exs]').innerHTML = exHtml();
          } else if (t.dataset.setAdd) {
            const ex = exercises[+t.dataset.setAdd];
            const prev = ex.sets[ex.sets.length - 1] ?? {};
            ex.sets.push({ reps: prev.reps ?? '', kg: prev.kg ?? '' });
            box.querySelector('[data-exs]').innerHTML = exHtml();
          }
        });
        box.addEventListener('input', (e) => {
          const k = e.target.dataset.set;
          if (!k) return;
          const [i, j, field] = k.split('|');
          exercises[+i].sets[+j][field] = e.target.value === '' ? '' : +e.target.value;
        });
        box.querySelector('[data-ex-pick]')?.addEventListener('change', (e) => {
          let name = e.target.value;
          if (name === '__otro') {
            name = (prompt('Nombre del ejercicio') || '').trim();
            if (name && !lib.includes(name)) app.act((st) => void st.customExercises.push(name), { undoable: false, silent: true });
          }
          if (name) exercises.push({ name, sets: [{ reps: '', kg: '' }] });
          e.target.value = '';
          box.querySelector('[data-exs]').innerHTML = exHtml();
        });
        update();
      },
      onSubmit: (f) => {
        const data = {
          sportId: sport.id,
          date: f.get('date') || app.day,
          minutes: Math.max(1, +f.get('minutes') || 1),
          intensity: f.get('intensity'),
          notes: f.get('notes').trim(),
          distanceKm: f.get('distanceKm') ? +String(f.get('distanceKm')).replace(',', '.') : null,
          exercises: exercises.map((ex) => ({ name: ex.name, sets: ex.sets.filter((s) => s.reps !== '' || s.kg !== '') })).filter((ex) => ex.sets.length),
        };
        data.kcal = T.kcalFor(sport, data, T.currentWeight(app.state, data.date) ?? T.DEFAULT_WEIGHT);
        const id = w?.id ?? uid('w');
        const xp = T.workoutXp(sport, data).reduce((a, x) => a + x.xp, 0);
        let prs = [];
        app.act((st) => {
          const entry = { id, ...data };
          prs = T.newRecordsIn(st, entry);
          if (w) Object.assign(st.workouts.find((x) => x.id === w.id), entry);
          else st.workouts.push(entry);
          if (preset.planKey) st.planDone[preset.planKey] = id;
        }, { label: w ? 'Entreno actualizado.' : `${sport.icon} ¡Entreno registrado! ${hm(data.minutes)} · 🔥 ${fmt(data.kcal)} kcal · +${xp} XP` });
        if (!w) app.smallWin(root.querySelector('.hero'), `+${xp} XP`, ORANGE);
        if (prs.length) {
          sfx.achievement();
          confetti({ count: 120 });
          toast(`🏆 <b>¡Récord personal!</b> ${prs.map(esc).join(', ')}`, { kind: 'gold' });
        }
      },
      onDelete: w ? () => app.act((st) => void (st.workouts = st.workouts.filter((x) => x.id !== w.id)), { label: 'Entreno borrado.' }) : null,
    });
  }

  function openSportEditor() {
    openSheet({
      title: 'Nuevo deporte',
      body: `<div class="row2"><label class="field">Nombre<input name="name" required maxlength="24" placeholder="Ej.: Natación" /></label>
        <label class="field">Emoji<input name="icon" maxlength="4" value="🏅" /></label></div>
        <div class="field">Tipo<div class="chips" data-radio="kind">${[
          ['other', 'Individual'],
          ['team', 'De equipo (suma algo de Social y Mente)'],
        ]
          .map(([k, n]) => `<button type="button" data-v="${k}" class="${k === 'other' ? 'on' : ''}">${n}</button>`)
          .join('')}</div><input type="hidden" name="kind" value="other" /></div>
        <label class="field">Calorías parecidas a…<select name="metKey"><option value="">Genérico (estimación)</option><option value="tenis">Tenis</option><option value="bici">Bicicleta</option><option value="circuito">Circuito / crossfit</option><option value="futbol">Fútbol</option><option value="padel">Pádel</option></select></label>`,
      onMount: bindRadios,
      onSubmit: (f) => {
        const name = f.get('name').trim();
        if (!name) return false;
        const n = app.state.sports.length - 4;
        app.act((st) => void st.sports.push({ id: uid('sp'), name, icon: f.get('icon') || '🏅', kind: f.get('kind'), metKey: f.get('metKey') || null, color: T.EXTRA_SPORT_COLORS[Math.max(0, n) % T.EXTRA_SPORT_COLORS.length] }), { label: `${esc(name)} añadido.` });
      },
    });
  }

  function openPlan(id, weekday) {
    const p = app.state.trainingPlan.find((x) => x.id === id);
    const v = p ?? { sportId: app.state.sports[0].id, weekday: +weekday, time: '19:00', minutes: 60 };
    openSheet({
      title: p ? 'Editar entreno planificado' : 'Planificar entreno',
      body: `<div class="field">Deporte<div class="chips" data-radio="sportId">${app.state.sports.map((s) => `<button type="button" data-v="${s.id}" class="${s.id === v.sportId ? 'on' : ''}">${s.icon} ${esc(s.name)}</button>`).join('')}</div><input type="hidden" name="sportId" value="${v.sportId}" /></div>
        <div class="field">Día<div class="chips" data-radio="weekday">${WEEKDAYS.map((d) => `<button type="button" data-v="${d.n}" class="${d.n === v.weekday ? 'on' : ''}">${d.short}</button>`).join('')}</div><input type="hidden" name="weekday" value="${v.weekday}" /></div>
        <div class="row2"><label class="field">Hora<input name="time" type="time" value="${v.time}" /></label><label class="field">Duración (min)<input name="minutes" type="number" inputmode="numeric" min="10" max="300" value="${v.minutes}" /></label></div>`,
      onMount: bindRadios,
      onSubmit: (f) => {
        const data = { sportId: f.get('sportId'), weekday: +f.get('weekday'), time: f.get('time') || '19:00', minutes: +f.get('minutes') || 60 };
        app.act((st) => {
          if (p) Object.assign(st.trainingPlan.find((x) => x.id === p.id), data);
          else st.trainingPlan.push({ id: uid('p'), ...data });
        }, { label: 'Plan guardado. Lo verás en la Agenda.' });
      },
      onDelete: p ? () => app.act((st) => void (st.trainingPlan = st.trainingPlan.filter((x) => x.id !== p.id)), { label: 'Quitado del plan.' }) : null,
    });
  }

  // ---------- Eventos ----------
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-workout]');
    if (!t) return;
    if (t.dataset.sub) {
      sub = t.dataset.sub;
      return render();
    }
    if (t.dataset.log) return openWorkout(t.dataset.log);
    if (t.dataset.addSport !== undefined) return openSportEditor();
    if (t.dataset.workout) return openWorkout(null, t.dataset.workout);
    if (t.dataset.plan) return openPlan(t.dataset.plan);
    if (t.dataset.planAdd) return openPlan(null, t.dataset.planAdd);
  });
  addEventListener('resize', () => app.tab === 'entreno' && sub === 'historial' && drawHistory());

  return { render, onShow: () => sub === 'historial' && drawHistory(), openWorkout };
}

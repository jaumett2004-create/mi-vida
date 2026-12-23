// Pestaña ENTRENO: registrar sesiones, historial, récords del gimnasio y plan semanal.
import { ic } from '../icons.js';
import { sportArt } from '../studyart.js';
import * as T from '../../state/training.js';
import { uid } from '../../state/store.js';
import { shortDate, weekStart, addDays } from '../../state/dates.js';
import { WEEKDAYS } from '../../state/reminders.js';
import { $, esc, fmt, hm, toast, openSheet, closeSheet, ask } from '../dom.js';
import { sfx, haptic, confetti } from '../fx.js';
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
          <div class="hero"><span class="kicker">${ic('medal')} Sesiones</span><b class="hero-big">${w.sessions}</b><small>esta semana</small></div>
          <div class="hero"><span class="kicker">${ic('clock')} Tiempo</span><b class="hero-big">${fmt(w.minutes / 60, 1)} h</b><small>${w.minutes} min</small></div>
          <div class="hero"><span class="kicker">${ic('flame')} Calorías</span><b class="hero-big">${fmt(w.kcal)}</b><small>kcal estimadas</small></div>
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
        .map((s) => `<button class="sport" style="--c:${s.color}" data-log="${s.id}"><span class="sport-icon">${sportArt(s)}</span><b>${esc(s.name)}</b><small>Registrar</small></button>`)
        .join('')}<button class="sport add" data-add-sport><span class="sport-icon">＋</span><b>Más deportes</b><small>Natación, yoga, bici…</small></button></div>
      ${gymQuick()}
      <h4>Últimas sesiones</h4>
      <div class="list">${last.map(workoutRow).join('') || '<p class="empty small">Aún no has registrado entrenos. Toca un deporte para empezar.</p>'}</div>
`;
  }

  // Empezar el gimnasio desde una plantilla con un toque
  function gymQuick() {
    const g = app.state.sports.find((s) => s.kind === 'gym');
    if (!g || !app.state.gymRoutines.length) return '';
    return `<h4>${ic('dumbbell')} Empezar con una plantilla</h4><div class="chips rt-quick">${app.state.gymRoutines
      .map((r) => `<button data-start-routine="${r.id}">${ic('list')} ${esc(r.name)} <small>${r.exercises.length} ejercicios</small></button>`)
      .join('')}</div>`;
  }

  function workoutRow(w) {
    const s = sportOf(w.sportId);
    const extra = w.distanceKm ? ` · ${fmt(w.distanceKm, 2)} km · ${T.paceText(w.distanceKm, w.minutes)}` : w.exercises?.length ? ` · ${w.exercises.length} ejercicios · ${fmt(T.workoutVolume(w))} kg` : '';
    return `<div class="row" data-workout="${w.id}" role="button" tabindex="0" style="--c:${s?.color ?? ORANGE}"><span class="row-dot"></span><span class="row-main"><b>${sportArt(s)} ${esc(s?.name ?? 'Entreno')}</b><small>${shortDate(w.date)} · ${hm(w.minutes)} · ${T.INTENSITIES.find((i) => i.key === w.intensity)?.name ?? ''}${extra}</small></span><span class="tag">${w.kcalOwn ? ic('watch') : ic('flame')} ${fmt(w.kcal)} kcal</span></div>`;
  }

  function historial(w) {
    const list = [...app.state.workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
    const by = Object.entries(w.bySport)
      .map(([id, b]) => {
        const s = sportOf(id);
        return `<div class="by-sport" style="--c:${s?.color ?? ORANGE}"><span>${sportArt(s)} ${esc(s?.name ?? id)}</span><b>${b.sessions}</b><small>${hm(b.minutes)} · ${fmt(b.kcal)} kcal</small></div>`;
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
          .map((r) => `<div class="row pr"><span class="medal-mini">${ic('trophy')}</span><span class="row-main"><b>${esc(r.name)}</b><small>${fmt(r.kg, 1)} kg × ${r.reps} · ${shortDate(r.date)}</small></span><span class="tag">1RM ≈ ${fmt(r.orm, 1)} kg</span></div>`)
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
          return `<button class="wp-item" style="--c:${s?.color ?? ORANGE}" data-plan="${p.id}">${sportArt(s)} ${esc(s?.name ?? '')} · ${p.time} · ${p.minutes} min</button>`;
        })
        .join('')}<button class="wp-add" data-plan-add="${d.n}" aria-label="Añadir entreno el ${names[d.n - 1]}">＋</button></div></div>`;
    }).join('')}</div><p class="note">Los entrenos planificados aparecen en la Agenda cada semana. Márcalos como hechos allí.</p>`;
  }

  // ---------- Hoja de registro de una sesión ----------
  const restSec = () => app.state.settings.restSec || 90;
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const num = (v) => (v === '' || v == null ? '' : +String(v).replace(',', '.'));

  function openWorkout(sportId, workoutId, preset = {}) {
    const w = app.state.workouts.find((x) => x.id === workoutId);
    const sport = sportOf(w?.sportId ?? sportId);
    const v = w ?? { date: app.day, minutes: 60, intensity: 'media', notes: '', distanceKm: '', exercises: [], ...preset };
    const gym = sport.kind === 'gym';
    let exercises = JSON.parse(JSON.stringify(v.exercises || []));
    const lib = [...T.EXERCISE_LIBRARY, ...app.state.customExercises];
    const best = {}; // mejor 1RM previa por ejercicio (para avisar de récord al momento)
    const bestOf = (name) => (best[name] ??= T.bestOrm(app.state, name, w?.id));
    const prevOf = {};
    const prevSets = (name) => (prevOf[name] ??= T.previousSets(app.state, name, w?.id, w?.date));
    const isPr = (ex, s) => +s.kg > 0 && +s.reps > 0 && bestOf(ex.name) > 0 && T.oneRepMax(+s.kg, +s.reps) > bestOf(ex.name) + 0.01;
    const lastGym = [...app.state.workouts].filter((x) => x.sportId === sport.id && x.id !== w?.id && x.exercises?.length).sort((a, b) => b.date.localeCompare(a.date))[0];

    const setRow = (ex, i, s, j) => {
      const p = prevSets(ex.name)[j];
      const prev = p ? `${fmt(+p.kg || 0, 1)}×${+p.reps || 0}` : '—';
      return `<div class="set g${s.done ? ' done' : ''}${isPr(ex, s) ? ' is-pr' : ''}" data-row="${i}|${j}">
        <span class="set-n">${j + 1}</span>
        <button type="button" class="set-prev" data-prev="${i}|${j}" ${p ? '' : 'disabled'} aria-label="Copiar lo de la última vez">${prev}</button>
        <input type="number" inputmode="decimal" min="0" step="0.5" placeholder="${p?.kg ?? 'kg'}" value="${s.kg ?? ''}" data-set="${i}|${j}|kg" aria-label="Kilos serie ${j + 1}" />
        <input type="number" inputmode="numeric" min="0" placeholder="${p?.reps ?? 'reps'}" value="${s.reps ?? ''}" data-set="${i}|${j}|reps" aria-label="Repeticiones serie ${j + 1}" />
        <button type="button" class="set-ok" data-done="${i}|${j}" aria-label="Serie hecha">✓</button>
        <span class="set-pr" aria-hidden="true">${ic('trophy')}</span>
      </div>`;
    };
    const exHtml = () =>
      exercises.length
        ? exercises
            .map(
              (ex, i) => `<div class="ex" data-ex="${i}"><div class="ex-head"><b>${esc(ex.name)}</b>${bestOf(ex.name) ? `<small class="ex-best">Mejor 1RM ≈ ${fmt(bestOf(ex.name), 1)} kg</small>` : ''}<button type="button" class="link" data-ex-del="${i}">Quitar</button></div>
          <div class="set g set-h"><span>Serie</span><span>Anterior</span><span>kg</span><span>Reps</span><span>✓</span><span></span></div>
          ${ex.sets.map((s, j) => setRow(ex, i, s, j)).join('')}
          <button type="button" class="link" data-set-add="${i}">＋ Serie</button></div>`,
            )
            .join('')
        : `<p class="empty small">${app.state.gymRoutines.length ? 'Añade ejercicios o empieza con una plantilla.' : 'Elige abajo tu primer ejercicio.'}</p>`;
    const routinesHtml = () =>
      `${lastGym ? `<button type="button" data-repeat>↺ Repetir el último (${shortDate(lastGym.date)})</button>` : ''}${app.state.gymRoutines
        .map((r) => `<span class="rt-chip"><button type="button" data-routine="${r.id}">${ic('list')} ${esc(r.name)}</button><button type="button" class="rt-x" data-routine-del="${r.id}" aria-label="Borrar plantilla ${esc(r.name)}">✕</button></span>`)
        .join('')}`;
    /** Sin plantillas no se enseña ni el hueco: primero, a entrenar. */
    const drawRoutines = (box) => {
      const html = routinesHtml();
      box.querySelector('[data-routines]').innerHTML = html;
      box.querySelector('[data-rt-box]').hidden = !html;
    };

    openSheet({
      title: `${sportArt(sport)} ${esc(sport.name)}`,
      wide: gym,
      body: `
        ${gym ? `<div class="field" data-rt-box${routinesHtml() ? '' : ' hidden'}>Plantillas<div class="chips rt-chips" data-routines>${routinesHtml()}</div></div>` : ''}
        <div class="row2"><label class="field">Fecha<input name="date" type="date" value="${v.date}" /></label>
        <label class="field">Duración (min)<input name="minutes" type="number" inputmode="numeric" min="1" max="600" value="${v.minutes}" /></label></div>
        <div class="chips quick-min">${[30, 45, 60, 90].map((m) => `<button type="button" data-min="${m}">${m} min</button>`).join('')}</div>
        <div class="field">Intensidad<div class="chips" data-radio="intensity">${T.INTENSITIES.map((x) => `<button type="button" data-v="${x.key}" class="${x.key === v.intensity ? 'on' : ''}">${x.name}</button>`).join('')}</div><input type="hidden" name="intensity" value="${v.intensity}" /></div>
        ${sport.kind === 'running' ? `<label class="field">Distancia (km)<input name="distanceKm" type="number" inputmode="decimal" min="0" step="0.01" value="${v.distanceKm ?? ''}" placeholder="Ej.: 5" /></label>` : ''}
        ${
          gym
            ? `<div class="field">Ejercicios<div data-exs>${exHtml()}</div>
               <div class="ex-add"><select data-ex-pick><option value="">＋ Añadir ejercicio…</option>${lib.map((n) => `<option>${esc(n)}</option>`).join('')}<option value="__otro">Otro (escribir)…</option></select>
               <button type="button" class="btn ghost small" data-routine-save>${ic('star')} Guardar como plantilla</button></div></div>
               <div class="field">Descanso entre series<div class="chips" data-rest-pick>${T.REST_OPTIONS.map((x) => `<button type="button" data-rest-sec="${x}" class="${x === restSec() ? 'on' : ''}">${x < 120 ? `${x} s` : `${x / 60} min`}</button>`).join('')}</div><small class="muted">Al marcar una serie con ✓ empieza la cuenta atrás.</small></div>`
            : ''
        }
        <label class="field">Notas<input name="notes" maxlength="140" value="${esc(v.notes ?? '')}" placeholder="Cómo te has sentido, con quién…" /></label>
        <div class="kcal-box" data-kcal></div>
        <label class="field">${ic('watch')} Calorías de tu reloj (opcional)<input name="kcalOwn" type="number" inputmode="numeric" min="0" max="5000" value="${v.kcalOwn ?? ''}" placeholder="Si tu reloj o pulsera te las da, ponlas aquí" /></label>
        ${gym ? `<div class="rest-bar" data-rest hidden><span>${ic('clock')} Descanso</span><b>1:30</b><button type="button" data-rest-add="-15">−15</button><button type="button" data-rest-add="15">+15</button><button type="button" data-rest-stop>Saltar</button><i></i></div>` : ''}`,
      submitLabel: w ? 'Guardar' : gym ? 'Terminar entreno' : 'Registrar entreno',
      onMount: (box) => {
        bindRadios(box);
        const form = box.querySelector('form');
        const $exs = () => box.querySelector('[data-exs]');
        const redraw = () => {
          if ($exs()) $exs().innerHTML = exHtml();
          update();
        };
        const update = () => {
          const f = new FormData(form);
          const probe = { minutes: +f.get('minutes') || 0, intensity: f.get('intensity'), distanceKm: +String(f.get('distanceKm') ?? '').replace(',', '.') || 0 };
          const m = T.metFor(sport, probe);
          const own = +f.get('kcalOwn') || 0;
          const pace = sport.kind === 'running' && probe.distanceKm ? ` · ritmo ${T.paceText(probe.distanceKm, probe.minutes)}` : '';
          const vol = gym ? T.workoutVolume({ exercises }) : 0;
          const sets = gym ? T.setCount({ exercises }) : 0;
          const gymLine = gym && sets ? `<span class="gym-sum"><b>${sets}</b> series · <b>${fmt(vol)}</b> kg de volumen</span>` : '';
          box.querySelector('[data-kcal]').innerHTML = own
            ? `${gymLine}${ic('watch')} <b>${fmt(own)} kcal</b> de tu reloj${pace}<small>Usaremos tu dato en vez de la estimación (que sería ≈ ${fmt(T.kcalFor(sport, probe, weight()))} kcal).</small>`
            : `${gymLine}${ic('flame')} ≈ <b>${fmt(T.kcalFor(sport, probe, weight()))} kcal</b>${pace}<small>MET ${fmt(m.met, 1)} · código ${m.code} (${esc(m.desc)}) × ${fmt(weight(), 1)} kg × ${fmt(probe.minutes / 60, 2)} h. Estimación; fuente: Compendium of Physical Activities. ¿Llevas reloj? Pon abajo sus calorías.</small>`;
        };

        // ----- cuenta atrás del descanso -----
        let rest = null;
        const stopRest = () => {
          if (rest) clearInterval(rest.iv);
          rest = null;
          const bar = box.querySelector('[data-rest]');
          if (bar) bar.hidden = true;
        };
        const tick = () => {
          const bar = box.querySelector('[data-rest]');
          if (!form.isConnected || !bar) return stopRest();
          const left = Math.ceil((rest.end - Date.now()) / 1000);
          if (left <= 0) {
            stopRest();
            if (app.state.settings.sound !== false) sfx.pomodoro();
            haptic([200, 100, 200]);
            toast(`${ic('clock')} <b>Descanso terminado.</b> ¡A por la siguiente serie!`);
            return;
          }
          bar.hidden = false;
          bar.querySelector('b').textContent = mmss(left);
          bar.style.setProperty('--p', String(left / rest.total));
        };
        const startRest = (sec) => {
          stopRest();
          rest = { end: Date.now() + sec * 1000, total: sec };
          rest.iv = setInterval(tick, 250);
          tick();
        };

        form.addEventListener('input', update);
        form.addEventListener('change', update);
        form.addEventListener('click', async (e) => {
          const t = e.target.closest('button');
          if (!t) return;
          const d = t.dataset;
          if (d.min) {
            form.querySelector('[name=minutes]').value = d.min;
            update();
          } else if (d.exDel) {
            exercises.splice(+d.exDel, 1);
            redraw();
          } else if (d.setAdd) {
            const ex = exercises[+d.setAdd];
            const prev = ex.sets[ex.sets.length - 1] ?? {};
            ex.sets.push({ reps: prev.reps ?? '', kg: prev.kg ?? '' });
            redraw();
          } else if (d.prev) {
            const [i, j] = d.prev.split('|').map(Number);
            const p = prevSets(exercises[i].name)[j];
            if (p) Object.assign(exercises[i].sets[j], { kg: +p.kg || '', reps: +p.reps || '' });
            redraw();
          } else if (d.done) {
            const [i, j] = d.done.split('|').map(Number);
            const s = exercises[i].sets[j];
            // si no escribiste nada, se da por buena lo de la última vez (como en las apps de gimnasio)
            const p = prevSets(exercises[i].name)[j];
            if (s.kg === '' && s.reps === '' && p) Object.assign(s, { kg: +p.kg || '', reps: +p.reps || '' });
            s.done = !s.done;
            const pr = s.done && isPr(exercises[i], s);
            redraw();
            if (s.done) {
              sfx.tap();
              haptic();
              if (pr) toast(`${ic('trophy')} <b>¡Récord en ${esc(exercises[i].name)}!</b> ${fmt(+s.kg, 1)} kg × ${s.reps}`, { kind: 'gold' });
              startRest(restSec());
            }
          } else if (d.restSec) {
            app.act((st) => void (st.settings.restSec = +d.restSec), { undoable: false, silent: true });
            form.querySelectorAll('[data-rest-sec]').forEach((b) => b.classList.toggle('on', b === t));
          } else if (d.restAdd && rest) {
            rest.end = Math.max(Date.now() + 1000, rest.end + +d.restAdd * 1000);
            rest.total = Math.max(rest.total, Math.ceil((rest.end - Date.now()) / 1000));
            tick();
          } else if (d.restStop !== undefined) {
            stopRest();
          } else if (d.repeat !== undefined && lastGym) {
            exercises = T.exercisesFromRoutine(app.state, T.routineFrom(lastGym, '', ''));
            redraw();
          } else if (d.routine) {
            const r = app.state.gymRoutines.find((x) => x.id === d.routine);
            if (r) exercises = T.exercisesFromRoutine(app.state, r);
            redraw();
          } else if (d.routineDel) {
            const r = app.state.gymRoutines.find((x) => x.id === d.routineDel);
            if (!r || !(await ask(`¿Borrar «${r.name}»?`, { text: 'Es solo la plantilla: tus entrenos no se tocan.', ok: 'Borrar', danger: true }))) return;
            app.act((st) => void (st.gymRoutines = st.gymRoutines.filter((x) => x.id !== r.id)), { label: 'Plantilla borrada.', silent: true });
            drawRoutines(box);
          } else if (d.routineSave !== undefined) {
            if (!exercises.length) return toast('Añade algún ejercicio primero.');
            const name = ((await ask('Nombre de la plantilla', { input: '', placeholder: 'Pecho y tríceps', ok: 'Guardar', max: 30 })) || '').trim().slice(0, 30);
            if (!name) return;
            app.act((st) => {
              const old = st.gymRoutines.find((x) => x.name.toLowerCase() === name.toLowerCase());
              const r = T.routineFrom({ exercises }, name, old?.id ?? uid('rt'));
              if (old) Object.assign(old, r);
              else st.gymRoutines.push(r);
            }, { undoable: false, silent: true });
            drawRoutines(box);
            toast(`${ic('star')} Plantilla «${esc(name)}» guardada.`);
          }
        });
        form.addEventListener('input', (e) => {
          const k = e.target.dataset.set;
          if (!k) return;
          const [i, j, field] = k.split('|');
          const s = exercises[+i].sets[+j];
          s[field] = num(e.target.value);
          const row = e.target.closest('[data-row]');
          row?.classList.toggle('is-pr', isPr(exercises[+i], s));
          update();
        });
        form.querySelector('[data-ex-pick]')?.addEventListener('change', async (e) => {
          const pick = e.target;
          let name = pick.value;
          if (name === '__otro') {
            name = ((await ask('Nombre del ejercicio', { input: '', placeholder: 'Press militar', ok: 'Añadir' })) || '').trim();
            if (name && !lib.includes(name)) app.act((st) => void st.customExercises.push(name), { undoable: false, silent: true });
          }
          if (name) {
            const prev = prevSets(name);
            exercises.push({ name, sets: (prev.length ? prev : [{}]).map((p) => ({ reps: p.reps ?? '', kg: p.kg ?? '' })) });
          }
          pick.value = '';
          redraw();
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
          exercises: exercises
            .map((ex) => ({ name: ex.name, sets: ex.sets.filter((s) => s.reps !== '' || s.kg !== '').map((s) => ({ reps: s.reps, kg: s.kg })) }))
            .filter((ex) => ex.sets.length),
          kcalOwn: +f.get('kcalOwn') > 0 ? Math.round(+f.get('kcalOwn')) : null,
        };
        data.kcal = T.sessionKcal(sport, data, T.currentWeight(app.state, data.date) ?? T.DEFAULT_WEIGHT);
        const id = w?.id ?? uid('w');
        let prs = [];
        app.act((st) => {
          const entry = { id, ...data };
          prs = T.newRecordsIn(st, entry);
          if (w) Object.assign(st.workouts.find((x) => x.id === w.id), entry);
          else st.workouts.push(entry);
          if (preset.planKey) st.planDone[preset.planKey] = id;
        }, { label: w ? 'Entreno actualizado.' : `${sportArt(sport)} ¡Entreno registrado! ${hm(data.minutes)} · ${ic('flame')} ${fmt(data.kcal)} kcal` });
        if (!w) app.smallWin(root.querySelector('.hero, .eh-h'), ORANGE);
        if (prs.length) {
          sfx.achievement();
          confetti({ count: 120 });
          toast(`${ic('trophy')} <b>¡Récord personal!</b> ${prs.map(esc).join(', ')}`, { kind: 'gold' });
        }
      },
      onDelete: w ? () => app.act((st) => void (st.workouts = st.workouts.filter((x) => x.id !== w.id)), { label: 'Entreno borrado.' }) : null,
    });
  }

  function addSportFrom(c) {
    const n = Math.max(0, app.state.sports.length - 4);
    app.act((st) => void st.sports.push({ id: uid('sp'), name: c.name, icon: c.icon, kind: c.kind, metKey: c.key, color: T.EXTRA_SPORT_COLORS[n % T.EXTRA_SPORT_COLORS.length] }), { label: `${c.icon} ${esc(c.name)} añadido.` });
  }

  function openSportEditor() {
    const have = new Set(app.state.sports.map((s) => s.metKey));
    const cat = T.SPORT_CATALOG.filter((c) => !have.has(c.key));
    const used = new Set(app.state.workouts.map((w) => w.sportId));
    const removable = app.state.sports.filter((s) => s.kind !== 'gym' && s.kind !== 'running' && !used.has(s.id) && app.state.sports.length > 1);
    openSheet({
      title: 'Añadir deporte',
      wide: true,
      body: `<p class="muted small">Toca uno y aparece en Entreno. Las calorías salen del Compendium of Physical Activities (la tabla científica de referencia).</p>
        <div class="sport-cat">${cat.map((c) => `<button type="button" class="sc" data-cat="${c.key}"><span>${sportArt(c)}</span>${esc(c.name)}</button>`).join('')}</div>
        <details class="sc-own"><summary>${ic('pencil')} Otro deporte (personalizado)</summary>
        <div class="row2"><label class="field">Nombre<input name="name" maxlength="24" placeholder="Ej.: Pesca" /></label>
        <label class="field">Emoji (opcional)<input name="icon" maxlength="4" value="" placeholder="Sin emoji" /></label></div>
        <div class="field">Tipo<div class="chips" data-radio="kind">${[
          ['other', 'Individual'],
          ['team', 'De equipo (suma algo de Social y Mente)'],
        ]
          .map(([k, n]) => `<button type="button" data-v="${k}" class="${k === 'other' ? 'on' : ''}">${n}</button>`)
          .join('')}</div><input type="hidden" name="kind" value="other" /></div>
        <label class="field">Calorías parecidas a…<select name="metKey"><option value="">Genérico (estimación)</option>${[
          ['padel', 'Pádel'],
          ['futbol', 'Fútbol'],
          ...T.SPORT_CATALOG.map((c) => [c.key, c.name]),
        ]
          .map(([k, n]) => `<option value="${k}">${esc(n)}</option>`)
          .join('')}</select></label></details>
        ${removable.length ? `<div class="field">Quitar (solo los que no tienen sesiones)<div class="chips">${removable.map((s) => `<button type="button" data-sport-del="${s.id}">${sportArt(s)} ${esc(s.name)} ✕</button>`).join('')}</div></div>` : ''}`,
      submitLabel: 'Añadir el personalizado',
      onMount: (box) => {
        bindRadios(box);
        box.querySelector('form').addEventListener('click', (e) => {
          const t = e.target.closest('button');
          if (t?.dataset.cat) {
            addSportFrom(T.SPORT_CATALOG.find((c) => c.key === t.dataset.cat));
            closeSheet();
          } else if (t?.dataset.sportDel) {
            const s = sportOf(t.dataset.sportDel);
            app.act((st) => {
              st.sports = st.sports.filter((x) => x.id !== s.id);
              st.trainingPlan = st.trainingPlan.filter((p) => p.sportId !== s.id);
            }, { label: `${esc(s.name)} quitado.` });
            closeSheet();
          }
        });
      },
      onSubmit: (f) => {
        const name = String(f.get('name') || '').trim();
        if (!name) {
          toast('Escribe un nombre o toca uno de la lista.');
          return false;
        }
        addSportFrom({ key: f.get('metKey') || null, name, icon: f.get('icon') || '🏅', kind: f.get('kind') });
      },
    });
  }

  function openPlan(id, weekday) {
    const p = app.state.trainingPlan.find((x) => x.id === id);
    const v = p ?? { sportId: app.state.sports[0].id, weekday: +weekday, time: '19:00', minutes: 60 };
    openSheet({
      title: p ? 'Editar entreno planificado' : 'Planificar entreno',
      body: `<div class="field">Deporte<div class="chips" data-radio="sportId">${app.state.sports.map((s) => `<button type="button" data-v="${s.id}" class="${s.id === v.sportId ? 'on' : ''}">${sportArt(s)} ${esc(s.name)}</button>`).join('')}</div><input type="hidden" name="sportId" value="${v.sportId}" /></div>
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
    if (t.dataset.startRoutine) {
      const r = app.state.gymRoutines.find((x) => x.id === t.dataset.startRoutine);
      const g = app.state.sports.find((s) => s.kind === 'gym');
      if (r && g) return openWorkout(g.id, null, { exercises: T.exercisesFromRoutine(app.state, r) });
    }
    if (t.dataset.workout) return openWorkout(null, t.dataset.workout);
    if (t.dataset.plan) return openPlan(t.dataset.plan);
    if (t.dataset.planAdd) return openPlan(null, t.dataset.planAdd);
  });
  addEventListener('resize', () => app.tab === 'entreno' && sub === 'historial' && drawHistory());

  return { render, onShow: () => sub === 'historial' && drawHistory(), openWorkout, openPlan, openSportEditor };
}

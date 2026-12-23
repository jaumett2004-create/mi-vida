// «Entreno» de Halo: la semana (lo hecho y lo planificado), deportes, plantillas, récords y tus entrenos.
// Las hojas de registro, plan y deportes son las de siempre (views/entreno.js). Clases con «eh-» para no chocar.
import { sportArt } from '../studyart.js';
import * as T from '../../state/training.js';
import { addDays, weekStart, shortDate } from '../../state/dates.js';
import { esc, fmt, hm } from '../dom.js';
import { buzz } from '../motion.js';

const DS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const tint = (c) => `--c1:color-mix(in srgb,${c} 62%,#fff);--c2:${c}`;

export function mountEntrenoH(app) {
  const view = document.getElementById('view-entreno');
  const V = app.views.entreno;
  const root = document.createElement('div');
  root.id = 'enh';
  view.innerHTML = '';
  view.append(root);
  root.innerHTML = `
    <div class="ax-top"><b>Entreno</b><button class="ax-cb" data-sport aria-label="Añadir deporte">${ic('<path d="M12 6v12M6 12h12"/>')}</button></div>
    <h2 class="eh-h" data-h></h2><p class="eh-p" data-p></p>
    <div class="eh-wk" data-wk></div>
    <p class="eh-tip" data-tip></p>
    <div class="eh-sec">¿Qué vas a hacer?</div><div class="eh-sp" data-sp></div>
    <div data-tb><div class="eh-sec">Tus plantillas de gimnasio</div><div class="eh-row" data-tpl></div></div>
    <div data-rb><div class="eh-sec">Tus récords</div><div class="eh-row" data-rec></div></div>
    <div data-lb><div class="eh-sec">Últimas 8 semanas<span data-avg></span></div><div class="eh-bar" data-bar></div>
    <div class="eh-sec">Tus entrenos</div><div data-list></div><button class="eh-all" data-all></button></div>`;
  const q = (s) => root.querySelector(s);
  for (const ev of ['click', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());

  let all = false;
  const sport = (id) => app.state.sports.find((s) => s.id === id) || { name: 'Entreno', icon: '🏅', color: '#5aa8ff' };

  function draw() {
    const st = app.state;
    const ws = weekStart(app.day);
    const w = T.weekStats(st, ws, addDays(ws, 6));
    q('[data-h]').textContent = `${w.sessions || 'Sin'} ${w.sessions === 1 ? 'entreno' : 'entrenos'} esta semana`;
    q('[data-p]').textContent = w.sessions ? `${hm(w.minutes)} y unas ${fmt(w.kcal)} kcal.` : 'Elige abajo qué vas a hacer y apúntalo.';

    // la semana: lo hecho (lleno) y lo planificado (con borde y su hora)
    q('[data-wk]').innerHTML = DS.map((l, i) => {
      const d = addDays(ws, i);
      const did = st.workouts.filter((x) => x.date === d);
      const plan = st.trainingPlan.filter((p) => p.weekday === i + 1 && !did.some((x) => x.id === st.planDone[`${p.id}|${d}`])).sort((a, b) => a.time.localeCompare(b.time));
      const chips =
        did.map((x) => `<button class="f" data-w="${x.id}" style="${tint(sport(x.sportId).color)}" aria-label="${esc(sport(x.sportId).name)} el ${DAYS[i]}, hecho, ${hm(x.minutes)}"><i>${sportArt(sport(x.sportId))}</i><small>${x.minutes}′</small></button>`).join('') +
        plan.map((p) => `<button data-plan="${p.id}" style="${tint(sport(p.sportId).color)}" aria-label="${esc(sport(p.sportId).name)} planificado cada ${DAYS[i]} a las ${p.time}"><i>${sportArt(sport(p.sportId))}</i><small>${p.time}</small></button>`).join('');
      return `<div class="${d === app.day ? 't' : ''}"><span>${l}</span>${chips}<button class="add" data-add="${i + 1}" aria-label="Planificar un entreno cada ${DAYS[i]}">＋</button></div>`;
    }).join('');
    q('[data-tip]').textContent = st.trainingPlan.length ? 'Relleno: hecho. Con borde: planificado, sale también en tu Agenda.' : 'Toca ＋ en un día para planificar un entreno fijo. Saldrá también en tu Agenda.';

    // deportes
    const mo = app.day.slice(0, 7);
    q('[data-sp]').innerHTML = st.sports.map((s) => {
      const n = st.workouts.filter((x) => x.sportId === s.id && x.date.startsWith(mo)).length;
      return `<button class="hh" data-log="${s.id}" style="${tint(s.color)}"><i aria-hidden="true">${sportArt(s)}</i><b>${esc(s.name)}</b><small>${n ? `${n} este mes` : 'Apuntar'}</small></button>`;
    }).join('');

    const gym = st.sports.find((s) => s.kind === 'gym');
    q('[data-tb]').hidden = !gym || !st.gymRoutines.length;
    q('[data-tpl]').innerHTML = st.gymRoutines.map((r) => `<button class="eh-tp" data-tplid="${r.id}"><b>${esc(r.name)}</b><small>${r.exercises.length} ${r.exercises.length === 1 ? 'ejercicio' : 'ejercicios'}</small></button>`).join('');

    const prs = T.personalRecords(st);
    q('[data-rb]').hidden = !prs.length;
    q('[data-rec]').innerHTML = prs.map((r) => `<div class="hh ice eh-rc"><small>${esc(r.name)}</small><b>${fmt(r.kg, 1)}<em>kg</em></b><small>× ${r.reps} · ${shortDate(r.date)}</small></div>`).join('');

    // 8 semanas
    const list = [...st.workouts].sort((a, b) => b.date.localeCompare(a.date));
    q('[data-lb]').hidden = !list.length;
    const wk = Array.from({ length: 8 }, (_, i) => {
      const from = addDays(ws, -7 * (7 - i));
      return { from, m: T.weekStats(st, from, addDays(from, 6)).minutes };
    });
    const mx = Math.max(60, ...wk.map((x) => x.m));
    q('[data-avg]').textContent = `${hm(Math.round(wk.reduce((a, x) => a + x.m, 0) / 8))} de media`;
    q('[data-bar]').innerHTML = wk.map((x, i) => `<div class="${x.m ? '' : 'z'}${i === 7 ? ' s' : ''}"><small>${x.m ? (x.m < 60 ? `${x.m} min` : `${fmt(x.m / 60, 1)} h`) : ''}</small><i style="height:${Math.max(6, (x.m / mx) * 92)}px"></i>${i === 7 ? 'Esta' : +x.from.slice(8) + '/' + +x.from.slice(5, 7)}</div>`).join('');

    // lista
    q('[data-list]').innerHTML = list.slice(0, all ? 200 : 5).map((x) => {
      const s = sport(x.sportId);
      const day = x.date === app.day ? 'Hoy' : x.date === addDays(app.day, -1) ? 'Ayer' : shortDate(x.date);
      const more = x.distanceKm ? ` · ${fmt(x.distanceKm, 2)} km · ${T.paceText(x.distanceKm, x.minutes)}` : x.exercises?.length ? ` · ${fmt(T.workoutVolume(x))} kg movidos` : '';
      return `<button class="eh-w" data-w="${x.id}" style="${tint(s.color)}"><i aria-hidden="true">${sportArt(s)}</i><span><b>${esc(s.name)}</b><small>${day} · ${hm(x.minutes)}${more}</small></span><em>~${fmt(x.kcal)}<small>kcal</small></em></button>`;
    }).join('');
    q('[data-all]').hidden = list.length <= 5;
    q('[data-all]').textContent = all ? 'Ver menos' : `Ver los ${list.length}`;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    buzz(5);
    if (d.sport !== undefined) return V.openSportEditor();
    if (d.log) return V.openWorkout(d.log);
    if (d.w) return V.openWorkout(null, d.w);
    if (d.plan) return V.openPlan(d.plan);
    if (d.add) return V.openPlan(null, d.add);
    if (d.all !== undefined) return (all = !all), draw();
    if (d.tplid) {
      const r = app.state.gymRoutines.find((x) => x.id === d.tplid);
      const g = app.state.sports.find((s) => s.kind === 'gym');
      if (r && g) V.openWorkout(g.id, null, { exercises: T.exercisesFromRoutine(app.state, r) });
    }
  });

  return { render: () => app.tab === 'entreno' && draw(), show: draw };
}

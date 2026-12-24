// Apuntes rápidos desde Hoy: dos o tres toques y listo, sin ir a cada pestaña.
//   💶 Dinero  → ¿Gasto, ingreso o ahorro? → importe grande → concepto (opcional) → ✓
//   📚 Estudio → ▶︎ Pomodoro ya, o "ya he estudiado": asignatura + minutos → ✓
//   🏋️ Entreno → deporte → minutos e intensidad → ✓
//   📓 Diario  → carita → una línea → ✓
import { ic, moodIc, emoIc } from './icons.js';
import { sportArt } from './studyart.js';
import { addNewCat } from './cats.js';
import { catIc, incIc, moneyArt } from './moneyart.js';
import * as M from '../state/money.js';
import * as T from '../state/training.js';
import { MOODS } from '../state/daylog.js';
import { subjectsOf, kindOf } from '../state/courses.js';
import { uid } from '../state/store.js';
import { esc, fmt, toast, openSheet, closeSheet } from './dom.js';
import { accountChipsHtml, accIcon } from './accounts.js';
import { sfx, confetti } from './fx.js';
import { healthOk } from '../state/health.js';

const eur = (n) => `${(+n || 0).toLocaleString('es-ES', { useGrouping: 'always', minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

/** Abre una hoja con pasos: cada paso pinta su contenido dentro de la misma hoja. */
function flow(title) {
  const box = openSheet({ title, footer: false, body: '<div class="qk"></div>' });
  const el = box.querySelector('.qk');
  const handlers = {};
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (b && handlers[b.dataset.k]) handlers[b.dataset.k](b.dataset.v, b);
  });
  // Enter en cualquier casilla de una línea = Guardar (como en un formulario)
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    const save = el.querySelector('.qk-save');
    if (!save) return;
    e.preventDefault();
    save.click();
  });
  return {
    el,
    show(html, on = {}) {
      el.innerHTML = html;
      Object.keys(handlers).forEach((k) => delete handlers[k]);
      Object.assign(handlers, on);
      const inp = el.querySelector('[data-focus]');
      if (inp) setTimeout(() => inp.focus(), 260);
    },
  };
}

const tiles = (list) => `<div class="qk-tiles">${list.map(([k, v, ic, name, sub]) => `<button class="qk-tile" data-k="${k}" data-v="${v}"><span>${ic}</span><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
const chips = (k, list, cur) => `<div class="qk-chips">${list.map(([v, label]) => `<button type="button" class="${String(v) === String(cur) ? 'on' : ''}" data-k="${k}" data-v="${v}">${label}</button>`).join('')}</div>`;
/** Casilla para escribir los minutos exactos (25, 42…): si escribes, manda sobre los botones. */
const exactMin = (label = 'O escribe los minutos exactos') => `<label class="qk-exact"><span>${label}</span><input class="qk-min" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="42" /><span>min</span></label>`;
const readMin = (el, fallback) => {
  const v = parseInt(el.querySelector('.qk-min')?.value, 10);
  return v > 0 && v <= 720 ? v : fallback;
};
const bindExact = (el, k) =>
  el.querySelector('.qk-min')?.addEventListener('input', (e) => {
    if (e.target.value) el.querySelectorAll(`[data-k="${k}"]`).forEach((x) => x.classList.remove('on'));
  });
const pick = (el, k, v) => el.querySelectorAll(`[data-k="${k}"]`).forEach((x) => x.classList.toggle('on', x.dataset.v === String(v)));

// ---------- 💶 Dinero ----------
export function quickMoney(app) {
  const f = flow(`${ic('euro')} Dinero`);
  const goals = app.state.money.goals.filter((g) => M.goalInfo(g, app.day).left > 0);
  amount('gasto'); // lo normal es un gasto: se entra directo y arriba se cambia a ingreso o ahorro

  function amount(type) {
    let acc = M.defaultAccount(app.state);
    let cat = type === 'gasto' ? M.catsOf(app.state)[0].key : type === 'ingreso' ? 'nomina' : goals[0]?.id;
    const opts =
      type === 'gasto'
        ? M.catsOf(app.state).map((c) => [c.key, `${catIc(c)} ${esc(c.name)}`])
        : type === 'ingreso'
          ? M.INCOME_TYPES.map((c) => [c.key, `${incIc(c.key)} ${c.name}`])
          : goals.map((g) => [g.id, `${moneyArt('goal', g)} ${esc(g.name)}`]);
    f.show(
      `${chips('type', [['gasto', `${ic('out')} Gasto`], ['ingreso', `${ic('in')} Ingreso`], ...(goals.length ? [['ahorro', `${ic('piggy')} Ahorro`]] : [])], type)}
      <label class="qk-amount"><input data-focus inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Importe" /><span>€</span></label>
      ${chips('cat', opts, cat)}
      ${type === 'ahorro' || !acc ? '' : `<div class="qk-acc"><small>${type === 'gasto' ? 'Pagado con' : 'Entra en'}</small>${accountChipsHtml(app.state, acc, '')}</div>`}
      ${type === 'ahorro' ? '' : `<input class="qk-note" maxlength="80" placeholder="Concepto (opcional): ${type === 'gasto' ? 'café, gasolina…' : 'de quién o por qué'}" />`}
      <button class="btn primary big qk-save" data-k="save">Guardar</button>`,
      {
        type: (t) => t !== type && amount(t),
        cat: (v) => {
          cat = v;
          pick(f.el, 'cat', v);
        },
        acc: (v) => {
          acc = v;
          pick(f.el, 'acc', v);
        },
        save: () => save(),
      },
    );
    if (type === 'gasto') addNewCat(app, f.el.querySelector('[data-k=cat]').parentElement, (k) => `data-k="cat" data-v="${k}"`);

    function save() {
      const raw = f.el.querySelector('[data-focus]').value;
      const a = M.parseEuro(raw);
      if (!(a > 0)) return toast('Escribe el importe');
      const note = f.el.querySelector('.qk-note')?.value || '';
      closeSheet();
      sfx.coin?.();
      const remember = (st) => acc && (st.money.lastAccount = acc);
      const accTxt = acc ? ` · ${accIcon(M.accountOf(app.state, acc), 'acc-img sm')} ${esc(M.accountOf(app.state, acc).name)}` : '';
      if (type === 'gasto') app.act((st) => void (M.addExpense(st, { amount: a, cat, note, date: app.day, account: acc }, uid), remember(st)), { label: `${ic('out')} ${eur(a)} · ${catIc(cat, app.state)} ${esc(note || M.catOf(cat, app.state).name)}${accTxt}` });
      else if (type === 'ingreso') app.act((st) => void (M.addIncome(st, { amount: a, kind: cat, note, date: app.day, account: acc }, uid), remember(st)), { label: `${ic('in')} +${eur(a)} · ${incIc(cat)} ${esc(note || M.incomeOf(cat).name)}${accTxt}` });
      else {
        let reached = false;
        const g = goals.find((x) => x.id === cat);
        app.act((st) => void (reached = M.contribute(st, cat, a, app.day)?.reached), { label: `${ic('piggy')} +${eur(a)} en «${esc(g.name)}»` });
        if (reached) {
          confetti({ count: 160 });
          toast(`${ic('sparkle')} <b>¡Hucha «${esc(g.name)}» completada!</b>`, { kind: 'gold' });
        }
      }
    }
  }
}

// ---------- 📚 Estudio ----------
export function quickStudy(app) {
  const f = flow(`${ic('book')} Estudio`);
  const st = app.state;
  const t = st.atpl.timer;
  f.show(
    tiles([
      ['go', 'pomo', ic('clock'), t ? 'Ver el pomodoro' : 'Pomodoro ya', t ? 'Está en marcha' : `${st.atpl.pomo?.work ?? 25} min`],
      ['go', 'done', ic('pencil'), 'Ya he estudiado', 'Apuntar el tiempo'],
    ]),
    {
      go: (v) => {
        if (v === 'pomo') {
          closeSheet();
          return setTimeout(() => app.views.atpl.quickPomodoro(), 200);
        }
        done();
      },
    },
  );

  function done() {
    const list = subjectsOf(st, st.atpl.course).filter((s) => s.status !== 'aprobada');
    if (!list.length) return toast('Crea primero una asignatura en Estudios');
    let sid = list.find((s) => s.status === 'estudiando')?.id ?? list[0].id;
    let min = 60;
    f.show(
      `<button class="qk-back" data-k="back">‹ ${ic('pencil')} Ya he estudiado</button>
      <h4>¿Qué?</h4>${chips('s', list.map((s) => [s.id, `${s.code ? `${esc(s.code)} · ` : `${emoIc(kindOf(s.kind).icon)} `}${esc(s.name)}`]), sid)}
      <h4>¿Cuánto?</h4>${chips('m', [15, 30, 45, 60, 90, 120, 180].map((m) => [m, m < 60 ? `${m} min` : `${fmt(m / 60, 1)} h`]), min)}
      ${exactMin()}
      <button class="btn primary big qk-save" data-k="save">Guardar</button>`,
      {
        back: () => quickStudy(app),
        s: (v) => {
          sid = v;
          pick(f.el, 's', v);
        },
        m: (v) => {
          min = +v;
          pick(f.el, 'm', v);
          const i = f.el.querySelector('.qk-min');
          if (i) i.value = '';
        },
        save: () => {
          min = readMin(f.el, min);
          closeSheet();
          const s = list.find((x) => x.id === sid);
          app.act((x) => void x.atpl.sessions.push({ id: uid('e'), subjectId: sid, date: app.day, minutes: min, mode: 'manual' }), { label: `${ic('book')} ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`} de ${esc(s.name)}` });
          sfx.complete?.();
        },
      },
    );
    bindExact(f.el, 'm');
  }
}

// ---------- 🏋️ Entreno ----------
export function quickTrain(app) {
  const f = flow(`${ic('dumbbell')} ¿Qué has entrenado?`);
  const sports = app.state.sports;
  f.show(tiles(sports.map((s) => ['sp', s.id, sportArt(s), esc(s.name), ''])), { sp: (id) => details(id) });

  function details(id) {
    const sport = sports.find((s) => s.id === id);
    let min = 60;
    let int = 'media';
    f.show(
      `<button class="qk-back" data-k="back">‹ ${sportArt(sport)} ${esc(sport.name)}</button>
      <h4>¿Cuánto rato?</h4>${chips('m', [20, 30, 45, 60, 75, 90, 120].map((m) => [m, `${m} min`]), min)}
      ${exactMin()}
      <h4>¿Qué tal de intensidad?</h4>${chips('i', T.INTENSITIES.map((x) => [x.key, x.name]), int)}
      <button class="btn primary big qk-save" data-k="save">Guardar</button>
      <button class="link qk-more" data-k="more">Con más detalles (distancia, ejercicios…)</button>`,
      {
        back: () => quickTrain(app),
        m: (v) => {
          min = +v;
          pick(f.el, 'm', v);
          const x = f.el.querySelector('.qk-min');
          if (x) x.value = '';
        },
        i: (v) => {
          int = v;
          pick(f.el, 'i', v);
        },
        more: () => {
          closeSheet();
          const m2 = readMin(f.el, min);
          setTimeout(() => app.views.entreno.openWorkout(id, null, { minutes: m2, intensity: int }), 240);
        },
        save: () => {
          min = readMin(f.el, min);
          closeSheet();
          const w = { id: uid('w'), sportId: id, date: app.day, minutes: min, intensity: int, notes: '', exercises: [] };
          w.kcal = T.kcalFor(sport, w, T.currentWeight(app.state, app.day) ?? T.DEFAULT_WEIGHT);
          app.act((st) => void st.workouts.push(w), { label: `${sportArt(sport)} ¡${esc(sport.name)} apuntado! ${ic('flame')} ${fmt(w.kcal)} kcal` });
          sfx.complete?.();
        },
      },
    );
    bindExact(f.el, 'm');
  }
}

// ---------- 📓 Diario ----------
export function quickDiary(app) {
  const f = flow(`${ic('journal')} ¿Cómo ha ido hoy?`);
  const cur = app.state.log[app.day] || {};
  let mood = cur.mood || null;
  f.show(
    `${!healthOk(app.state) ? '' : `<div class="qk-moods">${MOODS.map((m) => `<button class="${m.v === mood ? 'on' : ''}" data-k="mood" data-v="${m.v}"><span>${moodIc(m.v)}</span><small>${m.name}</small></button>`).join('')}</div>`}
    <textarea class="qk-line" rows="2" maxlength="280" placeholder="Una línea sobre hoy (opcional)">${esc(cur.note || '')}</textarea>
    <button class="btn primary big qk-save" data-k="save">Guardar</button>`,
    {
      mood: (v) => {
        mood = +v;
        pick(f.el, 'mood', v);
        sfx.tap?.();
      },
      save: () => {
        const note = f.el.querySelector('.qk-line').value.trim();
        if (!mood && !note) return toast('Escribe algo primero');
        closeSheet();
        app.act(
          (st) => {
            const e = (st.log[app.day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
            if (mood) e.mood = mood;
            if (note) e.note = note;
            else delete e.note;
          },
          { label: `${ic('journal')} Guardado${mood ? ` · ${moodIc(mood)}` : ''}` },
        );
      },
    },
  );
}

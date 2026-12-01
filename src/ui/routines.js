// Rutinas encadenadas: tarjetas en Hoy, modo paso a paso y editor.
import * as G from '../state/game.js';
import { statOf } from '../state/stats.js';
import { uid } from '../state/store.js';
import { ROUTINE_BONUS, ROUTINE_ICONS, validSteps, stepDone } from '../state/routines.js';
import { $, esc, toast, openSheet, closeSheet } from './dom.js';
import { sfx } from './fx.js';

const stepInfo = (app, step) => {
  if (step.kind === 'registro') return { title: 'Registro del día', meta: '📓 Sueño, ánimo, agua y gastos', color: '#00a888' };
  const ch = app.state.challenges.find((c) => c.id === step.id);
  const s = statOf(ch?.stat);
  return { title: ch?.title ?? '—', meta: `${s.icon} ${s.name}${ch?.goal ? ` · ${ch.goal.amount} ${ch.goal.unit}` : ''}`, color: s.color, ch };
};

/** Tarjetas de rutinas en la pestaña Hoy. */
export function renderRoutines(app) {
  const box = $('routines');
  const list = app.state.routines || [];
  box.innerHTML =
    list
      .map((r) => {
        const p = G.progressOfRoutine(app.state, r, app.day);
        return `<button class="rt-card${p.complete ? ' done' : ''}" data-rt="${r.id}">
          <span class="rt-icon">${r.icon}</span>
          <span class="rt-main"><b>${esc(r.name)}</b><small>${p.complete ? '✓ Completada · +' + ROUTINE_BONUS + ' XP' : `${p.done}/${p.total} pasos`}</small>
          <span class="rt-bar"><i style="width:${p.total ? (p.done / p.total) * 100 : 0}%"></i></span></span>
        </button>`;
      })
      .join('') + `<button class="rt-card add" data-rt-new aria-label="Nueva rutina">＋</button>`;
}

export function bindRoutines(app, { openAmount, openQuickLog }) {
  $('routines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rt], [data-rt-new]');
    if (!b) return;
    sfx.tap();
    if (b.dataset.rtNew !== undefined) return openEditor(app, null);
    openRunner(app, b.dataset.rt, { openAmount, openQuickLog });
  });
}

/** Modo paso a paso: el paso actual en grande, con «Hecho» y «Saltar». */
function openRunner(app, id, helpers) {
  const skipped = new Set();
  const box = openSheet({ title: '', footer: false, body: '<div class="rt-run"></div>' });
  const paint = () => {
    const r = app.state.routines.find((x) => x.id === id);
    if (!r) return closeSheet();
    const steps = validSteps(app.state, r);
    const done = steps.map((s) => stepDone(app.state, s, G.isDone, app.day));
    let cur = steps.findIndex((s, i) => !done[i] && !skipped.has(i));
    if (cur < 0) cur = steps.findIndex((s, i) => !done[i]);
    const p = G.progressOfRoutine(app.state, r, app.day);
    box.querySelector('.sheet-title h3').textContent = `${r.icon} ${r.name}`;
    box.querySelector('.rt-run').innerHTML = `
      <div class="rt-progress"><span class="rt-bar big"><i style="width:${p.total ? (p.done / p.total) * 100 : 0}%"></i></span><b>${p.done}/${p.total}</b></div>
      <ol class="rt-steps">${steps
        .map((s, i) => {
          const info = stepInfo(app, s);
          return `<li class="${done[i] ? 'done' : ''}${i === cur ? ' cur' : ''}" data-step="${i}" style="--c:${info.color}">
            <span class="ch-check"></span><span class="rt-step-main"><b>${esc(info.title)}</b><small>${esc(info.meta)}</small></span></li>`;
        })
        .join('')}</ol>
      ${
        p.complete
          ? `<div class="rt-complete"><span>🎉</span><b>¡Rutina completa!</b><small>+${ROUTINE_BONUS} XP ⏰ Disciplina y +${ROUTINE_BONUS} monedas de bonus</small></div>`
          : cur >= 0
            ? `<div class="rt-actions"><button class="btn primary big" data-do="${cur}">✓ Hecho: ${esc(stepInfo(app, steps[cur]).title)}</button><button class="btn" data-skip="${cur}">Saltar</button></div>`
            : ''
      }
      <p class="note">Completa todos los pasos hoy y ganas un bonus de +${ROUTINE_BONUS} XP. Puedes tocar cualquier paso para marcarlo o desmarcarlo.</p>
      <button class="link" data-edit>✎ Editar esta rutina</button>`;
  };
  const doStep = (i) => {
    const r = app.state.routines.find((x) => x.id === id);
    const step = validSteps(app.state, r)[i];
    if (!step) return;
    if (step.kind === 'registro') {
      closeSheet();
      return setTimeout(() => helpers.openQuickLog(), 240);
    }
    const ch = app.state.challenges.find((c) => c.id === step.id);
    const already = G.isDone(app.state, ch, app.day);
    if (ch.goal?.amount && !already) app.act((st) => void G.setAmount(st, ch.id, ch.goal.amount, app.day), { label: null });
    else app.act((st) => void G.toggleChallenge(st, ch.id, app.day), { label: null });
    if (!already) {
      sfx.complete();
      app.stage.celebrate?.();
    }
    paint();
  };
  box.addEventListener('click', (e) => {
    const t = e.target.closest('[data-do], [data-skip], [data-step], [data-edit]');
    if (!t) return;
    if (t.dataset.do) doStep(+t.dataset.do);
    else if (t.dataset.skip) {
      skipped.add(+t.dataset.skip);
      sfx.tap();
      paint();
    } else if (t.dataset.step) doStep(+t.dataset.step);
    else if (t.dataset.edit !== undefined) {
      closeSheet();
      setTimeout(() => openEditor(app, id), 240);
    }
  });
  paint();
}

/** Editor: nombre, icono y pasos (en orden). */
function openEditor(app, id) {
  const r = app.state.routines.find((x) => x.id === id);
  let steps = r ? validSteps(app.state, r).map((s) => ({ ...s })) : [];
  const key = (s) => (s.kind === 'registro' ? 'registro' : s.id);
  const dailies = app.state.challenges.filter((c) => c.type === 'diario');
  const box = openSheet({
    title: r ? 'Editar rutina' : 'Nueva rutina',
    body: `
      <label class="field">Nombre<input name="name" maxlength="40" value="${esc(r?.name ?? '')}" placeholder="Ej.: Rutina de estudio" required /></label>
      <div class="field">Icono<div class="chips" data-icons>${ROUTINE_ICONS.map((i) => `<button type="button" data-icon="${i}" class="${(r?.icon ?? '☀️') === i ? 'on' : ''}">${i}</button>`).join('')}</div></div>
      <div class="field">Pasos, en orden<div class="rt-edit-steps" data-steps></div></div>
      <div class="field">Añadir paso<div class="chips" data-add></div></div>`,
    onSubmit: (f) => {
      const name = f.get('name').trim();
      if (!name) return false;
      if (!steps.length) {
        toast('Añade al menos un paso.');
        return false;
      }
      const icon = box.querySelector('[data-icons] .on')?.dataset.icon ?? '☀️';
      app.act((st) => {
        if (r) Object.assign(st.routines.find((x) => x.id === r.id), { name, icon, steps });
        else st.routines.push({ id: uid('rt'), name, icon, steps });
      }, { label: r ? 'Rutina guardada.' : `${icon} Rutina creada.` });
    },
    onDelete: r ? () => app.act((st) => void (st.routines = st.routines.filter((x) => x.id !== r.id)), { label: 'Rutina borrada.' }) : null,
  });
  const paint = () => {
    box.querySelector('[data-steps]').innerHTML =
      steps
        .map((s, i) => {
          const info = stepInfo(app, s);
          return `<div class="rt-edit-step" style="--c:${info.color}"><b>${i + 1}</b><span>${esc(info.title)}</span>
            <button type="button" data-up="${i}" aria-label="Subir">↑</button><button type="button" data-down="${i}" aria-label="Bajar">↓</button><button type="button" data-del="${i}" aria-label="Quitar">✕</button></div>`;
        })
        .join('') || '<p class="empty small">Sin pasos todavía.</p>';
    const used = new Set(steps.map(key));
    const options = [...dailies.map((c) => ({ kind: 'challenge', id: c.id })), { kind: 'registro' }].filter((s) => !used.has(key(s)));
    box.querySelector('[data-add]').innerHTML = options.map((s) => `<button type="button" data-addk="${key(s)}">＋ ${esc(stepInfo(app, s).title)}</button>`).join('') || '<small class="muted">Ya están todos.</small>';
  };
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || t.type === 'submit') return;
    if (t.dataset.icon) box.querySelectorAll('[data-icon]').forEach((b) => b.classList.toggle('on', b === t));
    else if (t.dataset.up) {
      const i = +t.dataset.up;
      if (i > 0) [steps[i - 1], steps[i]] = [steps[i], steps[i - 1]];
    } else if (t.dataset.down) {
      const i = +t.dataset.down;
      if (i < steps.length - 1) [steps[i + 1], steps[i]] = [steps[i], steps[i + 1]];
    } else if (t.dataset.del) steps.splice(+t.dataset.del, 1);
    else if (t.dataset.addk) steps.push(t.dataset.addk === 'registro' ? { kind: 'registro' } : { kind: 'challenge', id: t.dataset.addk });
    else return;
    paint();
  });
  paint();
}

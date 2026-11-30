// Interfaz: pestañas, tarjetas, avisos y ventanas de edición.
import { STATS } from '../state/stats.js';
import * as G from '../state/game.js';
import { load, save, uid, exportPayload, validateImport, normalize, requestPersistence } from '../state/store.js';
import { today, longToday, shortDate } from '../state/dates.js';
import { WOOD_TYPES } from '../scene/textures.js';

export const OUTFITS = [
  { key: 'ninguna', name: 'Sin ropa', min: 0 },
  { key: 'camiseta-gastada', name: 'Camiseta gastada', min: 30 },
  { key: 'camiseta', name: 'Camiseta limpia', min: 40 },
  { key: 'polo', name: 'Polo', min: 50 },
  { key: 'camisa-jersey', name: 'Camisa y jersey', min: 60 },
  { key: 'abrigo', name: 'Abrigo', min: 70 },
  { key: 'traje', name: 'Traje de tres piezas', min: 80 },
];
export const HAIR = [
  { key: 'ninguno', name: 'Sin pelo' },
  { key: 'rapado', name: 'Rapado' },
  { key: 'corto', name: 'Corto' },
  { key: 'medio', name: 'Medio' },
  { key: 'largo', name: 'Largo' },
];
export const BEARD = [
  { key: 'ninguna', name: 'Sin barba' },
  { key: 'sombra', name: 'Sombra' },
  { key: 'corta', name: 'Barba corta' },
  { key: 'larga', name: 'Barba larga' },
];

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const statOf = (k) => STATS.find((s) => s.key === k) ?? STATS[0];
const fmt = (n) => Math.round(n).toLocaleString('es-ES');

/** Ropa que de verdad se lleva puesta: la elegida si está desbloqueada; si no, la mejor permitida. */
export function effectiveOutfit(selected, media) {
  const allowed = OUTFITS.filter((o) => media >= o.min);
  const sel = OUTFITS.find((o) => o.key === selected);
  if (sel && media >= sel.min) return sel.key;
  return allowed.filter((o) => !sel || o.min <= sel.min).pop()?.key ?? 'ninguna';
}

export class App {
  constructor(stage) {
    this.stage = stage;
    this.state = load();
    this.day = today();
    this.tab = 'yo';
    this.chType = 'diario';
    this.prTab = 'recompensas';
    this.editCh = false;
    this.editRw = false;
    requestPersistence();

    const lost = G.applyDecay(this.state, this.day);
    G.checkAchievements(this.state, this.day);
    save(this.state);

    this._bind();
    this.stage.mannequin.setWood?.(this.state.appearance.wood);
    this.render(true);
    this._reportDecay(lost);

    // Al volver a la app (por ejemplo, al día siguiente) se recalcula todo
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && today() !== this.day) {
        this.day = today();
        this._reportDecay(G.applyDecay(this.state, this.day));
        save(this.state);
        this.render();
      }
    });
  }

  // ---------- Pintar ----------

  render(instant = false) {
    const d = (this.d = G.derive(this.state, this.day));
    this.stage.setStats(d.values, instant);
    this.renderYo(d);
    this.renderChallenges(d);
    this.renderRewards(d);
    this.renderAspect(d);
  }

  renderYo(d) {
    $('today').textContent = longToday();
    $('streak').textContent = d.streak;
    $('coins').textContent = fmt(d.coins);
    $('media').textContent = Math.round(d.media);
    $('rank').textContent = d.rank.name;
    $('rank').style.color = d.rank.color;
    const b = G.briefing(d, this.day);
    $('brief').innerHTML = `<span class="brief-icon">${b.stat.icon}</span>${esc(b.text)}`;
    $('stats').innerHTML = STATS.map((s) => {
      const v = d.values[s.key];
      const low = s.key === b.stat.key ? ' low' : '';
      return `<div class="stat${low}">
        <div class="stat-top"><span>${s.icon} ${s.name}</span><strong>${Math.round(v)}</strong></div>
        <div class="bar"><i style="width:${v}%"></i></div>
      </div>`;
    }).join('');
  }

  renderChallenges(d) {
    const st = this.state;
    $('ch-sub').textContent = `Hoy: ${d.doneToday} de ${d.dailyCount} diarios · ${d.totalDone} en total`;
    $('ch-edit').textContent = this.editCh ? 'Listo' : 'Editar';
    $('ch-edit').classList.toggle('on', this.editCh);
    $('ch-seg').innerHTML = G.TYPES.map((t) => {
      const list = st.challenges.filter((c) => c.type === t.key);
      const done = list.filter((c) => G.isDone(st, c, this.day)).length;
      return `<button data-type="${t.key}" class="${t.key === this.chType ? 'on' : ''}">${t.name} <small>${done}/${list.length}</small></button>`;
    }).join('');
    const list = st.challenges.filter((c) => c.type === this.chType);
    const hint = { diario: 'Se reinician cada día', semanal: 'Se reinician cada lunes', epico: 'Se hacen una vez' }[this.chType];
    $('ch-list').innerHTML =
      list
        .map((c) => {
          const comp = G.completionFor(st, c, this.day);
          const s = statOf(c.stat);
          const when = comp && comp.date !== this.day ? ` · hecho el ${shortDate(comp.date)}` : '';
          return `<button class="card ch${comp ? ' done' : ''}${this.editCh ? ' editing' : ''}" data-id="${c.id}">
            <span class="check" aria-hidden="true"></span>
            <span class="card-main">
              <span class="card-title">${esc(c.title)}</span>
              <span class="card-meta">${s.icon} ${s.name} · +${c.xp} XP${when}</span>
            </span>
            <span class="card-side">${this.editCh ? '✎' : `<span class="coin"></span>${c.xp}`}</span>
          </button>`;
        })
        .join('') + `<p class="list-hint">${hint}. Completar uno da su XP, +${G.DISCIPLINE_BONUS} XP a Disciplina y tantas monedas como XP. Puedes desmarcarlo el mismo día.</p>`;
  }

  renderRewards(d) {
    const st = this.state;
    $('coins2').textContent = fmt(d.coins);
    $('rw-edit').textContent = this.editRw ? 'Listo' : 'Editar';
    $('rw-edit').classList.toggle('on', this.editRw);
    const unlocked = Object.keys(st.achievements).length;
    $('ach-count').textContent = `${unlocked}/${G.ACHIEVEMENTS.length}`;
    document.querySelectorAll('#pr-seg button').forEach((b) => b.classList.toggle('on', b.dataset.pr === this.prTab));
    const showRw = this.prTab === 'recompensas';
    $('rw-list').hidden = !showRw;
    $('ach-list').hidden = showRw;
    $('rw-edit').hidden = $('rw-new').hidden = !showRw;

    $('rw-list').innerHTML =
      st.rewards
        .map((r) => {
          const times = st.redemptions.filter((x) => x.rewardId === r.id).length;
          const can = d.coins >= r.cost;
          return `<div class="card rw${this.editRw ? ' editing' : ''}" data-id="${r.id}">
            <span class="card-main">
              <span class="card-title">${esc(r.title)}</span>
              <span class="card-meta">${times ? `Canjeada ${times} ${times === 1 ? 'vez' : 'veces'}` : 'Aún sin canjear'}</span>
            </span>
            ${
              this.editRw
                ? `<button class="ghost small" data-edit="${r.id}">Editar</button>`
                : `<button class="redeem" data-redeem="${r.id}" ${can ? '' : 'disabled'}><span class="coin"></span>${fmt(r.cost)}</button>`
            }
          </div>`;
        })
        .join('') +
      (st.rewards.length ? '' : '<p class="empty">Crea tu primera recompensa: algo real que te apetezca y que quieras ganarte.</p>') +
      `<p class="list-hint">Las recompensas son cosas reales que te das cuando las has ganado. Al canjear se descuentan las monedas.</p>`;

    $('ach-list').innerHTML = G.ACHIEVEMENTS.map((a) => {
      const date = st.achievements[a.id];
      return `<div class="ach${date ? ' got' : ''}">
        <span class="ach-icon">${date ? a.icon : '🔒'}</span>
        <span class="ach-name">${a.name}</span>
        <span class="ach-desc">${date ? `${shortDate(date)} · +${G.ACHIEVEMENT_COINS}` : a.desc}</span>
      </div>`;
    }).join('');
  }

  renderAspect(d) {
    const ap = this.state.appearance;
    $('woods').innerHTML = Object.entries(WOOD_TYPES)
      .map(([k, w]) => {
        const [l, dk] = [w.light, w.dark].map((c) => `rgb(${c.join(',')})`);
        return `<button class="wood${ap.wood === k ? ' on' : ''}" data-wood="${k}">
          <span class="swatch" style="background:repeating-linear-gradient(100deg, ${l} 0 7px, ${dk} 9px 10px, ${l} 12px 18px)"></span>
          <span>${w.name}</span></button>`;
      })
      .join('');
    const wearing = effectiveOutfit(ap.outfit, d.media);
    $('outfits').innerHTML = OUTFITS.map((o) => {
      const locked = d.media < o.min;
      return `<button class="pill${ap.outfit === o.key ? ' on' : ''}${locked ? ' locked' : ''}" data-outfit="${o.key}" ${locked ? 'disabled' : ''}>
        ${locked ? '🔒 ' : ''}${o.name}${o.min ? ` <small>${o.min}</small>` : ''}</button>`;
    }).join('');
    $('hair').innerHTML = HAIR.map((h) => `<button class="pill${ap.hair === h.key ? ' on' : ''}" data-hair="${h.key}">${h.name}</button>`).join('');
    $('beard').innerHTML = BEARD.map((h) => `<button class="pill${ap.beard === h.key ? ' on' : ''}" data-beard="${h.key}">${h.name}</button>`).join('');
    const sel = OUTFITS.find((o) => o.key === ap.outfit);
    $('soon').textContent =
      sel && wearing !== sel.key
        ? `Tu media ha bajado de ${sel.min}: hasta que la recuperes llevarás «${OUTFITS.find((o) => o.key === wearing).name}».`
        : 'La ropa, el pelo y la barba en 3D llegan en la próxima entrega: tu elección ya queda guardada.';
    this.stage.setAppearance?.({ ...ap, outfit: wearing });
  }

  // ---------- Acciones ----------

  _commit(instant = false) {
    const fresh = G.checkAchievements(this.state, this.day);
    save(this.state);
    this.render(instant);
    fresh.forEach((a, i) => setTimeout(() => this.toast(`${a.icon} Logro: <b>${a.name}</b> · +${G.ACHIEVEMENT_COINS} <span class="coin"></span>`, 'gold'), 500 + i * 900));
  }

  toggle(id) {
    const r = G.toggleChallenge(this.state, id, this.day);
    if (r.locked) {
      this.toast(`Ya lo hiciste el ${shortDate(r.locked)}. Solo se puede desmarcar el mismo día.`);
      return;
    }
    if (r.done) {
      const c = r.completion;
      const s = statOf(c.stat);
      this.toast(`+${c.xp} XP ${s.icon} ${s.name} · +${G.DISCIPLINE_BONUS} ⏰ · +${c.xp} <span class="coin"></span>`, 'ok');
      this.stage.celebrate();
      navigator.vibrate?.(20);
    } else if (r.undone) {
      this.toast('Desmarcado. Se han devuelto la XP y las monedas.');
    }
    this._commit();
  }

  redeem(id) {
    const r = this.state.rewards.find((x) => x.id === id);
    if (!r) return;
    if (!confirm(`¿Canjear «${r.title}» por ${r.cost} monedas?`)) return;
    const res = G.redeemReward(this.state, id, this.day);
    if (res.ok) this.toast(`🎁 ¡Disfruta! «${esc(r.title)}» canjeada`, 'ok');
    else this.toast('Te faltan monedas para esta recompensa.');
    this._commit();
  }

  _reportDecay(lost) {
    const names = Object.entries(lost)
      .filter(([, xp]) => xp > 0.5)
      .map(([k]) => `${statOf(k).icon} ${statOf(k).name}`);
    if (names.length) setTimeout(() => this.toast(`Desgaste por inactividad: ${names.join(', ')}. ¡Un desafío hoy lo frena!`), 800);
  }

  // ---------- Ventana de edición ----------

  openChallengeEditor(id) {
    const c = this.state.challenges.find((x) => x.id === id);
    const v = c ?? { title: '', stat: 'fisico', xp: 30, type: this.chType };
    this._modal({
      title: c ? 'Editar desafío' : 'Nuevo desafío',
      canDelete: !!c,
      body: `
        <label>Qué vas a hacer<input name="title" required maxlength="60" value="${esc(v.title)}" placeholder="Ej.: Meditar 10 min" /></label>
        <label>Tipo<select name="type">${G.TYPES.map((t) => `<option value="${t.key}" ${t.key === v.type ? 'selected' : ''}>${t.single}</option>`).join('')}</select></label>
        <label>Qué stat sube<select name="stat">${STATS.map((s) => `<option value="${s.key}" ${s.key === v.stat ? 'selected' : ''}>${s.icon} ${s.name}</option>`).join('')}</select></label>
        <label>XP (y monedas) que da<input name="xp" type="number" inputmode="numeric" min="5" max="1000" step="5" value="${v.xp}" required /></label>
        <p class="note">Orientación: 20–60 para diarios, 80–150 para semanales, 300–500 para épicos.</p>`,
      onSave: (f) => {
        const data = { title: f.get('title').trim(), type: f.get('type'), stat: f.get('stat'), xp: Math.max(5, Math.min(1000, +f.get('xp') || 5)) };
        if (!data.title) return false;
        if (c) Object.assign(c, data);
        else this.state.challenges.push({ id: uid('d'), ...data });
        this.chType = data.type;
        this._commit();
      },
      onDelete: () => {
        if (!confirm(`¿Borrar «${c.title}»? Lo que ya hayas ganado con él se queda.`)) return false;
        this.state.challenges = this.state.challenges.filter((x) => x !== c);
        this._commit();
      },
    });
  }

  openRewardEditor(id) {
    const r = this.state.rewards.find((x) => x.id === id);
    const v = r ?? { title: '', cost: 100 };
    this._modal({
      title: r ? 'Editar recompensa' : 'Nueva recompensa',
      canDelete: !!r,
      body: `
        <label>Recompensa<input name="title" required maxlength="60" value="${esc(v.title)}" placeholder="Ej.: Tarde de cine" /></label>
        <label>Cuesta (monedas)<input name="cost" type="number" inputmode="numeric" min="10" max="100000" step="10" value="${v.cost}" required /></label>
        <p class="note">Un día completo de desafíos da unas 400 monedas.</p>`,
      onSave: (f) => {
        const data = { title: f.get('title').trim(), cost: Math.max(10, +f.get('cost') || 10) };
        if (!data.title) return false;
        if (r) Object.assign(r, data);
        else this.state.rewards.push({ id: uid('r'), ...data });
        this._commit();
      },
      onDelete: () => {
        if (!confirm(`¿Borrar «${r.title}»?`)) return false;
        this.state.rewards = this.state.rewards.filter((x) => x !== r);
        this._commit();
      },
    });
  }

  _modal({ title, body, canDelete, onSave, onDelete }) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = body;
    $('modal-delete').hidden = !canDelete;
    $('modal').hidden = false;
    this._modalHandlers = { onSave, onDelete };
  }

  _closeModal() {
    $('modal').hidden = true;
    this._modalHandlers = null;
  }

  // ---------- Copia de seguridad ----------

  async exportBackup() {
    const json = JSON.stringify(exportPayload(this.state), null, 2);
    const name = `mi-vida-${today()}.json`;
    const file = new File([json], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Copia de Mi vida' });
        this.toast('Copia lista. Guárdala en Archivos o iCloud.', 'ok');
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    this.toast('Copia descargada.', 'ok');
  }

  async importBackup(file) {
    try {
      const data = JSON.parse(await file.text());
      if (!validateImport(data)) throw new Error('formato');
      if (!confirm('Esto sustituirá todos los datos actuales por los de la copia. ¿Seguir?')) return;
      this.state = normalize(data.state);
      G.applyDecay(this.state, this.day);
      this.stage.mannequin.setWood?.(this.state.appearance.wood);
      this._commit(true);
      this.toast('Copia recuperada.', 'ok');
    } catch {
      this.toast('Ese archivo no parece una copia de Mi vida.');
    }
  }

  // ---------- Avisos ----------

  toast(html, kind = '') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.innerHTML = html;
    $('toasts').appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => {
      el.classList.remove('in');
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }

  // ---------- Pestañas y eventos ----------

  setTab(tab) {
    this.tab = tab;
    $('app').dataset.tab = tab;
    document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    // la escena solo se dibuja cuando se ve (Yo y Aspecto)
    this.stage.setActive(tab === 'yo' || tab === 'aspecto');
    if (tab === 'yo' || tab === 'aspecto') this.stage.setFraming(tab);
  }

  _bind() {
    $('tabbar').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tab]');
      if (b) this.setTab(b.dataset.tab);
    });

    // Desafíos
    $('ch-seg').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-type]');
      if (!b) return;
      this.chType = b.dataset.type;
      this.renderChallenges(this.d);
    });
    $('ch-list').addEventListener('click', (e) => {
      const card = e.target.closest('.card[data-id]');
      if (!card) return;
      if (this.editCh) this.openChallengeEditor(card.dataset.id);
      else this.toggle(card.dataset.id);
    });
    $('ch-edit').addEventListener('click', () => {
      this.editCh = !this.editCh;
      this.renderChallenges(this.d);
    });
    $('ch-new').addEventListener('click', () => this.openChallengeEditor(null));

    // Premios
    $('pr-seg').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-pr]');
      if (!b) return;
      this.prTab = b.dataset.pr;
      this.renderRewards(this.d);
    });
    $('rw-list').addEventListener('click', (e) => {
      const r = e.target.closest('[data-redeem]');
      const ed = e.target.closest('[data-edit]');
      if (r) this.redeem(r.dataset.redeem);
      else if (ed) this.openRewardEditor(ed.dataset.edit);
    });
    $('rw-edit').addEventListener('click', () => {
      this.editRw = !this.editRw;
      this.renderRewards(this.d);
    });
    $('rw-new').addEventListener('click', () => this.openRewardEditor(null));

    // Aspecto
    $('view-aspecto').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const ap = this.state.appearance;
      if (b.dataset.wood) {
        ap.wood = b.dataset.wood;
        this.stage.mannequin.setWood?.(ap.wood);
      } else if (b.dataset.outfit) ap.outfit = b.dataset.outfit;
      else if (b.dataset.hair) ap.hair = b.dataset.hair;
      else if (b.dataset.beard) ap.beard = b.dataset.beard;
      else return;
      save(this.state);
      this.renderAspect(this.d);
    });
    $('export').addEventListener('click', () => this.exportBackup());
    $('import').addEventListener('click', () => $('import-file').click());
    $('import-file').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) this.importBackup(f);
      e.target.value = '';
    });

    // Ventana de edición
    $('modal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (this._modalHandlers?.onSave(new FormData(e.target)) !== false) this._closeModal();
    });
    $('modal-cancel').addEventListener('click', () => this._closeModal());
    $('modal-delete').addEventListener('click', () => {
      if (this._modalHandlers?.onDelete() !== false) this._closeModal();
    });
    $('modal').addEventListener('click', (e) => {
      if (e.target === $('modal')) this._closeModal();
    });
  }
}

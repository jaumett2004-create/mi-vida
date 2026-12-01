// Ventana "Tu racha": comodines de racha y modo vacaciones / enfermedad.
import * as G from '../state/game.js';
import { addDays, shortDate } from '../state/dates.js';
import { esc, fmt, toast, openSheet, closeSheet } from './dom.js';
import { sfx, confetti } from './fx.js';
import { bindRadios } from './views/hoy.js';

export function openStreak(app) {
  const d = app.d;
  const st = app.state;
  const p = d.pause;
  const reason = (k) => G.PAUSE_REASONS.find((r) => r.key === k) ?? G.PAUSE_REASONS[0];
  const canBuy = st.freezes < G.FREEZE_MAX && d.coins >= G.FREEZE_COST;
  openSheet({
    title: '🔥 Tu racha',
    footer: false,
    body: `
      <div class="streak-hero${d.streak ? '' : ' off'}"><span class="flame big">🔥</span><b>${d.streak}</b><small>${d.streak === 1 ? 'día seguido' : 'días seguidos'} con al menos un desafío</small></div>

      <h4>🧊 Comodines de racha</h4>
      <div class="freeze-row">
        <div class="freezes">${Array.from({ length: G.FREEZE_MAX }, (_, i) => `<span class="${i < st.freezes ? 'on' : ''}">🧊</span>`).join('')}</div>
        <button type="button" class="btn small primary" data-buy ${canBuy ? '' : 'disabled'}>Comprar · ${G.FREEZE_COST} <span class="coin"></span></button>
      </div>
      <p class="note">Si un día no haces ningún desafío, se gasta un comodín solo y tu racha sigue viva. Puedes guardar hasta ${G.FREEZE_MAX}.${st.freezes >= G.FREEZE_MAX ? ' Ya tienes el máximo.' : d.coins < G.FREEZE_COST ? ` Te faltan ${fmt(G.FREEZE_COST - d.coins)} monedas.` : ''}</p>

      <h4>🏖️ Modo vacaciones o enfermedad</h4>
      ${
        p
          ? `<div class="pause-on"><b>${reason(p.reason).icon} ${reason(p.reason).name} hasta el ${shortDate(p.to)}</b><small>Mientras dure, tu racha no se rompe y tus stats no se desgastan.</small></div>
             <button type="button" class="btn" data-end>He vuelto: terminar ya</button>`
          : `<p class="note" style="margin-top:0">Para cuando no puedas seguir tu rutina: la racha se congela y los stats no se desgastan. Sin culpa.</p>
             <div class="chips" data-radio="reason">${G.PAUSE_REASONS.map((r, i) => `<button type="button" data-v="${r.key}" class="${i === 0 ? 'on' : ''}">${r.icon} ${r.name}</button>`).join('')}</div>
             <input type="hidden" name="reason" value="vacaciones" />
             <div class="row2" style="margin-top:10px"><label class="field">Hasta el día (incluido)<input type="date" name="to" value="${addDays(app.day, 6)}" min="${app.day}" /></label>
             <button type="button" class="btn primary" data-start style="align-self:end;margin-bottom:12px">Activar</button></div>`
      }`,
    onMount: (box) => {
      bindRadios(box);
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b || b.disabled) return;
        if (b.dataset.buy !== undefined) {
          const r = app.act((s) => (G.buyFreeze(s, app.day).ok ? undefined : false), { label: `🧊 Comodín comprado. Tienes ${st.freezes + 1}.` });
          if (r !== false) {
            sfx.coin();
            closeSheet();
            setTimeout(() => openStreak(app), 240);
          }
        } else if (b.dataset.start !== undefined) {
          const to = box.querySelector('[name=to]').value || addDays(app.day, 6);
          const why = box.querySelector('[name=reason]').value;
          app.act((s) => G.startPause(s, { to, reason: why }, app.day), { label: `${reason(why).icon} Modo ${reason(why).name.toLowerCase()} activado hasta el ${shortDate(to)}.` });
          closeSheet();
        } else if (b.dataset.end !== undefined) {
          app.act((s) => G.endPause(s, app.day), { label: '👋 ¡Bienvenido de vuelta! Tu racha sigue donde la dejaste.' });
          closeSheet();
          confetti({ count: 60 });
        }
      });
    },
  });
}

/** Aviso al abrir la app si se ha gastado algún comodín. */
export function reportFreezes(n, streak) {
  if (!n) return;
  setTimeout(() => toast(`🧊 Has usado ${n === 1 ? 'un comodín' : `${n} comodines`}: tu racha de ${streak} días sigue viva.`, { kind: 'ok', duration: 5000 }), 1400);
}

export { esc };

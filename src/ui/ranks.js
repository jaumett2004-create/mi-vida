// Escalera de rangos: todos los peldaños, dónde estás y cuánto te falta para el siguiente.
import { RANKS, nextRank } from '../state/stats.js';
import { openSheet } from './dom.js';

export function openRankLadder(app) {
  const d = app.d;
  const media = d.media;
  const cur = d.rank;
  const nx = nextRank(media);
  const prevMin = cur.min;
  const pct = nx ? Math.max(0, Math.min(1, (media - prevMin) / (nx.rank.min - prevMin))) : 1;
  const rows = [...RANKS]
    .reverse()
    .map((r) => {
      const here = r.name === cur.name;
      const done = media >= r.min;
      return `<div class="rl-row${here ? ' here' : ''}${done ? ' done' : ''}" style="--rc:${r.color}">
        <span class="rl-gem" aria-hidden="true"></span>
        <span class="rl-main"><b>${r.name}${here ? ' <em>Tú</em>' : ''}</b><small>Media ${r.min}+</small></span>
        <span class="rl-rar">${r.rarity}</span>
      </div>`;
    })
    .join('');
  openSheet({
    title: '💎 Escalera de rangos',
    footer: false,
    body: `
      <div class="rl-now" style="--rc:${cur.color}">
        <span class="rl-gem big" aria-hidden="true"></span>
        <div><small>Tu rango</small><b>${cur.name}</b><span class="rl-pill">${cur.rarity}</span></div>
        <strong>${Math.round(media)}</strong>
      </div>
      ${
        nx
          ? `<p class="rl-next">${Math.ceil(nx.missing) <= 1 ? 'Te falta <b>1 punto</b>' : `Te faltan <b>${Math.ceil(nx.missing)} puntos</b>`} de media para <b style="color:${nx.rank.color}">${nx.rank.name}</b></p>
             <div class="rl-bar" style="--rc:${nx.rank.color}"><i style="width:${(pct * 100).toFixed(1)}%"></i></div>`
          : '<p class="rl-next">👑 Has llegado a lo más alto. Ahora, a mantenerlo.</p>'
      }
      <div class="rl-list">${rows}</div>
      <p class="note">Tu media es el promedio de tus 6 stats. Sube con lo que haces cada día (hábitos, estudio, entreno, sueño…) y baja un poco si dejas una stat quieta más de 3 días: los rangos se ganan y se defienden.</p>`,
  });
}

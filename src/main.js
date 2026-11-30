import { Stage } from './scene/stage.js';
import { STATS, BASE, average, rankOf } from './state/stats.js';

const $ = (id) => document.getElementById(id);

// Valores de prueba (en la fase 3 vendrán de tus desafíos)
const values = Object.fromEntries(STATS.map((s) => [s.key, BASE]));

function updateBadge() {
  const media = average(values);
  const rank = rankOf(media);
  $('media').textContent = Math.round(media);
  $('rank').textContent = rank.name;
  $('rank').style.color = rank.color;
}

function buildLab(stage) {
  const grid = $('lab-grid');
  const inputs = {};
  for (const s of STATS) {
    const row = document.createElement('label');
    row.className = 'lab-row';
    row.innerHTML = `<span class="lab-name">${s.icon} ${s.name}</span>
      <input type="range" min="0" max="99" step="1" value="${values[s.key]}" />
      <output>${values[s.key]}</output>`;
    const input = row.querySelector('input');
    const out = row.querySelector('output');
    input.addEventListener('input', () => {
      values[s.key] = +input.value;
      out.textContent = input.value;
      stage.setStats(values);
      updateBadge();
    });
    inputs[s.key] = { input, out };
    grid.appendChild(row);
  }
  document.querySelectorAll('[data-preset]').forEach((b) =>
    b.addEventListener('click', () => {
      for (const s of STATS) {
        values[s.key] = +b.dataset.preset;
        inputs[s.key].input.value = values[s.key];
        inputs[s.key].out.textContent = values[s.key];
      }
      stage.setStats(values);
      updateBadge();
    }),
  );
  $('gesture').addEventListener('click', () => stage.celebrate());
  $('lab-toggle').addEventListener('click', () => {
    const open = $('lab').classList.toggle('open');
    $('lab-toggle').setAttribute('aria-expanded', open);
  });
}

// Dejamos que aparezca el texto de carga antes de generar las texturas
requestAnimationFrame(() =>
  setTimeout(() => {
    const params = new URLSearchParams(location.search);
    const quality = params.get('calidad') === 'alta' ? 'high' : 'auto';
    const stage = new Stage($('scene'), { quality });
    // ?stats=85 permite abrir la app con todos los stats a un valor (para pruebas)
    if (params.get('stats')) for (const s of STATS) values[s.key] = +params.get('stats');
    stage.setStats(values, true);
    buildLab(stage);
    updateBadge();
    window.miVida = { stage, values }; // útil para pruebas
    $('loader').classList.add('hidden');
  }, 30),
);

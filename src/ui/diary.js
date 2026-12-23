// Hoja "Mi diario": tus frases de cada día, recuerdos y descubrimientos.
import { ic, emoIc, moodIc } from './icons.js';
import { diaryEntries, discoveries, memories, MIN_DAYS } from '../state/insights.js';
import { esc, fmt, openSheet } from './dom.js';
import { questionOfDay } from '../state/questions.js';
import { healthOk } from '../state/health.js';

const noQ = (t) => String(t || '').replaceAll('❓ ', ''); // marca interna de la pregunta del día

const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const moodIcon = (v) => (v ? moodIc(v) : ic('journal'));

function discoveryCard(x) {
  const fmtV = (v) => (x.kind === 'estudio' ? `${Math.round(v)} min` : fmt(v, 1));
  const what = x.kind === 'estudio' ? 'estudias' : 'tu ánimo es';
  const max = x.kind === 'estudio' ? Math.max(x.a, x.b, 1) : 5;
  return `<div class="disc ${x.good ? 'good' : 'bad'}">
    <div class="disc-top"><span class="disc-icon">${emoIc(x.icon)}</span><p>Los días que <b>${esc(x.yes)}</b>, ${what} <b>${fmtV(x.a)}</b>${x.kind === 'estudio' ? ' de media' : ' de 5'}; cuando ${esc(x.no)}, <b>${fmtV(x.b)}</b>.</p></div>
    <div class="disc-bars">
      <span><small>Sí</small><i style="width:${(x.a / max) * 100}%"></i><em>${fmtV(x.a)}</em></span>
      <span><small>No</small><i style="width:${(x.b / max) * 100}%"></i><em>${fmtV(x.b)}</em></span>
    </div>
    <small class="disc-n">Basado en ${x.n} días</small>
  </div>`;
}

export function openDiary(app, { onWrite } = {}) {
  const st = app.state;
  const list = diaryEntries(st);
  const disc = discoveries(st, app.day);
  const mem = memories(st, app.day);
  const todayNote = st.log[app.day]?.note;
  const q = questionOfDay(app.day); // la pregunta del día (antes estaba en Hoy)

  let lastMonth = '';
  const entries = list
    .map((e) => {
      const d = new Date(`${e.date}T12:00`);
      const month = `${MESES[d.getMonth()]} ${d.getFullYear()}`;
      const head = month !== lastMonth ? `<h5 class="diary-month">${month}</h5>` : '';
      lastMonth = month;
      const chips = [e.sleep ? `${ic('moon')} ${fmt(e.sleep, 1)} h` : '', e.trained ? ic('dumbbell') : '', e.study ? `${ic('plane')} ${e.study} min` : ''].filter(Boolean).join(' · ');
      return `${head}<div class="diary-entry"><div class="de-date"><b>${d.getDate()}</b><small>${DIAS[d.getDay()]}</small></div><span class="de-mood">${moodIcon(e.mood)}</span><div class="de-main"><p>${esc(noQ(e.note))}</p>${chips ? `<small>${chips}</small>` : ''}</div></div>`;
    })
    .join('');

  const discHtml = disc.ready
    ? disc.items.length
      ? disc.items.slice(0, 6).map(discoveryCard).join('')
      : '<p class="note">Aún no se ve nada claro: tus días se parecen bastante. Sigue apuntando el ánimo y aparecerán pistas.</p>'
    : `<div class="disc-wait"><b>Te faltan ${disc.need} ${disc.need === 1 ? 'día' : 'días'}</b> con el ánimo apuntado para tus primeros descubrimientos.
        <span class="disc-prog"><i style="width:${(disc.moodDays / MIN_DAYS) * 100}%"></i></span>
        <small>Llevas ${disc.moodDays} de ${MIN_DAYS}. Compararemos tus días: ¿duermes bien?, ¿entrenas?, ¿estudias?… y verás qué te sienta mejor.</small></div>`;

  openSheet({
    title: `${ic('journal')} Mi diario`,
    wide: true,
    footer: false,
    body: `
      <button type="button" class="diary-write ${todayNote ? 'has' : ''}" data-write>
        <span>${todayNote ? `${ic('pencil')} Hoy escribiste` : `${ic('pencil')} ¿Cómo ha ido hoy? Una línea basta`}</span>
        ${todayNote ? `<p>${esc(noQ(todayNote))}</p>` : ''}
      </button>
      <button type="button" class="diary-q${(todayNote || '').includes(q) ? ' done' : ''}" data-q><small>${ic('bulb')} Para pensar hoy</small><span>${esc(q)}</span></button>
      ${mem.length ? `<h4>Recuerdos</h4>${mem.map((m) => `<div class="diary-mem"><small>${m.label}</small><p>${esc(noQ(m.note))}</p></div>`).join('')}` : ''}
      ${healthOk(st) ? `<h4>${ic('search')} Descubrimientos</h4>
      <div class="discs">${discHtml}</div>
      <p class="note">Son pistas sacadas de tus propios días, no verdades científicas ni un consejo médico: que dos cosas coincidan no significa que una cause la otra.</p>` : ''}
      <h4>Tus días</h4>
      ${entries || '<p class="note">Aquí aparecerán tus frases de cada día. Escribe la primera arriba.</p>'}`,
    onMount: (box) => {
      box.querySelector('[data-write]').addEventListener('click', () => onWrite?.());
      box.querySelector('[data-q]').addEventListener('click', () => app.views.hoy.question());
    },
  });
}

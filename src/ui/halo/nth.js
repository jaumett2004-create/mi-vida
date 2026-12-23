// «Notas» de Halo: tarjetas de colores en dos columnas, buscador y tipos (nota, idea, lista).
// Se abren y se guardan con la hoja de siempre (views/notas.js). Clases con «nq-» para no chocar.
import { openDiary } from '../diary.js';
import { ic as dib } from '../icons.js';
import { addDays, dayKey, shortDate } from '../../state/dates.js';
import { esc } from '../dom.js';
import { buzz } from '../motion.js';
import { openNote, sortedNotes, noteMatches, noteTitle, noteColor, listItems, toggleLine, NOTE_KINDS } from '../views/notas.js';

const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const kindOf = (n) => NOTE_KINDS.find((k) => k.key === n.kind) || NOTE_KINDS[0];

export function mountNotasH(app) {
  const view = document.getElementById('view-notas');
  const root = document.createElement('div');
  root.id = 'nth';
  view.innerHTML = '';
  view.append(root);
  root.innerHTML = `
    <div class="ax-top"><b>Notas</b><button class="ax-cb nq-di" data-diary>Diario</button><button class="ax-cb" data-new aria-label="Nota nueva">${ic('<path d="M12 6v12M6 12h12"/>')}</button></div>
    <div data-none hidden><h2 class="nq-h">¿Qué no quieres olvidar?</h2><p class="nq-p">Una idea, la lista de la compra, un regalo… Se guarda solo y lo tienes en todos tus aparatos.</p><button class="hh plum nq-go" data-new>Escribir la primera</button></div>
    <input class="nq-q" type="search" data-q placeholder="Buscar en tus notas" aria-label="Buscar en tus notas" autocomplete="off" enterkeyhint="search">
    <div class="nq-f" data-f></div>
    <div class="nq-l" data-l></div>
    <p class="nq-p" data-zero hidden></p>`;
  const q = (s) => root.querySelector(s);
  for (const ev of ['click', 'input', 'change']) root.addEventListener(ev, (e) => e.stopPropagation());

  let text = '';
  let kind = '';

  const when = (iso) => {
    if (!iso) return '';
    const d = dayKey(new Date(iso));
    return d === app.day ? 'Hoy' : d === addDays(app.day, -1) ? 'Ayer' : shortDate(d);
  };

  function card(n) {
    const own = n.title?.trim();
    const body = (own ? n.text || '' : (n.text || '').trim().split('\n').slice(1).join('\n')).trim();
    const L = n.kind === 'lista' ? listItems(body) : [];
    if (L.length) {
      // lista: las casillas se marcan aquí mismo; lo hecho, abajo
      const off = (n.text || '').split('\n').length - body.split('\n').length; // líneas que la tarjeta no enseña (la que hace de título)
      const show = [...L].sort((a, b) => a.done - b.done).slice(0, 6);
      const left = L.filter((x) => !x.done).length;
      return `<div class="hh ${noteColor(n)} nq-n li"><button class="op" data-id="${n.id}">${n.pinned ? `<i role="img" aria-label="Fijada">${dib('pin')}</i>` : ''}<b>${esc(noteTitle(n))}</b></button>${show.map((x) => `<button class="nq-c${x.done ? ' ok' : ''}" data-ck="${x.i + off}" data-of="${n.id}" role="checkbox" aria-checked="${x.done}"><i></i><span>${esc(x.t)}</span></button>`).join('')}<button class="op" data-id="${n.id}" aria-label="Abrir ${esc(noteTitle(n))}"><small>${left ? `${L.length - left} de ${L.length}` : 'Todo hecho'}${L.length > 6 ? ' · Ver todo' : ''} · ${when(n.updated)}</small></button></div>`;
    }
    return `<button class="hh ${noteColor(n)} nq-n" data-id="${n.id}">${n.pinned ? `<i role="img" aria-label="Fijada">${dib('pin')}</i>` : ''}<b>${esc(noteTitle(n))}</b>${body ? `<p>${esc(body.slice(0, 400))}</p>` : ''}<small>${n.kind ? `${kindOf(n).name} · ` : ''}${when(n.updated)}</small></button>`;
  }

  function draw() {
    const all = sortedNotes(app.state.notes || []);
    q('[data-none]').hidden = !!all.length;
    const used = NOTE_KINDS.filter((k) => all.some((n) => kindOf(n) === k));
    if (!used.some((k) => k.key === kind)) kind = '';
    q('[data-q]').hidden = all.length < 4 && !text;
    q('[data-f]').hidden = used.length < 2;
    q('[data-f]').innerHTML = [{ key: '', many: 'Todas' }, ...used].map((k) => `<button data-kind="${k.key}" class="${k.key === kind ? 'on' : ''}" aria-pressed="${k.key === kind}">${k.many}</button>`).join('');
    const list = all.filter((n) => (!kind || kindOf(n).key === kind) && noteMatches(n, text));
    q('[data-zero]').hidden = !all.length || !!list.length;
    q('[data-zero]').textContent = text ? `No hay notas con «${text.trim()}».` : 'No hay notas de este tipo.';
    // dos columnas (tres en iPad, cuatro en pantallas grandes): cada nota va a la más corta, así las fijadas y recientes quedan arriba
    const cols = Array.from({ length: innerWidth >= 1400 ? 4 : innerWidth >= 700 ? 3 : 2 }, () => ({ h: 0, html: '' }));
    for (const n of list) {
      const c = cols.reduce((a, b) => (b.h < a.h - 0.5 ? b : a));
      const lines = (n.text || '').split('\n').reduce((a, l) => a + Math.max(1, Math.ceil(l.length / 20)), 0);
      c.h += 4 + Math.min(8, lines) + Math.ceil(noteTitle(n).length / 17);
      c.html += card(n);
    }
    q('[data-l]').innerHTML = list.length ? cols.map((c) => `<div>${c.html}</div>`).join('') : '';
  }

  q('[data-q]').addEventListener('input', (e) => {
    text = e.target.value;
    draw();
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    buzz(5);
    if (b.dataset.diary !== undefined) return openDiary(app, { onWrite: () => app.views.hoy.entry('day') });
    if (b.dataset.kind !== undefined) return (kind = b.dataset.kind), draw();
    if (b.dataset.ck !== undefined) {
      const at = b.dataset.of;
      return app.act(
        (s) => {
          const n = s.notes.find((x) => x.id === at);
          if (n) Object.assign(n, { text: toggleLine(n.text, +b.dataset.ck), updated: new Date().toISOString() });
        },
        { silent: true },
      );
    }
    if (b.dataset.id) return openNote(app, b.dataset.id);
    if (b.dataset.new !== undefined) openNote(app, null, { kind });
  });
  let W = innerWidth;
  addEventListener('resize', () => {
    if (app.tab === 'notas' && innerWidth !== W) draw(); // solo al girar, no al salir el teclado
    W = innerWidth;
  });

  return { render: () => app.tab === 'notas' && draw(), show: draw };
}

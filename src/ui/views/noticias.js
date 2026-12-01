// Pestaña NOTICIAS: un periódico con las noticias que el robot de GitHub recoge cada 2 horas
// de los canales RSS (news.json). Titular, resumen e imagen; la noticia completa se abre
// en la web del periódico.
import { $, esc, openSheet } from '../dom.js';
import { sfx } from '../fx.js';
import { conceptOfDay, factOfDay, LEARN_XP } from '../../state/learn.js';
import { loadWeather, meteoHtml, meteoSummaryHtml, openAirports, DEFAULT_AIRPORTS } from '../meteo.js';

const READ_KEY = 'mi-vida-leidas';
const SECTIONS = [
  { key: 'esencial', name: 'Lo esencial' },
  { key: 'portada', name: 'Portada' },
  { key: 'actualidad', name: 'Actualidad' },
  { key: 'meteo', name: 'METAR ✈︎' },
  { key: 'aviacion', name: 'Aviación ✈︎' },
  { key: 'economia', name: 'Economía' },
  { key: 'inversion', name: 'Inversión' },
  { key: 'deportes', name: 'Deportes' },
  { key: 'tecnologia', name: 'Tecnología' },
  { key: 'ciencia', name: 'Ciencia' },
];
const SECTION_NAME = Object.fromEntries(SECTIONS.map((s) => [s.key, s.name.replace(' ✈︎', '')]));

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function ago(iso) {
  if (!iso) return '';
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  return h < 48 ? 'ayer' : `hace ${Math.round(h / 24)} días`;
}

function loadRead() {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function createNoticias(app) {
  const root = $('view-noticias');
  let sec = 'esencial';
  let factOffset = 0;
  let data = null;
  let status = 'idle'; // idle | loading | ok | error
  let lastLoad = 0;
  const read = loadRead();
  // meteo aeronáutica
  let wx = null;
  let wxStatus = 'idle';
  let wxAt = 0;
  let wxKey = '';
  let apt = null;
  const airports = () => app.state.settings.airports || DEFAULT_AIRPORTS;
  async function loadWx(force = false) {
    const ids = airports();
    const key = ids.join(',');
    if (wxStatus === 'loading') return;
    if (!force && wx && key === wxKey && Date.now() - wxAt < 15 * 60000) return;
    wxStatus = 'loading';
    if (sec === 'meteo') render();
    try {
      wx = await loadWeather(ids);
      wxStatus = 'ok';
      wxAt = Date.now();
      wxKey = key;
    } catch {
      wxStatus = 'error';
    }
    if (sec === 'meteo' || sec === 'esencial') render();
  }

  const saveRead = () => {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify([...read].slice(-400)));
    } catch {
      /* sin espacio: no pasa nada */
    }
  };

  async function load(force = false) {
    if (status === 'loading') return;
    if (!force && data && Date.now() - lastLoad < 10 * 60000) return;
    status = 'loading';
    render();
    try {
      const res = await fetch('./news.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
      status = 'ok';
      lastLoad = Date.now();
    } catch {
      status = data ? 'ok' : 'error';
    }
    render();
  }

  const items = () => (data?.items ?? []).filter((it) => it.title && it.link);

  function pick() {
    const all = items();
    if (sec !== 'portada') return all.filter((it) => it.section === sec);
    // Portada: abre la noticia de actualidad más reciente con foto; luego lo último de todo
    const lead = all.find((it) => it.section === 'actualidad' && it.image) ?? all[0];
    return lead ? [lead, ...all.filter((it) => it !== lead).slice(0, 45)] : [];
  }

  function thumb(it, cls) {
    const ph = `<span class="ph-text">${esc(it.source)}</span>`;
    return `<div class="${cls} ph sec-${it.section}">${ph}${it.image ? `<img src="${esc(it.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>`;
  }

  const kicker = (it) =>
    `<span class="kick"><b>${esc(sec === 'portada' ? SECTION_NAME[it.section] ?? '' : it.source)}</b>${sec === 'portada' ? ` · ${esc(it.source)}` : ''} · ${ago(it.date)}${it.lang === 'en' ? ' · <i>en inglés</i>' : ''}</span>`;

  const fmtNum = (v, d) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);

  function storyRow(it, n = null) {
    return `<article class="story${read.has(it.id) ? ' read' : ''}" data-id="${esc(it.id)}">
      ${n ? `<span class="ess-num">${n}</span>` : ''}
      <div class="story-text"><span class="kick"><b>${esc(SECTION_NAME[it.section] ?? '')}</b> · ${esc(it.source)} · ${ago(it.date)}${it.lang === 'en' ? ' · <i>en inglés</i>' : ''}</span><h3>${esc(it.title)}</h3></div>
      ${it.image ? thumb(it, 'story-img small') : ''}
    </article>`;
  }

  function essentialHtml() {
    const c = conceptOfDay(app.day);
    const learned = app.state.learned?.[app.day];
    const all = items();
    const feat = (data?.featured ?? []).map((id) => all.find((x) => x.id === id)).filter(Boolean).slice(0, 5);
    const inv = all.filter((x) => x.section === 'inversion').slice(0, 4);
    const avi = all.filter((x) => x.section === 'aviacion').slice(0, 3);
    const mk = data?.markets ?? [];
    const otd = data?.wiki?.onThisDay ?? [];
    return `
      <section class="ess">
        <div class="ess-duo">
          <article class="ess-card concept">
            <span class="ess-kick">🧠 Concepto del día · ${esc(c.cat)}</span>
            <h2>${esc(c.term)}</h2>
            <p>${esc(c.text)}</p>
            <p class="ess-ex"><b>Ejemplo:</b> ${esc(c.ex)}</p>
            <button class="ess-btn${learned ? ' done' : ''}" data-learn ${learned ? 'disabled' : ''}>${learned ? '✓ Aprendido hoy' : `¡Aprendido! +${LEARN_XP} XP 📚`}</button>
          </article>
          <article class="ess-card fact">
            <span class="ess-kick">🤓 ¿Sabías que…?</span>
            <p class="fact-text">${esc(factOfDay(app.day, factOffset))}</p>
            <button class="ess-link" data-fact>Otro dato curioso →</button>
          </article>
        </div>
        ${
          feat.length
            ? `<h3 class="ess-h">📌 Destacadas <small>lo que cuentan varios periódicos a la vez</small></h3>
               <div class="ess-list">${feat.map((it, i) => storyRow(it, i + 1)).join('')}</div>`
            : ''
        }
        ${
          mk.length || inv.length
            ? `<h3 class="ess-h">💹 Mercados e inversión</h3>
               ${
                 mk.length
                   ? `<div class="ticker">${mk
                       .map((m) => {
                         const up = m.change >= 0;
                         return `<div class="tick"><span>${esc(m.name)}</span><b>${fmtNum(m.value, m.decimals)}${m.unit ? ` ${esc(m.unit)}` : ''}</b><em class="${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${fmtNum(Math.abs(m.change), 2)} %</em></div>`;
                       })
                       .join('')}</div>`
                   : ''
               }
               <div class="ess-list">${inv.map((it) => storyRow(it)).join('')}</div>
               <p class="ess-note">Cotizaciones con retraso y variación del último día, solo informativas. Nada de esto es un consejo de inversión.</p>`
            : ''
        }
        ${
          otd.length
            ? `<h3 class="ess-h">📅 Hoy en la historia</h3>
               <ul class="otd">${otd
                 .slice(0, 4)
                 .map((e) => `<li><b>${esc(e.year)}</b><span>${esc(e.text)}${e.link ? ` <a href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>` : ''}</span></li>`)
                 .join('')}</ul>`
            : ''
        }
        ${meteoSummaryHtml(airports(), wx)}
        ${avi.length ? `<h3 class="ess-h">✈️ Aviación</h3><div class="ess-list">${avi.map((it) => storyRow(it)).join('')}</div>` : ''}
        ${
          !data && status !== 'loading'
            ? '<p class="paper-msg small">Sin conexión: el concepto y el dato curioso siguen aquí; las noticias aparecerán cuando vuelva internet.</p>'
            : ''
        }
      </section>`;
  }

  function render() {
    const now = new Date();
    const list = pick();
    const [lead, ...rest] = list;
    let body;
    if (sec === 'esencial') body = essentialHtml();
    else if (sec === 'meteo') {
      if (!airports().includes(apt)) apt = airports()[0];
      body = meteoHtml({ airports: airports(), sel: apt, wx, status: wxStatus });
    }
    else if (status === 'loading' && !data) body = '<p class="paper-msg">Recogiendo las noticias…</p>';
    else if (status === 'error')
      body = `<p class="paper-msg">No se han podido cargar las noticias. Comprueba la conexión y vuelve a intentarlo.<br/><button class="btn small" data-reload>Reintentar</button></p>`;
    else if (!list.length) body = '<p class="paper-msg">Todavía no hay noticias en esta sección. El periódico se actualiza solo cada 2 horas.</p>';
    else
      body = `
        <article class="lead${lead.image ? '' : ' noimg'}${read.has(lead.id) ? ' read' : ''}" data-id="${esc(lead.id)}">
          ${lead.image ? thumb(lead, 'lead-img') : ''}
          <div class="lead-text">${kicker(lead)}<h2>${esc(lead.title)}</h2><p>${esc(lead.summary)}</p></div>
        </article>
        <div class="stories">${rest
          .map(
            (it) => `<article class="story${read.has(it.id) ? ' read' : ''}" data-id="${esc(it.id)}">
              <div class="story-text">${kicker(it)}<h3>${esc(it.title)}</h3><p>${esc(it.summary)}</p></div>
              ${it.image ? thumb(it, 'story-img') : ''}
            </article>`,
          )
          .join('')}</div>
        <p class="paper-foot">Titulares y resúmenes de los canales públicos (RSS) de cada periódico. La noticia completa se abre en su web.</p>`;
    root.innerHTML = `
      <div class="paper">
        <header class="masthead">
          <div class="mh-top">
            <span>${DIAS[now.getDay()]}, ${now.getDate()} de ${MESES[now.getMonth()]} de ${now.getFullYear()}</span>
            <span>${data?.updated ? `Actualizado ${ago(data.updated)}` : ''}<button class="mh-refresh" data-reload aria-label="Actualizar">${status === 'loading' ? '…' : '↻'}</button></span>
          </div>
          <h1 class="mh-name">El Diario de Mi vida</h1>
          <nav class="mh-secs">${SECTIONS.map((s) => `<button data-sec="${s.key}" class="${s.key === sec ? 'on' : ''}">${s.name}</button>`).join('')}</nav>
        </header>
        <div class="paper-body">${body}</div>
      </div>`;
  }

  function openReader(id) {
    const it = items().find((x) => x.id === id);
    if (!it) return;
    read.add(id);
    saveRead();
    sfx.tap();
    const paras = (it.summary || '').split('\n').filter(Boolean);
    openSheet({
      title: esc(it.source),
      wide: true,
      footer: false,
      body: `
        <article class="reader">
          ${it.image ? `<img class="reader-img" src="${esc(it.image)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
          <span class="kick"><b>${esc(SECTION_NAME[it.section] ?? '')}</b> · ${esc(it.source)} · ${ago(it.date)}${it.lang === 'en' ? ' · <i>en inglés</i>' : ''}</span>
          <h2>${esc(it.title)}</h2>
          ${paras.map((p) => `<p>${esc(p)}</p>`).join('') || '<p><i>Este periódico no incluye resumen en su canal.</i></p>'}
          <a class="btn primary big reader-link" href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">Leer la noticia completa en ${esc(it.source)} ↗</a>
        </article>`,
    });
    render();
  }

  root.addEventListener('click', (e) => {
    const w = e.target.closest('[data-apt], [data-apt-add], [data-meteo-reload], [data-meteo-go]');
    if (w) {
      sfx.tap();
      if (w.dataset.apt) apt = w.dataset.apt;
      else if (w.dataset.meteoGo) (apt = w.dataset.meteoGo), (sec = 'meteo');
      else if (w.dataset.meteoReload !== undefined) return loadWx(true);
      else
        return openAirports(app, (added) => {
          if (added) apt = added;
          loadWx(true);
        });
      return render();
    }
    const b = e.target.closest('[data-sec], [data-reload], [data-learn], [data-fact], article[data-id]');
    if (!b || e.target.closest('a')) return;
    if (b.dataset.learn !== undefined) {
      const c = conceptOfDay(app.day);
      app.act((st) => void (st.learned[app.day] = c.key), { label: `🧠 ¡${esc(c.term)} aprendido! +${LEARN_XP} XP 📚` });
      app.smallWin(b, `+${LEARN_XP} XP`, '#00a888');
      return;
    }
    if (b.dataset.fact !== undefined) {
      factOffset++;
      sfx.tap();
      return render();
    }
    if (b.dataset.sec) {
      sec = b.dataset.sec;
      if (sec === 'meteo') loadWx(false);
      sfx.tap();
      render();
      root.querySelector('.paper')?.scrollTo?.({ top: 0 });
    } else if (b.dataset.reload !== undefined) {
      load(true);
      if (sec === 'meteo' || sec === 'esencial') loadWx(true);
    }
    else openReader(b.dataset.id);
  });

  return {
    render: () => render(),
    onShow: () => {
      load(false);
      loadWx(false);
    },
  };
}

// Recoge noticias de los canales RSS de varios periódicos y crea news.json.
// Se ejecuta en GitHub Actions cada 2 horas (no en tu iPad): así la app lee las noticias
// desde su propia web, sin bloqueos del navegador y sin servidores de pago.
// Uso: node scripts/news.mjs dist/news.json
import { writeFileSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';

export const SECTIONS = [
  { key: 'actualidad', name: 'Actualidad' },
  { key: 'aviacion', name: 'Aviación' },
  { key: 'economia', name: 'Economía' },
  { key: 'inversion', name: 'Inversión' },
  { key: 'deportes', name: 'Deportes' },
  { key: 'tecnologia', name: 'Tecnología' },
  { key: 'ciencia', name: 'Ciencia' },
];

// Canales públicos (RSS) de cada sección. Si alguno falla, simplemente se salta.
export const FEEDS = [
  { source: 'El País', section: 'actualidad', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada' },
  { source: 'El Mundo', section: 'actualidad', url: 'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml' },
  { source: 'RTVE', section: 'actualidad', url: 'https://api2.rtve.es/rss/temas_noticias.xml' },
  { source: '20minutos', section: 'actualidad', url: 'https://www.20minutos.es/rss/' },
  { source: 'Europa Press', section: 'actualidad', url: 'https://www.europapress.es/rss/rss.aspx' },
  { source: 'Aviacionline', section: 'aviacion', url: ['https://www.aviacionline.com/arc/outboundfeeds/rss/?outputType=xml', 'https://www.aviacionline.com/rss/', 'https://www.aviacionline.com/feed'] },
  { source: 'Fly News', section: 'aviacion', url: ['https://www.fly-news.es/feed/', 'https://fly-news.es/feed/'] },
  { source: 'Preferente', section: 'aviacion', url: ['https://www.preferente.com/feed/', 'https://www.preferente.com/rss/'] },
  { source: 'Simple Flying', section: 'aviacion', url: 'https://simpleflying.com/feed/', lang: 'en' },
  { source: 'AeroTime', section: 'aviacion', url: 'https://www.aerotime.aero/feed', lang: 'en' },
  { source: 'Expansión', section: 'economia', url: 'https://e00-expansion.uecdn.es/rss/portada.xml' },
  { source: 'Cinco Días', section: 'economia', url: ['https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/portada'] },
  { source: 'El Economista', section: 'economia', url: ['https://www.eleconomista.es/rss/rss-economia.php', 'https://www.eleconomista.es/rss/rss-mercados.php'] },
  { source: 'Expansión Mercados', section: 'inversion', url: ['https://e00-expansion.uecdn.es/rss/mercados.xml', 'https://e00-expansion.uecdn.es/rss/mercados/bolsa.xml'] },
  { source: 'Cinco Días Mercados', section: 'inversion', url: ['https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/section/mercados/portada', 'https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/section/mercados-financieros/portada'] },
  { source: 'El Economista Mercados', section: 'inversion', url: ['https://www.eleconomista.es/rss/rss-mercados.php'] },
  { source: 'Investing.com', section: 'inversion', url: ['https://es.investing.com/rss/news_25.rss', 'https://es.investing.com/rss/news.rss'] },
  { source: 'Marca', section: 'deportes', url: 'https://e00-marca.uecdn.es/rss/portada.xml' },
  { source: 'AS', section: 'deportes', url: ['https://feeds.as.com/mrss-s/pages/as/site/as.com/portada', 'https://as.com/rss/diarioas/portada.xml', 'https://as.com/rss/tags/ultimas_noticias.xml'] },
  { source: 'Xataka', section: 'tecnologia', url: 'https://www.xataka.com/feedburner.xml' },
  { source: 'Genbeta', section: 'tecnologia', url: 'https://www.genbeta.com/feedburner.xml' },
  { source: 'El País Ciencia', section: 'ciencia', url: ['https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada'] },
  { source: 'Xataka Ciencia', section: 'ciencia', url: ['https://www.xatakaciencia.com/feedburner.xml'] },
  { source: 'Muy Interesante', section: 'ciencia', url: 'https://www.muyinteresante.com/feed' },
];

const PER_FEED = 15;
const MAX_AGE_DAYS = 4;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', laquo: '«', raquo: '»', mdash: '—', ndash: '–', iexcl: '¡', iquest: '¿' };

export function decode(s) {
  return String(s ?? '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

/** Quita el HTML y deja texto limpio. */
export function toText(html) {
  return decode(
    String(html ?? '')
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>|<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/** Huella corta y estable de un texto (FNV-1a), para reconocer cada noticia. */
const hash = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36) + s.length.toString(36);
};

const val = (x) => (x && typeof x === 'object' ? (x['#text'] ?? x['@_href'] ?? '') : (x ?? ''));
const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);

function imageOf(it) {
  for (const m of [...arr(it['media:content']), ...arr(it['media:thumbnail']), ...arr(it['media:group']?.['media:content'])]) {
    const u = m?.['@_url'];
    if (u && (!m['@_medium'] || m['@_medium'] === 'image') && !/\.(mp4|m3u8|mp3)(\?|$)/i.test(u)) return u;
  }
  for (const e of arr(it.enclosure)) if (e?.['@_url'] && /^image\//.test(e['@_type'] || 'image/')) return e['@_url'];
  const html = `${val(it['content:encoded'])} ${val(it.description)} ${val(it.content)} ${val(it.summary)}`;
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? decode(m[1]) : null;
}

function linkOf(it) {
  if (typeof it.link === 'string') return it.link.trim();
  for (const l of arr(it.link)) {
    if (typeof l === 'string') return l.trim();
    if (l?.['@_href'] && (!l['@_rel'] || l['@_rel'] === 'alternate')) return l['@_href'];
  }
  return val(it.guid);
}

export function parseFeed(xml, feed) {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text', cdataPropName: false, processEntities: false });
  const doc = parser.parse(xml);
  const items = arr(doc?.rss?.channel?.item ?? doc?.feed?.entry ?? doc?.['rdf:RDF']?.item);
  return items.slice(0, PER_FEED).map((it) => {
    const title = toText(val(it.title));
    const body = toText(val(it['content:encoded']) || val(it.description) || val(it.content) || val(it.summary));
    const date = new Date(val(it.pubDate) || val(it.published) || val(it.updated) || val(it['dc:date']) || Date.now());
    const link = linkOf(it);
    return {
      id: hash(link || title),
      title,
      summary: body.length > 700 ? `${body.slice(0, 700).replace(/\s+\S*$/, '')}…` : body,
      link,
      image: imageOf(it),
      source: feed.source,
      section: feed.section,
      lang: feed.lang || 'es',
      date: Number.isNaN(+date) ? new Date().toISOString() : date.toISOString(),
    };
  });
}

async function fetchUrl(url, feed) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'MiVidaNews/1.0 (+lector de RSS personal)', Accept: 'application/rss+xml, application/xml, text/xml, */*' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseFeed(await res.text(), feed);
  } finally {
    clearTimeout(t);
  }
}

/** Prueba las direcciones del periódico en orden hasta que una da noticias. */
async function fetchFeed(feed) {
  let last = new Error('sin direcciones');
  for (const url of [].concat(feed.url)) {
    try {
      const items = await fetchUrl(url, feed);
      if (items.length) return items;
      last = new Error(`0 noticias en ${url}`);
    } catch (e) {
      last = new Error(`${e.message} en ${url}`);
    }
  }
  throw last;
}

export async function collect() {
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));
  const report = [];
  let items = [];
  results.forEach((r, i) => {
    const f = FEEDS[i];
    if (r.status === 'fulfilled') {
      items.push(...r.value);
      report.push(`✓ ${f.source.padEnd(18)} ${r.value.length} noticias`);
    } else report.push(`✗ ${f.source.padEnd(18)} ${r.reason?.message || r.reason}`);
  });
  const minDate = Date.now() - MAX_AGE_DAYS * 86400000;
  const seen = new Set();
  items = items
    .filter((it) => it.title && it.link && +new Date(it.date) >= minDate)
    .filter((it) => {
      const k = it.title.toLowerCase().slice(0, 60);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  return { items, report };
}

// ---------- Destacadas: lo que cuentan varios periódicos a la vez ----------

const STOP = new Set('para como pero sobre desde entre hasta tras ante contra según durante mediante este esta estos estas aquel ellos ellas tiene tienen será sido están estar hacer hace años cuando donde porque también todos todas otro otra otros otras más menos muy sin con del las los una unos unas que por the and with from that this have after will into over more than about'.split(' '));
const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const keywords = (t) => new Set(norm(t).split(/[^a-z0-9ñ]+/).filter((w) => w.length > 4 && !STOP.has(w)));

/** Puntúa cada noticia según cuántos periódicos distintos cuentan lo mismo. */
export function featured(items, max = 6) {
  const pool = items.filter((it) => ['actualidad', 'economia', 'inversion'].includes(it.section) && Date.now() - new Date(it.date) < 36 * 3600000);
  const kw = pool.map((it) => keywords(it.title));
  const scored = pool.map((it, i) => {
    const sources = new Set([it.source]);
    pool.forEach((o, j) => {
      if (j === i || o.source === it.source) return;
      let shared = 0;
      for (const w of kw[i]) if (kw[j].has(w)) shared++;
      if (shared >= 2) sources.add(o.source);
    });
    return { it, score: sources.size + (it.image ? 0.5 : 0) };
  });
  scored.sort((a, b) => b.score - a.score || b.it.date.localeCompare(a.it.date));
  const out = [];
  for (const { it, score } of scored) {
    if (out.length >= max || score < 1.5) break;
    // evitar dos destacadas sobre el mismo tema
    const k = keywords(it.title);
    if (out.some((o) => [...keywords(o.title)].filter((w) => k.has(w)).length >= 2)) continue;
    out.push(it);
  }
  return out.map((it) => it.id);
}

// ---------- Mercados (datos con retraso, solo informativos) ----------

const MARKETS = [
  { name: 'IBEX 35', yahoo: '^IBEX', decimals: 0 },
  { name: 'S&P 500', yahoo: '^GSPC', decimals: 0 },
  { name: 'Nasdaq', yahoo: '^IXIC', decimals: 0 },
  { name: 'Euro/Dólar', yahoo: 'EURUSD=X', ecb: true, decimals: 4 },
  { name: 'Oro', yahoo: 'GC=F', decimals: 0, unit: '$' },
];

async function getText(url, timeout = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MiVidaNews/1.0)', Accept: '*/*' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

/** Último precio y variación diaria (datos públicos de los gráficos de Yahoo Finance). */
async function yahoo(symbol) {
  const j = JSON.parse(await getText(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5d&interval=1d`));
  const r = j.chart?.result?.[0];
  const closes = (r?.indicators?.quote?.[0]?.close ?? []).filter((x) => typeof x === 'number');
  const price = r?.meta?.regularMarketPrice ?? closes[closes.length - 1];
  const prev = closes.length >= 2 ? closes[closes.length - 2] : r?.meta?.chartPreviousClose;
  if (!(price > 0 && prev > 0)) throw new Error('sin datos');
  return { value: price, change: ((price - prev) / prev) * 100 };
}

/** Cambio oficial euro/dólar del Banco Central Europeo (últimos dos días hábiles). */
async function ecbUsd() {
  const csv = await getText('https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?lastNObservations=2&format=csvdata');
  const lines = csv.trim().split('\n');
  const head = lines[0].split(',');
  const iv = head.indexOf('OBS_VALUE');
  const vals = lines.slice(1).map((l) => +l.split(',')[iv]).filter((x) => x > 0);
  if (vals.length < 2) throw new Error('sin datos');
  return { value: vals[1], change: ((vals[1] - vals[0]) / vals[0]) * 100 };
}

export async function markets() {
  const out = [];
  const report = [];
  for (const m of MARKETS) {
    const tries = [['Yahoo', () => yahoo(m.yahoo)]];
    if (m.ecb) tries.push(['BCE', ecbUsd]);
    let ok = false;
    for (const [src, fn] of tries) {
      try {
        const q = await fn();
        out.push({ name: m.name, value: q.value, change: q.change, decimals: m.decimals, unit: m.unit || '' });
        report.push(`✓ ${m.name.padEnd(18)} ${q.value} (${q.change.toFixed(2)} %) [${src}]`);
        ok = true;
        break;
      } catch (e) {
        report.push(`· ${m.name.padEnd(18)} ${src}: ${e.message}`);
      }
    }
    if (!ok) report.push(`✗ ${m.name}`);
  }
  try {
    const j = JSON.parse(await getText('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur&include_24hr_change=true'));
    out.push({ name: 'Bitcoin', value: j.bitcoin.eur, change: j.bitcoin.eur_24h_change, decimals: 0, unit: '€' });
    report.push(`✓ Bitcoin            ${j.bitcoin.eur} €`);
  } catch (e) {
    report.push(`✗ Bitcoin            ${e.message}`);
  }
  return { markets: out, report };
}

// ---------- Wikipedia: artículo del día y hoy en la historia ----------

export async function wikipedia(now = new Date()) {
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const [y, m, dd] = d.split('-');
  const report = [];
  const out = { article: null, onThisDay: [] };
  for (const url of [`https://api.wikimedia.org/feed/v1/wikipedia/es/featured/${y}/${m}/${dd}`, `https://es.wikipedia.org/api/rest_v1/feed/featured/${y}/${m}/${dd}`]) {
    try {
      const j = JSON.parse(await getText(url));
      const a = j.tfa;
      if (a) out.article = { title: a.titles?.normalized ?? a.title, extract: a.extract, link: a.content_urls?.mobile?.page ?? a.content_urls?.desktop?.page, image: a.thumbnail?.source ?? null };
      const otd = j.onthisday ?? [];
      if (otd.length) out.onThisDay = otd.slice(0, 6).map((e) => ({ year: e.year, text: e.text, link: e.pages?.[0]?.content_urls?.mobile?.page ?? null }));
      report.push(`✓ Wikipedia (destacado: ${out.article ? 'sí' : 'no'}, efemérides: ${out.onThisDay.length})`);
      break;
    } catch (e) {
      report.push(`· Wikipedia ${url.split('/')[2]}: ${e.message}`);
    }
  }
  if (!out.onThisDay.length) {
    try {
      const j = JSON.parse(await getText(`https://api.wikimedia.org/feed/v1/wikipedia/es/onthisday/selected/${m}/${dd}`));
      out.onThisDay = (j.selected ?? []).slice(0, 6).map((e) => ({ year: e.year, text: e.text, link: e.pages?.[0]?.content_urls?.mobile?.page ?? null }));
      report.push(`✓ Wikipedia efemérides: ${out.onThisDay.length}`);
    } catch (e) {
      report.push(`✗ Wikipedia efemérides: ${e.message}`);
    }
  }
  return { wiki: out, report };
}

// Ejecución directa: node scripts/news.mjs dist/news.json
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const out = process.argv[2] || 'news.json';
  const { items, report } = await collect();
  console.log(report.join('\n'));
  console.log(`Total: ${items.length} noticias`);
  const [{ markets: mk, report: r2 }, { wiki, report: r3 }] = await Promise.all([markets(), wikipedia()]);
  console.log([...r2, ...r3].join('\n'));
  const feat = featured(items);
  console.log(`Destacadas: ${feat.length}`);
  writeFileSync(out, JSON.stringify({ updated: new Date().toISOString(), sections: SECTIONS, featured: feat, markets: mk, wiki, items }));
}

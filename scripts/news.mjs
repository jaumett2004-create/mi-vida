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
  { source: 'Aviación Digital', section: 'aviacion', url: ['https://aviaciondigital.com/feed/', 'https://www.aviaciondigital.com/feed/', 'https://aviaciondigital.com/rss'] },
  { source: 'Fly News', section: 'aviacion', url: ['https://www.fly-news.es/feed/', 'https://fly-news.es/feed/'] },
  { source: 'Preferente', section: 'aviacion', url: ['https://www.preferente.com/feed/', 'https://www.preferente.com/rss/'] },
  { source: 'Simple Flying', section: 'aviacion', url: 'https://simpleflying.com/feed/', lang: 'en' },
  { source: 'AeroTime', section: 'aviacion', url: 'https://www.aerotime.aero/feed', lang: 'en' },
  { source: 'Expansión', section: 'economia', url: 'https://e00-expansion.uecdn.es/rss/portada.xml' },
  { source: 'Cinco Días', section: 'economia', url: ['https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/portada'] },
  { source: 'El Economista', section: 'economia', url: ['https://www.eleconomista.es/rss/rss-economia.php', 'https://www.eleconomista.es/rss/rss-mercados.php'] },
  { source: 'Marca', section: 'deportes', url: 'https://e00-marca.uecdn.es/rss/portada.xml' },
  { source: 'AS', section: 'deportes', url: ['https://feeds.as.com/mrss-s/pages/as/site/as.com/portada', 'https://as.com/rss/diarioas/portada.xml', 'https://as.com/rss/tags/ultimas_noticias.xml'] },
  { source: 'Xataka', section: 'tecnologia', url: 'https://www.xataka.com/feedburner.xml' },
  { source: 'Genbeta', section: 'tecnologia', url: 'https://www.genbeta.com/feedburner.xml' },
  { source: 'El País Ciencia', section: 'ciencia', url: ['https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada'] },
  { source: 'Xataka Ciencia', section: 'ciencia', url: ['https://www.xatakaciencia.com/feedburner.xml'] },
  { source: 'SINC', section: 'ciencia', url: ['https://www.agenciasinc.es/rss', 'https://www.agenciasinc.es/var/ezwebin_site/storage/rss/rss_portada.xml'] },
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

// Ejecución directa: node scripts/news.mjs dist/news.json
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const out = process.argv[2] || 'news.json';
  const { items, report } = await collect();
  console.log(report.join('\n'));
  console.log(`Total: ${items.length} noticias`);
  writeFileSync(out, JSON.stringify({ updated: new Date().toISOString(), sections: SECTIONS, items }));
}

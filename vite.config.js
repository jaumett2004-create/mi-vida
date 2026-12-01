import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';

// Archivos de /public que también se guardan para usar la app sin conexión
const PUBLIC_FILES = [
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-64.png',
];

/**
 * Genera sw.js (el "service worker") al compilar, con la lista exacta de archivos
 * de esta versión. Así la app se abre sin internet y se actualiza sola.
 */
function serviceWorker() {
  return {
    name: 'mi-vida-sw',
    apply: 'build',
    enforce: 'post', // después de que Vite cree index.html, para que también cuente
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const assets = ['./', ...PUBLIC_FILES, ...files];
      // la versión depende del contenido de todos los archivos (no solo de sus nombres)
      const h = createHash('sha1');
      for (const f of [...files].sort()) {
        const item = bundle[f];
        h.update(f);
        h.update(item.type === 'chunk' ? item.code : typeof item.source === 'string' ? item.source : Buffer.from(item.source));
      }
      const version = h.digest('hex').slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: swSource(version, assets) });
    },
  };
}

function swSource(version, assets) {
  return `// Generado al compilar. Versión ${version}
const CACHE = 'mi-vida-${version}';
const ASSETS = ${JSON.stringify(assets, null, 2)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mi-vida-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // La página: primero internet (para recibir actualizaciones); sin conexión, la guardada
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./', copy));
          return res;
        })
        .catch(() => caches.match('./', { ignoreSearch: true, ignoreVary: true }).then((r) => r || caches.match('index.html'))),
    );
    return;
  }
  // METAR: siempre de internet (la app guarda su propia copia por si no hay conexión)
  if (new URL(req.url).pathname.endsWith('/metar.json')) return;
  // Noticias: primero internet (para tenerlas frescas); sin conexión, las últimas guardadas
  if (new URL(req.url).pathname.endsWith('/news.json')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(CACHE + '-news').then((c) => c.put('news.json', copy));
          return res;
        })
        .catch(() => caches.open(CACHE + '-news').then((c) => c.match('news.json'))),
    );
    return;
  }
  // El resto (código, iconos, tipografías): primero lo guardado
  e.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req)));
});
`;
}

// base './' hace que la app funcione en cualquier carpeta de GitHub Pages
export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: { chunkSizeWarningLimit: 1200 },
});

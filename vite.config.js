import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Archivos de /public que también se guardan para usar la app sin conexión
const PUBLIC_FILES = [
  'manifest.webmanifest',
  'privacidad.html',
  'terminos.html',
  'icons/konsta-icon-192.png',
  'icons/konsta-icon-512.png',
  'icons/konsta-maskable-512.png',
  'icons/konsta-apple-touch-icon.png',
  'icons/konsta-favicon-64.png',
];

// La página privada «Fundadores» no se guarda en los móviles de la gente
const PRIVATE = /^(assets\/)?fundadores[.-]/;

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
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && !PRIVATE.test(f));
      const assets = ['./', ...PUBLIC_FILES, ...files];
      // la versión depende del contenido de todos los archivos (no solo de sus nombres)
      const h = createHash('sha1');
      for (const f of [...files].sort()) {
        const item = bundle[f];
        h.update(f);
        h.update(item.type === 'chunk' ? item.code : typeof item.source === 'string' ? item.source : Buffer.from(item.source));
      }
      // los archivos de /public (icono, manifiesto…) también: si cambian, los móviles se enteran
      for (const f of PUBLIC_FILES) {
        try {
          h.update(f);
          h.update(readFileSync(new URL(`./public/${f}`, import.meta.url)));
        } catch {
          /* si falta alguno, se sigue */
        }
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
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ASSETS.map(async (a) => {
    const r = await fetch(a, { cache: 'no-cache' });
    if (!r.ok) throw new Error(a);
    // Cloudflare lleva «privacidad.html» a «/privacidad»: una respuesta redirigida no se puede enseñar sin conexión, así que se guarda limpia
    await c.put(a, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r);
  }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mi-vida-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Notificaciones (briefing de la mañana, racha en peligro…)
self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(self.registration.showNotification(d.title || 'Konsta', { body: d.body || '', icon: 'icons/konsta-icon-192.png', badge: 'icons/konsta-icon-192.png', tag: d.tag || 'mi-vida', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => (ws.length ? ws[0].focus() : self.clients.openWindow(e.notification.data?.url || './'))),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // La página: primero internet (para recibir actualizaciones); sin conexión, la guardada
  if (req.mode === 'navigate') {
    // solo la app se guarda como «la página»; las otras (privacidad, apúntate) se guardan aparte,
    // si no, abrir una de ellas sustituiría la copia sin conexión de la app
    const path = new URL(req.url).pathname;
    const isApp = path.endsWith('/') || path.endsWith('/index.html');
    e.respondWith(
      // «no-cache»: pregunta siempre si hay versión nueva (GitHub deja reutilizar la vieja 10 minutos)
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(CACHE).then((c) => c.put(isApp ? './' : req, copy));
          return res;
        })
        .catch(() => (isApp ? caches.match('./', { ignoreSearch: true, ignoreVary: true }).then((r) => r || caches.match('index.html')) : caches.match(req, { ignoreSearch: true }))),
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
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { input: { index: 'index.html', fundadores: 'fundadores.html' } } },
});

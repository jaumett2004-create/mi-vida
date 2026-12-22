// Tipografías incluidas en la app (funcionan sin internet)
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-800.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import { App } from './ui/app.js';
import { watchErrors } from './ui/errors.js';
import { initV2 } from './ui/v2.js';
import { initHalo } from './ui/halo/halo.js';

watchErrors();

// Dejamos que aparezca la pantalla de carga antes de arrancar
requestAnimationFrame(() =>
  setTimeout(() => {
    const app = new App();
    window.miVida = { app }; // útil para pruebas
    initV2(app); // lee también el enlace ?diseno=…
    initHalo(app).catch((e) => console.warn('Halo', e));
    document.getElementById('loader').classList.add('hidden');
  }, 30),
);

// Al tocar una casilla de números, su contenido queda seleccionado: escribes y lo sustituyes.
document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (t.tagName !== 'INPUT' || !(t.type === 'number' || /^(numeric|decimal)$/.test(t.inputMode))) return;
  // en el iPhone hay que esperar a que el teclado termine de abrirse
  setTimeout(() => {
    try {
      if (document.activeElement === t) t.select();
    } catch {}
  }, 30);
});

// Red de seguridad: si algún campo tiene letra de menos de 16 px, el iPhone hace zoom al tocarlo
// y la pantalla se queda ampliada. Antes de que pase, se sube a 16 px.
document.addEventListener(
  'focusin',
  (e) => {
    const el = e.target;
    if (!el?.matches?.('input, select, textarea')) return;
    if (parseFloat(getComputedStyle(el).fontSize) < 16) el.style.fontSize = '16px';
  },
  true,
);

// App instalable: guarda la app en el dispositivo para abrirla sin conexión.
// Además busca versiones nuevas cada vez que vuelves a la app: en el iPhone, una app instalada
// que se quedó abierta no se recarga sola y seguiría mostrando la versión antigua.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const hadController = !!navigator.serviceWorker.controller;
  let updateReady = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || updateReady) return;
    updateReady = true;
    import('./ui/dom.js').then(({ toast }) =>
      toast('✨ Hay una versión nueva de Datum.', { kind: 'ok', duration: 15000, action: { label: 'Actualizar', onClick: () => location.reload() } }),
    );
  });
  window.addEventListener('load', () =>
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        const check = () => reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') return;
          // si había una versión nueva esperando, se aplica al volver a abrir la app
          if (updateReady) location.reload();
          else check();
        });
        setInterval(check, 30 * 60 * 1000);
      })
      .catch(() => {}),
  );
}

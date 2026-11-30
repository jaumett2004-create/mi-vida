// Tipografías incluidas en la app (funcionan sin internet)
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import { Stage } from './scene/stage.js';
import { App } from './ui/app.js';

// Dejamos que aparezca el texto de carga antes de generar las texturas
requestAnimationFrame(() =>
  setTimeout(() => {
    const params = new URLSearchParams(location.search);
    const quality = params.get('calidad') === 'alta' ? 'high' : 'auto';
    const stage = new Stage(document.getElementById('scene'), { quality });
    const app = new App(stage);
    window.miVida = { stage, app }; // útil para pruebas
    document.getElementById('loader').classList.add('hidden');
  }, 30),
);

// App instalable: guarda la app en el dispositivo para abrirla sin conexión
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

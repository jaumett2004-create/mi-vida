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

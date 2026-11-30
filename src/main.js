import { Stage } from './scene/stage.js';

// Dejamos que aparezca el texto de carga antes de generar las texturas
requestAnimationFrame(() =>
  setTimeout(() => {
    const stage = new Stage(document.getElementById('scene'));
    window.miVida = { stage }; // útil para pruebas
    document.getElementById('loader').classList.add('hidden');
  }, 30),
);

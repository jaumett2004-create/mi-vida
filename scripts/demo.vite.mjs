// Copia de la app para la demo de la web (usadatum.pages.dev/demo/), dentro del móvil de /nueva.
// Mismo código que la app, pero sin nube: no pide cuenta, no sincroniza y no envía nada.
// Lo que toque el visitante se queda solo en su navegador. La app de verdad no cambia.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const config = fileURLToPath(new URL('../src/config.js', import.meta.url));
export default defineConfig({
  base: './',
  root: fileURLToPath(new URL('..', import.meta.url)),
  publicDir: false,
  plugins: [{
    name: 'demo-sin-nube',
    enforce: 'pre',
    load(id) {
      if (id === config) return "export const CLOUD = { url: '', key: '' };\nexport const HOME = 'https://konsta-app.pages.dev/';\nexport const MOVED = false;\nexport const isOldHome = () => false;\n";
    },
  }],
  build: { outDir: 'dist-demo', emptyOutDir: true, chunkSizeWarningLimit: 1200, rollupOptions: { input: { index: 'index.html' } } },
});

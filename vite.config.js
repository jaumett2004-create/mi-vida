import { defineConfig } from 'vite';

// base './' hace que la app funcione en cualquier carpeta de GitHub Pages
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1200 },
});

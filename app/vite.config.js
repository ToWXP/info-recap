import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' -> build-ul funcționează și dintr-un subfolder (căile spre PDF-uri sunt relative).
export default defineConfig({
  base: './',
  plugins: [react()],
  // items.json (~800 kB) e inclus în bundle intenționat; aplicația rulează local.
  // build-ul ajunge în docs/, de unde îl publică GitHub Pages (ramura main, folderul /docs).
  build: { outDir: '../docs', emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});

import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    outDir: 'assets',
    emptyOutDir: false,
    lib: { entry: 'src/show.ts', name: 'CDMShow', formats: ['iife'], fileName: () => 'show.js' }
  }
});

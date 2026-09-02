import { defineConfig } from 'vite';

export default defineConfig({
  base: '/foods-map/',
  optimizeDeps: { exclude: ['maplibre-gl'] },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});

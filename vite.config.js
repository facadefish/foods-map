import { defineConfig } from 'vite';

export default defineConfig({
  base: '/foods-map/',
  optimizeDeps: { exclude: ['maplibre-gl'] },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'maplibre', test: /node_modules[\\/]maplibre-gl[\\/]/, priority: 10 },
            { name: 'three', test: /node_modules[\\/]three[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' membuat hasil build bisa disajikan dari sub-path mana pun,
// termasuk GitHub Pages (https://<user>.github.io/Mechanical-Lab/).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          chart: ['chart.js/auto'],
          katex: ['katex'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});

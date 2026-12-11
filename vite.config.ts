import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/recharts')) return 'recharts';
          if (id.includes('node_modules/d3-') || id.includes('node_modules/victory-')) return 'charts-d3';
          if (id.includes('node_modules/framer-motion')) return 'motion';
        },
      },
    },
  },
});

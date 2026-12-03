import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Configuration Vite.
 * En développement, les appels /api sont redirigés vers l'API locale
 * (port 3000). En production, l'interface compilée (dist/) est servie
 * directement par l'API.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Bibliothèques volumineuses isolées pour un meilleur cache navigateur.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          graphiques: ['recharts'],
          excel: ['exceljs', 'file-saver'],
        },
      },
    },
  },
});

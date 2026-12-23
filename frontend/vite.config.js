import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, /api calls go to the backend on port 8000 (run it with uvicorn or docker compose).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: process.env.VITE_API_PROXY || 'http://localhost:8000', changeOrigin: true } },
  },
  build: { outDir: 'dist', sourcemap: false },
});

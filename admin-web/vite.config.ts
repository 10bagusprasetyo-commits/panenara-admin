import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    proxy: {
      // Backend NestJS memakai app.setGlobalPrefix('api'), jadi path /api TIDAK di-rewrite.
      // Contoh:
      //   /api/auth/login              -> http://localhost:3000/api/auth/login
      //   /api/petani-verifikasi       -> http://localhost:3000/api/petani-verifikasi
      //   /api/api/users               -> http://localhost:3000/api/api/users
      //   /api/api/health/db           -> http://localhost:3000/api/api/health/db
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});

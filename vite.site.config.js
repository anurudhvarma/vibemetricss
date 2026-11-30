// Public launch site: a static website (no server, no database, no logins).
// Dev:   npm run site        → http://localhost:5174
// Build: npm run site:build  → site/dist  (upload this folder to any static host)
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'site',
  base: './',
  plugins: [react()],
  server: { port: 5174 },
  build: { outDir: 'dist', emptyOutDir: true },
});

import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// HTTPS local (WebXR solo funciona en contextos seguros) y rutas relativas
// para poder publicar en cualquier subcarpeta (GitHub Pages, Cloudflare Pages, Vercel).
export default defineConfig({
  base: './',
  plugins: [basicSsl()],
  build: { chunkSizeWarningLimit: 2500 }, // A-Frame incluye three.js
});

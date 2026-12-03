import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// HTTPS local: WebXR solo funciona en contextos seguros
export default defineConfig({
  plugins: [basicSsl()],
});

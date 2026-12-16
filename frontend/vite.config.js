import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ['VITE_', 'CLOUDFLARE_TURNSTILE_SITE_KEY'],
  plugins: [
    react(),
    tailwindcss()
  ],
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 4173,
    allowedHosts: true
  }
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: '127.0.0.1' },
  // O arquivo do Three.js passa do limite padrão de 500 kB, mas só é baixado depois da página.
  build: { chunkSizeWarningLimit: 700 },
});

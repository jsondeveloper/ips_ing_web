import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // En desarrollo, /api se reenvía a la API (por defecto, la de Docker Compose).
      proxy: { '/api': env.VITE_API_PROXY || 'http://127.0.0.1:8080' },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      restoreMocks: true,
      css: false,
    },
  };
});

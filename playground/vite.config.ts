import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { i18nLocalesPlugin } from '../i18n-locales';

export default defineConfig({
  plugins: [i18nLocalesPlugin(), react()],
  server: {
    port: 5173,
  },
});

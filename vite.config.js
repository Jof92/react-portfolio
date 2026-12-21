import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
    input: ['index.html', 'admin.html', 'privacidade.html', 'historico/index.html', 'curriculo.html'],
    },
  },
})

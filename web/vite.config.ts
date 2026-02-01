import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// C.U.T.E Web Application - Mustafa Kemal Çıngıl
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})

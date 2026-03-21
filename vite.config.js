import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/mempool-api': {
        target: 'https://mempool.space',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/mempool-api/, '/api')
      },
      '/coingecko-api': {
        target: 'https://api.coingecko.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/coingecko-api/, '/api/v3')
      }
    }
  }
})

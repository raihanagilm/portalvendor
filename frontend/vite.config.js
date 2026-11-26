import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const backendPort = process.env.APP_PORT || '9000'
const frontendPort = Number(process.env.VITE_PORT || 5175)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: frontendPort,
    strictPort: false,
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${backendPort}`,
        changeOrigin: true,
      },
    },
  },
})

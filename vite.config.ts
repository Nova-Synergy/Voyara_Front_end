import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      port: 5173,
      // In development every /api request is forwarded to the .NET backend (no CORS setup needed)
      proxy: { '/api': { target: env.BACKEND_URL || 'http://localhost:5010', changeOrigin: true, secure: false } },
    },
  }
})

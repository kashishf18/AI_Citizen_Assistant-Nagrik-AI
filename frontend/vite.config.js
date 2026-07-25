import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],

  server: {
    port: 5173,
    // Proxy API calls to the backend in dev so CORS is not an issue
    // when running without Docker.
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:8000',
        changeOrigin: true,
        // Do NOT rewrite the path — the backend already serves /api/*
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: true,     // Helpful for Phase 7 error tracking (e.g. Sentry)
    rollupOptions: {
      output: {
        // Split vendor libraries into a separate chunk for better caching
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
  },
})

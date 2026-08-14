import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    watch: {
      // public/assets is served as static files (no HMR needed) and gets
      // actively written to by the user's file sync client, which crashes
      // Vite's native fs watcher with EBUSY. Don't watch it at all.
      ignored: ['**/public/assets/**'],
    },
  },
})

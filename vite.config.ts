import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static-deploy friendly config (relative asset paths)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
})

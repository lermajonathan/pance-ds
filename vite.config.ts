import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vitejs.dev/config/
export default defineConfig({
  // Set BASE_PATH=/pance-design-system/ when deploying to GitHub Pages under a project path.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // The page template recipes import the library by its package name (src/site/templates).
      '@pance/react': path.resolve(__dirname, './src/site/pance-react.ts'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
  },
})

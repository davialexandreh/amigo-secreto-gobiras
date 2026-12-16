import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/amigo-secreto-gobiras/',
  build: { chunkSizeWarningLimit: 700 },
})

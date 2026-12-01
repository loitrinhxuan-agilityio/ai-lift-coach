import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Lets the dev server answer through an ngrok tunnel, for testing from outside.
    allowedHosts: ['.ngrok-free.dev'],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: 'src/test/setup.ts',
    // The colour contrast tests read the real stylesheet.
    css: { include: [/styles\.css/] },
  },
})

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  base: '/UiTMJConfession/',
  plugins: [react(), tailwind()],
  test: { environment: 'jsdom', setupFiles: ['./src/tests/setup.ts'], restoreMocks: true },
  build: { target: 'es2022', assetsInlineLimit: 2048 },
})

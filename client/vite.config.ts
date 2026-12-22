import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Prefijos que atiende el server; el resto son rutas de React. Vite conserva el Host del navegador, así que el
// backend debe arrancar con APP_PUBLIC_URL=http://localhost:5173 (lo hace `npm run dev` desde la raíz).
const serverPrefixes = ['/api', '/oauth2', '/login/oauth2', '/logout', '/actuator']
const apiTarget = process.env.API_TARGET ?? 'http://localhost:8080'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: Object.fromEntries(serverPrefixes.map((prefix) => [prefix, { target: apiTarget }])),
  },
  test: {
    // Bound concurrent jsdom/MUI cold starts; preserve every case, deadline and coverage rule.
    maxWorkers: 4,
    testTimeout: 10000,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.test.{ts,tsx}', 'src/main.tsx'],
      reporter: ['text-summary', 'html'],
      reportsDirectory: 'coverage',
      thresholds: {
        'src/features/reference/{api,useReferenceItems}.ts': { lines: 80, branches: 70 },
      },
    },
  },
})

import { defineConfig } from '@playwright/test';

if (!process.env.E2E_ORIGIN) throw new Error('Usar `npm run e2e` desde la raíz: levanta y limpia el stack aislado.');

export default defineConfig({
  testDir: './tests',
  forbidOnly: true,
  retries: 0,
  // Los casos usan identidades propias y corren en paralelo; los que reinician servicios van después, de a uno.
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_ORIGIN,
    browserName: 'chromium',
    // Solo para entornos con un Chromium ya provisto (contenedores de agentes); si falta, usa el de Playwright.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', grepInvert: /@restart/, use: { viewport: { width: 1280, height: 800 } } },
    {
      name: 'mobile',
      grepInvert: /@restart/,
      testIgnore: /swagger\.spec\.ts$/,
      use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'restart',
      grep: /@restart/,
      workers: 1,
      fullyParallel: false,
      dependencies: ['desktop', 'mobile'],
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
});

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.VERBOSE === '1' || process.env.DEBUG_E2E === '1'
    ? [['./reporters/VerboseReporter.ts']]
    : [['html', { open: 'never' }], ['list']],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'api',
      testMatch: 'tests/api/**/*.spec.ts',
    },
    {
      name: 'e2e-chromium',
      testMatch: 'tests/e2e/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        headless: process.env.DEBUG_E2E !== '1',
        launchOptions: {
          slowMo: process.env.DEBUG_E2E === '1' ? 800 : 0,
        },
      },
    },
  ],
});

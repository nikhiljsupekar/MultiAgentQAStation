import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Runs after all reporters (incl. monocart-reporter) have received onEnd(), so run-scoped
  // fixture cleanup (see tests/global-teardown.ts, TC-SCRUM-10-012) can't race their attachment
  // processing.
  globalTeardown: './tests/global-teardown.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['list'],
    ['allure-playwright', { outputFolder: 'allure-results', suiteTitle: false }],
    // Second reporter, run side by side with Allure for comparison - a
    // single, self-contained HTML file with a more modern chart/tree UI.
    // Unlike Allure it has no built-in multi-run trend history.
    ['monocart-reporter', { outputFile: 'reports/monocart/index.html' }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://www.automationexercise.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'smoke',
      testDir: './tests/smoke',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'regression',
      testDir: './tests/regression',
      use: { ...devices['Desktop Chrome'] },
      // Running the full project set (`npx playwright test`, no --project
      // flag) runs smoke first and skips regression entirely if smoke
      // fails - the practical "smoke gates regression" behavior, native to
      // Playwright, with no custom orchestration required.
      dependencies: ['smoke'],
    },
  ],
});

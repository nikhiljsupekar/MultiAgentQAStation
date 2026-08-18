import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

// Compiles tests/bdd/features/*.feature + tests/bdd/steps/*.ts into runnable
// Playwright tests. testDir below points at that generated output.
const bddTestDir = defineBddConfig({
  features: 'tests/bdd/features/**/*.feature',
  steps: 'tests/bdd/steps/**/*.ts',
});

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
    // Demo-only slowdown so actions are visible in headed mode; unset by default.
    launchOptions: process.env.DEMO_SLOWMO
      ? { slowMo: Number(process.env.DEMO_SLOWMO) }
      : {},
  },
  projects: [
    {
      name: 'smoke',
      testDir: './tests/smoke',
      use: { ...devices['Desktop Chrome'], trace: 'on', screenshot: 'on' },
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
    {
      // BDD pilot (Gherkin via playwright-bdd) - covers the same SCRUM-1
      // login scenarios as tests/regression/SCRUM-1, written as feature
      // files instead of plain specs. See tests/bdd/features/login.feature.
      name: 'bdd',
      testDir: bddTestDir,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});

//npx playwright test tests/smoke --headed --workers=1
//npx playwright test tests/regression/SCRUM-1/TC-SCRUM-1-001.spec.ts tests/regression/SCRUM-1/TC-SCRUM-1-002.spec.ts tests/regression/SCRUM-1/TC-SCRUM-1-004.spec.ts tests/regression/SCRUM-1/TC-SCRUM-1-005.spec.ts tests/regression/SCRUM-1/TC-SCRUM-1-006.spec.ts --headed --workers=1 --no-deps
//npm run test:bdd -- --headed --workers=1

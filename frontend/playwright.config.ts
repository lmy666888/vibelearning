import { defineConfig, devices } from '@playwright/test';

const ci = Boolean((globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.CI);

export default defineConfig({
  testDir: './e2e', testIgnore: ['**/local/**', '**/hosted/**','**/static/**'], fullyParallel: true, workers: 2, retries: 0,
  // Hosted runners take 3-5x longer than a laptop; the longest journeys already reach 21 s there.
  timeout: ci ? 60000 : 20000, expect: { timeout: 5000 }, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:5174', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },{name:'firefox',use:{...devices['Desktop Firefox']}},{name:'webkit',use:{...devices['Desktop Safari']}}],
  webServer: {
    command: 'npm run dev -- --port 5174', url: 'http://127.0.0.1:5174',
    reuseExistingServer: false, timeout: 30000,
  },
});

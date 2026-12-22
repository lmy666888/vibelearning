import {defineConfig,devices} from '@playwright/test';
// Driven by backend/tests/test_m65_browser.py, which owns the disposable PostgreSQL, mocked Google and the servers.
export default defineConfig({testDir:'./e2e',testMatch:'m65-review.spec.ts',workers:1,retries:0,timeout:120000,reporter:'list',outputDir:process.env.M65_BROWSER_OUTPUT??'/tmp/vibelearning-m65-browser',use:{baseURL:process.env.M65_BROWSER_BASE_URL,trace:'off',locale:'en-US',timezoneId:'Asia/Shanghai'},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});

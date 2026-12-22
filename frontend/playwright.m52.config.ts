import {defineConfig,devices} from '@playwright/test';
export default defineConfig({testDir:'./e2e',testMatch:'m52-account.spec.ts',workers:1,retries:0,timeout:60000,reporter:'list',outputDir:process.env.M52_BROWSER_OUTPUT??'/tmp/vibelearning-m52-browser',use:{baseURL:process.env.M52_BROWSER_BASE_URL,trace:'off'},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});

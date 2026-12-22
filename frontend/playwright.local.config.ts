import {defineConfig,devices} from '@playwright/test';
// Smoke test for a running local stack: `docker compose up --build`, then `npm run test:local`.
const base=(globalThis as unknown as {process:{env:Record<string,string|undefined>}}).process.env.LOCAL_STACK_URL??'http://localhost:8080';
export default defineConfig({testDir:'./e2e/local',workers:1,retries:0,timeout:90_000,reporter:'list',outputDir:'/tmp/vibelearning-local-stack',use:{baseURL:base,trace:'off',locale:'en-US'},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});

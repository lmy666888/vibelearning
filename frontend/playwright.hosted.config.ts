import {defineConfig,devices} from '@playwright/test';
// Acceptance run against the local rehearsal of the hosted site (deploy/render/rehearsal/rehearse.py starts it).
const base=(globalThis as unknown as {process:{env:Record<string,string|undefined>}}).process.env.HOSTED_URL??'';
if(!/^https:\/\/localhost:\d+$/.test(base))throw new Error('HOSTED_URL must be the local rehearsal address');
export default defineConfig({testDir:'./e2e/hosted',workers:1,retries:0,timeout:90_000,reporter:'list',outputDir:'/tmp/vibelearning-hosted-rehearsal',use:{baseURL:base,ignoreHTTPSErrors:true,trace:'off',locale:'en-US'},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});

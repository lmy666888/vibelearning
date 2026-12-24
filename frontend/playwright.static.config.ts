import {defineConfig,devices} from '@playwright/test';
// The static site: a local build served with Cloudflare Pages' rules, or (STATIC_SITE_URL) the deployed one.
const env=(globalThis as unknown as {process:{env:Record<string,string|undefined>}}).process.env,site=env.STATIC_SITE_URL;
if(site&&!/^https:\/\/[a-z0-9.-]+\/?$/.test(site))throw new Error('STATIC_SITE_URL must be an https address');
export default defineConfig({
 testDir:'./e2e/static',fullyParallel:true,workers:2,retries:site?1:0,timeout:90_000,expect:{timeout:10_000},reporter:'list',
 use:{baseURL:site??'http://127.0.0.1:4175',locale:'en-US',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium',use:{...devices['Desktop Chrome']}},{name:'firefox',use:{...devices['Desktop Firefox']}},{name:'webkit',use:{...devices['Desktop Safari']}}],
 ...(site?{}:{webServer:{command:'npm run preview:static',url:'http://127.0.0.1:4175',reuseExistingServer:false,timeout:15_000}}),
});

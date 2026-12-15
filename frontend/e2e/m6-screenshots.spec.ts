import {test,expect,type Page} from '@playwright/test';
const ready=async(page:Page)=>{await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.waitForTimeout(300);};
// Portfolio/report screenshots. Run: npx playwright test e2e/m6-screenshots.spec.ts --project=chromium
test.skip(!(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.M6_SCREENSHOTS,'set M6_SCREENSHOTS=1 to regenerate docs/screenshots/m6');
const out='../docs/screenshots/m6/';
test('M6.1 pages',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/?view=welcome');await ready(page);await page.screenshot({path:out+'m61-home-onboarding.png'});
 await page.goto('/catalog?domain=engineering');await ready(page);await page.screenshot({path:out+'m61-catalog.png',fullPage:false});
 await page.goto('/catalog/cs/data-structures');await ready(page);await page.screenshot({path:out+'m61-topic.png'});
 await page.goto('/experiment');await ready(page);await page.screenshot({path:out+'m61-experiment-hub.png'});
 await page.goto('/settings');await ready(page);await page.screenshot({path:out+'m61-settings.png'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/catalog?subject=chemistry');await ready(page);await page.screenshot({path:out+'m61-catalog-mobile.png'});
});

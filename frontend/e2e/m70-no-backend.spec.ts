import {expect,test} from '@playwright/test';
/** Mirrors deploy/nginx.static.conf: files only, every /api/* request is a JSON 404. */
test('without a backend the site offers local learning and no sign-in',async({page})=>{
 await page.route('**/api/**',r=>r.fulfill({status:404,json:{detail:{code:'no_backend'}}}));
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');const panel=page.locator('.account-panel');await panel.locator('summary').click();
 await expect(panel.getByRole('status')).toHaveText('This site has no accounts; learning is saved only in this browser');
 await expect(panel.getByRole('link',{name:/Google/})).toHaveCount(0);await expect(panel.locator('summary')).not.toContainText('⚠');
 for(const path of ['/catalog','/interactive/pl-stack-heap','/experiment/acid-base-titration','/review','/me']){await page.goto(path);await expect(page.getByRole('heading',{level:1}).first()).toBeVisible({timeout:15_000});}
 await expect(page.getByTestId('import-local')).toHaveCount(0);expect(errors).toEqual([]);
});

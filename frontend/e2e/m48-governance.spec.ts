import {test,expect} from '@playwright/test';
for(const lab of ['math','physics','cs'])test(`M48 ${lab} states who reviewed the content`,async({page})=>{
 await page.goto('/?demo=local&lab='+lab);await expect(page.getByTestId('publication-notice')).toContainText('reviewed by the site owner, not by outside experts');
 await expect(page.locator('nav.subject-navigation')).toBeVisible();
});

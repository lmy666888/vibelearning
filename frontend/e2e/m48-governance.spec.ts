import {test,expect} from '@playwright/test';
for(const lab of ['math','physics','cs'])test(`M48 ${lab} states who reviewed the content`,async({page})=>{
 await page.goto('/?demo=local&lab='+lab);await expect(page.getByTestId('publication-notice')).toContainText('no outside experts have');
 await expect(page.locator('.u-nav')).toBeVisible();
});

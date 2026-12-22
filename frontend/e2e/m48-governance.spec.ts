import {test,expect} from '@playwright/test';
for(const lab of ['math','physics','cs'])test(`M48 ${lab} clearly labels instructional review pending`,async({page})=>{
 await page.goto('/?demo=local&lab='+lab);await expect(page.getByTestId('publication-notice')).toContainText('human instructional review is pending');
 await expect(page.locator('nav.subject-navigation')).toBeVisible();
});

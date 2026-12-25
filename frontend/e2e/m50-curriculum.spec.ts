import {test,expect} from '@playwright/test';
test('M50 lesson URLs keep working without a curriculum tier, and planned topics never open a fake lesson',async({page})=>{
 await page.goto('/?demo=local&lab=cs&course=virtual-memory&tier=foundations&open=lab');await expect(page.getByTestId('system-workspace')).toBeVisible();await expect(page.getByRole('navigation',{name:'Curriculum tier'})).toHaveCount(0);
 await page.goto('/catalog/cs');await expect(page.getByRole('region',{name:'Operating systems',exact:true})).toContainText('How one computer runs many programs at once');
 await page.goto('/catalog/math');await page.getByRole('link',{name:'Stochastic processes'}).click();await expect(page.getByText('Nothing here yet.')).toBeVisible();await expect(page.locator('main .u-subjects a[href*="lab="]')).toHaveCount(0);
});

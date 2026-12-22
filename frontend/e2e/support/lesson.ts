import {expect,type Page} from '@playwright/test';
const lesson=(page:Page)=>page.locator('main.lp');
/** Try the choices in order until the feedback says correct; returns how many tries it took. */
export async function answerUntilRight(page:Page){
 const q=lesson(page).locator('fieldset.lp-question'),feedback=lesson(page).locator('.lp-feedback');await expect(q).toBeVisible({timeout:15_000});const n=await q.getByRole('button').count();
 for(let i=0;i<n;i++){await q.getByRole('button').nth(i).click();if(await feedback.getAttribute('data-result')==='correct')return i+1;}
 throw new Error('no correct choice');
}

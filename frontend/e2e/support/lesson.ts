import {expect,type Page} from '@playwright/test';
/** The question on screen, on a unit page or in the older lesson player. */
export const questionOn=(page:Page)=>page.locator('main.lp fieldset.lp-question, .u-main [role=radiogroup]').first();
/** Try the choices in order until the feedback says correct; returns how many tries it took. */
export async function answerUntilRight(page:Page){
 await expect(questionOn(page)).toBeVisible({timeout:15_000});
 return await page.locator('main.lp').count()?inLesson(page):inUnit(page);
}
async function inLesson(page:Page){
 const q=page.locator('main.lp fieldset.lp-question'),feedback=page.locator('main.lp .lp-feedback'),n=await q.getByRole('button').count();
 for(let i=0;i<n;i++){await q.getByRole('button').nth(i).click();if(await feedback.getAttribute('data-result')==='correct')return i+1;}
 throw new Error('no correct choice');
}
/** On a unit page the choice is checked with the main button. After two misses an easier picture comes first; its button leads back. */
async function inUnit(page:Page){
 const main=page.locator('.u-primary'),radios=page.locator('.u-main [role=radio]');let tries=0;
 for(let step=0;step<20;step++){
  if(!await radios.count()){await main.click();continue;}
  await radios.nth(tries%await radios.count()).click();await expect(main).toHaveText(/^(Check|检查)/);await main.click();tries++;
  await expect(main).not.toHaveText(/^(Check|检查)/);if(!/^(Try again|再试一次)/.test(await main.innerText()))return tries;
  await main.click();
 }
 throw new Error('no correct choice');
}

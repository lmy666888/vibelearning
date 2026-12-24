import type {Page} from '@playwright/test';
/** Moves between the original labs the way a learner does now: catalog → subject → free lab. Never reloads the page. */
export async function switchLab(page:Page,subject:'physics'|'cs'|'math'|'ml'){
 const catalog=page.locator('.u-nav a[href="/catalog"]');
 if(!await catalog.isVisible())await page.locator('.demo-home').click(); // a phone hides the tabs inside a lab
 await catalog.click();await page.locator(`a[href="/catalog/${subject}"]`).first().click();await page.locator(`a[href="/?demo=local&lab=${subject}&open=lab"]`).click();await page.locator('.workspace-bar').waitFor(); // the next page has taken over
}
/** Sets catalog filters by their visible names. */
export async function narrow(page:Page,by:{area?:string;subject?:string;level?:string;type?:string}){
 const box=page.locator('.u-filters');if(!await box.evaluate((d:HTMLDetailsElement)=>d.open))await box.locator('summary').click();
 for(const [k,label] of [['area','Area'],['subject','Subject'],['level','Level'],['type','Type']] as const)if(by[k])await box.getByRole('combobox',{name:label,exact:true}).selectOption({label:by[k]!});
}

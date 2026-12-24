import {narrow} from './site';
import {test,expect,type Page} from '@playwright/test';
// node types are not installed for the app tsconfig; load fs the same way ml-lab.spec does.
const readText=async(path:string):Promise<string>=>{const m:string='node:fs/promises';const fs=await import(/* @vite-ignore */ m) as {readFile:(p:string,e:string)=>Promise<string>};return fs.readFile(path,'utf8');};

const bench=(page:Page)=>page.locator('main.lab');
const checks=(page:Page)=>page.getByTestId('lab-checks');
async function addMl(page:Page,n:number){for(let i=0;i<n;i++)await page.getByRole('button',{name:'+1 mL'}).click();}

test('persona 3: a high-school student predicts, titrates to the end point and writes a report',async({page})=>{
 await page.goto('/catalog');
 await narrow(page,{area:'Science'});
 await page.getByLabel('Level').selectOption('high');
 await narrow(page,{subject:'Chemistry'});
 await page.getByTestId('content-acid-base-titration').getByRole('link').click();
 await expect(page).toHaveURL(/\/experiment\/acid-base-titration$/);
 await expect(page.getByRole('heading',{level:1})).toHaveText('Acid–base titration');

 // The notebook asks for a prediction first.
 const hyp=bench(page).locator('.lab-nb-hyp');await expect(hyp).toHaveAttribute('data-pending','true');
 await page.getByLabel('Predicted volume (mL)').fill('25');await page.getByRole('button',{name:'Record prediction'}).click();
 await expect(hyp).not.toHaveAttribute('data-pending','true');
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Phenolphthalein'}).click();
 await expect(page.getByTestId('ph-reading')).toHaveText('2.88');

 // Bulk then drop by drop; the flask stays colourless until the end point.
 await addMl(page,24);
 await expect(page.getByTestId('flask-liquid')).toHaveAttribute('data-color','#f6f4ef');
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'+5 drops'}).click();
 await page.getByRole('button',{name:'Swirl'}).click();
 await expect(page.getByTestId('burette-reading')).toHaveText('25.00 mL');
 await expect(page.getByTestId('ph-reading')).toHaveText('8.73');
 expect(await page.getByTestId('flask-liquid').getAttribute('data-color')).not.toBe('#f6f4ef');
 await expect(page.getByTestId('titration-curve').first().locator('[data-mark=Ve]')).toHaveCount(1);
 await expect(page.getByTestId('titration-curve').first().locator('[data-mark="½Ve"]')).toHaveCount(1);
 await page.getByRole('button',{name:'Record end point'}).click();
 for(const id of ['hypothesis','indicator','endpoint'])await expect(checks(page).locator(`[data-check=${id}]`)).toHaveAttribute('data-passed','true');
 await expect(page.getByText('All checks passed in this simulation.')).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('vibelearning.lab-events.v1')??'[]').some((e:{type:string;experiment:string})=>e.type==='experiment_check_passed'&&e.experiment==='acid-base-titration'))).toBe(true);

 // Conclusion and Markdown report.
 await page.getByLabel('4 · Conclusion').fill('The end point at 25.00 mL matches n(acid) = n(base).');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export report (Markdown)'}).click()]);
 expect(download.suggestedFilename()).toBe('acid-base-titration-report.md');
 const md=await readText((await download.path())!);
 expect(md).toContain('# Acid–base titration');expect(md).toContain('Predicted equivalence at 25 mL');expect(md).toContain('| 25.00 | 8.73 |');
 expect(md).toContain('- [x] Stopped at the end point');expect(md).toContain('matches n(acid) = n(base)');
});

test('titration mistakes get explanations and can be undone',async({page})=>{
 await page.goto('/experiment/acid-base-titration');
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Methyl orange'}).click();
 await expect(checks(page).locator('[data-check=indicator]')).toContainText('outside the jump');
 await addMl(page,1);
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Phenolphthalein'}).click();
 await expect(page.getByRole('alert')).toContainText('Add the indicator before titrating.');
 await page.getByRole('button',{name:'OK'}).click();
 await addMl(page,27);
 await expect(page.getByRole('status').filter({hasText:'Past the equivalence point by 3 mL.'})).toBeVisible();
 await page.getByRole('button',{name:'Undo',exact:true}).click();
 await expect(page.getByTestId('burette-reading')).toHaveText('27.00 mL');
 await page.getByLabel('Eye position').selectOption('above');
 await expect(page.getByTestId('burette-reading')).toHaveText('26.80 mL');
 await page.getByRole('button',{name:'↶ Undo'}).click();await expect(page.getByTestId('burette-reading')).toHaveText('27.00 mL');
 // The run survives a reload.
 await page.reload();await expect(page.getByTestId('burette-reading')).toHaveText('27.00 mL');
});

const ids=async(page:Page,type:string)=>page.locator(`.lab-part[data-type="${type}"]`).evaluateAll(els=>els.map(e=>e.getAttribute('data-id')!));

import {expect,test} from '@playwright/test';
import termData from '../scripts/ux/terms.json' with {type:'json'};
import {inspect} from '../scripts/ux/checks.mjs';
/** Every state of the new unit components, at each supported width and in both languages, must pass the audit with nothing to report. */
const views=['intro','predict','visualize','explore','explain','practice','hint','right','wrong','code','posttest','recap','remedy','fast','lab','sliders','ask','steps','menu','about','coach','home','catalog','subject','review','me','progress'];
const terms=termData.terms.map(({id,pattern})=>({id,pattern}));
const sizes=[[320,568],[375,667],[393,852],[820,1180],[1280,800]] as const;
for(const v of views)test(`${v} has no layout or wording problem`,async({page})=>{
 const found:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const lang of ['zh-CN','en'])for(const [width,height] of sizes){
  await page.setViewportSize({width,height});await page.goto(`/dev/components?view=${v}&lang=${lang}`);await page.locator('.app-frame h1').first().waitFor();await page.waitForTimeout(300);
  for(const i of await page.evaluate(inspect,{touch:true,phone:width<600,contrast:width===375,terms}))found.push(`${lang} ${width}: ${i.type} | ${i.text} | ${i.detail}`);
 }
 expect(found).toEqual([]);expect(errors).toEqual([]);
});
const primary='.u-primary';
test('the sample unit can be finished, and reacts to answers',async({page})=>{
 await page.setViewportSize({width:375,height:667});await page.goto('/dev/components?view=unit&lang=en');
 const next=page.locator(primary),where=page.locator('.u-title p'),choose=(name:string)=>page.getByRole('radio',{name}).click();
 await next.press('Enter');await expect(where).toContainText('Step 2 of 9');await expect(next).toBeDisabled();await page.getByRole('radio').first().press('Space');await choose('Yes, fully in order');await next.press('Enter');
 await expect(where).toContainText('Step 3 of 9');await expect(next).toBeDisabled();await page.getByRole('button',{name:'Next moment'}).click();await page.getByRole('tab',{name:'Code'}).click();await expect(page.locator('.u-codelines [aria-current]')).toHaveCount(1);await next.click();
 await page.getByLabel('Your numbers').fill('1, 2, x');await page.getByRole('button',{name:'Use these numbers'}).click();await expect(page.locator('#heap-input-help')).toContainText('whole numbers');await page.getByLabel('Your numbers').fill('1, 2, 3');await page.getByRole('button',{name:'Use these numbers'}).click();await expect(page.locator('.u-feedback')).toContainText('Already a heap');await next.click();
 await expect(page.locator('.u-card')).toContainText('It is not, and that is fine');await next.click();
 for(let i=0;i<2;i++){await choose('7');await next.click();await expect(page.locator('.u-feedback')).toContainText('7 is larger');await next.click();}
 await expect(where).toContainText('An easier example');await expect(where).toContainText('of 10');await next.click();await expect(where).toContainText('Practice');
 await choose('2');await next.click();await next.click();await choose('3');await next.click();await next.click();await choose('Directly below the top');await next.click();await next.click();await expect(where).toContainText('Write the code');await next.click();
 await choose('1, 2, 8, 5');await next.click();await next.click();await expect(where).toContainText('Step 10 of 10');await expect(page.locator('.u-review')).toBeVisible();
});
test('the tutor answers about the page, asks back when unsure and says where answers come from',async({page})=>{
 for(const [width,height] of [[375,667],[1280,800]]){
  await page.setViewportSize({width,height});await page.goto('/dev/components?view=visualize&lang=en');await page.getByRole('button',{name:'Ask',exact:true}).click();
  await page.getByRole('button',{name:'What just happened?'}).click();await expect(page.locator('.u-reply').last()).toContainText('Worked out from this page');
  await page.getByLabel('Your question').fill('why not swap with the other child?');await page.getByLabel('Your question').press('Enter');await expect(page.locator('.u-reply').last()).toContainText('From this lesson');
  await page.getByLabel('Your question').fill('what will the weather be');await page.getByLabel('Your question').press('Enter');await expect(page.locator('.u-reply').last()).not.toContainText('From this lesson');
  if(width<600){await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);}else{await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.locator('.u-main')).not.toHaveAttribute('inert');}
 }
});
test('an experiment records readings and can be undone',async({page})=>{
 await page.goto('/dev/components?view=lab&lang=en');await page.getByRole('button',{name:'2 kΩ'}).last().click();await page.getByRole('button',{name:'Undo'}).click();await page.getByRole('button',{name:'Redo'}).click();await page.getByRole('button',{name:'Record this reading'}).click();await expect(page.locator('.u-goal')).toContainText('Done');await expect(page.locator('.u-table')).toContainText('6 V');
});
test('Python runs in the browser for the code step',async({page,browserName})=>{
 test.skip(browserName==='firefox','The local headers do not let Firefox start the Python worker; the published site does.');test.slow();
 await page.goto('/dev/components?view=code&lang=en');await page.getByRole('button',{name:'Run and compare'}).click();await expect(page.locator('.u-feedback')).toContainText('not a heap yet',{timeout:45000});
 await page.getByRole('button',{name:'Use a plain text box'}).click();await page.getByLabel('Your code').fill('import heapq\ndef solve(values):\n    heapq.heapify(values)\n    return values\n');await page.getByRole('button',{name:'Run and compare'}).click();await expect(page.locator('.u-feedback')).toContainText('Correct for these numbers',{timeout:45000});
});

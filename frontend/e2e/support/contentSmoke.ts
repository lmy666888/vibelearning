import {expect,test,type Page} from '@playwright/test';

/** Published IDs, read from the catalog so a draft's smoke test is skipped rather than failing. */
async function published(id:string){
 const m:string='node:fs/promises',{readFile}=await import(/* @vite-ignore */ m) as {readFile:(u:URL,e:string)=>Promise<string>};
 const t=JSON.parse(await readFile(new URL('../../../shared/catalog-taxonomy.json',import.meta.url),'utf8')) as {content:{id:string;availability:string}[]};
 return t.content.some(c=>c.id===id&&c.availability==='available');
}
const watch=(page:Page)=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));return errors;};
const noOverflow=async(page:Page)=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);

/** Opens the lesson, answers its questions, walks to the end, and repeats the first step in Chinese on a phone. */
export function smokeLesson(id:string){test(`lesson ${id}: every step works`,async({page})=>{
 test.skip(!await published(id),'draft');const errors=watch(page);
 await page.goto(`/interactive/${id}`);await expect(page.locator('main.lp h1')).toBeVisible();
 const next=page.getByRole('button',{name:'Continue →'});let questions=0;
 for(let i=0;i<30;i++){
  const choices=page.locator('fieldset.lp-question button');
  if(await choices.count()){questions++;for(let k=0,n=await choices.count();k<n;k++){await choices.nth(k).click();const f=page.locator('.lp-feedback');await expect(f).toBeVisible();if(await f.getAttribute('data-result')==='correct')break;}
   await expect(page.locator('.lp-feedback')).toHaveAttribute('data-result','correct');}
  if(!await next.count()||!await next.isEnabled())break;const before=await page.locator('main.lp h2').first().textContent();await next.click();
  if(await page.locator('main.lp h2').first().textContent()===before)break;
 }
 expect(questions).toBeGreaterThanOrEqual(2);
 await page.setViewportSize({width:390,height:844});await page.goto(`/interactive/${id}`);await page.locator('.global-language select').selectOption('zh-CN');await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');await expect(page.locator('main.lp h1')).toContainText(/[\u4e00-\u9fff]/);await noOverflow(page);
 expect(errors).toEqual([]);
});}
/** Opens the experiment on a desktop and a phone and checks that the notebook and its checks are there. */
export function smokeExperiment(id:string){test(`experiment ${id}: opens with its notebook`,async({page})=>{
 test.skip(!await published(id),'draft');const errors=watch(page);
 for(const width of [1280,390]){await page.setViewportSize({width,height:900});await page.goto(`/experiment/${id}`);
  await expect(page.locator(`main.lab[data-experiment="${id}"] h1`)).toBeVisible();await expect(page.getByTestId('lab-checks').locator('li').first()).toHaveAttribute('data-passed','false');await noOverflow(page);}
 expect(errors).toEqual([]);
});}

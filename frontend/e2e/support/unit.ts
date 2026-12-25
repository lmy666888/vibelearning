import {expect,type Page} from '@playwright/test';
export const primary='.u-primary',where='.u-title p';
export const watch=(page:Page)=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));return errors;};
export const fits=(page:Page)=>page.evaluate(()=>[document.documentElement,document.querySelector('.u-main')!].every(e=>e.scrollWidth<=e.clientWidth+1));
/** Tries things on the page, as a curious learner would, until “Continue” opens. */
export async function tinker(page:Page){
 const next=page.locator(primary),tries:(()=>Promise<unknown>)[]=[
  ()=>page.getByRole('button',{name:'Record this reading'}).click({timeout:500}),
  ()=>page.getByRole('button',{name:'Next moment'}).click({timeout:800}),
  async()=>{const list=page.getByLabel('Your numbers');await list.fill('1, 2, 3',{timeout:500});await page.getByRole('button',{name:'Use these numbers'}).click();},
  ()=>page.locator('.u-main input[type=checkbox]:enabled').first().click({timeout:500}),
  ()=>page.locator('.u-main input[type=range]').first().press('ArrowRight',{timeout:800}),
  ()=>page.locator('.u-main .u-segmented button[aria-pressed=false], .u-main .u-row button[aria-pressed=false]').first().click({timeout:800}),
  ()=>page.locator('.u-lesson .lp-controls button:enabled[aria-pressed=false], .u-lesson .lp-controls button:enabled').first().click({timeout:800}),
  ()=>page.locator('.u-main [role=switch]').first().click({timeout:800}),
  ()=>page.locator('.u-main .u-button[data-main]').first().click({timeout:800}),
  ()=>page.locator('.u-main .u-button').first().click({timeout:800}),
  // A bench: some only take a reading after another colour was chosen.
  ()=>page.locator('.u-bench').getByRole('button',{name:'577 nm'}).click({timeout:400}),
  ()=>page.locator('.u-bench').getByRole('button',{name:/^(Record|\+5 s$|\+10 µm$|Send|Fire|Run$|Run for|Compare with)/}).last().click({timeout:800}),
 ];
 for(const t of tries){await t().catch(()=>{});if(await next.isEnabled())return;}
}
/** Walks to the recap. Wrong answers are allowed; each choice is tried until one is right. */
export async function finish(page:Page,seen?:(step:string)=>Promise<void>){
 const next=page.locator(primary),visited:string[]=[];
 for(let i=0;i<60;i++){
  const at=(await page.locator(where).innerText()).trim(),label=await next.innerText();if(visited.at(-1)!==at){visited.push(at);expect(await fits(page),at).toBe(true);await seen?.(at);}
  if(/Next unit|Next$/.test(label)&&await page.locator('.u-review').isVisible())return visited;
  if(label==='Check'||await page.locator('.u-main [role=radiogroup]').count()&&await next.isDisabled()){
   const groups=page.locator('.u-main [role=radiogroup]'),n=await groups.count();
   for(let g=0;g<n;g++){const radios=groups.nth(g).getByRole('radio');if(label!=='Check'){await radios.first().click();continue;}
    const key=await page.locator('.u-main .u-prompt').nth(g).innerText(),k=tried.get(key)??0;tried.set(key,k+1);await radios.nth(k%await radios.count()).click();}
   await next.click();continue;
  }
  if(await next.isDisabled())await tinker(page);
  await expect(next,at).toBeEnabled();await next.click();
 }
 throw Error('did not reach the end: '+visited.join(' > '));
}
/** Which choice comes next, for each question. Cleared before every test. */
export const tried=new Map<string,number>();
/** Opens a unit at a step, as if the steps before had been done. */
export async function openAt(page:Page,path:string,at:string,visited:string[]){
 const id=path.split('/')[1];await page.goto('/settings');await page.evaluate(([id,at,visited])=>localStorage.setItem('vibelearning.unit-progress.v1',JSON.stringify({v:1,units:{[id as string]:{at,visited,skipped:[],remedied:[],guesses:{},touched:[],finished:[],ladder:{level:0,misses:0,done:false},answers:{},done:false,changed:1}}})),[id,at,visited] as const);
 await page.goto('/'+path);await expect(page.locator('.u-card')).toBeVisible();
}

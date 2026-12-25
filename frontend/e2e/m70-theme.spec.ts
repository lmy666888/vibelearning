import {test,expect,type Page} from '@playwright/test';
/** The original workspaces and the landing page must be readable in both themes (WCAG AA text contrast). */
test.describe.configure({mode:'parallel'});
const PAGES:Record<string,string>={landing:'/',physics:'/?lab=physics&open=lab',kepler:'/?demo=local&lab=physics&course=kepler-orbital-mechanics&topic=kepler-orbital-mechanics&open=lab',electric:'/?demo=local&lab=physics&course=uniform-electric-field&topic=uniform-electric-field&open=lab',cs:'/?demo=local&lab=cs&course=reverse-linked-list&topic=reverse-linked-list&open=lab',systems:'/?demo=local&lab=cs&course=virtual-memory&topic=virtual-memory&open=lab',hardware:'/?demo=local&lab=cs&course=computer-hardware&topic=computer-hardware&open=lab',derivatives:'/?demo=local&lab=math&course=math-derivatives&topic=math-derivatives&open=lab',surfaces:'/?demo=local&lab=math&course=math-surfaces&topic=math-surfaces&open=lab',bayes:'/?demo=local&lab=math&course=math-bayes&topic=math-bayes',neural:'/?demo=local&lab=ml&course=ml-neural-network&topic=ml-neural-network',attention:'/?demo=local&lab=ml&course=ml-attention&topic=ml-attention',mathlab:'/?lab=math&open=lab'};
const axePath=async()=>{const m:string='node:module';const {createRequire}=await import(/* @vite-ignore */ m) as {createRequire:(u:string)=>{resolve:(id:string)=>string}};return createRequire(import.meta.url).resolve('axe-core/axe.min.js');};
const shots=(globalThis as unknown as {process:{env:Record<string,string|undefined>}}).process.env.THEME_SHOTS;
async function contrast(page:Page){await page.addScriptTag({path:await axePath()});
 return page.evaluate(async()=>{const axe=(window as unknown as {axe:{run:(c:Document,o:unknown)=>Promise<{violations:{nodes:{target:string[];failureSummary:string}[]}[]}>}}).axe;
  return (await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']}})).violations.flatMap(v=>v.nodes.map(n=>`${n.target.join(' ')} ${n.failureSummary.match(/contrast of [^)]*\)/)?.[0]??''}`));});}
for(const theme of ['dark','light'])for(const width of [1280,390])test(`original workspaces have readable text: ${theme}, ${width}px`,async({page})=>{
 test.setTimeout(150_000);await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(t=>localStorage.setItem('vibelearning.preferences.v1',JSON.stringify({version:1,onboarded:false,theme:t})),theme);
 const found:string[]=[];
 for(const [name,url] of Object.entries(PAGES)){await page.goto(url);await expect(page.locator('h1').first()).toBeVisible();await page.waitForTimeout(400);
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  found.push(...(await contrast(page)).map(x=>`${name}: ${x}`));
  if(shots)await page.screenshot({path:`${shots}/${name}-${theme}-${width}.png`,fullPage:width===1280});}
 expect(found).toEqual([]);
});

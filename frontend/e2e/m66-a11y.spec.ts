import {test,expect} from '@playwright/test';
/** Automated WCAG 2 A/AA scan of every M6 page. It finds only part of all problems; keyboard use is tested separately. */
test.describe.configure({mode:'parallel'});
const PATHS=['/','/catalog','/catalog/cs/programming-languages','/interactive','/interactive/pl-evaluation-strategy','/interactive/industrial-revolution-timeline','/experiment','/experiment/acid-base-titration','/experiment/digital-logic-adder?level=adder-4bit','/experiment/rc-circuit-basics','/experiment/rc-circuit-basics?task=rc','/review','/me','/settings','/nope'];
const path=async()=>{const m:string='node:module';const {createRequire}=await import(/* @vite-ignore */ m) as {createRequire:(u:string)=>{resolve:(id:string)=>string}};return createRequire(import.meta.url).resolve('axe-core/axe.min.js');};
for(const theme of ['dark','light'])for(const width of [1280,390])test(`no axe violations: ${theme}, ${width}px`,async({page})=>{
 test.setTimeout(120_000);await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(t=>localStorage.setItem('vibelearning.preferences.v1',JSON.stringify({version:1,onboarded:false,theme:t})),theme);
 const found:string[]=[];
 for(const p of PATHS){await page.goto(p);await expect(page.locator('h1').first()).toBeVisible();await page.waitForTimeout(150);await page.addScriptTag({path:await path()});
  const r=await page.evaluate(async()=>{const axe=(window as unknown as {axe:{run:(c:Document,o:unknown)=>Promise<{violations:{id:string;nodes:{target:string[];failureSummary:string}[]}[]}>}}).axe;return (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','best-practice']})).violations.map(v=>`${v.id}: ${v.nodes.slice(0,4).map(n=>n.target.join(' ')+' '+(n.failureSummary.match(/contrast of [\d.]+ \([^)]*\)/)?.[0]??'')).join(' | ')}`);});
  found.push(...r.map(x=>`${p} ${x}`));
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(over>1)found.push(`${p} page scrolls sideways by ${over}px`);}
 expect(found).toEqual([]);
});

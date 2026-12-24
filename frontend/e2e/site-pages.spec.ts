import {expect,test} from '@playwright/test';
import termData from '../scripts/ux/terms.json' with {type:'json'};
import {inspect} from '../scripts/ux/checks.mjs';
/** The pages around the units, as published, must pass the same audit as the units themselves. */
const terms=termData.terms.map(({id,pattern})=>({id,pattern}));
const done={at:'recap',visited:['intro','predict','recap'],skipped:[],remedied:[],guesses:{},touched:[],finished:['predict'],ladder:{level:0,misses:0,done:false},answers:{'top':{pick:'x',correct:true,attempts:2,firstTry:false,hints:1}},done:true,changed:1};
for(const path of ['/','/catalog','/catalog/cs','/catalog/cs/data-structures','/catalog?q=heap','/catalog?view=map','/catalog?view=paths','/experiment','/review','/review?from=first','/me','/me/unit/min-heap','/settings'])/* the settings page has its own language menu, on purpose */test(`${path} has no layout or wording problem`,async({page})=>{
 test.slow();const found:string[]=[];
 for(const [lang,theme] of [['zh-CN','dark'],['en','light']])for(const [width,height] of [[320,568],[375,667],[820,1180],[1280,800]]){
  await page.setViewportSize({width,height});if(width===320){await page.goto('/settings');await page.evaluate(([l,t,d])=>{localStorage.setItem('vibelearning.language.v1',l as string);localStorage.setItem('vibelearning.preferences.v1',JSON.stringify({version:1,onboarded:false,theme:t}));localStorage.setItem('vibelearning.unit-progress.v1',JSON.stringify({v:1,units:{'min-heap':d}}));},[lang,theme,done] as const);}
  await page.goto(path);await page.locator('main h1, main h2').first().waitFor();await page.waitForTimeout(350);
  for(const i of await page.evaluate(inspect,{touch:true,phone:width<600,contrast:width===375,terms}))if(!(path==='/settings'&&i.type==='nested-shell'))found.push(`${lang} ${width}: ${i.type} | ${i.text} | ${i.detail}`);
 }
 expect([...new Set(found)]).toEqual([]);
});

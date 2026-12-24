import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from '../support/contentSmoke';

for(const id of ['compilers-lexer','compilers-parser','compilers-ir','opt-fold-dead-code','opt-register-allocation','toc-subset-construction','toc-turing-machine','toc-halting',
 'net-sliding-window','net-congestion','net-routing','net-dns','dist-two-phase-commit','dist-vector-clocks','cons-linearizability','cons-quorums',
 'db-bplus-tree','db-joins','db-isolation','db-recovery','sec-encryption','sec-hash-mac','syssec-stack-overflow','syssec-access-control',
 'alg-max-flow','alg-edit-distance','alg-sat-reduction','alg-random-min-cut','os-scheduling','os-tlb','par-race','par-amdahl','perf-cache','perf-pipeline'])smokeLesson(id);
smokeExperiment('raft-fault-injection');

/** Opens a lesson and steps to the first hands-on part. */
async function handsOn(page:Page,id:string,heading:string){await page.goto(`/interactive/${id}`);const title=page.locator('main.lp h2').first();await expect(title).toBeVisible();
 for(let i=0;i<4&&(await title.textContent())!==heading;i++)await page.getByRole('button',{name:'Continue →'}).click();await expect(title).toHaveText(heading);}
test('race lesson: interleaving two plain increments loses one, a lock does not',async({page})=>{
 await handsOn(page,'par-race','Be the scheduler');const step=(n:number)=>page.getByRole('button',{name:`Step thread ${n}`});
 for(const n of [1,2,1,1,2,2])await step(n).click();await expect(page.getByTestId('race-note')).toContainText('counter = 1, one increment is lost');
 await page.getByRole('button',{name:'Lock',exact:true}).click();await step(1).click();await expect(step(2)).toBeDisabled();for(const n of [1,1,1,1,2,2,2,2,2])await step(n).click();await expect(page.getByTestId('race-note')).toContainText('counter = 2.');
});
test('maximum flow lesson: without sending flow back the small network gets stuck at 1',async({page})=>{
 await handsOn(page,'alg-max-flow','Augment step by step');const note=page.getByTestId('flow-note'),next=page.getByRole('button',{name:/^Next/});
 await next.click();await next.click();await expect(note).toContainText('Total 2');await page.getByRole('button',{name:'no',exact:true}).click();await next.click();await expect(note).toContainText('Total 1. No further path');
});
test('Raft experiment: refusals explain themselves, and a committed entry survives a leader crash',async({page})=>{
 await page.goto('/experiment/raft-fault-injection');const check=(id:string)=>page.locator(`[data-check="${id}"]`),role=(r:string)=>page.locator('.lab-instruments output').nth(1).filter({hasText:r}),wait=page.getByRole('button',{name:'+20 ticks'});
 await page.getByRole('group',{name:'Prediction'}).getByRole('button',{name:'2'}).click();await expect(check('hypothesis')).toHaveAttribute('data-passed','true');
 await page.getByRole('button',{name:'Send an entry to N1'}).click();await expect(page.getByRole('alert')).toContainText('not the leader');await page.getByRole('button',{name:'OK',exact:true}).click();
 const leader=async()=>{for(let i=0;i<15;i++){const t=await role('').textContent();if(t?.startsWith('N'))return t.slice(0,2);await wait.click();}throw Error('no leader');};
 const first=await leader();await page.getByRole('button',{name:`Send an entry to ${first}`}).click();await wait.click();await expect(page.locator('.lab-instruments output').nth(2)).toHaveText('1');
 await page.getByRole('button',{name:`Crash ${first}`}).click();for(let i=0;i<15&&await check('survive').getAttribute('data-passed')==='false';i++)await wait.click();
 await expect(check('survive')).toHaveAttribute('data-passed','true');expect(await leader()).not.toBe(first);
 // The run is kept in this browser.
 await page.reload();await expect(check('survive')).toHaveAttribute('data-passed','true');
});

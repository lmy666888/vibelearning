import {expect,test} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** Operating systems, parallel programs, performance and algorithms on the unit page: third batch moved over from the older lesson player. */
const ids=['os-scheduling','os-tlb','par-race','par-amdahl','perf-cache','perf-pipeline','alg-edit-distance','alg-max-flow','alg-sat-reduction','alg-random-min-cut'];
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(60000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 // The last one leads on to a lesson that still uses the older page.
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
test('an older record opens at what is still missing, even if the older lesson had another order',async({page})=>{
 const saved=JSON.stringify({v:1,lessons:{'alg-sat-reduction':{step:2,done:false,answers:{}},'os-tlb':{step:2,done:false,answers:{}},'perf-cache':{step:4,done:true,answers:{}}}});
 await page.goto('/settings');await page.evaluate(v=>localStorage.setItem('vibelearning.lesson-progress.v1',v),saved);
 await page.goto('/interactive/alg-sat-reduction');await expect(page.locator(where)).toContainText('Step 3 of 8');
 await page.goto('/interactive/os-tlb');await expect(page.locator(where)).toContainText('Step 5 of 8');
 await page.goto('/me');await expect(page.locator('a[href="/me/unit/perf-cache"]')).toContainText('Done');
 expect(await page.evaluate(()=>localStorage.getItem('vibelearning.lesson-progress.v1'))).toBe(saved);
});
test('races: interleaving two plain increments loses one, a lock does not',async({page})=>{
 await openAt(page,'interactive/par-race','visualize',['intro','predict']);const step=(n:number)=>page.getByRole('button',{name:`Step thread ${n}`}),note=page.getByTestId('race-note');
 for(const n of [1,2,1,1,2,2])await step(n).click();await expect(note).toContainText('counter = 1, one increment is lost');
 await page.getByRole('button',{name:'Lock',exact:true}).click();await step(1).click();await expect(step(2)).toBeDisabled();for(const n of [1,1,1,1,2,2,2,2,2])await step(n).click();await expect(note).toContainText('counter = 2.');
});
test('maximum flow: without sending flow back the small network gets stuck at 1',async({page})=>{
 await openAt(page,'interactive/alg-max-flow','visualize',['intro','predict']);const note=page.getByTestId('flow-note'),next=page.locator('.u-main').getByRole('button',{name:/^Next/});
 await next.click();await next.click();await expect(note).toContainText('Total 2');await page.getByRole('button',{name:'no',exact:true}).click();await next.click();await expect(note).toContainText('Total 1. No further path');
});
test('the pipeline says where an instruction waits, also without colour',async({page})=>{
 await openAt(page,'interactive/perf-pipeline','visualize',['intro','predict']);const waits=page.getByRole('table',{name:/Pipeline/}).getByRole('img',{name:'stall'});await expect(waits).toHaveCount(2);
 await page.getByRole('button',{name:'Both loads first'}).click();await expect(waits).toHaveCount(0);
});
test('the tutor answers a question about the lesson and describes the picture',async({page})=>{
 await openAt(page,'interactive/par-race','explore',['intro','predict','visualize']);await page.getByRole('button',{name:'Ask',exact:true}).click();
 const box=page.getByRole('textbox',{name:/question/i});await box.fill('What is a data race?');await box.press('Enter');await expect(page.locator('.u-reply').last()).toContainText('nothing decides who goes first');
 await box.fill('explain what is happening now');await box.press('Enter');await expect(page.locator('.u-reply').last()).toContainText('Worked out from this page');
});

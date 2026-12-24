import {expect,test} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** Networks, distributed systems, consistency, databases and security on the unit page: second batch moved over from the older lesson player. */
const ids=['net-sliding-window','net-congestion','net-routing','net-dns','dist-two-phase-commit','dist-vector-clocks','cons-linearizability','cons-quorums','db-bplus-tree','db-joins','db-isolation','db-recovery','sec-encryption','sec-hash-mac','syssec-stack-overflow','syssec-access-control'];
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(60000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 // The last one leads on to a lesson that still uses the older page.
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(errors).toEqual([]);
});
test('an older record opens at what is still missing, even if the older lesson had another order',async({page})=>{
 const saved=JSON.stringify({v:1,lessons:{'net-routing':{step:3,done:false,answers:{}},'net-dns':{step:2,done:false,answers:{}},'db-joins':{step:4,done:true,answers:{}}}});
 await page.goto('/settings');await page.evaluate(v=>localStorage.setItem('vibelearning.lesson-progress.v1',v),saved);
 await page.goto('/interactive/net-routing');await expect(page.locator(where)).toContainText('Step 5 of 8');
 await page.goto('/interactive/net-dns');await expect(page.locator(where)).toContainText('Step 3 of 8');
 await page.goto('/me');await expect(page.locator('a[href="/me/unit/db-joins"]')).toContainText('Done');
 expect(await page.evaluate(()=>localStorage.getItem('vibelearning.lesson-progress.v1'))).toBe(saved);
});
test('the tutor answers a question about the lesson and describes the picture',async({page})=>{
 await openAt(page,'interactive/db-isolation','explore',['intro','predict','visualize']);await page.getByRole('button',{name:'Ask',exact:true}).click();
 const box=page.getByRole('textbox',{name:/question/i});await box.fill('What is write skew?');await box.press('Enter');await expect(page.locator('.u-reply').last()).toContainText('change different rows');
 await box.fill('explain what is happening now');await box.press('Enter');await expect(page.locator('.u-reply').last()).toContainText('Worked out from this page');
});

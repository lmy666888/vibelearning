import {expect,test} from '@playwright/test';
import {finish,fits,openAt,primary,tried,watch,where} from './support/unit';
/** Programming languages, compilers and theory of computation on the unit page: first batch moved over from the older lesson player. */
const ids=['pl-evaluation-strategy','pl-stack-heap','pl-garbage-collection','pl-dynamic-dispatch','compilers-lexer','compilers-parser','compilers-ir','opt-fold-dead-code','opt-register-allocation','toc-subset-construction','toc-turing-machine','toc-halting'];
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(60000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.locator('.u-title h1')).toBeVisible();expect(errors).toEqual([]);
});
test('progress from the older lesson page is carried over and left as it was',async({page})=>{
 const saved=JSON.stringify({v:1,lessons:{'pl-stack-heap':{step:2,done:false,answers:{predict:{choice:'x',correct:true,attempts:1}}},'compilers-ir':{step:4,done:true,answers:{}}}});
 await page.goto('/settings');await page.evaluate(v=>localStorage.setItem('vibelearning.lesson-progress.v1',v),saved);
 await page.goto('/interactive/pl-stack-heap');await expect(page.locator(where)).toContainText('Step 4 of 7');expect(await fits(page)).toBe(true);
 await page.goto('/me');await expect(page.locator('a[href="/me/unit/compilers-ir"]')).toContainText('Done');
 expect(await page.evaluate(()=>localStorage.getItem('vibelearning.lesson-progress.v1'))).toBe(saved);
});
test('the tutor describes the picture on screen in its own words',async({page})=>{
 await openAt(page,'interactive/opt-register-allocation','explore',['intro','predict','visualize']);await page.getByRole('button',{name:'Ask',exact:true}).click();
 const box=page.getByRole('textbox',{name:/question/i});await box.fill('explain what is happening now');await box.press('Enter');
 await expect(page.locator('.u-reply').last()).toContainText('Worked out from this page');
});
test('the keyboard works as it did on the older lesson page',async({page})=>{
 await openAt(page,'interactive/pl-stack-heap','visualize',['intro','predict']);const at=page.locator(where),play=page.locator('.u-main [data-play]');
 await page.keyboard.press('Space');await expect(play).toHaveText('Pause');await page.keyboard.press('Space');await expect(play).toHaveText('Play');
 await page.keyboard.press('ArrowRight');await expect(at).toContainText('Step 4 of 7');await page.keyboard.press('ArrowRight');await expect(at).toContainText('Step 5 of 7');
 await page.keyboard.press('h');await expect(page.locator('.u-main')).toContainText('Hint 1');await page.keyboard.press('ArrowLeft');await expect(at).toContainText('Step 4 of 7');
});

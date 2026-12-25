import {narrow} from './site';
import {test,expect,type Page} from '@playwright/test';
import {finish,primary,tried} from './support/unit';
test.beforeEach(()=>tried.clear());

const lesson=(page:Page)=>page.locator('main.lp');
const question=(page:Page)=>lesson(page).locator('fieldset.lp-question');

test('persona 1: a new university visitor finds and completes call-by-value vs call-by-name',async({page})=>{
 test.setTimeout(60000);
 // Home: the value proposition is visible before anything else is asked.
 await page.goto('/?view=welcome');
 await expect(page.getByRole('heading',{level:1})).toContainText('Learn by trying things out');
 await expect(page.getByText(/no account/i).first()).toBeVisible();
 // Onboarding: University + Computer Science, goal skipped.
 const guide=page.getByRole('region',{name:'Get started'});
 await guide.getByRole('button',{name:'University'}).click();
 await guide.getByRole('button',{name:'Computer Science'}).click();await guide.getByRole('button',{name:'Next'}).click();
 await guide.getByRole('button',{name:'Skip this step'}).click();
 await expect(page.getByRole('region',{name:'Picked for you'}).getByRole('link',{name:'Call-by-value vs call-by-name vs call-by-need'})).toBeVisible();
 // Catalog: Engineering → University → Computer Science.
 await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'Catalog',exact:true}).click();
 await narrow(page,{area:'Engineering'});
 await page.getByLabel('Level').selectOption('undergrad');
 await narrow(page,{subject:'Computer Science'});
 await expect(page).toHaveURL(/domain=engineering/);await expect(page).toHaveURL(/stage=undergrad/);await expect(page).toHaveURL(/subject=cs/);
 await page.getByTestId('content-pl-evaluation-strategy').getByRole('link').click();
 await expect(page).toHaveURL(/\/interactive\/pl-evaluation-strategy$/);
 await expect(page.locator('.u-title h1')).toHaveText('Call-by-value vs call-by-name vs call-by-need');

 // A wrong guess is fine: it is taken up again where the explanation is.
 await page.locator(primary).click();await page.getByRole('radio',{name:'1',exact:true}).click();await page.locator(primary).click();
 // The comparison table comes from the interpreter run.
 await expect(page.getByRole('heading',{level:2})).toHaveText('Run all three');
 for(const [k,n] of [['value','1'],['name','2'],['need','1']])await expect(page.getByTestId(`evals-${k}`).first()).toHaveText(n);
 await page.getByRole('button',{name:'Call-by-need'}).click();await expect(page.getByRole('row',{name:/Call-by-need/})).toHaveAttribute('aria-current','true');
 await page.getByRole('button',{name:'Next moment'}).click();await page.locator(primary).click();
 await expect(page.getByRole('heading',{level:2})).toHaveText('Thunks and caching');await expect(page.locator('.u-main')).toContainText('Your guess was different');
 await finish(page);await expect(page.locator('.u-main')).toContainText('What to keep');

 // The unit stays finished after a reload.
 await page.goto('/me');await expect(page.locator('a[href="/me/unit/pl-evaluation-strategy"]')).toContainText('Done');
});

test('the older lesson player: feedback says what, why and what next; keys move between steps',async({page})=>{
 await page.goto('/interactive/la-order');await question(page).getByRole('button',{name:/^The same picture/}).click();
 const feedback=lesson(page).locator('.lp-feedback');await expect(feedback).toHaveAttribute('data-result','wrong');
 for(const t of ['What went wrong','Why','Try next'])await expect(feedback.getByText(t,{exact:true})).toBeVisible();
 await question(page).getByRole('button',{name:/^Two different pictures/}).click();await expect(feedback).toHaveAttribute('data-result','correct');
 for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');await expect(page.getByRole('heading',{level:2})).toHaveText('Variation: a leaning square');
 await page.keyboard.press('h');await expect(page.getByRole('note')).toContainText('base times height');
 await question(page).getByRole('button',{name:/^1(?!\.)/}).click();await expect(feedback).toHaveAttribute('data-result','correct');
 await page.getByRole('button',{name:'Continue →'}).click();const summary=page.getByTestId('lesson-summary');
 await expect(summary).toContainText('Lesson complete');await expect(summary).toContainText('2 of 2 questions answered correctly, 1 on the first try');
 await summary.getByRole('button',{name:'Sign in to save progress'}).click();await expect(page.locator('details.account-panel')).toHaveAttribute('open','');
 // Progress survives a reload (browser-local).
 await page.reload();await expect(page.getByTestId('lesson-summary')).toBeVisible();
});

test('every Lesson Player lesson loads, and the summary step is reachable by keyboard',async({page})=>{
 for(const id of ['la-order','st-averages','industrial-revolution-timeline']){
  await page.goto(`/interactive/${id}`);await expect(lesson(page)).toHaveAttribute('data-lesson',id);
  await page.keyboard.press('ArrowRight');await expect(lesson(page).locator('.lp-visual').first()).toBeVisible();
  for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('lesson-summary')).toBeVisible();
 }
});

test('garbage collection: cutting references changes what each collector reclaims',async({page})=>{
 await page.goto('/interactive/pl-garbage-collection');await page.locator(primary).click();await page.getByRole('radio').first().click();await page.locator(primary).click();
 const result=page.getByTestId('gc-result');await expect(result).toHaveText('Reclaimed: none. Leaked: none.');
 await page.getByRole('button',{name:'a leaves scope'}).click();await page.getByRole('button',{name:'b leaves scope'}).click();
 await expect(result).toHaveText(/^Reclaimed: #\d+, #\d+\. Leaked: none\.$/);
 await page.getByRole('button',{name:'Reference counting'}).click();
 await expect(result).toHaveText(/^Reclaimed: none\. Leaked: #\d+, #\d+\.$/);
});

test('timeline: events are keyboard-selectable and show their chain',async({page})=>{
 await page.goto('/interactive/industrial-revolution-timeline');await expect(lesson(page)).toBeVisible();await page.keyboard.press('ArrowRight');
 const mule=page.getByRole('button',{name:'1779: Spinning mule'});await mule.focus();await page.keyboard.press('Enter');
 await expect(mule).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('timeline-detail')).toHaveText('1779 · Spinning mule');
 await expect(lesson(page)).toContainText('Built on: Flying shuttle, Spinning jenny, Water frame');
 await expect(lesson(page)).toContainText('Led to: Power loom');
});

test('lesson time counts as learning time for the lesson',async({page})=>{
 await page.goto('/interactive/pl-dynamic-dispatch');await expect(page.locator('.u-title h1')).toBeVisible();
 const ctx=await page.evaluate(async path=>{const m=await import(/* @vite-ignore */ path) as {contextFromLocation:(p:string,s:string)=>unknown};return m.contextFromLocation(location.pathname,location.search);},'/src/learningTime/context.ts');
 expect(ctx).toEqual({activityId:'pl-dynamic-dispatch',subjectId:'cs',kind:'interactive'});
});

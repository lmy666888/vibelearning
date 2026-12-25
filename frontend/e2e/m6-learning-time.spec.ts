import {expect,test,type BrowserContext,type Page} from '@playwright/test';

// M6.2 learning time, driven by Playwright's fake clock. Exact arithmetic is unit-tested
// (src/learningTime/*.test.ts); these checks prove the browser wiring end to end.
const T0=Date.parse('2026-12-15T10:00:00+08:00'),LAB='/?demo=local&lab=cs&course=bst&topic=bst&open=lab';
const ACCOUNT='11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222';
test.use({timezoneId:'Asia/Shanghai',locale:'en-US'});

const live=(page:Page)=>page.getByTestId('learning-time-live');
/** One key press every 10 s of fake time. */
async function study(page:Page,seconds:number,clock=page.context().clock){for(let s=0;s<seconds;s+=10){await page.keyboard.press('Shift');await clock.fastForward(10_000);}}
async function openLab(page:Page){await page.goto(LAB);await expect(live(page)).toBeVisible({timeout:15_000});}
async function todayOnMe(page:Page,min:number){
 await expect(page.getByRole('heading',{name:'My Learning',level:1})).toBeVisible();
 const tile=page.getByTestId('lt-today');
 await expect.poll(async()=>Number(await tile.getAttribute('data-ms')),{timeout:10_000}).toBeGreaterThanOrEqual(min);
 return Number(await tile.getAttribute('data-ms'));
}
async function signIn(context:BrowserContext){
 await context.route('**/api/auth/me',r=>r.fulfill({json:{accountId:ACCOUNT,generation:0,expiresAt:4102444800,csrfToken:'csrf-e2e'}}));
 await context.route('**/api/v1/learning/dashboard**',r=>r.fulfill({json:{progress:[],summary:{started:0,completed:0,attempts:0},history:[],nextOffset:null}}));
}

test('idle time stops counting and today lights up in the heatmap',async({page})=>{
 await page.clock.install({time:T0});
 await openLab(page);
 await page.clock.pauseAt(T0+30_000);
 await expect(live(page)).toHaveAttribute('data-state','counting');
 await study(page,60);                   // input at +30 … +80 s
 await page.clock.fastForward(5*60_000); // five idle minutes must not count
 await expect(live(page)).toHaveAttribute('data-state','idle');
 await page.clock.resume(); // React reveals lazy routes on a timer; dashboards never count, so real time is fine now
 await live(page).click();
 const ms=await todayOnMe(page,100_000);
 expect(ms).toBeLessThanOrEqual(140_000); // load … last input + 60 s; never the idle 5 min
 await expect(page.locator('[data-day="2026-12-15"]')).toHaveAttribute('data-level','1');
 await expect(page.getByTestId('lt-streak')).toHaveAttribute('data-state','none'); // < 5 min is not a streak day
});

test('two open tabs never double count',async({context})=>{
 await context.clock.install({time:T0});
 const a=await context.newPage(),b=await context.newPage();
 await openLab(a);await openLab(b);
 await context.clock.pauseAt(T0+30_000);
 await a.keyboard.press('Shift');await expect(live(b)).toHaveAttribute('data-state','follower');
 await study(a,60);
 await b.keyboard.press('Shift');await expect(live(a)).toHaveAttribute('data-state','follower');
 await study(b,60);
 await context.clock.fastForward(5*60_000);
 await context.clock.resume();
 await live(a).click();
 // One continuous timeline: first load … B's last input + 60 s ≈ 200 s. Double counting would exceed 250 s.
 const ms=await todayOnMe(a,150_000);
 expect(ms).toBeLessThanOrEqual(215_000);
});

test('time survives a reload (journal replay) and can be deleted',async({page})=>{
 await openLab(page);
 for(let i=0;i<4;i++){await page.keyboard.press('Shift');await page.waitForTimeout(600);}
 await page.reload();await expect(live(page)).toBeVisible({timeout:15_000});
 await live(page).click();
 await todayOnMe(page,1_500);
 page.once('dialog',d=>void d.accept());
 await page.getByRole('button',{name:'Delete learning time in this browser'}).click();
 await expect(page.getByRole('status').filter({hasText:'Learning time deleted'})).toBeVisible();
 await expect(page.getByTestId('lt-total')).toHaveAttribute('data-ms','0');
});

test('signed-in home is a dashboard of cards that link to their pages',async({page,context})=>{
 await signIn(context);
 await openLab(page);
 for(let i=0;i<3;i++){await page.keyboard.press('Shift');await page.waitForTimeout(500);}
 await page.getByRole('link',{name:'← Home'}).click();
 await expect(page.getByRole('heading',{name:'Today',level:1})).toBeVisible();
 for(const id of ['continue','review','time','streak','exam','interactive','experiment','subjects'])await expect(page.getByTestId('card-'+id)).toBeVisible();
 await expect(page.getByTestId('card-continue')).toContainText('BST');
 await expect(page.getByTestId('card-review')).toContainText('Today’s review');
 await expect.poll(async()=>Number(await page.getByTestId('today-ms').getAttribute('data-ms'))).toBeGreaterThan(0);
 await page.getByTestId('card-time').getByRole('link',{name:'Learning time'}).click();
 await expect(page).toHaveURL(/\/me$/);
 await expect(page.getByText('uploaded to your account',{exact:false})).toBeVisible();
 await expect(page.getByText('No account records yet.',{exact:false})).toBeVisible();
});

test('anonymous visitors keep the landing page at /',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Today',level:1})).toHaveCount(0);
});

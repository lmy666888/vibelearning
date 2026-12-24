import {test as base,expect,type Page} from '@playwright/test';
import {answerUntilRight} from '../support/lesson';
/** Every test here also proves two things: nothing asks for `/api/`, and the console stays free of errors. */
const test=base.extend<{clean:void}>({clean:[async({context},use)=>{
 const api:string[]=[],errors:string[]=[];
 context.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api'))api.push(r.url());});
 context.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 context.on('weberror',e=>errors.push(e.error().message));
 await use();
 expect(api).toEqual([]);expect(errors).toEqual([]);
},{auto:true}]});
const main=(page:Page)=>page.locator('main').first();

test('a new visitor finds a lesson in the catalog and finishes it @smoke',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('Learn by trying things out');
 await page.getByRole('button',{name:'Skip guide'}).click();
 await expect(page.getByTestId('static-notice')).toHaveText(/static demo: learning records are kept only in this browser/);
 await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'Catalog',exact:true}).click();
 await page.locator('main a[href="/catalog/cs"]').click();await page.getByTestId('content-pl-stack-heap').getByRole('link').click();
 await expect(page.locator('main.lp')).toBeVisible();
 for(let i=0;i<12&&!await page.getByTestId('lesson-summary').isVisible();i++){
  if(await page.locator('fieldset.lp-question').isVisible())await answerUntilRight(page);
  await page.getByRole('button',{name:'Continue →'}).click();
 }
 await expect(page.getByTestId('lesson-summary')).toContainText('Lesson complete');
 await expect(page.getByTestId('lesson-summary')).toContainText('saved in this browser');
});

test('an experiment runs to its last check @smoke',async({page})=>{
 await page.goto('/experiment/acid-base-titration');
 await page.getByLabel('Predicted volume (mL)').fill('25');await page.getByRole('button',{name:'Record prediction'}).click();
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Phenolphthalein'}).click();
 await expect(page.getByTestId('ph-reading')).toHaveText('2.88');
 for(let i=0;i<24;i++)await page.getByRole('button',{name:'+1 mL'}).click();
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'+5 drops'}).click();
 await page.getByRole('button',{name:'Swirl'}).click();await page.getByRole('button',{name:'Record end point'}).click();
 await expect(page.getByText('All checks passed in this simulation.')).toBeVisible();
});

test('Python practice runs in its isolated frame and is compared in the browser @smoke',async({page})=>{
 await page.goto('/?lab=cs&open=lab');await page.getByRole('button',{name:'My Solution',exact:true}).click();
 await page.getByRole('button',{name:'Use plain editor',exact:true}).click();
 const source=page.getByLabel('Python source code',{exact:true}),run=page.getByRole('button',{name:'Practice Run',exact:true}),comparison=page.getByTestId('practice-comparison');
 await source.fill('import json, sys\nvalues = json.load(sys.stdin)\nprint(json.dumps(values[::-1]))');await run.click();
 await expect(page.getByTestId('practice-stdout')).toHaveText('[4, 3, 2, 1]\n',{timeout:45_000});await expect(comparison).toContainText('Output matches');
 await source.fill('print("[1]")');await run.click();await expect(comparison).toContainText('differs',{timeout:45_000});
 await source.fill('print("hello")');await run.click();await expect(comparison).toContainText('exactly one bounded',{timeout:45_000});
 await expect(page.getByRole('button',{name:/Official Submit/})).toHaveCount(0);
});

test('answers build a local review queue, and My learning shows the time spent',async({page})=>{
 await page.clock.install({time:Date.parse('2026-12-01T10:00:00Z')});
 await page.goto('/interactive/pl-evaluation-strategy');await expect(page.locator('main.lp')).toBeVisible();
 await answerUntilRight(page);
 await page.clock.pauseAt(Date.parse('2026-12-01T10:01:00Z'));
 for(let s=0;s<60;s+=10){await page.keyboard.press('Shift');await page.clock.fastForward(10_000);}
 await page.clock.resume();
 await page.goto('/me');
 await expect.poll(async()=>Number(await page.getByTestId('lt-today').getAttribute('data-ms'))).toBeGreaterThan(30_000);
 await page.clock.setSystemTime(Date.parse('2026-12-08T11:00:00Z'));
 await page.goto('/review');
 await expect(page.getByTestId('review-source')).toHaveAttribute('data-source','local');
 await expect(page.getByTestId('review-item')).toHaveCount(1);await expect(page.getByTestId('review-reasons')).not.toBeEmpty();
});

test('deep links survive a reload, old links redirect, missing files are 404 @smoke',async({page,request})=>{
 for(const path of ['/interactive/pl-stack-heap','/experiment/digital-logic','/catalog','/settings']){
  await page.goto(path);await expect(main(page).getByRole('heading',{level:1})).toBeVisible();
  await page.reload();await expect(main(page).getByRole('heading',{level:1})).toBeVisible();expect(new URL(page.url()).pathname).toBe(path);
 }
 await page.goto('/?view=my-learning');await expect(page).toHaveURL(/\/me$/);
 await page.goto('/?demo=local&lab=math&topic=math-derivatives');await expect(page.locator('#demo-main')).toBeVisible();
 for(const path of ['/assets/missing.js','/practice-runtime/missing.mjs','/licenses/missing.txt','/api/health'])expect((await request.get(path)).status(),path).toBe(404);
});

test('responses carry the security and caching headers @smoke',async({page,request})=>{
 await page.goto('/');const origin=new URL(page.url()).origin;
 const script=await page.locator('script[type=module]').getAttribute('src');
 const home=(await request.get('/interactive/pl-stack-heap')).headers(),asset=(await request.get(script!)).headers(),frame=(await request.get('/practice-runtime/frame.html')).headers();
 expect(home['content-security-policy']).toContain("frame-ancestors 'none'");expect(home['x-content-type-options']).toBe('nosniff');
 expect(home['referrer-policy']).toBe('no-referrer');expect(home['permissions-policy']).toContain('camera=()');expect(home['cache-control']).toBe('no-cache');
 expect(asset['cache-control']).toBe('public, max-age=31536000, immutable');
 expect(frame['content-security-policy']).toMatch(/^default-src 'none'/);expect(frame['content-security-policy']).toContain(`script-src ${origin}/practice-runtime/`);
 expect(frame['access-control-allow-origin']).toBe('*');
});

for(const [lang,banned,note] of [
 ['en',/sign in|google|gemini request|mock gateway|HTTP mock|retry sync|account records|export my data/i,'Sign-in and sync across devices are part of the full version.'],
 ['zh-CN',/使用 Google|登录以|请先登录|Mock 网关|重试同步|账号学习记录|导出我的数据/,'登录和跨设备同步将在完整版提供。'],
] as const)test(`no page offers an account, a server feature or AI (${lang})`,async({page})=>{
 await page.goto('/settings');await page.locator('.global-language select').selectOption(lang);await expect(page.locator('html')).toHaveAttribute('lang',lang);
 for(const path of ['/?view=welcome','/catalog','/review','/me','/settings','/interactive/pl-stack-heap','/?lab=physics&open=lab','/?lab=cs&open=lab','/?lab=math&open=lab','/?lab=ml&open=lab','/?lab=cs&course=bst&topic=bst','/?lab=math&course=math-surfaces']){
  await page.goto(path);await expect(page.locator('#demo-main')).toBeVisible();await expect(page.locator('.m6-loading')).toHaveCount(0);
  await page.waitForLoadState('networkidle');
  expect(await page.locator('body').innerText(),path).not.toMatch(banned);
  await expect(page.locator('.account-panel, a[href*="/api/"]')).toHaveCount(0);
 }
 for(const path of ['/me','/?view=welcome']){await page.goto(path);await expect(page.getByTestId('static-account-note')).toHaveText(note);}
});

test('language and theme choices survive a reload',async({page})=>{
 await page.goto('/settings');await page.locator('select').filter({hasText:'Dark'}).selectOption('light');
 await expect(page.getByTestId('static-privacy')).toContainText('No learning data is uploaded');
 await page.locator('.global-language select').selectOption('zh-CN');await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
 await expect(page.getByTestId('static-privacy')).toContainText('不上传任何学习数据');
});

test('the notice fits a phone and stays out of the workspace',async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto('/');
 await expect(page.getByTestId('static-notice')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
});

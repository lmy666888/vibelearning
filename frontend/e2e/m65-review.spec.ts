import {test,expect,type BrowserContext,type Page} from '@playwright/test';
import {answerUntilRight} from './support/lesson';
const env=(globalThis as unknown as {process:{env:Record<string,string>}}).process.env,base=env.M65_BROWSER_BASE_URL;
test.skip(!base,'Requires backend/tests/test_m65_browser.py (disposable PostgreSQL + mocked Google).');
const DAY=86_400_000;

async function login(context:BrowserContext,page:Page){
 await context.route('https://**/*',route=>route.abort());
 await context.route('**/api/auth/google/start**',async route=>{const r=await context.request.get(route.request().url(),{maxRedirects:0});const u=new URL(r.headers().location);u.pathname='/api/__m52_oidc';u.protocol=new URL(base).protocol;u.host=new URL(base).host;await route.fulfill({status:302,headers:{...r.headers(),location:u.toString()}});});
 await page.goto(base+'/?view=my-learning');await page.locator('.account-panel summary').click();await page.getByRole('link',{name:/Continue with Google/}).click();
 await page.waitForURL(u=>u.origin===new URL(base).origin&&u.search!=='?view=my-learning');await page.locator('.account-panel summary').click();await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();
}
const etl=(page:Page)=>page.evaluate(async()=>(await fetch('/api/__m65_etl',{method:'POST'})).json());
const serverReview=(page:Page)=>page.evaluate(async()=>(await fetch('/api/v1/learning/review')).json());

test('persona 2: a signed-in student preparing for an exam works through today’s review',async({context,page})=>{
 await login(context,page);
 // Two weeks of earlier practice on four lessons, sent through the real events v3 endpoint.
 const seeded=await page.evaluate(async DAY=>{
  const me=await(await fetch('/api/auth/me')).json(),now=Date.now();
  const a=(contentId:string,daysAgo:number,correct:boolean)=>({id:crypto.randomUUID(),eventVersion:3,eventType:'answer_submitted',occurredAt:now-daysAgo*DAY,payload:{contentId,correct,attempts:1,hintUsed:false}});
  const events=[a('pl-stack-heap',9,true),a('pl-stack-heap',6,true),a('pl-garbage-collection',8,false),a('pl-garbage-collection',8,true),a('pl-dynamic-dispatch',5,true),a('pl-evaluation-strategy',4,true),a('pl-evaluation-strategy',2,true),a('pl-evaluation-strategy',1,true)];
  const r=await fetch('/api/v1/learning/v3/events',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':me.csrfToken},body:JSON.stringify({version:3,generation:me.generation,events})});
  return {status:r.status,body:await r.json()};
 },DAY);
 expect(seeded.status).toBe(200);expect(seeded.body.accepted).toBe(8);
 expect((await etl(page)).ingested).toBeGreaterThanOrEqual(8);

 // 1. Settings: exam in five days.
 await page.goto('/settings');
 await page.getByLabel('Preparing for an exam').check();
 const exam=await page.evaluate(DAY=>{const d=new Date(Date.now()+5*DAY);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;},DAY);
 await page.getByLabel('Exam date').fill(exam);
 await expect(page.getByText('Your exam date reorders the review queue')).toBeVisible();

 // 2. Home: the first card is today's review, three items, each with a reason.
 await page.goto('/');
 await expect(page.locator('.today-grid > article').first()).toHaveAttribute('data-testid','card-review');
 const items=page.getByTestId('dash-review-item');await expect(items).toHaveCount(3);
 for(const item of await items.all())await expect(item.locator('.m6-meta')).toHaveText(/days since you practised; estimated recall|Exam in \d+ days|Mastery estimate|last attempt missed/);
 await expect(page.getByTestId('card-exam')).toContainText('5 days');
 const hrefs=await items.getByRole('link').evaluateAll(as=>as.map(a=>a.getAttribute('href')!));
 expect(hrefs.every(h=>/^\/interactive\/pl-[a-z-]+\?review=1$/.test(h))).toBe(true);
 if(env.M65_SCREENSHOTS)await page.screenshot({path:env.M65_SCREENSHOTS+'/m65-dashboard-review.png'});
 // The learner opens the review page once before practising (this is what the +x% compares against).
 await page.goto('/review');await expect(page.getByTestId('review-today').getByTestId('review-item')).toHaveCount(3);
 const before=await serverReview(page);

 // 3. Do the three recommended practices.
 for(const href of hrefs){await page.goto(href);await answerUntilRight(page);await page.keyboard.press('Shift');}
 // Uploaded (debounced) and visible before the next ETL run through the speed layer.
 const unsent=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('vibelearning.loop-outbox.v1:account')).reduce((n,k)=>n+JSON.parse(localStorage.getItem(k)!).length,0));
 await expect.poll(unsent,{timeout:15_000}).toBe(0);
 expect((await serverReview(page)).pendingEvidence).toBeGreaterThanOrEqual(3);
 const run=await etl(page);expect(run.ingested).toBeGreaterThanOrEqual(3);
 const after=await serverReview(page);expect(after.pendingEvidence).toBe(0);
 for(const href of hrefs){const id=href.split('/')[2].split('?')[0];
  const b=before.concepts.find((c:{concept:string})=>c.concept===id),a=after.concepts.find((c:{concept:string})=>c.concept===id);
  expect(a.attempts).toBeGreaterThan(b.attempts);expect(a.recall).toBeGreaterThan(b.recall);}

 // 4. Review page (server source, exam ordering) and today's time on /me.
 await page.goto('/review');
 await expect(page.getByTestId('review-source')).toHaveAttribute('data-source','server');
 await expect(page.getByTestId('review-exam')).toContainText(`Ordered for your exam on ${exam} (5 days away)`);
 await expect(page.getByTestId('recall-delta').first()).toHaveAttribute('data-sign','up');
 if(env.M65_SCREENSHOTS)await page.screenshot({path:env.M65_SCREENSHOTS+'/m65-review-page.png',fullPage:true});
 await page.goto('/me');
 await expect.poll(async()=>Number(await page.getByTestId('lt-today').getAttribute('data-ms')),{timeout:30_000}).toBeGreaterThan(0);
 await page.getByText('Developer view: learner model vs ML shadow').click();
 await expect(page.getByTestId('shadow-empty')).toContainText('No shadow predictions recorded');
 // Learning time reached the server as time_segment events.
 await expect.poll(async()=>page.evaluate(async()=>((await(await fetch('/api/v1/learning/export')).json()).data.event_outbox as {event_type:string}[]).filter(e=>e.event_type==='time_segment').length),{timeout:20_000}).toBeGreaterThan(0);
 await etl(page);
});

test('records made before signing in reach the account only after preview and consent',async({context,page})=>{
 const local=(k:string)=>page.evaluate(k=>localStorage.getItem(k),k),KEY='vibelearning.learning-evidence.v1:anonymous';
 // Signed out: practise one lesson; seed a second one, as if a sibling had used this browser.
 await page.goto(base+'/interactive/pl-stack-heap?review=1');await answerUntilRight(page);
 await expect.poll(async()=>(await local(KEY))?.includes('pl-stack-heap')??false).toBe(true);
 await page.evaluate(k=>{const a=JSON.parse(localStorage.getItem(k)!);a.push({id:crypto.randomUUID(),eventVersion:3,eventType:'answer_submitted',occurredAt:Date.now()-86400000,payload:{contentId:'bst',correct:true,attempts:1,hintUsed:false}});localStorage.setItem(k,JSON.stringify(a));},KEY);
 const uploads:string[]=[];page.on('request',r=>{if(r.url().endsWith('/v3/events'))uploads.push(r.postData()??'');});
 await login(context,page);const attempts=async(id:string)=>((await serverReview(page)).concepts.find((c:{concept:string})=>c.concept===id)?.attempts??0) as number;
 const before=await attempts('pl-stack-heap'),copy=await local(KEY);expect(await attempts('bst')).toBe(0);

 await page.goto(base+'/me');const box=page.getByTestId('import-local');await box.locator('summary').click();
 const go=box.getByRole('button',{name:'Import',exact:true});await expect(go).toBeDisabled();
 await box.getByRole('checkbox',{name:/^BST/}).uncheck();
 expect(uploads.filter(b=>b.includes('pl-stack-heap'))).toEqual([]);
 await box.getByLabel(/These records are mine/).check();if(env.M65_SCREENSHOTS)await box.screenshot({path:env.M65_SCREENSHOTS+'/m70-import.png'});await go.click();
 await expect(page.getByTestId('import-result')).toHaveAttribute('data-status','done');
 const after=await attempts('pl-stack-heap');expect(after).toBeGreaterThan(before);expect(await attempts('bst')).toBe(0);expect(await local(KEY)).toBe(copy);

 // The browser forgets it already imported: sending the same records again changes nothing.
 await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('vibelearning.local-import')).forEach(k=>localStorage.removeItem(k)));
 await page.reload();await box.locator('summary').click();await box.getByRole('checkbox',{name:/^BST/}).uncheck();await box.getByLabel(/These records are mine/).check();await go.click();
 await expect(page.getByTestId('import-result')).toHaveAttribute('data-status','done');expect(await attempts('pl-stack-heap')).toBe(after);
});

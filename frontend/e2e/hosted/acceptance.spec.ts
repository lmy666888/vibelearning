import {test,expect,type Page} from '@playwright/test';
import {answerUntilRight} from '../support/lesson';
const readText=async(path:string):Promise<string>=>{const m:string='node:fs/promises';const fs=await import(/* @vite-ignore */ m) as {readFile:(p:string,e:string)=>Promise<string>};return fs.readFile(path,'utf8');};
function watch(page:Page,base:string){const bad:string[]=[],host=new URL(base).host;
 page.on('request',r=>{const u=new URL(r.url());if(u.protocol.startsWith('http')&&u.host!==host)bad.push('outside request: '+u.host);});
 page.on('console',m=>{if(/Content Security Policy|Refused to/i.test(m.text()))bad.push(m.text().slice(0,200));});return bad;}
async function signIn(page:Page){
 await page.goto('/?view=my-learning');await page.locator('.account-panel summary').click();await page.getByRole('link',{name:/Continue with Google/}).click();
 await page.getByRole('link',{name:/Continue as the demo learner/}).click();await page.waitForURL(u=>!u.pathname.startsWith('/api/'));
}
async function signedIn(page:Page){await page.locator('.account-panel summary').click();await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();}
const concepts=(page:Page)=>page.evaluate(async()=>{const r=await fetch('/api/v1/learning/review');return r.ok?JSON.stringify((await r.json()).concepts):'status '+r.status;});

test('an account without an invitation is refused @denied',async({page,context})=>{
 await signIn(page);expect(new URL(page.url()).searchParams.get('auth')).toBe('denied');
 expect((await context.cookies()).filter(c=>c.name.includes('session'))).toEqual([]);expect(await concepts(page)).toBe('status 401');
});

test('lesson, experiment, second device, export, sign out and delete @learner',async({page,context,browser,baseURL})=>{
 const bad=watch(page,baseURL!);
 await signIn(page);await signedIn(page);
 const session=(await context.cookies()).find(c=>c.name==='__Host-vl_session')!;expect(session).toMatchObject({secure:true,httpOnly:true,sameSite:'Lax',path:'/'});
 await page.goto('/interactive/pl-stack-heap?review=1');await answerUntilRight(page);
 await page.goto('/experiment/acid-base-titration');await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Phenolphthalein'}).click();await expect(page.getByTestId('burette-reading')).toHaveText('0.00 mL');
 // The second device has its own cookies and storage; the answer reaches it through PostgreSQL and the scheduled job.
 const other=await browser.newContext({ignoreHTTPSErrors:true,baseURL:baseURL!,locale:'en-US'}),second=await other.newPage();
 try{
  await signIn(second);await signedIn(second);await expect.poll(()=>concepts(second),{timeout:60_000,intervals:[2000]}).toContain('pl-stack-heap');
  await second.goto('/review');await expect(second.getByTestId('review-source')).toHaveAttribute('data-source','server');await expect(second.getByRole('row',{name:/Stack vs heap/})).toBeVisible();
  await second.goto('/?view=my-learning');const download=second.waitForEvent('download');await second.getByRole('button',{name:'Export my data'}).click();
  expect(await readText(await (await download).path())).toContain('pl-stack-heap');
  // Signing out on one device leaves the other signed in.
  await signedIn(second);await second.getByRole('button',{name:'Sign out',exact:true}).click();await expect(second.getByRole('link',{name:/Continue with Google/})).toBeVisible();expect(await concepts(second)).toBe('status 401');
  expect(await concepts(page)).toContain('pl-stack-heap');
 }finally{await other.close();}
 await page.goto('/?view=my-learning');page.once('dialog',d=>void d.accept());await page.getByRole('button',{name:'Delete my learning records'}).click();
 await expect.poll(()=>concepts(page)).toBe('status 401');await signIn(page);expect(await concepts(page)).toBe('[]');
 expect(bad).toEqual([]);
});

test('public surface: headers, private endpoints and closed features @learner',async({request})=>{
 const home=await request.get('/');expect(home.status()).toBe(200);const h=home.headers();
 expect(h['content-security-policy']).toContain("default-src 'self'");expect(h['strict-transport-security']).toBe('max-age=31536000');expect(h['cache-control']).toBe('no-cache');
 expect((await request.get('/api/live')).status()).toBe(200);expect((await request.get('/api/ops/metrics')).status()).toBe(404);
 // Development-only features trust callers on 127.0.0.1. A public request must never look like one.
 const compare=await request.post('/api/v2/cs/practice/compare',{data:{},headers:{Origin:new URL(home.url()).origin}});expect(compare.status()).toBeGreaterThanOrEqual(400);expect(compare.status()).not.toBe(422);
});

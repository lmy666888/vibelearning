import {test,expect,type BrowserContext,type Page} from '@playwright/test';
const base=(globalThis as unknown as {process:{env:Record<string,string>}}).process.env.M52_BROWSER_BASE_URL!;
test.skip(!base,'Requires Python-owned disposable PostgreSQL and mocked Google fixture.');
async function login(context:BrowserContext,page:Page,subject='a'){
 await context.route('https://**/*',route=>route.abort());
 await context.route('**/api/auth/google/start**',async route=>{const r=await context.request.get(route.request().url(),{maxRedirects:0});const u=new URL(r.headers().location);u.pathname='/api/__m52_oidc';u.protocol=new URL(base).protocol;u.host=new URL(base).host;u.searchParams.set('test_subject',subject);await route.fulfill({status:302,headers:{...r.headers(),location:u.toString()}});});
 await page.goto(base+'/?view=my-learning');await page.locator('.account-panel summary').click();await page.getByRole('link',{name:/Continue with Google|使用 Google/}).click();await page.waitForURL(u=>u.origin===new URL(base).origin&&u.search!=='?view=my-learning');await page.locator('.account-panel summary').click();await expect(page.getByRole('button',{name:/Sign out|退出登录/,exact:true})).toBeVisible();
}
const courseURL=(id:string,lab='ml')=>`/?demo=local&lab=${lab}&topic=${id}&course=${id}&open=lab`;
async function settled(page:Page){await expect(page.getByTestId('account-sync-status')).toHaveAttribute('data-sync-state','server-acknowledged');}
async function advance(page:Page){await page.getByRole('button',{name:/Continue course|继续课程/,exact:true}).click();await settled(page);}
test('PostgreSQL backed journey, second browser resume, offline retry, isolation and deletion',async({browser})=>{
 const a=await browser.newContext(),b=await browser.newContext(),other=await browser.newContext();const pa=await a.newPage(),pb=await b.newPage(),po=await other.newPage();
 try{
  await login(a,pa);await pa.goto(courseURL('ml-attention'));await settled(pa);
  await pa.getByRole('button',{name:/Start \/ resume account course|开始／继续账号课程/}).click();await settled(pa);await advance(pa);await advance(pa);
  const expected=await pa.evaluate(async()=>{const r=await fetch('/api/v1/learning/progress/ml-attention');const p=(await r.json()).progress[0];const cp=p.checkpoint;const row=cp.row,s=[0,1].map(j=>(cp.q[row*2]*cp.k[j*2]+cp.q[row*2+1]*cp.k[j*2+1])/Math.SQRT2);if(cp.causal&&row===0)s[1]=-Infinity;const e=s.map(x=>Math.exp(x-Math.max(...s)));return e[0]/(e[0]+e[1]);});
  await pa.getByRole('textbox',{name:'Account course answer'}).fill(String(expected));await pa.getByRole('button',{name:'Check and record answer'}).click();await settled(pa);await advance(pa);
  await pa.getByRole('spinbutton',{name:'inputC 0',exact:true}).fill('2.5');await pa.getByRole('button',{name:'Record course exploration'}).click();await settled(pa);await advance(pa);
  // Browser B is a separate cookie jar/storage area using the same synthetic Google subject.
  await login(b,pb);await pb.goto(courseURL('ml-attention'));await settled(pb);await expect(pb.getByRole('spinbutton',{name:'inputC 0',exact:true})).toHaveValue('2.5');
  await expect(pb.getByRole('heading',{name:'5. Practice',exact:true})).toBeVisible();
  await a.setOffline(true);await pa.getByRole('spinbutton',{name:'inputC 0',exact:true}).fill('3.5');
  const practice=await pa.evaluate(()=>{const inputs=(label:string)=>[0,1,2,3].map(i=>Number((document.querySelector(`[aria-label="${label} ${i}"]`) as HTMLInputElement).value));const q=inputs('inputA'),k=inputs('inputB'),v=inputs('inputC');const row=Number(document.querySelector('[aria-label="Inspect model item"] [aria-pressed="true"]')?.textContent?.includes('2')??false);const s=[0,1].map(j=>(q[row*2]*k[j*2]+q[row*2+1]*k[j*2+1])/Math.SQRT2),e=s.map(x=>Math.exp(x-Math.max(...s)));return (e[0]*v[0]+e[1]*v[2])/(e[0]+e[1]);});
  await pa.getByRole('textbox',{name:'Account course answer'}).fill(String(practice));await pa.getByRole('button',{name:'Check and record answer'}).click();await expect(pa.getByTestId('account-sync-status')).toHaveAttribute('data-sync-state','pending');await a.setOffline(false);await settled(pa);
  await advance(pa);await advance(pa);await pa.getByRole('button',{name:'Complete this course',exact:true}).click();await settled(pa);
  await login(other,po,'b');await po.goto('/?view=my-learning');await expect(po.getByText('No account records yet.',{exact:false})).toBeVisible();
  await pa.goto('/?view=my-learning');await expect(pa.getByText('1 / 1 / 2',{exact:false})).toBeVisible();
  await pa.screenshot({path:'/tmp/vibelearning-m52-dashboard-desktop.png'});
  // Export/delete use real owner scoped API and invalidate old generations.
  const result=await pa.evaluate(async()=>{const who=await(await fetch('/api/auth/me')).json();const exported=await(await fetch('/api/v1/learning/export')).json();const deleted=await fetch('/api/v1/learning/account-data',{method:'DELETE',headers:{'Content-Type':'application/json','X-CSRF-Token':who.csrfToken},body:JSON.stringify({version:1,requestId:crypto.randomUUID(),expectedGeneration:who.generation})});return {events:exported.data.learning_events.length,status:deleted.status};});
  expect(result.events).toBeGreaterThan(8);expect(result.status).toBe(200);
 }finally{await a.close();await b.close();await other.close();}
});

for(const [id,lab] of [['math-derivatives','math'],['uniform-electric-field','physics'],['reverse-linked-list','cs']]){
 test(`four-activity slice: ${id} numerical facts and independent browser checkpoint`,async({browser})=>{
  const a=await browser.newContext(),b=await browser.newContext(),pa=await a.newPage(),pb=await b.newPage();
  try{await login(a,pa,id);await pa.goto(courseURL(id,lab));await settled(pa);await pa.getByRole('button',{name:'Start / resume account course'}).click();await settled(pa);await advance(pa);await advance(pa);
   const answer=await pa.evaluate(async activity=>{const p=(await(await fetch('/api/v1/learning/progress/'+activity)).json()).progress[0],path='/src/account/checkpoint.ts',m=await import(path);return m.checkpointAnswer(activity,p.checkpoint,false);},id);
   await pa.getByRole('textbox',{name:'Account course answer'}).fill(String(answer));await pa.getByRole('button',{name:'Check and record answer'}).click();await settled(pa);await advance(pa);
   if(id==='math-derivatives')await pa.getByRole('spinbutton',{name:'Point a',exact:true}).fill('2');
   if(id==='uniform-electric-field')await pa.locator('#plugin-ey').fill('200');
   if(id==='reverse-linked-list')await pa.getByRole('button',{name:'Next step',exact:true}).click();
   await pa.getByRole('button',{name:'Record course exploration'}).click();await settled(pa);
   const checkpoint=await pa.evaluate(async activity=>(await(await fetch('/api/v1/learning/progress/'+activity)).json()).progress[0].checkpoint,id);
   await login(b,pb,id);await pb.goto(courseURL(id,lab));await settled(pb);
   if(id==='math-derivatives')await expect(pb.getByRole('spinbutton',{name:'Point a',exact:true})).toHaveValue('2');
   if(id==='uniform-electric-field')await expect(pb.locator('#plugin-ey')).toHaveValue('200');
   if(id==='reverse-linked-list')await expect(pb.locator('#cs-timeline')).toHaveValue(String(checkpoint.step));
   await advance(pa);
   const practice=await pa.evaluate(async({activity,cp})=>{const path='/src/account/checkpoint.ts',m=await import(path);return m.checkpointAnswer(activity,cp,true);},{activity:id,cp:checkpoint});
   await pa.getByRole('textbox',{name:'Account course answer'}).fill(String(practice));await pa.getByRole('button',{name:'Check and record answer'}).click();await settled(pa);await advance(pa);await advance(pa);await pa.getByRole('button',{name:'Complete this course',exact:true}).click();await settled(pa);
  }finally{await a.close();await b.close();}
 });
}

test('account switch preserves A pending queue but never sends or displays it as B',async({browser})=>{
 const context=await browser.newContext(),page=await context.newPage();
 try{await login(context,page,'switch-a');await page.goto(courseURL('ml-attention'));await settled(page);await page.getByRole('button',{name:'Start / resume account course'}).click();await settled(page);
  await context.route('**/api/v1/learning/events',route=>route.abort());await context.setOffline(true);await page.getByRole('button',{name:'Continue course',exact:true}).click();await expect(page.getByTestId('account-sync-status')).toHaveAttribute('data-sync-state','pending');
  const owner=await page.evaluate(()=>Object.keys(localStorage).find(k=>k.startsWith('vibelearning.account-sync.v2:'))!);
  await context.setOffline(false);await page.locator('.account-panel summary').click();await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('link',{name:'Continue with Google'})).toBeVisible();
  await context.unroute('**/api/v1/learning/events');await login(context,page,'switch-b');await page.goto(courseURL('ml-attention'));await settled(page);
  const result=await page.evaluate(async key=>({pending:JSON.parse(localStorage.getItem(key)!).events.length,summary:(await(await fetch('/api/v1/learning/dashboard')).json()).summary}),owner);
  expect(result.pending).toBeGreaterThan(0);expect(result.summary.started).toBe(0);await page.getByRole('button',{name:'Free exploration',exact:true}).click();await expect(page.getByRole('spinbutton',{name:'inputA 0',exact:true})).toHaveValue('1');
 }finally{await context.close();}
});

test('actual local backend server restart retains database history and session',async({browser})=>{
 const context=await browser.newContext(),page=await context.newPage();
 try{await login(context,page,'restart');await page.goto(courseURL('ml-attention'));await settled(page);await page.getByRole('button',{name:'Start / resume account course'}).click();await settled(page);await advance(page);
 const before=await context.request.get(base+'/api/v1/learning/dashboard');expect((await before.json()).summary.started).toBe(1);
 await context.request.post(base+'/api/__m52_restart');await expect.poll(async()=>{try{return (await(await context.request.get(base+'/api/__m52_restart')).json()).count;}catch{return 0;}},{timeout:10000}).toBe(1);
 await page.reload();await settled(page);await expect(page.getByRole('heading',{name:'2. Concepts',exact:true})).toBeVisible();
 }finally{await context.close();}
});

 test('mobile account controls remain reachable without shifting the learning stage',async({browser})=>{const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage();try{await p.goto(base+'/?demo=local&lab=math&topic=math-derivatives&open=lab');await expect(p.locator('.math-lab')).toBeVisible();await p.locator('.account-panel summary').click();await expect(p.getByRole('link',{name:'Continue with Google'})).toBeVisible();expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await p.screenshot({path:'/tmp/vibelearning-m52-account-mobile.png'});}finally{await c.close();}});

test('logout aborts an in-flight sync without acknowledging or losing the old account queue',async({browser})=>{
 const c=await browser.newContext(),p=await c.newPage();let release:()=>void=()=>{},held=false;
 try{await login(c,p,'logout-flight');await p.goto(courseURL('ml-attention'));await settled(p);await p.getByRole('button',{name:'Start / resume account course'}).click();await settled(p);
  const gate=new Promise<void>(resolve=>{release=resolve;});await c.route('**/api/v1/learning/events',async route=>{held=true;await gate;await route.abort().catch(()=>{});});
  await p.getByRole('button',{name:'Continue course',exact:true}).click();await expect.poll(()=>held).toBe(true);
  await p.locator('.account-panel summary').click();await p.getByRole('button',{name:'Sign out',exact:true}).click();await expect(p.getByRole('link',{name:'Continue with Google'})).toBeVisible();release();
  const pending=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('vibelearning.account-sync.v2:')).flatMap(k=>JSON.parse(localStorage.getItem(k)!).events));expect(pending).toHaveLength(1);
  const response=await c.request.get(base+'/api/v1/learning/export');expect(response.status()).toBe(401);
 }finally{release();await c.close();}
});

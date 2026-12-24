import {test,expect,type Page} from '@playwright/test';
const ready=async(page:Page)=>{await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.waitForTimeout(300);};
// Portfolio/report screenshots. Run: npx playwright test e2e/m6-screenshots.spec.ts --project=chromium
test.skip(!(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.M6_SCREENSHOTS,'set M6_SCREENSHOTS=1 to regenerate docs/screenshots/m6');
const out='../docs/screenshots/m6/';
test('M6.1 pages',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/?view=welcome');await ready(page);await page.screenshot({path:out+'m61-home-onboarding.png'});
 await page.goto('/catalog?domain=engineering');await ready(page);await page.screenshot({path:out+'m61-catalog.png',fullPage:false});
 await page.goto('/catalog/cs/data-structures');await ready(page);await page.screenshot({path:out+'m61-topic.png'});
 await page.goto('/experiment');await ready(page);await page.screenshot({path:out+'m61-experiment-hub.png'});
 await page.goto('/settings');await ready(page);await page.screenshot({path:out+'m61-settings.png'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/catalog?subject=chemistry');await ready(page);await page.screenshot({path:out+'m61-catalog-mobile.png'});
});

// M6.2: synthetic history (clearly test data) seeded through the app's own crash-journal replay,
// so every row passes the same validation as real segments.
const NOW=Date.parse('2026-12-15T21:30:00+08:00'),ACCOUNT='11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222';
function seed(scope:string){
 const acts:[string,string,string][]=[['bst','cs','interactive'],['quick-sort','cs','interactive'],['virtual-memory','cs','interactive'],['math-derivatives','math','interactive'],['math-integrals','math','interactive'],['kepler-orbital-mechanics','physics','experiment'],['double-slit-interference','physics','experiment'],['ml-attention','ml','interactive'],['ml-gradient-descent','ml','interactive']];
 let r=7;const rnd=()=>(r=(r*48271)%2147483647)/2147483647;const segs:unknown[]=[];
 for(let back=200;back>=0;back--){
  const day=new Date(NOW+8*3600e3-back*864e5).toISOString().slice(0,10),dow=new Date(day+'T00:00:00Z').getUTCDay();
  const p=back<=5?1:back===6?0:(dow===0||dow===6)?.35:.62;if(rnd()>p)continue;
  const sessions=1+Math.floor(rnd()*(back<=5?2:3));
  for(let k=0;k<sessions;k++){const [a,s,kind]=acts[Math.floor(rnd()*acts.length)],mins=back===0?[14,9][k]??6:4+Math.floor(rnd()*26);
   const start=Date.parse(day+'T00:00:00+08:00')+(back===0?(19+k)*3600e3:(9+k*4)*3600e3+Math.floor(rnd()*3)*3600e3);
   segs.push({v:1,id:`seed-${back}-${k}`,scope,day,tz:'Asia/Shanghai',activityId:a,subjectId:s,kind,startedAt:start,endedAt:start+mins*60e3+90e3,activeMs:mins*60e3});}
 }
 return segs;
}
async function seeded(page:Page,scope:string,language:'en'|'zh-CN',prefs:Record<string,unknown>={}){
 await page.clock.setFixedTime(NOW);
 await page.addInitScript(([segs,language,prefs])=>{if(sessionStorage.getItem('m62-seeded'))return;sessionStorage.setItem('m62-seeded','1');
  const all=segs as unknown[];for(let i=0;i<all.length;i+=40)localStorage.setItem('vibelearning.learning-time.journal.v1:seed-'+i,JSON.stringify(all.slice(i,i+40)));
  localStorage.setItem('vibelearning.language.v1',language as string);
  localStorage.setItem('vibelearning.preferences.v1',JSON.stringify({version:1,onboarded:true,stage:'undergrad',interests:['cs','math'],goal:'exam',examDate:'2027-01-10',motion:'system',theme:'dark',dailyGoalMinutes:30,...(prefs as object)}));},[seed(scope),language,prefs] as const);
}
test.describe('M6.2 learning time',()=>{
 test.use({timezoneId:'Asia/Shanghai'});
 test('My learning (en, desktop) and the workspace indicator',async({page})=>{
  await page.setViewportSize({width:1280,height:900});await seeded(page,'anonymous','en');
  await page.goto('/me');await ready(page);await expect(page.getByTestId('lt-total')).not.toHaveAttribute('data-ms','0');await page.waitForTimeout(400);
  await page.screenshot({path:out+'m62-me.png',fullPage:true});
  await page.goto('/?demo=local&lab=cs&course=bst&topic=bst');await expect(page.getByTestId('learning-time-live')).toBeVisible();await page.waitForTimeout(800);
  await page.screenshot({path:out+'m62-workspace-indicator.png',clip:{x:0,y:0,width:1280,height:150}});
 });
 test('My learning (zh-CN, mobile)',async({page})=>{
  await page.setViewportSize({width:390,height:844});await seeded(page,'anonymous','zh-CN');
  await page.goto('/me');await ready(page);await expect(page.getByTestId('lt-total')).not.toHaveAttribute('data-ms','0');await page.waitForTimeout(400);
  await page.screenshot({path:out+'m62-me-zh-mobile.png',fullPage:true});
 });
 test('Signed-in dashboard',async({page,context})=>{
  await context.route('**/api/auth/me',r=>r.fulfill({json:{accountId:ACCOUNT,generation:0,expiresAt:4102444800,csrfToken:'csrf-shot'}}));
  await page.setViewportSize({width:1280,height:900});await seeded(page,`account:${ACCOUNT}:0`,'en');
  await page.goto('/');await expect(page.getByRole('heading',{name:'Today',level:1})).toBeVisible();await expect(page.getByTestId('today-ms')).not.toHaveAttribute('data-ms','0');await page.waitForTimeout(400);
  await page.screenshot({path:out+'m62-dashboard.png',fullPage:true});
 });
});

test('M6.3 lesson player',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 const lp=async(id:string,steps:number)=>{await page.goto(`/interactive/${id}`);await expect(page.locator('main.lp')).toBeVisible();for(let i=0;i<steps;i++)await page.keyboard.press('ArrowRight');await page.waitForTimeout(300);};
 await lp('pl-evaluation-strategy',0);await page.locator('fieldset.lp-question').getByRole('button',{name:'1',exact:true}).click();await page.waitForTimeout(400);await page.screenshot({path:out+'m63-eval-predict-feedback.png'});
 await page.keyboard.press('ArrowRight');for(let i=0;i<4;i++)await page.getByRole('button',{name:'Next frame'}).click();await page.waitForTimeout(200);await page.screenshot({path:out+'m63-eval-explore.png'});
 await lp('pl-stack-heap',1);const r=page.getByRole('slider',{name:'Frame'});await r.fill('14');await page.waitForTimeout(300);await page.screenshot({path:out+'m63-stack-heap.png'});
 await lp('pl-garbage-collection',1);await page.getByRole('button',{name:'a leaves scope'}).click();await page.getByRole('button',{name:'b leaves scope'}).click();await page.getByRole('button',{name:'Reference counting'}).click();await page.waitForTimeout(200);await page.screenshot({path:out+'m63-gc-refcount-leak.png'});
 await lp('pl-dynamic-dispatch',1);await page.screenshot({path:out+'m63-dispatch.png'});
 await lp('industrial-revolution-timeline',1);await page.getByRole('button',{name:'1779: Spinning mule'}).click();await page.waitForTimeout(200);await page.screenshot({path:out+'m63-timeline.png'});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>localStorage.setItem('vibelearning.language.v1','zh-CN'));
 await lp('pl-evaluation-strategy',4);await page.screenshot({path:out+'m63-summary-zh-mobile.png',fullPage:true});
});

test('M6.4 lab bench',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});
 const fa=[0,1,2,3].map(i=>`full-adder-${i+1}`);
 const adder=[...[0,1,2,3].map(i=>({type:'place',kind:'full-adder',x:230+(i%2)*200,y:30+Math.floor(i/2)*200+(i%2)*90})),
  ...[0,1,2,3].flatMap(i=>[{type:'connect',a:{c:'A',port:`b${i}`},b:{c:fa[i],port:'a'}},{type:'connect',a:{c:'B',port:`b${i}`},b:{c:fa[i],port:'b'}},{type:'connect',a:{c:fa[i],port:'s'},b:{c:'S',port:`b${i}`}}]),
  {type:'connect',a:{c:'C0',port:'y'},b:{c:fa[0],port:'cin'}},...[0,1,2].map(i=>({type:'connect',a:{c:fa[i],port:'cout'},b:{c:fa[i+1],port:'cin'}})),{type:'connect',a:{c:fa[3],port:'cout'},b:{c:'C4',port:'a'}},
  {type:'set',input:'A',value:7},{type:'set',input:'B',value:9},{type:'test'}];
 const titr=[{type:'predict',volume:25},{type:'indicator',id:'phenolphthalein'},...Array.from({length:24},()=>({type:'add',volume:1})),{type:'drop',count:20},{type:'add',volume:2}];
 await page.addInitScript(([adder,titr])=>{if(sessionStorage.getItem('m64'))return;sessionStorage.setItem('m64','1');
  localStorage.setItem('vibelearning.lab-runs.v1',JSON.stringify({'digital-logic-adder:adder-4bit':{seed:1,params:{level:'adder-4bit'},actions:adder,cursor:(adder as unknown[]).length,hypothesis:'Each stage waits for the previous carry, so about 4 × one full adder.',conclusion:''},
   'acid-base-titration:main':{seed:1,params:{acid:'acetic',ca:0.1,va:25,cb:0.1,unknown:false},actions:titr,cursor:(titr as unknown[]).length,hypothesis:'n(acid) = 0.1 × 25 mL, so 25 mL of 0.1 M NaOH.',conclusion:''}}));
  localStorage.setItem('vibelearning.logic-levels.v1',JSON.stringify(['nand-universal','half-adder','full-adder']));},[adder,titr] as const);
 await page.goto('/experiment/acid-base-titration');await expect(page.locator('main.lab')).toBeVisible();await page.waitForTimeout(400);
 await page.screenshot({path:out+'m64-titration-overshoot.png'});
 await page.getByRole('button',{name:'Undo',exact:true}).click();await page.getByRole('button',{name:'Record end point'}).click();await page.waitForTimeout(300);
 await page.locator('.lab-notebook').screenshot({path:out+'m64-titration-notebook.png'});
 await page.goto('/experiment/digital-logic-adder?level=adder-4bit');await expect(page.getByTestId('carry-settle')).toBeVisible();await page.waitForTimeout(300);
 await page.screenshot({path:out+'m64-logic-4bit-adder.png'});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>localStorage.setItem('vibelearning.language.v1','zh-CN'));
 await page.goto('/experiment/acid-base-titration');await expect(page.locator('main.lab')).toBeVisible();await page.waitForTimeout(400);
 await page.screenshot({path:out+'m64-titration-zh-mobile.png'});
});

test('M6.5 review loop (local)',async({page})=>{
 const T0=Date.parse('2026-12-01T10:00:00+08:00'),DAY=86_400_000;
 await page.clock.install({time:T0+8*DAY});
 const ev=(contentId:string,daysAgo:number,correct:boolean,type='answer_submitted')=>({id:crypto.randomUUID(),eventVersion:3,eventType:type,occurredAt:T0+8*DAY-daysAgo*DAY,payload:type==='answer_submitted'?{contentId,correct,attempts:1,hintUsed:false}:{contentId,correct,attempts:1}});
 const log=[ev('pl-stack-heap',8,true),ev('pl-stack-heap',6,true),ev('pl-garbage-collection',7,false),ev('pl-garbage-collection',7,true),ev('pl-evaluation-strategy',7,true,'prediction_made'),ev('pl-dynamic-dispatch',3,true),ev('acid-base-titration',2,true,'prediction_made')];
 await page.addInitScript(log=>{if(!localStorage.getItem('vibelearning.learning-evidence.v1:anonymous'))localStorage.setItem('vibelearning.learning-evidence.v1:anonymous',JSON.stringify(log));},log);
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/');await expect(page.getByTestId('return-panel')).toBeVisible();await page.waitForTimeout(300);
 await page.getByTestId('return-panel').screenshot({path:out+'m65-welcome-back.png'});
 await page.goto('/review');await expect(page.getByTestId('review-item').first()).toBeVisible();await page.waitForTimeout(900);
 await page.screenshot({path:out+'m65-review-local.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>localStorage.setItem('vibelearning.language.v1','zh-CN'));
 await page.goto('/review');await expect(page.getByTestId('review-item').first()).toBeVisible();await page.waitForTimeout(900);
 await page.screenshot({path:out+'m65-review-zh-mobile.png',fullPage:true});
});

test('M6.6 circuit, home, light theme',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('/');await expect(page.getByTestId('first-units')).toBeVisible();await page.waitForTimeout(500);
 await page.screenshot({path:out+'m66-home.png',fullPage:true});
 await page.goto('/experiment/rc-circuit-basics?task=rc');await page.getByLabel('Prediction (s)').fill('1');await page.getByRole('button',{name:'Record prediction'}).click();
 await page.locator('[data-part=switch]').click();await page.getByRole('button',{name:'+2 s',exact:true}).click();await expect(page.getByTestId('sim-time')).toHaveText('t = 2.00 s');await page.waitForTimeout(300);
 await page.screenshot({path:out+'m66-circuit-rc.png'});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>localStorage.setItem('vibelearning.language.v1','zh-CN'));await page.goto('/experiment/rc-circuit-basics?task=rc');await expect(page.locator('main.lab')).toBeVisible();await page.waitForTimeout(500);
 await page.screenshot({path:out+'m66-circuit-zh-mobile.png',fullPage:true});
 await page.goto('/experiment/digital-logic-adder');await expect(page.locator('main.lab')).toBeVisible();await page.waitForTimeout(500);await page.screenshot({path:out+'m66-logic-zh-mobile.png'});
 await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>{localStorage.setItem('vibelearning.language.v1','en');const k='vibelearning.preferences.v1';localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)??'{"version":1}'),onboarded:true,theme:'light'}));});
 await page.goto('/experiment/acid-base-titration');await expect(page.locator('main.lab')).toBeVisible();await page.waitForTimeout(500);await page.screenshot({path:out+'m66-titration-light.png'});
});

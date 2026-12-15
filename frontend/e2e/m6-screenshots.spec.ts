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

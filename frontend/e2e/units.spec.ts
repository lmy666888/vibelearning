import {expect,test,type Page} from '@playwright/test';
/** The six units on the new page, used the way a learner does: on a phone, from the first screen to the recap. */
const primary='.u-primary',where='.u-title p';
const watch=(page:Page)=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));return errors;};
const fits=(page:Page)=>page.evaluate(()=>[document.documentElement,document.querySelector('.u-main')!].every(e=>e.scrollWidth<=e.clientWidth+1));
/** Tries things on the page, as a curious learner would, until “Continue” opens. */
async function tinker(page:Page){
 const next=page.locator(primary),tries:(()=>Promise<unknown>)[]=[
  ()=>page.getByRole('button',{name:'Record this reading'}).click({timeout:500}),
  ()=>page.getByRole('button',{name:'Next moment'}).click({timeout:800}),
  async()=>{const list=page.getByLabel('Your numbers');await list.fill('1, 2, 3',{timeout:500});await page.getByRole('button',{name:'Use these numbers'}).click();},
  ()=>page.locator('.u-main input[type=checkbox]:enabled').first().click({timeout:500}),
  ()=>page.locator('.u-main input[type=range]').first().press('ArrowRight',{timeout:800}),
  ()=>page.locator('.u-main .u-segmented button[aria-pressed=false], .u-main .u-row button[aria-pressed=false]').first().click({timeout:800}),
  ()=>page.locator('.u-main [role=switch]').first().click({timeout:800}),
  ()=>page.locator('.u-main .u-button[data-main]').first().click({timeout:800}),
  ()=>page.locator('.u-main .u-button').first().click({timeout:800}),
 ];
 for(const t of tries){await t().catch(()=>{});if(await next.isEnabled())return;}
}
/** Walks to the recap. Wrong answers are allowed; each choice is tried until one is right. */
async function finish(page:Page,seen?:(step:string)=>Promise<void>){
 const next=page.locator(primary),visited:string[]=[];
 for(let i=0;i<60;i++){
  const at=(await page.locator(where).innerText()).trim(),label=await next.innerText();if(visited.at(-1)!==at){visited.push(at);expect(await fits(page),at).toBe(true);await seen?.(at);}
  if(/Next unit|Next$/.test(label)&&await page.locator('.u-review').isVisible())return visited;
  if(label==='Check'||await page.locator('.u-main [role=radiogroup]').count()&&await next.isDisabled()){
   const groups=page.locator('.u-main [role=radiogroup]'),n=await groups.count();
   for(let g=0;g<n;g++){const radios=groups.nth(g).getByRole('radio');if(label!=='Check'){await radios.first().click();continue;}
    const k=tried.get(at+await groups.nth(g).innerText())??0;tried.set(at+await groups.nth(g).innerText(),k+1);await radios.nth(k%await radios.count()).click();}
   await next.click();continue;
  }
  if(await next.isDisabled())await tinker(page);
  await expect(next,at).toBeEnabled();await next.click();
 }
 throw Error('did not reach the end: '+visited.join(' > '));
}
const tried=new Map<string,number>();
test.beforeEach(()=>tried.clear());

test('a newcomer finishes the two starter units, lands on the review page and then needs no more tips',async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:393,height:852});await page.goto('/');
 await page.getByTestId('first-units').getByRole('link',{name:/Min heap/i}).click();await expect(page).toHaveURL(/\/interactive\/min-heap$/);
 let tips=0;const count=async()=>{tips+=await page.locator('.u-coach').count();};
 await finish(page,count);await expect(page.locator('.u-next')).toContainText(/electric field/i);await page.locator(primary).click();await expect(page).toHaveURL(/\/experiment\/uniform-electric-field$/);
 await expect(page.locator(where)).toContainText('Step 1 of');await finish(page,count);expect(tips).toBeGreaterThanOrEqual(5);
 await page.locator(primary).click();await expect(page).toHaveURL(/\/review\?from=first$/);await expect(page.getByTestId('review-first')).toBeVisible();
 await expect(page.getByTestId('review-concepts').getByRole('row')).toHaveCount(3); // heading and two units
 await page.goto('/interactive/math-bayes');let later=0;await finish(page,async()=>{later+=await page.locator('.u-coach').count();});expect(later).toBe(0);
 await page.goto('/');await expect(page.getByTestId('first-units')).toHaveCount(0);await page.goto('/me');for(const id of ['min-heap','uniform-electric-field','math-bayes'])await expect(page.locator(`a[href="/me/unit/${id}"]`)).toContainText('Done');
 expect(errors).toEqual([]);
});
for(const path of ['interactive/dl-datapath','experiment/line-robot'])test(`${path} can be finished on a phone`,async({page})=>{
 test.setTimeout(60000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/'+path);await finish(page);expect(errors).toEqual([]);
});

const task=(page:Page,name:string|RegExp)=>page.locator('.u-main').getByRole('button',{name});
/** Opens a unit at a step, as if the steps before had been done. */
async function openAt(page:Page,path:string,at:string,visited:string[]){
 const id=path.split('/')[1];await page.goto('/settings');await page.evaluate(([id,at,visited])=>localStorage.setItem('vibelearning.unit-progress.v1',JSON.stringify({v:1,units:{[id as string]:{at,visited,skipped:[],remedied:[],guesses:{},touched:[],finished:[],ladder:{level:0,misses:0,done:false},answers:{},done:false,changed:1}}})),[id,at,visited] as const);
 await page.goto('/'+path);await expect(page.locator('.u-card')).toBeVisible();
}
test('logic: a half adder is wired from lists on a phone, fails first, then passes and stays passed',async({page})=>{
 await page.setViewportSize({width:375,height:667});await openAt(page,'experiment/digital-logic-adder','lab',['intro','predict','explore','explain']);
 const next=page.locator(primary);await expect(next).toBeDisabled();await task(page,/Half adder/i).first().click();await task(page,'+ OR').click();await task(page,'+ AND').click();await page.getByText('Connect by choosing from lists').click();
 const from=page.locator('.u-main select').nth(0),to=page.locator('.u-main select').nth(1),wire=async(a:string,b:string)=>{await from.selectOption(a);await to.selectOption(b);await task(page,'Connect').click();};
 for(const [a,b] of [['A.y','or-1.a'],['B.y','or-1.b'],['A.y','and-2.a'],['B.y','and-2.b'],['or-1.y','S.a'],['and-2.y','C.a']])await wire(a,b);
 await task(page,'Test my circuit').click();const result=page.locator('.u-main .u-feedback').last();await expect(result).toContainText('1 of 4');
 // The OR gate is the mistake. Take it out and use XOR.
 await page.locator('[data-id="or-1"]').first().click();await task(page,'Remove part').click();await task(page,'+ XOR').click();const x=(await to.locator('option').evaluateAll(o=>o.map(e=>(e as HTMLOptionElement).value))).find(v=>v.startsWith('xor'))!.split('.')[0];
 for(const [a,b] of [['A.y',`${x}.a`],['B.y',`${x}.b`],[`${x}.y`,'S.a']])await wire(a,b);
 await task(page,'Test my circuit').click();await expect(result).toContainText('4');await expect(next).toBeEnabled();expect(await page.evaluate(()=>localStorage.getItem('vibelearning.logic-levels.v1'))).toContain('half-adder');
 await page.reload();await expect(next).toBeEnabled();expect(await fits(page)).toBe(true);
});
test('processor: the program ends with the sum in memory',async({page})=>{
 await openAt(page,'interactive/dl-datapath','visualize',['intro','predict']);const more=page.getByRole('button',{name:'Next moment'});for(let i=0;i<60&&await more.isEnabled();i++)await more.click();await expect(page.locator('.u-main')).toContainText('21');
});
test('robot: the pull of the worn wheel is worked out from a drive',async({page})=>{
 await openAt(page,'experiment/line-robot','lab',['intro','predict','explore','explain']);const slide=(name:RegExp,v:number)=>page.getByRole('slider',{name}).fill(String(v));
 await slide(/^P/,10);await slide(/^D/,6);await task(page,/^Drive for/).click();const left=parseFloat((await page.locator('.u-readout dd').nth(2).innerText()).replace('−','-'));
 await page.locator('.u-main input.u-field').first().fill('5');await task(page,'Check').click();await expect(page.locator('.u-tests li').nth(1)).toHaveAttribute('data-passed','false');
 await page.locator('.u-main input.u-field').first().fill((10*left/1000).toFixed(3));await task(page,'Check').click();await expect(page.locator('.u-tests li').nth(1)).toHaveAttribute('data-passed','true');
 await page.reload();await expect(page.locator('.u-tests li').nth(1)).toHaveAttribute('data-passed','true');
 await slide(/^P/,20);await slide(/^D/,10);await slide(/^I/,8);await task(page,/^Drive for/).click();await task(page,'0.6 m/s').click();await task(page,/^Drive for/).click();await expect(page.locator('.u-tests li').last()).toHaveAttribute('data-passed','true'); // one set of knobs, both speeds
});
test('the tutor answers typed questions on any step, names its source and sends nothing away',async({page})=>{
 const sent:string[]=[];await openAt(page,'interactive/min-heap','visualize',['intro','predict']);page.on('request',r=>{if(r.method()==='POST')sent.push(r.url()+(r.postData()??''));});
 await page.getByRole('button',{name:'Ask',exact:true}).click();const box=page.getByRole('textbox',{name:/question/i}),reply=page.locator('.u-reply').last(),ask=async(q:string)=>{await box.fill(q);await box.press('Enter');};
 await ask('why swap with the smaller child');await expect(reply).toContainText('From this lesson');
 await ask('explain what is happening now');await expect(reply).toContainText('Worked out from this page');
 await ask('what is the weather today');await expect(reply).not.toContainText('From this lesson');
 expect(sent.join()).not.toMatch(/weather|smaller%20child|smaller child/);
});
test('old addresses, old progress and one record per unit',async({page})=>{
 await page.goto('/settings');await page.evaluate(()=>localStorage.setItem('vibelearning.course-progress.v1',JSON.stringify({version:1,courses:{'min-heap':{version:1,stage:3,completed:false,receipts:[]}}})));
 await page.goto('/?demo=local&lab=cs&course=min-heap&topic=min-heap');await expect(page).toHaveURL(/\/interactive\/min-heap$/);await expect(page.locator(where)).toContainText('Step 3 of 9');
 await page.goto('/?demo=local&lab=cs');await expect(page).toHaveURL(/\/catalog\/cs$/);await expect(page.getByTestId('content-min-heap')).toContainText('In progress');
 await page.goto('/me/unit/min-heap');await page.getByRole('button',{name:'Clear this unit'}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await expect(page.getByText('Cleared.')).toBeVisible();
 await page.goto('/interactive/min-heap');await page.getByRole('button',{name:'More'}).click();await page.getByRole('link',{name:/Original lab page/}).click();await expect(page.locator('.cs-shell')).toBeVisible();
});
test('logic: a full adder and a 4-bit adder from packaged parts, whose last carry takes 4 × 3 units',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:1440,height:1000});await openAt(page,'experiment/digital-logic-adder','lab',['intro','predict','explore','explain']);
 await page.getByText('Connect by choosing from lists').click();const from=page.locator('.u-main select').nth(0),to=page.locator('.u-main select').nth(1),wire=async(a:string,b:string)=>{await from.selectOption(a);await to.selectOption(b);await task(page,'Connect').click();},parts=async(type:string)=>[...new Set((await to.locator('option').evaluateAll(o=>o.map(e=>(e as HTMLOptionElement).value.split('.')[0]))).filter(v=>new RegExp(`^${type}-\\d+$`).test(v)))];
 const open=async(name:RegExp)=>{await page.getByRole('group',{name:'Tasks'}).getByRole('button',{name}).click();if(!await from.isVisible())await page.getByText('Connect by choosing from lists').click();},result=page.locator('.u-main .u-feedback').last();
 await open(/Full adder/);for(const k of [/^\+ half adder/i,/^\+ half adder/i,/^\+ OR$/])await task(page,k).click();
 const [h1,h2]=await parts('half-adder'),[o]=await parts('or');
 for(const [a,b] of [['A.y',`${h1}.a`],['B.y',`${h1}.b`],[`${h1}.s`,`${h2}.a`],['Cin.y',`${h2}.b`],[`${h2}.s`,'S.a'],[`${h1}.c`,`${o}.a`],[`${h2}.c`,`${o}.b`],[`${o}.y`,'Cout.a']])await wire(a,b);
 await task(page,'Test my circuit').click();await expect(result).toContainText('all 8 cases are right');
 await open(/4-bit|four/i);for(let i=0;i<4;i++)await task(page,/^\+ full adder/i).click();const fa=await parts('full-adder');expect(fa).toHaveLength(4);
 for(let i=0;i<4;i++){await wire(`A.b${i}`,`${fa[i]}.a`);await wire(`B.b${i}`,`${fa[i]}.b`);await wire(`${fa[i]}.s`,`S.b${i}`);}
 await wire('C0.y',`${fa[0]}.cin`);for(let i=0;i<3;i++)await wire(`${fa[i]}.cout`,`${fa[i+1]}.cin`);await wire(`${fa[3]}.cout`,'C4.a');
 await task(page,'Test my circuit').click();await expect(result).toContainText('all 512 cases are right');
 await expect(page.locator('.u-main')).toContainText('12 = 4 places × 3 units each.');
 for(const n of ['A: 1','A: 2','A: 4','B: 1','B: 8'])await page.getByRole('switch',{name:n,exact:true}).click(); // 7 + 9
 await expect(page.locator('.u-readout').filter({hasText:'C4'})).toHaveText(/S\s*0\s*C4\s*1/);
});
test('works at a local network address, where the browser has no randomUUID',async({page})=>{
 test.setTimeout(60000);const errors=watch(page);await page.addInitScript(()=>{Object.defineProperty(Crypto.prototype,'randomUUID',{value:undefined,configurable:true});});
 await page.setViewportSize({width:393,height:852});await page.goto('/interactive/math-bayes');await finish(page);expect(errors).toEqual([]);
});

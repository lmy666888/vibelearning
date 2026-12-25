import {switchLab} from './site';
import {test,expect,type Page} from '@playwright/test';
const route='/?demo=local&lab=math&topic=math-derivatives&open=lab';
const journey=(page:Page)=>page.getByRole('region',{name:'Your learning journey',exact:true});
async function ask(page:Page){const a=page.getByRole('region',{name:'Learning Assistant',exact:true});await a.getByRole('button',{name:'Learning Assistant',exact:true}).click();await a.getByRole('button',{name:'Use selected concept',exact:true}).click();await a.getByRole('button',{name:'Ask locally',exact:true}).click();await expect(a.getByTestId('assistant-answer')).toContainText('not generative AI');return a;}
for(const width of [320,375,390,430,768,1024,1440])for(const language of ['en','zh-CN'])test(`landing and derivative layout ${width}px ${language}`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:900});await page.goto('/?view=welcome');
 if(language==='zh-CN')await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('zh-CN');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const start=page.getByRole('button',{name:language==='en'?'Start with calculus':'从微积分开始',exact:false});await start.click();await expect(page).toHaveURL(/\/interactive\/math-derivatives$/);await expect(page.locator('.u-card')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.goto(route);
 const graph=page.getByTestId('math-graph');await expect(graph).toBeVisible();await graph.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const h=page.getByRole('spinbutton',{name:language==='en'?'Secant interval h':'割线间隔 h',exact:true});await h.fill('.01');await h.press('Tab');await expect(page.getByTestId('math-secant')).toHaveText('2.01');await expect(page.getByTestId('math-derivative')).toHaveText('2');
 await graph.focus();await graph.press('ArrowRight');expect(await graph.evaluate(e=>getComputedStyle(e).touchAction)).toBe('none');
 await page.getByRole('region',{name:language==='en'?'Learning Assistant':'学习助手',exact:true}).getByRole('button',{name:language==='en'?'Learning Assistant':'学习助手',exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:language==='en'?'Close assistant':'关闭助手',exact:true}).click();
 await page.reload();await expect(h).toHaveValue('0.01');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('first-time ordinary derivative journey needs no fabricated errors, preserves resource return and saves feedback locally',async({page,context})=>{
 const external:string[]=[],posts:string[]=[];page.on('request',r=>{if(!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/))external.push(r.url());if(r.method()==='POST')posts.push(r.url());});
 await page.goto('/');await page.getByRole('button',{name:'Start with calculus',exact:false}).click();await expect(page.locator('.u-card')).toBeVisible();await page.goto(route);const a=await ask(page);
 await expect(a.locator('[data-content-review="human_review_required"]')).toContainText('pending');
 await a.getByRole('button',{name:'Expand video learning',exact:true}).click();// Explicit fallback link is available without loading an iframe.
 await expect(a.getByRole('link',{name:'Open original video page · YouTube',exact:true})).toHaveAttribute('rel','noopener noreferrer');await expect(page.locator('iframe')).toHaveCount(0);
 await a.getByRole('checkbox',{name:'Only human-reviewed resources',exact:true}).check();await expect(a).toContainText('No suitable reviewed resource');
 await a.getByRole('button',{name:'Go to existing lesson',exact:true}).click();const j=journey(page);
 await j.getByRole('radio',{name:'2',exact:true}).check();await j.getByRole('button',{name:'Check answer',exact:true}).click();await j.getByRole('button',{name:'Continue lesson',exact:true}).click();
 await j.getByRole('button',{name:'Use lesson setup (resets current visualization)',exact:true}).click();await page.getByRole('spinbutton',{name:'Secant interval h',exact:true}).fill('.5');await j.getByRole('button',{name:'Record observation',exact:true}).click();await j.getByRole('button',{name:'Continue lesson',exact:true}).click();
 await j.getByRole('button',{name:'Load practice baseline',exact:true}).click();await page.getByRole('spinbutton',{name:'Secant interval h',exact:true}).fill('.01');await j.getByRole('button',{name:'Record observation',exact:true}).click();await j.getByRole('radio',{name:'2.01; the analytical derivative is 2',exact:true}).check();await j.getByRole('button',{name:'Check answer',exact:true}).click();
 await j.getByRole('button',{name:'Continue lesson',exact:true}).click();await j.getByRole('button',{name:'Continue lesson',exact:true}).click();await j.getByRole('button',{name:'Mark lesson complete',exact:true}).click();
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('vibelearning.learning-evidence.v1')!).events);expect(stored.some((e:{outcome:string})=>e.outcome==='incorrect')).toBe(false);
 await page.reload();await expect(j).toContainText('Lesson completed');await page.getByText('Optional product feedback',{exact:true}).click();await page.getByRole('button',{name:'Save feedback locally',exact:true}).click();await expect(page.getByText('Saved locally · Not sent. No server received this feedback.',{exact:true})).toBeVisible();expect(external).toEqual([]);expect(posts).toEqual([]);
 await page.goto('/');await expect(page).toHaveURL(/\/interactive\/math-derivatives$/);await page.goto(route);await expect(page.getByTestId('math-secant')).toHaveText('2.01');
});
test('home and explicit legacy deep links preserve browser history and language',async({page})=>{
 await page.goto('/?view=welcome');await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('zh-CN');await page.getByRole('button',{name:'从微积分开始',exact:false}).click();await expect(page.locator('.u-card')).toBeVisible();await page.goto(route);await switchLab(page,'cs');await expect(page.locator('.cs-shell')).toBeVisible();await page.evaluate(()=>history.go(-3));await expect(page.getByTestId('math-graph')).toBeVisible();await page.goBack();await expect(page).toHaveURL(/\/interactive\/math-derivatives$/);await page.goBack();await expect(page.getByRole('button',{name:'从微积分开始',exact:false})).toBeVisible();await page.goForward();await expect(page.locator('.u-card')).toBeVisible();await page.goForward();await expect(page.getByTestId('math-graph')).toBeVisible();await page.goto('/?context=v1');await expect(page.getByRole('heading',{level:1})).toBeVisible();
});
test('explicit local debug sees only allowlisted metadata, no prompt or source; keyboard and reduced-motion work',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(route);
 await page.evaluate(async()=>{const path='/src/analytics/index.ts',m=await import(path);(globalThis as unknown as {__m45:unknown}).__m45=m.inspectLocally();});
 const a=await ask(page);await a.getByRole('textbox').fill('PRIVATE_PROMPT_SENTINEL password');await a.getByRole('button',{name:'Ask locally',exact:true}).click();await expect(a.getByTestId('assistant-answer')).toContainText('does not cover');await a.getByRole('textbox').press('Escape');
 const events=await page.evaluate(()=>(globalThis as unknown as {__m45:{events:unknown[]}}).__m45.events);expect(events.length).toBeGreaterThan(0);expect(JSON.stringify(events)).not.toContain('PRIVATE_PROMPT_SENTINEL');expect(JSON.stringify(events)).not.toContain('password');expect(events.some((e:unknown)=>(e as {name:string;data:{result?:string}}).name==='tutor_response_received'&&(e as {data:{result?:string}}).data.result==='unsupported')).toBe(true);
 await page.evaluate(()=>Object.freeze((globalThis as unknown as {__m45:{events:unknown[]}}).__m45.events));await a.getByRole('button',{name:'Learning Assistant',exact:true}).click();await a.getByRole('button',{name:'Use selected concept',exact:true}).click();await a.getByRole('button',{name:'Ask locally',exact:true}).click();await expect(a.getByTestId('assistant-answer')).toContainText('secant-derivative');
 await page.goto('/?demo=local&lab=cs&open=lab');await page.getByRole('button',{name:'My Solution',exact:true}).click();await page.getByRole('button',{name:'Use plain editor',exact:true}).click();await page.getByLabel('Python source code',{exact:true}).fill('# PRIVATE_CODE_SENTINEL');
 await page.evaluate(async()=>{const path='/src/analytics/index.ts',m=await import(path);(globalThis as unknown as {__m45:unknown}).__m45=m.inspectLocally();});await ask(page);
 const cs=await page.evaluate(()=>(globalThis as unknown as {__m45:{events:unknown[]}}).__m45.events);expect(JSON.stringify(cs)).not.toContain('PRIVATE_CODE_SENTINEL');
});

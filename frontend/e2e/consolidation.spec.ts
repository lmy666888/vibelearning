import {switchLab} from './site';
import {test,expect,type Page} from '@playwright/test';
const assistant=(p:Page)=>p.getByRole('region',{name:'Learning Assistant',exact:true});
const journey=(p:Page)=>p.getByRole('region',{name:'Your learning journey',exact:true});
async function ask(p:Page){
 const a=assistant(p);await a.getByRole('button',{name:'Learning Assistant',exact:true}).click();
 await a.getByRole('button',{name:'Use selected concept',exact:true}).click();await a.getByRole('button',{name:'Ask locally',exact:true}).click();
 await expect(a.getByTestId('learning-loop')).toHaveAttribute('data-session-schema','1');return a;
}
async function derivativeError(p:Page){
 const j=journey(p);await j.getByRole('button',{name:'Guided lesson',exact:true}).click();await j.getByRole('button',{name:'3. Predict',exact:true}).click();
 await j.getByRole('radio',{name:'2',exact:true}).check();await j.getByRole('button',{name:'Check answer',exact:true}).click();
 await j.getByRole('button',{name:'Continue lesson',exact:true}).click();await j.getByRole('button',{name:'Use lesson setup (resets current visualization)',exact:true}).click();
 await p.getByRole('spinbutton',{name:'Secant interval h',exact:true}).fill('0.5');await j.getByRole('button',{name:'Record observation',exact:true}).click();
 await j.getByRole('button',{name:'Continue lesson',exact:true}).click();await j.getByRole('button',{name:'Load practice baseline',exact:true}).click();
 await p.getByRole('spinbutton',{name:'Secant interval h',exact:true}).fill('0.01');await j.getByRole('button',{name:'Record observation',exact:true}).click();
 await j.getByRole('radio',{name:'Exactly 2 for this finite h',exact:true}).check();await j.getByRole('button',{name:'Check answer',exact:true}).click();
}
for(const lab of ['math','physics','cs'] as const)test(`${lab}: review disclosure, safe video return, two original items and saved resume`,async({page,context})=>{
 const posts:string[]=[];page.on('request',r=>{if(r.method()==='POST')posts.push(r.postData()??'');});
 // Mock navigation destination only: no external video or educational review is claimed here.
 await context.route('https://www.youtube.com/**',r=>r.fulfill({contentType:'text/html',body:'<p>Mock navigation destination only</p>'}));
 await page.goto(lab==='math'?'/?demo=local&lab=math&topic=math-derivatives&open=lab':lab==='cs'?'/?demo=local&lab=cs&open=lab':'/?demo=local&lab=physics&open=lab');
 if(lab==='math')await derivativeError(page);
 if(lab==='physics'){await page.locator('#plugin-charge').fill('2');await page.locator('#plugin-charge').fill('-2');}
 if(lab==='cs'){
  await page.getByRole('button',{name:'Next step',exact:true}).click();await page.getByRole('button',{name:'My Solution',exact:true}).click();
  await page.getByRole('button',{name:'Use plain editor',exact:true}).click();await page.getByLabel('Python source code',{exact:true}).fill('# M44_LOCAL_DRAFT_SENTINEL');
 }
 const a=await ask(page);await expect(a.locator('[data-content-review="automated_checked"]')).toContainText('Human educational review');
 await expect(a.locator('[data-content-review="human_review_required"]')).toContainText('pending');
 if(lab==='math'){await expect(a.getByTestId('assistant-answer')).toContainText('secant=2.01');await expect(a.getByTestId('assistant-answer')).toContainText('derivative=2');}
 if(lab==='physics'){await expect(a.getByTestId('assistant-answer')).toContainText('-0.4');await expect(a.getByTestId('assistant-answer')).toContainText('N; a=');}
 if(lab==='cs')await expect(a.getByTestId('assistant-context')).not.toContainText('M44_LOCAL_DRAFT_SENTINEL');
 await a.getByRole('button',{name:'Expand video learning',exact:true}).click();const wait=page.waitForEvent('popup');
 await a.getByRole('link',{name:'Open original video page · YouTube',exact:true}).click();await(await wait).close();
 await a.getByRole('button',{name:'Return to Lab · Continue Practicing',exact:true}).click();
 if(lab==='math')await expect(page.getByRole('spinbutton',{name:'Secant interval h',exact:true})).toHaveValue('0.01');
 if(lab==='physics')await expect(page.locator('#plugin-charge')).toHaveValue('-2');
 if(lab==='cs')await expect(page.getByLabel('Python source code',{exact:true})).toHaveValue('# M44_LOCAL_DRAFT_SENTINEL');
 await a.getByRole('button',{name:'Continue Practicing',exact:true}).click();const j=journey(page);
 await j.getByRole('radio',{name:lab==='math'?'2':lab==='physics'?'+0.4 m/s² (along the field)':'prev — the already reversed prefix',exact:true}).check();
 await j.getByRole('button',{name:'Check answer',exact:true}).click();await a.getByRole('button',{name:'Learning Assistant',exact:true}).click();
 await a.getByRole('button',{name:'Continue to reassessment',exact:true}).click();const ra=a.getByRole('region',{name:'Targeted reassessment',exact:true});
 await ra.getByRole('button',{name:'Check My Understanding',exact:true}).click();
 await ra.getByRole('radio',{name:lab==='math'?'(4.5, 4)':lab==='physics'?'−0.6 m/s²':'C, the original B.next',exact:true}).check();
 await ra.getByRole('button',{name:'Submit reassessment answer',exact:true}).click();await ra.getByRole('button',{name:'Try transfer question',exact:true}).click();
 await ra.getByRole('radio',{name:lab==='math'?'(7, 3)':lab==='physics'?'+0.3 m/s²':'savedNext, which is B',exact:true}).check();
 await ra.getByRole('button',{name:'Submit reassessment answer',exact:true}).click();await ra.getByRole('button',{name:'Finish this review',exact:true}).click();
 await expect(a.getByTestId('learning-loop')).toHaveAttribute('data-phase','Completed');
 await expect(a.getByTestId('learning-loop')).toHaveAttribute('data-progress-state','reassessment-completed');
 const before=await page.evaluate(()=>localStorage.getItem('vibelearning.reassessment.v1'));expect(JSON.parse(before!).sessions[0].attempts).toHaveLength(2);
 await page.reload();const restored=await ask(page);await restored.getByRole('button',{name:'Open existing reassessment',exact:true}).click();
 await expect(restored.getByTestId('learning-loop')).toHaveAttribute('data-phase','Completed');
 expect(await page.evaluate(()=>localStorage.getItem('vibelearning.reassessment.v1'))).toBe(before);expect(posts).toEqual([]);
});
test('cold route, history and Chinese question retain actual state and lazy workspace boundaries',async({page})=>{
 const imports:string[]=[];page.on('request',r=>{const path=new URL(r.url()).pathname;if(path.includes('/components/'))imports.push(path);});
 await page.goto('/?demo=local&lab=math&topic=math-derivatives&open=lab');await page.getByRole('spinbutton',{name:'Secant interval h',exact:true}).fill('0.02');
 expect(imports.some(path=>path.includes('PhysicsLab')||path.includes('CSWorkspace'))).toBe(false);
 await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('zh-CN');const a=page.getByRole('region',{name:'学习助手',exact:true});
 await a.getByRole('button',{name:'学习助手',exact:true}).click();await a.getByRole('textbox').fill('为什么有限割线斜率和导数不同？');
 await a.getByRole('button',{name:'本地提问',exact:true}).click();await expect(a.getByTestId('assistant-answer')).toContainText('自动核验');
 await expect(a).toContainText('暂无符合筛选条件');await a.getByRole('checkbox',{name:'包含其他语言资源（主动选择）',exact:true}).check();await expect(a).toContainText('教学内容待人工审核');await switchLab(page,'cs');await expect(page.locator('.cs-shell')).toBeVisible();
 await page.evaluate(()=>history.go(-3));await expect(page.getByRole('spinbutton',{name:'割线间隔 h',exact:true})).toHaveValue('0.02');
 await page.evaluate(()=>history.go(3));await expect(page.locator('.cs-shell')).toBeVisible();await page.goto('/?demo=local&lab=unknown');await expect(page).toHaveURL(/\/catalog$/);
});
test('backend outage and pending review preserve genuinely supported local activities',async({page})=>{
 const calls:string[]=[];await page.route('**/api/**',r=>{calls.push(r.request().method());return r.abort();});
 await page.goto('/?demo=local&lab=math&topic=math-derivatives&open=lab');const a=await ask(page);
 await a.getByRole('checkbox',{name:'Only human-reviewed resources',exact:true}).check();await expect(a).toContainText('No suitable reviewed resource');
 await expect(a.getByRole('button',{name:'Expand video learning',exact:true})).toHaveCount(0);await a.getByRole('button',{name:'Go to existing lesson',exact:true}).click();
 await expect(journey(page).getByRole('radio',{name:'2',exact:true})).toBeVisible();expect(calls.every(method=>method==='GET')).toBe(true);
});

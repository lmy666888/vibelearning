import {test,expect} from '@playwright/test';
import problems from '../../shared/cs/problems.json' with {type:'json'};
const realComparison=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env.M24_REAL_COMPARISON==='1';
test.skip(({browserName})=>browserName!=='chromium','M2.4 practice currently verified only on Chromium; no isolation fallback.');
test.beforeEach(async({page})=>{
 if(!realComparison)await page.route('**/api/v2/cs/practice/compare',async route=>{
  const b=route.request().postDataJSON(),p=problems.find(p=>p.id===b.problemId)!;let output:unknown;try{output=JSON.parse(b.stdout);}catch{}
  const valid=Array.isArray(output)&&output.length<=64&&output.every(x=>Number.isInteger(x)&&Math.abs(x)<=999);const actual=output as number[];
  const sample=p.examples[b.sampleIndex],matches=valid&&(p.id==='min-heap'?JSON.stringify([...actual].sort((a,b)=>a-b))===JSON.stringify([...sample.input as number[]].sort((a,b)=>a-b))&&actual.every((v,i)=>!i||actual[(i-1)>>1]<=v):JSON.stringify(actual)===JSON.stringify(sample.expected));
  await route.fulfill({json:{mode:'browser_practice_v1',official:false,matchesPublicSample:matches,validOutputFormat:valid}});
 });
});

const reverse='import json, sys\nvalues = json.load(sys.stdin)\nprint(json.dumps(values[::-1]))';
async function open(page:import('@playwright/test').Page){
 page.on('requestfailed',r=>{if(r.url().includes('practice-runtime'))console.log('PRACTICE_NETWORK_ERROR',r.url(),r.failure()?.errorText);});
 page.on('pageerror',e=>console.log('PRACTICE_PAGE_ERROR',e.message));
 page.on('console',m=>{if(m.type()==='error')console.log('PRACTICE_CONSOLE_ERROR',m.text());});
 await page.goto('/?lab=cs&demo=local');await page.getByRole('button',{name:'My Solution',exact:true}).click();
 await page.getByRole('heading',{name:'Browser Python practice',exact:true}).waitFor();
 if(await page.getByRole('button',{name:'Use plain editor',exact:true}).isVisible())await page.getByRole('button',{name:'Use plain editor',exact:true}).click();
 await page.getByLabel('Python source code',{exact:true}).waitFor();
}
async function run(page:import('@playwright/test').Page,source:string){
 await page.getByLabel('Python source code',{exact:true}).fill(source);await page.getByRole('button',{name:'Practice Run',exact:true}).click();
 await expect(page.getByTestId('practice-status')).toBeVisible({timeout:40000});console.log('PRACTICE_RESULT',await page.getByTestId('practice-status').textContent(),await page.getByTestId('practice-stderr').textContent());
}
test('REAL Pyodide: success, wrong output, syntax/runtime errors, strict format, sequential cleanup',async({page})=>{
 test.setTimeout(120000);await page.goto('/?lab=cs&demo=local');await page.getByRole('button',{name:'My Solution',exact:true}).click();
 await expect(page.getByText('Monaco · Python 3',{exact:true})).toBeVisible({timeout:15000});
 const input=page.locator('.monaco-editor textarea');await input.focus();const modifier=await page.evaluate(()=>navigator.userAgent.includes('Macintosh')?'Meta':'Control');await page.keyboard.press(modifier+'+A');await page.keyboard.insertText(reverse);await page.keyboard.press('ControlOrMeta+Enter');
 await expect(page.getByTestId('practice-status')).toBeVisible({timeout:40000});
 await page.getByRole('button',{name:'Use plain editor',exact:true}).click();await expect(page.getByTestId('practice-status')).toHaveText('Practice finished');await expect(page.getByTestId('practice-comparison')).toContainText('Output matches');
 await expect(page.getByTestId('practice-stdout')).toHaveText('[4, 3, 2, 1]\n');
 console.log('M24_RUNTIME_OBSERVATION',await page.getByText(/Parent-page wall time:/).textContent(),'comparison='+ (realComparison?'REAL_ASGI':'MOCK_HTTP'));
 await page.screenshot({path:realComparison?'/tmp/vibelearning-m24-practice-real.png':'/tmp/vibelearning-m24-practice-mock-comparison.png',fullPage:true});
 await run(page,'print("[]")');await expect(page.getByTestId('practice-comparison')).toContainText('differs');
 await run(page,'def broken(:');await expect(page.getByTestId('practice-status')).toHaveText('Python syntax error');
 await run(page,'raise ValueError("practice-test")');await expect(page.getByTestId('practice-status')).toHaveText('Python runtime error');await expect(page.getByTestId('practice-stderr')).toContainText('practice-test');
 await run(page,'print("debug\\n[3,2,1]")');await expect(page.getByTestId('practice-comparison')).toContainText('exactly one bounded');
 await run(page,'print("x" * 5000)');await expect(page.getByTestId('practice-status')).toHaveText('Practice output limit exceeded');
 await expect(page.locator('iframe')).toHaveCount(0);await expect.poll(()=>page.workers().filter(w=>w.url().startsWith('blob:null/')).length).toBe(0);
 await expect(page.getByRole('button',{name:'Official Submit — unavailable'})).toBeDisabled();
});
test('REAL Pyodide: bounded timeout, Stop, responsive page, navigation and draft preservation',async({page})=>{
 test.setTimeout(90000);await open(page);await run(page,'while True: pass');await expect(page.getByTestId('practice-status')).toContainText('timed out');
 await page.getByRole('button',{name:'Practice Run',exact:true}).click();await expect(page.getByText('Python running in an isolated browser Worker…',{exact:true})).toBeVisible({timeout:30000});
 await page.getByRole('button',{name:'Stop practice',exact:true}).click();await expect(page.getByTestId('practice-status')).toContainText('stopped');await expect(page.locator('iframe')).toHaveCount(0);await expect.poll(()=>page.workers().filter(w=>w.url().startsWith('blob:null/')).length).toBe(0);
 await page.getByRole('button',{name:'Practice Run',exact:true}).click();await page.getByRole('link',{name:'Physics Lab',exact:true}).click();await expect(page.getByRole('heading',{name:'Offline experiment guide'})).toBeVisible();await expect(page.locator('iframe')).toHaveCount(0);await expect.poll(()=>page.workers().filter(w=>w.url().startsWith('blob:null/')).length).toBe(0);
 await page.getByRole('link',{name:'Computer Science Lab',exact:true}).click();await page.getByRole('button',{name:'My Solution',exact:true}).click();await page.getByRole('button',{name:'Use plain editor',exact:true}).click();await expect(page.getByLabel('Python source code',{exact:true})).toHaveValue('while True: pass');
 await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('zh-CN');await expect(page.getByRole('button',{name:'练习运行',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'正式提交 — 暂不可用'})).toBeDisabled();
});
test('REAL browser isolation: opaque origin and CSP deny API/outside-network access',async({page})=>{
 test.setTimeout(60000);await open(page);let escaped=0;
 await page.route('**/api/health?practice-escape',route=>{escaped++;return route.abort();});
 await page.route('https://example.invalid/**',route=>{escaped++;return route.abort();});
 await page.getByLabel('Python source code',{exact:true}).fill('while True: pass');await page.getByRole('button',{name:'Practice Run',exact:true}).click();
 await expect(page.getByText('Python running in an isolated browser Worker…',{exact:true})).toBeVisible({timeout:30000});
 const frame=page.frames().find(f=>f.url().endsWith('/practice-runtime/frame.html'))!;
 const denied=await frame.evaluate(async()=>{const rows=[];for(const url of [new URL('/api/health?practice-escape',location.href).href,'https://example.invalid/probe']){try{await fetch(url);rows.push(false);}catch{rows.push(true);}}return rows;});
 expect(denied).toEqual([true,true]);expect(escaped).toBe(0);await page.getByRole('button',{name:'Stop practice',exact:true}).click();
 await run(page,`import js\ntry:\n    js.localStorage.getItem('vibelearning.language.v1')\nexcept Exception:\n    print('opaque-storage-blocked', file=__import__('sys').stderr)\ntry:\n    js.Worker.new('data:text/javascript,0')\nexcept Exception:\n    print('nested-worker-blocked', file=__import__('sys').stderr)\nprint('[3,2,1]')`);
 await expect(page.getByTestId('practice-stderr')).toContainText('opaque-storage-blocked');await expect(page.getByTestId('practice-stderr')).toContainText('nested-worker-blocked');expect(escaped).toBe(0);
});
for(const order of ['preorder','inorder','postorder'])test(`REAL Python public sample: tree-${order}`,async({page})=>{
 test.setTimeout(60000);await open(page);await page.getByRole('button',{name:/Binary Tree Traversal/}).click();await page.getByRole('combobox',{name:'Traversal coding variant'}).selectOption(order);
 const editor=page.getByLabel('Python source code',{exact:true});if(await page.getByRole('button',{name:'Use plain editor',exact:true}).isVisible())await page.getByRole('button',{name:'Use plain editor',exact:true}).click();
 const code=`import json,sys\nfrom collections import deque\nv=json.load(sys.stdin)\nroot=[v[0],None,None] if v and v[0] is not None else None\nq=deque([root] if root else [])\ni=1\nwhile q and i<len(v):\n n=q.popleft()\n for side in (1,2):\n  if i<len(v):\n   if v[i] is not None:\n    n[side]=[v[i],None,None];q.append(n[side])\n   i+=1\nans=[]\ndef visit(n):\n if n is None:return\n ${order==='preorder'?'ans.append(n[0])':'pass'}\n visit(n[1])\n ${order==='inorder'?'ans.append(n[0])':'pass'}\n visit(n[2])\n ${order==='postorder'?'ans.append(n[0])':'pass'}\nvisit(root)\nprint(json.dumps(ans))`;
 await run(page,code);await expect(page.getByTestId('practice-comparison')).toContainText('Output matches');
});
test('REAL Python public sample: min-heap and no runtime download on reference view',async({page})=>{
 test.setTimeout(60000);const assets:string[]=[];page.on('request',r=>{if(/pyodide|python_stdlib/.test(r.url()))assets.push(r.url());});
 await page.goto('/?lab=cs&demo=local');await page.getByRole('button',{name:'Play algorithm'}).click();await page.waitForTimeout(250);expect(assets).toEqual([]);
 await page.getByRole('button',{name:'My Solution',exact:true}).click();await page.getByRole('button',{name:/Min Heap \/ Heapify/}).click();
 const editor=page.getByLabel('Python source code',{exact:true});if(await page.getByRole('button',{name:'Use plain editor',exact:true}).isVisible())await page.getByRole('button',{name:'Use plain editor',exact:true}).click();
 await run(page,'import json,sys,heapq\nv=json.load(sys.stdin)\nheapq.heapify(v)\nprint(json.dumps(v))');await expect(page.getByTestId('practice-comparison')).toContainText('Output matches');expect(assets.some(u=>u.endsWith('.wasm'))).toBe(true);
});
test('REAL Python practice: mobile Chinese UI, current contract and responsive layout',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:390,height:844});await open(page);await page.getByRole('button',{name:'activity',exact:true}).click();
 await expect(page.getByText('solve(values) → list[int] · stdin/stdout')).toHaveCount(1);
 await page.getByRole('button',{name:'execution',exact:true}).click();await run(page,'# 公开样例练习\n'+reverse);await expect(page.getByTestId('practice-comparison')).toContainText('Output matches');
 await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('zh-CN');await expect(page.getByRole('button',{name:'练习运行',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'正式提交 — 暂不可用'})).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);await page.screenshot({path:'/tmp/vibelearning-m24-practice-mobile.png',fullPage:true});
});
test('MOCK policy failure: missing isolation header prevents runtime activation',async({page})=>{
 await open(page);await page.route('**/practice-runtime/frame.html',route=>route.fulfill({status:200,body:'No reviewed policy',contentType:'text/html'}));
 await run(page,reverse);await expect(page.getByTestId('practice-status')).toContainText('Local Python unavailable');await expect(page.locator('iframe')).toHaveCount(0);
});
test('REAL Python with MOCK comparison outage: no correctness or official verdict assumed',async({page})=>{
 test.setTimeout(60000);await open(page);await page.route('**/api/v2/cs/practice/compare',route=>route.abort());await run(page,reverse);
 await expect(page.getByTestId('practice-status')).toHaveText('Practice finished');await expect(page.getByTestId('practice-comparison')).toContainText('no correctness is assumed');await expect(page.getByRole('button',{name:'Official Submit — unavailable'})).toBeDisabled();
});

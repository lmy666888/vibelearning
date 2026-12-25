import {test,expect,type Page} from '@playwright/test';
import {openAt} from '../support/unit';
import {answerUntilRight} from '../support/lesson';
/** Every response must come from this computer, and no page may trip its security policy. */
function watch(page:Page,base:string){const bad:string[]=[],host=new URL(base).host;
 page.on('request',r=>{const u=new URL(r.url());if(u.protocol.startsWith('http')&&u.host!==host)bad.push('outside request: '+u.host);});
 page.on('console',m=>{if(/Content Security Policy|Refused to/i.test(m.text()))bad.push(m.text().slice(0,200));});return bad;}

test('pages load, and a circuit reading is computed',async({page,baseURL})=>{
 const bad=watch(page,baseURL!);
 for(const p of ['/','/catalog','/interactive/pl-stack-heap','/experiment/acid-base-titration','/?lab=physics&open=lab','/?lab=cs&open=lab']){await page.goto(p);await expect(page.locator('h1').first()).toBeVisible();}
 await openAt(page,'experiment/rc-circuit-basics','lab',['intro','predict','explore','explain']);await page.goto('/experiment/rc-circuit-basics?task=rc');await expect(page.getByTestId('volt-reading')).toHaveText('0.00 V');expect(bad).toEqual([]);
});
test('sign in with the local learner; an answer reaches the review page through the database and ETL',async({page,baseURL})=>{
 const bad=watch(page,baseURL!);
 await page.goto('/?view=my-learning');await page.locator('.account-panel summary').click();await page.getByRole('link',{name:/Continue with Google/}).click();
 await expect(page.getByRole('heading',{name:'Local demo sign-in'})).toBeVisible();await page.getByRole('link',{name:/Continue as the demo learner/}).click();
 await page.waitForURL(u=>!u.pathname.startsWith('/api/'));await page.locator('.account-panel summary').click();await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();
 await page.goto('/interactive/pl-stack-heap?review=1');await answerUntilRight(page);
 await expect.poll(async()=>{const r=await page.evaluate(async()=>{const r=await fetch('/api/v1/learning/review');return r.ok?JSON.stringify(await r.json()):'';});return r.includes('pl-stack-heap');},{timeout:60_000,intervals:[2000]}).toBe(true);
 await page.goto('/review');await expect(page.getByTestId('review-source')).toHaveAttribute('data-source','server');await expect(page.getByRole('row',{name:/Stack vs heap/})).toBeVisible();
 expect(bad).toEqual([]);
});
test('Python practice runs in the browser sandbox',async({page})=>{
 await page.goto('/?lab=cs&demo=local&open=lab');await page.getByRole('button',{name:'My Solution',exact:true}).click();
 await expect(page.getByText('Monaco · Python 3',{exact:true})).toBeVisible({timeout:30_000});
 await page.getByRole('button',{name:'Use plain editor',exact:true}).click();
 await page.getByLabel('Python source code',{exact:true}).fill('import json, sys\nvalues = json.load(sys.stdin)\nprint(json.dumps(values[::-1]))');
 await page.getByRole('button',{name:'Practice Run',exact:true}).click();
 await expect(page.getByTestId('practice-status')).toHaveText('Practice finished',{timeout:60_000});await expect(page.getByTestId('practice-comparison')).toContainText('Output matches');
});

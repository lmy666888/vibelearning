import {expect,test} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** Lists, trees, searching and sorting, the computer itself, C++ and Java, and Raft: the last computer-science batch. */
const ids=['reverse-linked-list','binary-tree-traversal','bst','hash-table','quick-sort','heap-sort','binary-search','computer-hardware','cpu-gpu-transfer','system-call','virtual-memory','process-threads','boot-sequence','cpp-call','cpp-allocation','java-method','java-allocation'];
const paths=[...ids.map(id=>'/interactive/'+id),'/experiment/raft-fault-injection'];
test.beforeEach(()=>tried.clear());
for(const path of paths)test(`${path.split('/')[2]} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto(path);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(path));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
test('old links open the unit, and the original page is still there',async({page})=>{
 await page.goto('/?demo=local&lab=cs&course=bst&topic=bst');await expect(page).toHaveURL(/\/interactive\/bst$/);await expect(page.locator(where)).toContainText('Step 1 of 8');
 await page.goto('/?demo=local&lab=cs&course=bst&topic=bst&open=lab');await expect(page.getByTestId('unified-journey')).toBeVisible();
});
test('the next step can be guessed before it is shown',async({page})=>{
 await openAt(page,'interactive/quick-sort','visualize',['intro','predict']);await page.getByRole('button',{name:'Guess what comes next'}).click();
 const quiz=page.locator('.u-main .u-code').first();await quiz.getByRole('radio').first().click();await expect(quiz).toContainText(/Correct|Not quite/);
 await quiz.getByRole('button',{name:'Show what happens'}).click();await expect(page.getByRole('button',{name:'Show what happens'})).toHaveCount(0);await expect(page.getByRole('button',{name:'Previous moment'})).toBeEnabled();
});
test('the 3D computer opens on request and says in words which parts work',async({page})=>{
 await openAt(page,'interactive/computer-hardware','visualize',['intro','predict']);await expect(page.locator('.u-main canvas')).toHaveCount(0);
 await page.getByRole('button',{name:'Look inside a 3D computer'}).click();await expect(page.locator('.u-main')).toContainText('The computer from inside.');await expect(page.locator('.u-main')).toContainText('At work now');
 await page.getByRole('button',{name:'Hide the 3D computer'}).click();await expect(page.locator('.u-main')).not.toContainText('The computer from inside.');
});
test('own numbers: sorted ones make quick sort slower, and nonsense is refused',async({page})=>{
 await openAt(page,'interactive/quick-sort','explore',['intro','predict','visualize']);const main=page.locator('.u-main'),compared=async()=>Number((await main.innerText()).match(/Comparisons\s+(\d+)/)![1]);
 await main.getByRole('button',{name:'Mixed',exact:true}).click();const mixed=await compared();await main.getByRole('button',{name:'Already in order'}).click();expect(await compared()).toBeGreaterThan(mixed);
 const box=page.getByLabel('Your numbers');await box.fill('3, apple');await main.getByRole('button',{name:'Use these numbers'}).click();await expect(main.getByRole('alert')).toBeVisible();
});
test('Raft: refusals explain themselves, and an entry that counts survives a leader crash',async({page})=>{
 await openAt(page,'experiment/raft-fault-injection','lab',['intro','predict','explore','explain']);const main=page.locator('.u-main'),wait=main.getByRole('button',{name:'Let 20 ticks pass'});
 const boss=async()=>(await main.innerText()).match(/(N\d) leads in term/)?.[1],leader=async(not?:string)=>{for(let i=0;i<15;i++){const n=await boss();if(n&&n!==not)return n;await wait.click();}throw Error('no leader');};
 await main.getByRole('button',{name:'Send an entry to N1'}).click();await expect(main).toContainText('not the leader');
 const first=await leader();await main.getByRole('button',{name:`Send an entry to ${first}`}).click();await wait.click();await expect(main).toContainText(/Entries that count\s*1/);
 await main.getByRole('button',{name:`Switch ${first} off`}).click();expect(await leader(first)).not.toBe(first);await expect(main).toContainText(/Entries that count\s*1/);
 // The run is kept in this browser.
 await page.reload();await expect(main.getByRole('button',{name:`Switch ${first} on`})).toBeVisible();
});

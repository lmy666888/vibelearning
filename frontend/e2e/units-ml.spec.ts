import {expect,test,type Page} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** The ten machine-learning pages, now as units with a picture that plays and an experiment with a goal. */
const ids=['ml-gradient-descent','ml-neural-network','ml-cnn','ml-tokenization','ml-embeddings','ml-attention','ml-transformers','ml-inference','ml-rag','ml-evaluation'],before=['intro','predict','explore','explain'];
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.locator('.u-main').getByRole('button',{name,exact:true}).click();};
const slide=async(page:Page,name:string|RegExp,value:number)=>page.locator('.u-main').getByRole('slider',{name}).fill(String(value));
const reached=(page:Page)=>expect(page.locator('.u-goal')).toHaveAttribute('data-done','true');

test('downhill: every press on “next” is one step, too large a step size runs away, and a tap on the map moves the start',async({page})=>{
 await openAt(page,'interactive/ml-gradient-descent','explore',['intro','predict']);const main=page.locator('.u-main');await expect(main).toContainText('The loss is 1.67.');await press(page,'Next moment');await expect(main).toContainText('Step 1');await expect(main).toContainText('y = 1.87 · x − 0.8');
 await press(page,'Too large');await main.getByRole('slider',{name:'Timeline'}).press('End');await expect(main).toContainText('Stopped, the loss went up');
 const map=main.locator('.m-pick'),box=(await map.boundingBox())!;await map.click({position:{x:box.width*.4,y:box.height*.4}});await expect.poll(async()=>Number(await main.getByRole('slider',{name:/^Start, sideways/}).inputValue())).toBeLessThan(0);
});
test('network: one of the nine numbers can be changed, and the goal is reached with longer steps',async({page})=>{
 await openAt(page,'interactive/ml-neural-network','explore',['intro','predict']);const main=page.locator('.u-main');await main.getByText('Change one of the nine numbers').click();await press(page,'h₁ → p');await slide(page,/^h₁ → p/,2);await expect(main.getByRole('button',{name:'Undo',exact:true})).toBeEnabled();
 await openAt(page,'interactive/ml-neural-network','lab',before);await slide(page,/^Step size/,.4);await expect(main).toContainText('For all four examples it rose');await press(page,'Record this reading');await reached(page);
});
test('filter: numbers typed into the picture count, and impossible ones are marked and ignored',async({page})=>{
 await openAt(page,'interactive/ml-cnn','explore',['intro','predict']);const main=page.locator('.u-main'),cell=main.getByLabel('Your picture, row 1, column 1');await cell.fill('-3');await expect(main).toContainText('(−3) · (−1) + 2 · 1');await cell.fill('99');await expect(cell).toHaveAttribute('aria-invalid','true');await cell.blur();await expect(cell).toHaveValue('−3');
});
test('tokens: own text reaches the goal and survives a reload',async({page})=>{
 await openAt(page,'interactive/ml-tokenization','lab',before);const main=page.locator('.u-main'),field=main.getByLabel('Your text, up to 64 characters');await field.fill('x'.repeat(65));await press(page,'Cut this text');await expect(main.getByRole('alert')).toContainText('1 to 64 characters');
 await field.fill('learnlearnlearn');await field.press('Enter');await expect(main).toContainText('15 characters in 3 pieces.');await press(page,'Record this reading');await reached(page);await page.reload();await reached(page);await expect(field).toHaveValue('learnlearnlearn');
});
test('look it up: the answer names its source, and without a note there is none; no question leaves the page',async({page})=>{
 const sent:string[]=[];await openAt(page,'interactive/ml-rag','explore',['intro','predict']);const main=page.locator('.u-main'),end=()=>main.getByRole('slider',{name:'Timeline'}).press('End');page.on('request',r=>sent.push(r.url()+(r.postData()??'')));
 await end();await expect(main.locator('blockquote')).toHaveCount(2);await expect(main.locator('blockquote a').first()).toHaveAttribute('rel','noopener noreferrer');
 await main.getByLabel('Your question, up to 64 characters').fill('Zebra stripes?');await press(page,'Search');await end();await expect(main).toContainText('I have no note about this');await expect(main.locator('blockquote')).toHaveCount(0);expect(sent.filter(x=>/zebra/i.test(x))).toEqual([]);
});
test('evaluation: a case in two groups brings a warning, and two limits reach the goal',async({page})=>{
 await openAt(page,'interactive/ml-evaluation','explore',['intro','predict']);await press(page,'Case in two groups');await expect(page.locator('.u-main').getByRole('alert')).toContainText('no longer honest');
 await openAt(page,'interactive/ml-evaluation','lab',before);await slide(page,/^Limit/,70);await press(page,'Record this reading');await expect(page.locator('.u-goal')).not.toHaveAttribute('data-done','true');await slide(page,/^Limit/,20);await press(page,'Record this reading');await reached(page);
});
test('old addresses open the units, older progress and settings are kept, and the first pages are still there',async({page})=>{
 await page.goto('/settings');await page.evaluate(()=>{localStorage.setItem('vibelearning.course-progress.v1',JSON.stringify({version:1,courses:{'ml-attention':{stage:3,completed:false,receipts:[]}}}));
  localStorage.setItem('vibelearning.advanced.ml-inference.v1',JSON.stringify({version:1,state:{version:1,id:'ml-inference',variant:0,p1:.4,p2:17,selected:0,inputA:[1,2,0,-1],inputB:[1,0,0,1],inputC:[1,2,3,4],text:'learning ai'}}));});
 await page.goto('/?demo=local&lab=ml&course=ml-attention&topic=ml-attention');await expect(page).toHaveURL(/\/interactive\/ml-attention$/);await expect(page.locator(where)).toContainText('Step 3 of 7');
 await openAt(page,'interactive/ml-inference','explore',['intro','predict']);await expect(page.locator('.u-main').getByRole('slider',{name:/^Temperature/})).toHaveValue('0.4');
 await page.goto('/?demo=local&lab=ml&course=ml-attention&topic=ml-attention&open=lab');await expect(page.getByTestId('unified-journey')).toBeVisible();
});

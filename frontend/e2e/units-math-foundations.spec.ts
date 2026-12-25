import {expect,test,type Page} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** The ten first maths pages, now as units with a picture that plays and an experiment with a goal. */
const ids=['math-functions','math-derivatives','math-integrals','unit-circle','math-surfaces','math-curvature','math-eigensystem','math-constrained-optimization','math-vectors','math-probability'],before=['intro','predict','explore','explain'];
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.locator('.u-main').getByRole('button',{name,exact:true}).click();};
/** Moves a slider to a value with the keyboard field that every slider has. */
const slide=async(page:Page,name:string|RegExp,value:number)=>page.locator('.u-main').getByRole('slider',{name}).fill(String(value));
const reached=(page:Page)=>expect(page.locator('.u-goal')).toHaveAttribute('data-done','true');

test('slope: the place with slope 3 only counts once the step is small',async({page})=>{
 await openAt(page,'interactive/math-derivatives','lab',before);await slide(page,/^Place a/,1.5);await expect(page.locator('.u-main')).toContainText('The place is right.');await press(page,'Record this reading');await expect(page.locator('.u-goal')).not.toHaveAttribute('data-done','true');
 await slide(page,/^Step h/,.01);await press(page,'Record this reading');await reached(page);
});
test('area: the middle is exact enough with twelve strips, and borders without a value are refused in words',async({page})=>{
 await openAt(page,'interactive/math-integrals','lab',before);await slide(page,/^Number of strips/,12);await press(page,'Middle','Record this reading');await reached(page);
 await openAt(page,'interactive/math-integrals','explore',['intro','predict']);const main=page.locator('.u-main');await slide(page,/^Left border/,-1);await main.getByText('More settings').click();await press(page,'1/x');await expect(main.getByRole('alert')).toContainText('has no value');
});
test('surface: a tap on the map picks the place, the view from the side turns, and undo goes back',async({page})=>{
 await openAt(page,'interactive/math-surfaces','explore',['intro','predict']);const main=page.locator('.u-main'),map=main.locator('.m-pick'),box=(await map.boundingBox())!;await expect(main.getByRole('slider',{name:/^Place, x/})).toHaveValue('1');
 await map.click({position:{x:box.width*.4,y:box.height*.6}});await expect.poll(async()=>Number(await main.getByRole('slider',{name:/^Place, x/}).inputValue())).toBeLessThan(0);await expect.poll(async()=>Number(await main.getByRole('slider',{name:/^Place, y/}).inputValue())).toBeLessThan(0);
 const hill=main.locator('.m-turn path').nth(1),was=await hill.getAttribute('d');await slide(page,/^Turn the view/,120);await expect(hill).not.toHaveAttribute('d',was!);
 await press(page,'Undo');await expect(main.getByRole('slider',{name:/^Place, x/})).toHaveValue('1');
});
test('eigenvectors: the jump finds a direction in which both arrows lie on one line',async({page})=>{
 await openAt(page,'interactive/math-eigensystem','explore',['intro','predict']);const main=page.locator('.u-main');await expect(main).toContainText('The arrow is turned by');await press(page,'Go to a direction that stays');await expect(main).toContainText('Both arrows lie on one line. The matrix makes it 3 times as long.');
});
test('statistics: typed numbers reach the goal, survive a reload, and nonsense is refused',async({page})=>{
 await openAt(page,'interactive/math-probability','lab',before);const main=page.locator('.u-main'),field=main.getByLabel('Your numbers, separated by commas');
 await field.fill('3, x');await press(page,'Use these numbers');await expect(main.getByRole('alert')).toContainText('2 to 16 numbers');await field.fill('3, 3, 7, 7');await field.press('Enter');await expect(main).toContainText('Mean 5 and variance 4.');await press(page,'Record this reading');await reached(page);
 await page.reload();await reached(page);await expect(field).toHaveValue('3, 3, 7, 7');
});
test('old addresses open the units, older progress and settings are kept, and the first pages are still there',async({page})=>{
 await page.goto('/settings');await page.evaluate(()=>{const l=(step:number)=>({step,prediction:step>2,observed:step>3,practice:step>4,check:step>4,completed:false});localStorage.setItem('vibelearning.learning-progress.v1',JSON.stringify({version:2,mode:'guided',lessons:{cs:l(0),physics:l(0),mathFunctions:l(0),mathDerivatives:l(3),mathIntegrals:l(0)}}));
  localStorage.setItem('vibelearning.math.foundations.v1',JSON.stringify({version:1,state:{x:4,y:2,u:3,v:1,a:1,b:1,c:0,d:1,p:.5,samples:[1,2,3,4]}}));});
 await page.goto('/?demo=local&lab=math&topic=math-derivatives');await expect(page).toHaveURL(/\/interactive\/math-derivatives$/);await expect(page.locator(where)).toContainText('Step 3 of 7');
 await openAt(page,'interactive/math-vectors','explore',['intro','predict']);await expect(page.locator('.u-main').getByRole('slider',{name:/^Arrow 1, to the right/})).toHaveValue('4');
 await page.goto('/?demo=local&lab=math&course=math-surfaces&topic=math-surfaces&open=lab');await expect(page.getByTestId('unified-journey')).toBeVisible();
});

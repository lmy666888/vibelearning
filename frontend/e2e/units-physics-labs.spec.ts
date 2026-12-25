import {expect,test,type Page} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** The nine laboratory benches of physics and the six first physics courses. */
const labs=['gas-law-syringe','ising-magnet','double-pendulum-chaos','brewster-glass','photoelectric-effect-lab','stern-gerlach-chain','orbit-simulation-trust','heat-rod-fit','michelson-interferometer'],sims=['kepler-orbital-mechanics','momentum-collisions','lorentz-force-2d','multi-zone-em','double-slit-interference'];
const paths=[...[...labs,...sims].map(id=>'/experiment/'+id),'/interactive/harmonic-motion'],before=['intro','predict','explore','explain'];
test.beforeEach(()=>tried.clear());
for(const path of paths)test(`${path.split('/')[2]} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto(path);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(path));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
const check=(page:Page,id:string)=>page.locator(`.u-tests [data-check="${id}"]`);
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.locator('.u-main').getByRole('button',{name,exact:true}).click();};
/** Moves a slider to a value with the keyboard field that every slider has. */
const slide=async(page:Page,name:string|RegExp,value:number)=>page.locator('.u-main').getByRole('slider',{name}).fill(String(value));

test('gas bench by keyboard: a fast push reads too high, waiting settles it, and a reload keeps it',async({page})=>{
 await openAt(page,'experiment/gas-law-syringe','lab',before);await page.getByRole('group',{name:'Prediction'}).getByRole('button',{name:'2'}).click();await expect(check(page,'hypothesis')).toHaveAttribute('data-passed','true');
 const volume=page.locator('.u-main').getByRole('slider',{name:/^Volume/});await volume.focus();for(let i=0;i<5;i++)await page.keyboard.press('ArrowLeft');await expect(volume).toHaveValue('35');await expect(page.getByText('The reading is still changing.')).toBeVisible();
 await press(page,'Record the pressure','Wait 1 minute','Record the pressure');await expect(check(page,'rush')).toHaveAttribute('data-passed','true');
 // One step per key press, and undo takes back exactly one.
 await page.locator('.u-main').getByRole('button',{name:/Undo/}).click();await expect(check(page,'rush')).toHaveAttribute('data-passed','false');await page.locator('.u-main').getByRole('button',{name:/Redo/}).click();await expect(check(page,'rush')).toHaveAttribute('data-passed','true');
 await page.reload();await expect(check(page,'rush')).toHaveAttribute('data-passed','true');
});
test('interferometer: the known laser exposes the scale, and white light shows no fringes far from equal arms',async({page})=>{
 await openAt(page,'experiment/michelson-interferometer','lab',before);await press(page,'+40 µm');await expect(check(page,'calibrate')).toHaveAttribute('data-passed','true');
 await press(page,'white light','Mark: arms are equal here');await expect(page.locator('.u-main')).toContainText('There are no fringes here.');
});
test('orbit bench: a smooth Euler orbit is caught, and too long a run is refused with the reason',async({page})=>{
 await openAt(page,'experiment/orbit-simulation-trust','lab',before);await page.getByLabel('Steps per turn').selectOption('400');await press(page,'Run');await expect(check(page,'smooth')).toHaveAttribute('data-passed','true');
 await page.getByLabel('Whole turns').selectOption('400');await press(page,'Run');await expect(page.locator('.u-main')).toContainText('160000 force evaluations');
});
test('planets: three distances, one with a year of 8 years, reach the goal',async({page})=>{
 await openAt(page,'experiment/kepler-orbital-mechanics','lab',before);for(const a of [1,2,4]){await slide(page,/^Mean distance/,a);await press(page,'Record this reading');}
 await expect(page.locator('.u-goal')).toHaveAttribute('data-done','true');await expect(page.locator('.u-main')).toContainText('That is the year you want.');
});
test('collisions: the jump leads to the contact, and an overlapping start is refused in words',async({page})=>{
 await openAt(page,'experiment/momentum-collisions','explore',['intro','predict']);const main=page.locator('.u-main');await expect(main).toContainText('Before the contact');await press(page,'Go to the contact');await expect(main).toContainText('After the contact: A moves at 0 m/s, B at 2 m/s.');
 await main.getByText('More settings').click();await slide(page,/^A starts at/,2.8);await expect(main.getByRole('alert')).toContainText('would overlap');
});
test('fields: one more field brings the charge through both rings, and undo takes it away again',async({page})=>{
 await openAt(page,'experiment/multi-zone-em','lab',before);const main=page.locator('.u-main');await press(page,'Field A');await slide(page,/^Electric, up/,110);await press(page,'Add a field');await expect(main).toContainText('Fields (2 of 12)');
 await slide(page,/^Electric, up/,-300);
 // Changes that follow each other within 0.6 s count as one, like a drag.
 await page.waitForTimeout(700);await press(page,'Record this reading');await expect(page.locator('.u-goal')).toHaveAttribute('data-done','true');
 await press(page,'Undo');await expect(page.locator('.u-goal')).not.toHaveAttribute('data-done','true');
});
test('fields: a picked field can be dragged in the picture and is stored',async({page})=>{
 await page.setViewportSize({width:1280,height:900});await openAt(page,'experiment/multi-zone-em','explore',['intro','predict']);await press(page,'One electric field','Field A');
 const area=page.locator('.s-region').first(),box=(await area.boundingBox())!,read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vibelearning.unit-state.v1:multi-zone-em')!).regions[0].geometry as {x:number;width:number});
 await page.mouse.move(box.x+box.width*.3,box.y+box.height*.8);await page.mouse.down();await page.mouse.move(box.x+box.width*.3+60,box.y+box.height*.8,{steps:6});await page.mouse.up();
 await expect.poll(async()=>(await read()).x).toBeGreaterThan(-5);expect((await read()).width).toBe(10);await press(page,'Undo');await expect.poll(async()=>(await read()).x).toBe(-5);
});
test('two slits: lines move apart when the slits come together, and both can be compared',async({page})=>{
 await openAt(page,'experiment/double-slit-interference','explore',['intro','predict']);const main=page.locator('.u-main');await expect(main).toContainText('11 mm');await main.getByRole('tab',{name:'Compare'}).click();await press(page,'Keep this one','Slits closer');
 await expect(main.getByRole('row',{name:/Lines apart by/})).toContainText('22');
});
test('old addresses open the units, older progress is kept, and the first pages are still there',async({page})=>{
 await page.goto('/?demo=local&lab=physics&course=harmonic-motion&topic=harmonic-motion&module=harmonic-motion');await expect(page).toHaveURL(/\/interactive\/harmonic-motion$/);await expect(page.locator(where)).toContainText('Step 1 of 7');
 await page.evaluate(()=>localStorage.setItem('vibelearning.visual.harmonic-motion.v1',JSON.stringify({version:1,angle:45,time:0,mass:4,spring:4,amplitude:1})));
 await openAt(page,'interactive/harmonic-motion','explore',['intro','predict']);await expect(page.locator('.u-main').getByRole('slider',{name:/^Mass/})).toHaveValue('4');
 await page.goto('/?demo=local&lab=physics&course=momentum-collisions&topic=momentum-collisions');await expect(page).toHaveURL(/\/experiment\/momentum-collisions$/);
 await page.goto('/?demo=local&lab=physics&course=momentum-collisions&topic=momentum-collisions&open=lab');await expect(page.getByTestId('unified-journey')).toBeVisible();
});

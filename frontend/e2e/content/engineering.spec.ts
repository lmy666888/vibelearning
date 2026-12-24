import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from '../support/contentSmoke';

for(const id of ['sc-ladder','sc-tip','bm-diagrams','bm-section','fl-bernoulli','fl-pipe','ht-wall','ht-cover','cy-turbine','cy-steam',
 'tr-forces','tr-spare','bd-span','bd-supports','bk-column','bk-snap','ob-burn','ob-catch','hm-transfer','hm-window',
 'wg-lift','wg-drag','kn-reach','kn-singular','pp-astar','pp-rrt','tk-line','tk-ahead'])smokeLesson(id);
for(const id of ['truss-bridge','pipe-flow','orbit-docking','line-robot'])smokeExperiment(id);

async function handsOn(page:Page,id:string,heading:string){await page.goto(`/interactive/${id}`);const title=page.locator('main.lp h2').first();await expect(title).toBeVisible();
 for(let i=0;i<4&&(await title.textContent())!==heading;i++)await page.getByRole('button',{name:'Continue →'}).click();await expect(title).toHaveText(heading);}
const check=(page:Page,id:string)=>page.locator(`[data-check="${id}"]`),passed=(page:Page,id:string)=>expect(check(page,id)).toHaveAttribute('data-passed','true');
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};
/** Moves a slider with the keyboard until it shows the value. */
const slide=async(page:Page,name:RegExp,value:number)=>{const s=page.getByRole('slider',{name});await s.focus();const step=Number(await s.getAttribute('step')),n=Math.round((value-Number(await s.inputValue()))/step);for(let i=0;i<Math.abs(n);i++)await page.keyboard.press(n>0?'ArrowRight':'ArrowLeft');await expect(s).toHaveValue(String(value));};

test('frame: without a diagonal it falls, one takes a force of its own, two share',async({page})=>{
 await handsOn(page,'tr-spare','Add diagonals');const note=page.getByTestId('spare-note');await press(page,'0');await expect(note).toContainText('mechanism');await press(page,'1');await expect(note).toContainText('whatever its thickness');await press(page,'2');await expect(note).toContainText('the second pressed');
});
test('arch: it stays on the other side when the load is gone',async({page})=>{
 await handsOn(page,'bk-snap','Load and unload');const note=page.getByTestId('snap-note'),load=page.getByRole('slider',{name:/^Load/});await expect(note).toContainText('still stands');await load.focus();await page.keyboard.press('End');await expect(note).toContainText('snapped');await slide(page,/^Load/,0);await expect(note).toContainText('snapped');
});
test('orbit: braking catches up, speeding up falls behind',async({page})=>{
 await handsOn(page,'ob-catch','Meet the station');const note=page.getByTestId('catch-note');await expect(note).toContainText('further behind');await slide(page,/^Push/,-10);await expect(note).toContainText('catching up');
});
test('arm: a place has two poses, one or none',async({page})=>{
 await handsOn(page,'kn-reach','Both directions');const note=page.getByTestId('arm-note');await expect(note).toContainText('only one answer');await press(page,'the place of the hand');await slide(page,/^To the right/,50);await slide(page,/^Upwards/,30);await expect(note).toContainText('Two poses');await slide(page,/^To the right/,85);await expect(note).toContainText('Out of reach');
});
test('search: an honest estimate examines fewer cells and finds the same way',async({page})=>{
 await handsOn(page,'pp-astar','Watch the search');const note=page.getByTestId('search-note');await expect(note).toHaveText('94 cells examined; the way found has 13 steps.');await press(page,'honest');await expect(note).toContainText('has 13 steps');await expect(note).not.toContainText('94 cells');
});
test('line robot in the lesson: D ends the swinging',async({page})=>{
 await handsOn(page,'tk-line','Three knobs');const note=page.getByTestId('line-note');await expect(note).toContainText('does not settle');await slide(page,/^D:/,6);await expect(note).toContainText('stays within 1 cm');
});
test('bridge: a stronger design passes, and the run survives a reload',async({page})=>{
 await page.goto('/experiment/truss-bridge');await press(page,'half as large','3 m','Load the bridge');await expect(check(page,'holds')).toHaveAttribute('data-passed','false');
 await page.getByRole('group',{name:/^Top/}).getByRole('button',{name:'80 × 4'}).click();await page.getByRole('group',{name:/^Posts/}).getByRole('button',{name:'100 × 5'}).click();await press(page,'Load the bridge');await passed(page,'holds');await passed(page,'light');await page.reload();await passed(page,'light');
});
test('oil: claims need readings first',async({page})=>{
 await page.goto('/experiment/pipe-flow');await press(page,'16 times');await expect(page.getByRole('spinbutton')).toHaveCount(0);for(const q of [2,3,4]){await slide(page,/^Flow/,q);await press(page,'Record the pressure');}await expect(page.getByRole('spinbutton')).toHaveCount(1);await expect(check(page,'viscosity')).toHaveAttribute('data-passed','false');
});
test('docking: a push raises the opposite side and uses fuel; undo gives it back',async({page})=>{
 await page.goto('/experiment/orbit-docking');const fuel=page.getByText(/^Fuel left/),before=await fuel.textContent();await press(page,'+50');await expect(page.getByText(/^300\.0 \/ 4\d\d\.\d km$/)).toBeVisible();await expect(fuel).not.toHaveText(before!);await page.getByRole('button',{name:'↶ Undo'}).click();await expect(fuel).toHaveText(before!);
});
test('line robot: one set of knobs serves both speeds',async({page})=>{
 await page.goto('/experiment/line-robot');await press(page,'it swings faster');await slide(page,/^P:/,20);await slide(page,/^D:/,10);await slide(page,/^I:/,8);await press(page,'Drive for 15 s');await passed(page,'slow');await press(page,'0.6 m/s','Drive for 15 s');await passed(page,'both');
});

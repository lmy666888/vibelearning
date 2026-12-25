import {expect,test,type Page} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** Linear algebra, optimisation, differential equations, numerical methods, statistics and discrete mathematics. */
const ids=['la-order','la-repeated','la-svd','no-valley','no-corners','de-tipping','de-phase-plane','de-predator-prey','nm-rounding','nm-roots','nm-interpolation','st-averages','st-p-values','st-intervals','dm-counting','dm-hats','dm-bridges','dm-colouring'];
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};
/** Moves a slider with the keyboard until it shows the value. */
const slide=async(page:Page,name:RegExp,value:number)=>{const s=page.getByRole('slider',{name});await s.focus();const step=Number(await s.getAttribute('step')),n=Math.round((value-Number(await s.inputValue()))/step);for(let i=0;i<Math.abs(n);i++)await page.keyboard.press(n>0?'ArrowRight':'ArrowLeft');await expect(s).toHaveValue(String(value));};
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
test('exam timetable: the odd ring cannot be done in two slots',async({page})=>{
 await openAt(page,'interactive/dm-colouring','visualize',['intro','predict']);const note=page.getByTestId('slot-note'),exam=(x:string)=>page.getByRole('button',{name:new RegExp(`^${x}:`)});
 for(const [x,n] of [['A',1],['B',2],['C',1],['D',2],['E',1]] as const)for(let i=0;i<n;i++)await exam(x).click();await expect(note).toContainText('Clash: E–A');
 await exam('E').click();await exam('E').click();await expect(note).toHaveText('No clash, 3 slots. Fewer are impossible.');
 await press(page,'two groups','Assign one after the other');await expect(note).toHaveText('No clash, 4 slots. Fewer are possible.');
});
test('Newton’s method: a good start converges, a bad one jumps to and fro',async({page})=>{
 await openAt(page,'interactive/nm-roots','visualize',['intro','predict']);const note=page.getByTestId('newton-note');await expect(note).toHaveText('Newton’s method converges.');
 await press(page,'x³ − 2x + 2');await slide(page,/^Start of Newton/,0);await expect(note).toContainText('does not converge');
});
test('bridges: a walk can be taken back, and the bridges leave one over',async({page})=>{
 await openAt(page,'interactive/dm-bridges','visualize',['intro','predict']);const note=page.getByTestId('walk-note');
 await press(page,'A','take 1 to B','Step back');await expect(note).toHaveText('0 of 8 lines used.');
 await press(page,'Königsberg','north bank');for(let i=0;i<7&&await page.getByRole('button',{name:/^take /}).count();i++)await page.getByRole('button',{name:/^take /}).first().click();
 await expect(note).toHaveText(/^Stuck, with \d lines? left/);
});
test('a derivation explains before it lets people try, and an older record reopens at the right step',async({page})=>{
 const old=(step:number)=>page.evaluate(step=>{localStorage.removeItem('vibelearning.unit-progress.v1');localStorage.setItem('vibelearning.lesson-progress.v1',JSON.stringify({v:1,lessons:{'la-order':{step,done:false,answers:{}}}}));},step);
 await page.goto('/settings');for(const [step,at] of [[2,3],[3,5]] as const){await old(step);await page.goto('/interactive/la-order');await expect(page.locator(where)).toContainText(`Step ${at} of 7`);await page.goto('/settings');}
});

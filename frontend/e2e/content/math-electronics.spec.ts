import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from '../support/contentSmoke';

for(const id of ['la-order','la-repeated','la-svd','st-averages','st-p-values','st-intervals','de-tipping','de-phase-plane','de-predator-prey','dm-counting','dm-hats','dm-bridges','dm-colouring','nm-rounding','nm-roots','nm-interpolation','no-valley','no-corners',
 'ss-convolution','ss-harmonics','ss-sampling','ss-filters','ct-damping','ct-pid','ct-root-locus','sd-diode','sd-mosfet','sd-inverter','dl-state-machines','dl-datapath'])smokeLesson(id);
for(const id of ['oscilloscope-rc-filter','cart-pole-pid','fsm-code-lock'])smokeExperiment(id);

async function handsOn(page:Page,id:string,heading:string){await page.goto(`/interactive/${id}`);const title=page.locator('main.lp h2').first();await expect(title).toBeVisible();
 for(let i=0;i<4&&(await title.textContent())!==heading;i++)await page.getByRole('button',{name:'Continue →'}).click();await expect(title).toHaveText(heading);}
const check=(page:Page,id:string)=>page.locator(`[data-check="${id}"]`),passed=(page:Page,id:string)=>expect(check(page,id)).toHaveAttribute('data-passed','true');
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};
/** Moves a slider with the keyboard until it shows the value. */
const slide=async(page:Page,name:RegExp,value:number)=>{const s=page.getByRole('slider',{name});await s.focus();const step=Number(await s.getAttribute('step')),n=Math.round((value-Number(await s.inputValue()))/step);for(let i=0;i<Math.abs(n);i++)await page.keyboard.press(n>0?'ArrowRight':'ArrowLeft');await expect(s).toHaveValue(String(value));};

test('exam timetable: the odd ring cannot be done in two slots',async({page})=>{
 await handsOn(page,'dm-colouring','Plan the exams');const note=page.getByTestId('slot-note'),exam=(x:string)=>page.getByRole('button',{name:new RegExp(`^${x}:`)});
 for(const [x,n] of [['A',1],['B',2],['C',1],['D',2],['E',1]] as const)for(let i=0;i<n;i++)await exam(x).click();await expect(note).toContainText('Clash: E–A');
 await exam('E').click();await exam('E').click();await expect(note).toHaveText('No clash, 3 slots. Fewer are impossible.');
 await press(page,'two groups','Assign one after the other');await expect(note).toHaveText('No clash, 4 slots. Fewer are possible.');
});
test('Newton’s method: a good start converges, a bad one jumps to and fro',async({page})=>{
 await handsOn(page,'nm-roots','Follow the tangent');const note=page.getByTestId('newton-note');await expect(note).toHaveText('Newton’s method converges.');
 await press(page,'x³ − 2x + 2');await slide(page,/^Start of Newton/,0);await expect(note).toContainText('does not converge');
});
test('sampling: a tone above half the rate is mistaken for a lower one',async({page})=>{
 await handsOn(page,'ss-sampling','Raise the tone');await slide(page,/^Frequency of the tone/,900);await expect(page.getByTestId('alias-note')).toContainText('900 Hz is mistaken for 100 Hz.');
});
test('state machine lesson: overlapping hits are found only by the machine that remembers',async({page})=>{
 await handsOn(page,'dl-state-machines','Send bits');const note=page.getByTestId('fsm-note');await press(page,'Send 1','Send 0','Send 1');await expect(note).toContainText('2 found so far.');await press(page,'start from nothing');await expect(note).toContainText('1 found so far. Shortest input on which it misses one: 10101.');
});
test('processor lesson: the program ends with the sum in memory',async({page})=>{
 await handsOn(page,'dl-datapath','Tick by tick');const next=page.getByRole('button',{name:'Next step ›'});while(await next.isEnabled())await next.click();await expect(page.getByTestId('cpu-note')).toContainText('Memory word 8: 21.');
});
test('filter experiment: a square wave cannot be read as a ratio, and an untested design does not pass',async({page})=>{
 await page.goto('/experiment/oscilloscope-rc-filter');await press(page,'it halves');await passed(page,'hypothesis');await press(page,'square','Record output / input');await expect(page.getByRole('alert')).toContainText('for a sine wave only');
 await press(page,'sine');for(const f of ['10','100','1000','2000','10000','50000']){await page.getByRole('combobox',{name:/^Frequency/}).selectOption(f);await press(page,'Record output / input');}await passed(page,'response');
 await press(page,'signal with disturbance','Test this filter');await expect(check(page,'clean')).toHaveAttribute('data-passed','false');await expect(check(page,'clean')).toContainText('of the disturbance pass');
});
test('pendulum experiment: only with I does the cart come back to the middle, and the run survives a reload',async({page})=>{
 await page.goto('/experiment/cart-pole-pid');await press(page,'it does not come to rest','Run for 15 s');await passed(page,'p-only');
 await slide(page,/^P: force/,60);await slide(page,/^D: force/,8);await press(page,'yes','Run for 15 s');await expect(check(page,'stands')).toContainText('more than 5 cm from the middle');
 await slide(page,/^I: effect/,60);await press(page,'Run for 15 s');await passed(page,'stands');await page.reload();await passed(page,'stands');
});
test('code detector: the comparison shows a failing input, and a used state cannot be removed',async({page})=>{
 await page.goto('/experiment/fsm-code-lock');await press(page,'5','Compare with the specification');await passed(page,'hypothesis');await expect(page.getByRole('status').filter({hasText:'Shortest failing input'})).toContainText(/[01]{4}\. Your lamp shows 0, it should show 1/);
 await press(page,'Add a state');await page.getByLabel('State A, input 1').selectOption('B');await press(page,'Remove B');await expect(page.getByRole('alert')).toContainText('An arrow still leads to B.');
});

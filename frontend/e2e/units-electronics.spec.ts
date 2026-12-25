import {expect,test,type Page} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** The eleven lessons and four benches of electronics; the adder and the processor were moved earlier. */
const lessons=['ss-convolution','ss-harmonics','ss-sampling','ss-filters','ct-damping','ct-pid','ct-root-locus','sd-diode','sd-mosfet','sd-inverter','dl-state-machines'],labs=['rc-circuit-basics','oscilloscope-rc-filter','cart-pole-pid','fsm-code-lock'],before=['intro','predict','explore','explain'];
test.beforeEach(()=>tried.clear());
for(const path of [...lessons.map(id=>'/interactive/'+id),...labs.map(id=>'/experiment/'+id)])test(`${path.split('/')[2]} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto(path);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(path));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
const main=(page:Page)=>page.locator('.u-main'),check=(page:Page,id:string)=>page.locator(`.u-tests [data-check="${id}"]`),passed=(page:Page,id:string)=>expect(check(page,id)).toHaveAttribute('data-passed','true');
const press=async(page:Page,...names:string[])=>{for(const name of names)await main(page).getByRole('button',{name,exact:true}).click();};
const slide=(page:Page,name:RegExp,value:number)=>main(page).getByRole('slider',{name}).fill(String(value));
const E=(a:number,b:number)=>`[data-edge="${a}-${b}"]`,tool=(page:Page,name:string)=>page.getByRole('group',{name:'Tool'}).getByRole('button',{name,exact:true}).click();

test('sampling: a tone above half the rate is mistaken for a lower one',async({page})=>{
 await openAt(page,'interactive/ss-sampling','visualize',['intro','predict']);await slide(page,/^Frequency of the tone/,900);await expect(page.getByTestId('alias-note')).toContainText('900 Hz is mistaken for 100 Hz.');
});
test('state machine lesson: overlapping hits are found only by the machine that remembers',async({page})=>{
 await openAt(page,'interactive/dl-state-machines','explore',['intro','predict','visualize']);const note=page.getByTestId('fsm-note');await press(page,'Send 1','Send 0','Send 1');await expect(note).toContainText('2 found so far.');await press(page,'start from nothing');await expect(note).toContainText('1 found so far. Shortest input on which it misses one: 10101.');
});
test('circuit bench on a phone: a tap beside the gap still counts, a short is refused, and the tasks keep their address',async({page})=>{
 await page.setViewportSize({width:375,height:667});await openAt(page,'experiment/rc-circuit-basics','lab',before);await page.getByLabel('Prediction (mA)').fill('9');await press(page,'Record prediction');
 await tool(page,'Wire');for(const [a,b] of [[7,8],[13,14]] as const){await page.locator(E(a,b)).scrollIntoViewIfNeeded();const box=(await page.locator(E(a,b)).boundingBox())!;expect(box.height).toBeGreaterThanOrEqual(44);await page.mouse.click(box.x+box.width/2,box.y+box.height/2+14);await expect(page.locator(E(a,b))).toHaveAttribute('data-part','wire');}
 await page.locator(E(8,14)).click();await expect(main(page)).toContainText('Short circuit');await tool(page,'Resistor');await page.locator(E(8,14)).click();await expect(page.getByTestId('amp-reading')).toHaveText('9 mA');
 await tool(page,'Red lead (+)');await page.locator('[data-dot="8"]').click();await tool(page,'Black lead (−)');await page.locator('[data-dot="14"]').click();await expect(page.getByTestId('volt-reading')).toHaveText('9.00 V');await expect(page.locator('.u-tests [data-passed=true]')).toHaveCount(3);
 await page.getByRole('navigation',{name:'Tasks'}).getByRole('button',{name:/RC charging/}).click();await expect(page).toHaveURL(/task=rc/);await expect(page.getByLabel('Prediction (s)')).toBeVisible();await page.reload();await expect(page.getByLabel('Prediction (s)')).toBeVisible();
});
test('filter bench: a square wave cannot be read as a ratio, and an untested design does not pass',async({page})=>{
 await openAt(page,'experiment/oscilloscope-rc-filter','lab',before);await press(page,'it halves');await passed(page,'hypothesis');await press(page,'square','Record output / input');await expect(main(page)).toContainText('for a sine wave only');
 await press(page,'sine');for(const f of ['10','100','1000','2000','10000','50000']){await main(page).getByRole('combobox',{name:/^Frequency/}).selectOption(f);await press(page,'Record output / input');}await passed(page,'response');
 await press(page,'signal with disturbance','Test this filter');await expect(check(page,'clean')).toHaveAttribute('data-passed','false');await expect(check(page,'clean')).toContainText('of the disturbance pass');
});
test('pendulum bench: only with I does the cart come back to the middle, and the run survives a reload',async({page})=>{
 await openAt(page,'experiment/cart-pole-pid','lab',before);await press(page,'it does not come to rest','Run for 15 s');await passed(page,'p-only');
 await slide(page,/^P: force/,60);await slide(page,/^D: force/,8);await press(page,'yes','Run for 15 s');await expect(check(page,'stands')).toContainText('more than 5 cm from the middle');
 await slide(page,/^I: effect/,60);await press(page,'Run for 15 s');await passed(page,'stands');await page.reload();await passed(page,'stands');
});
test('code lock: the comparison shows a failing input, and a used state cannot be removed',async({page})=>{
 await openAt(page,'experiment/fsm-code-lock','lab',before);await press(page,'5','Compare with the specification');await passed(page,'hypothesis');await expect(main(page).getByRole('status').filter({hasText:'Shortest failing input'})).toContainText(/[01]{4}\. Your lamp shows 0, it should show 1/);
 await press(page,'Add a state');await page.getByLabel('State A, input 1').selectOption('B');await press(page,'Remove B');await expect(main(page)).toContainText('An arrow still leads to B.');
});
test('the guess of the unit counts on the bench',async({page})=>{
 await page.goto('/experiment/cart-pole-pid');await expect(page.locator(where)).toContainText('Step 1 of 7');await page.locator(primary).click();await page.getByRole('radio',{name:/never comes to rest/}).click();
 for(const step of ['Step 3','Step 4','Step 5']){const next=page.locator(primary);if(await next.isEnabled())await next.click();else{await slide(page,/^Time/,5);await next.click();}if(!(await page.locator(where).textContent())!.includes(step))await page.locator(primary).click();await expect(page.locator(where)).toContainText(step);}
 await passed(page,'hypothesis');
});

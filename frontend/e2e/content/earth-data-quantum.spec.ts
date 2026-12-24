import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from '../support/contentSmoke';

for(const id of ['eb-blanket','eb-ice','cc-pulse','cc-bathtub','pl-stripes','pl-depth','sq-locate','sq-shadow','hr-size','hr-life','ks-weigh','ks-halo','rs-lines','rs-hubble',
 'rg-outlier','rg-degree','cv-folds','cv-leak','by-coin','by-rank','ab-power','ab-curse','lp-shadow','lp-whole','qu-busy','qu-pool','iv-order','iv-news',
 'qb-bloch','qb-watch','qt-bell','qt-game','qa-deutsch','qa-grover'])smokeLesson(id);
for(const id of ['seismic-network','cluster-age','ab-launch','checkout-staff','grover-circuit'])smokeExperiment(id);

async function handsOn(page:Page,id:string,heading:string){await page.goto(`/interactive/${id}`);const title=page.locator('main.lp h2').first();await expect(title).toBeVisible();
 for(let i=0;i<4&&(await title.textContent())!==heading;i++)await page.getByRole('button',{name:'Continue →'}).click();await expect(title).toHaveText(heading);}
const check=(page:Page,id:string)=>page.locator(`[data-check="${id}"]`),passed=(page:Page,id:string)=>expect(check(page,id)).toHaveAttribute('data-passed','true');
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};
/** Moves a slider with the keyboard until it shows the value. */
const slide=async(page:Page,name:RegExp,value:number)=>{const s=page.getByRole('slider',{name});await s.focus();const step=Number(await s.getAttribute('step')),n=Math.round((value-Number(await s.inputValue()))/step);for(let i=0;i<Math.abs(n);i++)await page.keyboard.press(n>0?'ArrowRight':'ArrowLeft');await expect(s).toHaveValue(String(value));};

test('snowball: it freezes when the Sun dims and stays frozen when the Sun is back',async({page})=>{
 await handsOn(page,'eb-ice','Dim the Sun and bring it back');const note=page.getByTestId('ice-note');await expect(note).toContainText('hardly any ice');await slide(page,/^Strength of the Sun/,90);await expect(note).toContainText('under ice');await slide(page,/^Strength of the Sun/,100);await expect(note).toContainText('under ice');await slide(page,/^Strength of the Sun/,136);await expect(note).toContainText('hardly any ice');
});
test('earth: S waves end at the core, P waves pass through it',async({page})=>{
 await handsOn(page,'sq-shadow','Send rays into the Earth');const note=page.getByTestId('shadow-note');await slide(page,/^Angle/,10);await expect(note).toContainText('Through the core');await press(page,'S waves');await expect(note).toHaveText('This ray ends at the core.');
});
test('black hole: about four million Suns fit the orbit',async({page})=>{
 await handsOn(page,'ks-weigh','Fit the mass');const note=page.getByTestId('weigh-note');await expect(note).not.toContainText('It fits!');await slide(page,/^Mass in the centre/,4);await expect(note).toContainText('It fits!');
});
test('fleet: the rounded plan breaks a limit, five buses are the best',async({page})=>{
 await handsOn(page,'lp-whole','Search the dots');const note=page.getByTestId('whole-note');await expect(note).toHaveText('This plan breaks a limit.');await slide(page,/^Boats/,0);await slide(page,/^Buses/,5);await expect(note).toContainText('Gain 40. This is the best whole plan!');
});
test('qubit: H twice is certain again, a Z between them flips the result',async({page})=>{
 await handsOn(page,'qb-bloch','Turn the arrow');const note=page.getByTestId('bloch-note');await press(page,'H');await expect(note).toContainText('50 %');await press(page,'H');await expect(note).toContainText('read 1: 0 %');await press(page,'Undo','Z','H');await expect(note).toHaveText('H → Z → H. Chance to read 1: 100 %.');
});
test('search: two rounds are best, four miss',async({page})=>{
 await handsOn(page,'qa-grover','Round by round');const note=page.getByTestId('grover-note');await slide(page,/^Rounds/,2);await expect(note).toContainText('95 %. Now is the best moment');await slide(page,/^Rounds/,4);await expect(note).toContainText('1 %. Turned too far.');
});
test('earthquake: marks give distances; the place needs three stations',async({page})=>{
 await page.goto('/experiment/seismic-network');await expect(page.getByRole('spinbutton')).toHaveCount(0);await slide(page,/^P wave/,3);await slide(page,/^S wave/,6);await expect(page.getByText('25 km',{exact:true})).toBeVisible();await expect(page.getByRole('spinbutton')).toHaveCount(0);await expect(check(page,'place')).toHaveAttribute('data-passed','false');
});
test('page test: a decision before the planned end does not count',async({page})=>{
 await page.goto('/experiment/ab-launch');await press(page,'In 20 % or more');await slide(page,/^Planned visitors/,4000);await press(page,'Run a day','Keep the old page');await passed(page,'plan');await expect(check(page,'decision')).toHaveAttribute('data-passed','false');
 await page.getByRole('button',{name:'↶ Undo'}).click();for(let i=0;i<7;i++)await press(page,'Run a day');await expect(page.getByText('8 / 8',{exact:true})).toBeVisible();
});
test('quantum circuit: a pair, then two tests find the place; the run survives a reload',async({page})=>{
 await page.goto('/experiment/grover-circuit');const qubit=page.getByRole('group',{name:/^Qubit/}),control=page.getByRole('group',{name:/^Controlled/});await press(page,'About 78 %','Add H on A');await qubit.getByRole('button',{name:'B'}).click();await control.getByRole('button',{name:'A'}).click();await press(page,'Add X on B if A = 1','Run 200 times');await passed(page,'pair');
 await press(page,'Empty');for(const q of ['A','B','C']){await qubit.getByRole('button',{name:q}).click();await press(page,`Add H on ${q}`);}await press(page,'Add the tester','Add the mirror','Add the tester','Add the mirror','Run 200 times');await expect(page.locator('.ip-invalid')).toHaveCount(0);await passed(page,'search');
 const best=await page.getByText(/^[01]{3} \(\d+ %\)$/).textContent();await press(page,best!.slice(0,3));await passed(page,'place');await page.reload();await passed(page,'place');
});

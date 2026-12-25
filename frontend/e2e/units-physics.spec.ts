import {expect,test} from '@playwright/test';
import {finish,openAt,primary,tried,watch,where} from './support/unit';
/** Heat, statistics, mechanics, fields, quantum physics and simulation: the physics lessons. */
const ids=['th-gas-molecules','th-heat-engines','th-entropy','sm-microstates','sm-boltzmann','sm-ising','am-least-action','am-phase-space','am-hoop','ed-wave-in-glass','ed-reflection','ed-dipole',
 'mp-photoelectric','mp-infinite-well','qm-tunnelling','qm-oscillator','qm-superposition','cp-step-size','cp-long-runs','ns-heat-stability','ns-wave-grid'];
test.beforeEach(()=>tried.clear());
for(const id of ids)test(`${id} can be finished on a small phone`,async({page})=>{
 test.setTimeout(90000);const errors=watch(page);await page.setViewportSize({width:375,height:667});await page.goto('/interactive/'+id);await finish(page);
 await page.locator(primary).click();await expect(page).not.toHaveURL(new RegExp(id));await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();expect(errors).toEqual([]);
});
test('superposition: looking in between changes the result',async({page})=>{
 await openAt(page,'interactive/qm-superposition','visualize',['intro','predict']);const note=page.getByTestId('qubit-note');await expect(note).toHaveText('Chance of reading 1: 0.0%.');
 await page.getByRole('button',{name:'Example: H, measure, H',exact:true}).click();await expect(note).toHaveText('Chance of reading 1: 50.0%.');
 await page.getByRole('button',{name:'Example: H, Z, H',exact:true}).click();await expect(note).toHaveText('Chance of reading 1: 100.0%.');
});
test('tunnelling: part of the packet ends up behind the barrier',async({page})=>{
 await openAt(page,'interactive/qm-tunnelling','visualize',['intro','predict']);const later=page.getByRole('button',{name:/fs later$/});for(let i=0;i<20;i++)await later.click();await expect(later).toBeDisabled();
 await expect(page.getByTestId('tunnel-note')).toContainText(/barrier: 2\d\.\d%\. Total probability 1\.0000/);
});
test('mechanics explains before it lets people try, and an older record reopens at the right step',async({page})=>{
 const old=(step:number)=>page.evaluate(step=>{localStorage.removeItem('vibelearning.unit-progress.v1');localStorage.setItem('vibelearning.lesson-progress.v1',JSON.stringify({v:1,lessons:{'am-hoop':{step,done:false,answers:{}}}}));},step);
 await page.goto('/settings');for(const [step,at] of [[2,3],[3,5]] as const){await old(step);await page.goto('/interactive/am-hoop');await expect(page.locator(where)).toContainText(`Step ${at} of 7`);await page.goto('/settings');}
});

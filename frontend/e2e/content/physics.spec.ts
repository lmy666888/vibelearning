import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from '../support/contentSmoke';

for(const id of ['th-gas-molecules','th-heat-engines','th-entropy','sm-microstates','sm-boltzmann','sm-ising','am-least-action','am-phase-space','am-hoop','ed-wave-in-glass','ed-reflection','ed-dipole',
 'mp-photoelectric','mp-infinite-well','qm-tunnelling','qm-oscillator','qm-superposition','cp-step-size','cp-long-runs','ns-heat-stability','ns-wave-grid'])smokeLesson(id);
for(const id of ['gas-law-syringe','ising-magnet','double-pendulum-chaos','brewster-glass','photoelectric-effect-lab','stern-gerlach-chain','orbit-simulation-trust','heat-rod-fit','michelson-interferometer'])smokeExperiment(id);

async function handsOn(page:Page,id:string,heading:string){await page.goto(`/interactive/${id}`);const title=page.locator('main.lp h2').first();await expect(title).toBeVisible();
 for(let i=0;i<4&&(await title.textContent())!==heading;i++)await page.getByRole('button',{name:'Continue →'}).click();await expect(title).toHaveText(heading);}
const check=(page:Page,id:string)=>page.locator(`[data-check="${id}"]`);
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};

test('superposition lesson: looking in between changes the result',async({page})=>{
 await handsOn(page,'qm-superposition','Build a sequence');const note=page.getByTestId('qubit-note');await expect(note).toHaveText('Chance of reading 1: 0.0%.');
 await press(page,'Example: H, measure, H');await expect(note).toHaveText('Chance of reading 1: 50.0%.');await press(page,'Example: H, Z, H');await expect(note).toHaveText('Chance of reading 1: 100.0%.');
});
test('tunnelling lesson: part of the packet ends up behind the barrier',async({page})=>{
 await handsOn(page,'qm-tunnelling','Send the packet');const later=page.getByRole('button',{name:/fs later$/});for(let i=0;i<20;i++)await later.click();await expect(later).toBeDisabled();
 await expect(page.getByTestId('tunnel-note')).toContainText(/barrier: 2\d\.\d%\. Total probability 1\.0000/);
});
test('gas experiment by keyboard and mouse: a fast push reads too high, waiting settles it',async({page})=>{
 await page.goto('/experiment/gas-law-syringe');await page.getByRole('group',{name:'Prediction'}).getByRole('button',{name:'2'}).click();await expect(check(page,'hypothesis')).toHaveAttribute('data-passed','true');
 const volume=page.getByRole('slider',{name:/^Volume/});await volume.focus();for(let i=0;i<5;i++)await page.keyboard.press('ArrowLeft');await expect(volume).toHaveValue('35');await expect(page.getByText('The reading is still changing.')).toBeVisible();
 await press(page,'Record the pressure','Wait 1 minute','Record the pressure');await expect(check(page,'rush')).toHaveAttribute('data-passed','true');
 // One step per key press, and undo takes back exactly one.
 await page.getByRole('button',{name:/Undo/}).click();await expect(check(page,'rush')).toHaveAttribute('data-passed','false');await page.getByRole('button',{name:/Redo/}).click();await expect(check(page,'rush')).toHaveAttribute('data-passed','true');
 await page.reload();await expect(check(page,'rush')).toHaveAttribute('data-passed','true');
});
test('interferometer: the known laser exposes the scale, and white light shows no fringes far from equal arms',async({page})=>{
 await page.goto('/experiment/michelson-interferometer');await press(page,'+40 µm');await expect(check(page,'calibrate')).toHaveAttribute('data-passed','true');await expect(check(page,'calibrate')).toContainText('for a laser of 632.8 nm');
 await press(page,'white light','Mark: arms are equal here');await expect(page.getByRole('alert')).toContainText('There are no fringes here.');
});
test('orbit experiment: a smooth Euler orbit is caught, and too long a run is refused with the reason',async({page})=>{
 await page.goto('/experiment/orbit-simulation-trust');await page.getByLabel('Steps per turn').selectOption('400');await press(page,'Run');await expect(check(page,'smooth')).toHaveAttribute('data-passed','true');
 await page.getByLabel('Whole turns').selectOption('400');await press(page,'Run');await expect(page.getByRole('alert')).toContainText('160000 force evaluations');
});

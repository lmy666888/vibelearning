import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment} from '../support/contentSmoke';

for(const id of ['gas-law-syringe','ising-magnet','double-pendulum-chaos','brewster-glass','photoelectric-effect-lab','stern-gerlach-chain','orbit-simulation-trust','heat-rod-fit','michelson-interferometer'])smokeExperiment(id);

const check=(page:Page,id:string)=>page.locator(`[data-check="${id}"]`);
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};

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

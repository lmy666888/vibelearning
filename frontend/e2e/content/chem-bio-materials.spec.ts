import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from '../support/contentSmoke';

for(const id of ['ch-limiting','ch-balance','ch-half-life','ch-arrhenius','ch-equilibrium','ec-cell','ec-nernst','vs-shapes','vs-polar','sp-beer','sp-mixture','ge-punnett','ge-linked','pg-hardy','pg-drift','pn-enrichment','pn-competition','en-michaelis','en-inhibitors','ne-spike','ne-rhythm',
 'cr-packing','cr-bragg','ph-lever','ph-eutectic','df-spread','df-heat','me-unload','me-neck','mb-drying','mb-recycle','re-tank-tube','re-autocatalysis','di-stages','di-reflux'])smokeLesson(id);
for(const id of ['dye-colorimeter','enzyme-inhibitor','tensile-test','distillation-column'])smokeExperiment(id);

async function handsOn(page:Page,id:string,heading:string){await page.goto(`/interactive/${id}`);const title=page.locator('main.lp h2').first();await expect(title).toBeVisible();
 for(let i=0;i<4&&(await title.textContent())!==heading;i++)await page.getByRole('button',{name:'Continue →'}).click();await expect(title).toHaveText(heading);}
const check=(page:Page,id:string)=>page.locator(`[data-check="${id}"]`),passed=(page:Page,id:string)=>expect(check(page,id)).toHaveAttribute('data-passed','true');
const press=async(page:Page,...names:string[])=>{for(const name of names)await page.getByRole('button',{name,exact:true}).click();};
/** Moves a slider with the keyboard until it shows the value. */
const slide=async(page:Page,name:RegExp,value:number)=>{const s=page.getByRole('slider',{name});await s.focus();const step=Number(await s.getAttribute('step')),n=Math.round((value-Number(await s.inputValue()))/step);for(let i=0;i<Math.abs(n);i++)await page.keyboard.press(n>0?'ArrowRight':'ArrowLeft');await expect(s).toHaveValue(String(value));};

test('molecules: the model turns from the keyboard and follows the chosen molecule',async({page})=>{
 await handsOn(page,'vs-shapes','Turn the molecules');const main=page.locator('main.lp');await expect(main).toContainText('neighbouring bonds enclose 105.0°');
 const turn=page.getByRole('slider',{name:'Turn'}),before=await turn.inputValue();await turn.focus();await page.keyboard.press('ArrowRight');await expect(turn).not.toHaveValue(before);await press(page,'XeF₄');await expect(main).toContainText('flat square, neighbouring bonds enclose 90.0°');
});
test('crystals still show a drawing when the browser has no WebGL',async({page})=>{
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=(()=>null) as never;});await handsOn(page,'cr-packing','Four ways to pack');/* Atoms and the two entries of the key. */await expect(page.locator('.ip-ball')).toHaveCount(16);await press(page,'body-centred cubic (bcc)');await expect(page.locator('.ip-ball')).toHaveCount(11);await expect(page.getByTestId('pack-note')).toContainText('68.0 % filled');
});
test('nerve cell: nothing below the threshold, a full impulse above it',async({page})=>{
 await handsOn(page,'ne-spike','Find the threshold');const note=page.getByTestId('spike-note');await expect(note).toContainText('No impulse');await slide(page,/^Stimulus for 1 ms/,8);await expect(note).toHaveText('A nerve impulse.');
});
test('recycle: without a purge there is no steady state',async({page})=>{
 await handsOn(page,'mb-recycle','Open the purge');const note=page.getByTestId('recycle-note');await expect(note).toContainText('83 become product');await slide(page,/^Let out/,0);await expect(note).toContainText('piles up');
});
test('distillation: below the least reflux the steps never arrive',async({page})=>{
 await handsOn(page,'di-reflux','Turn the reflux');const note=page.getByTestId('reflux-note');await expect(note).toContainText('10.4 stages');await slide(page,/^Reflux/,1);await expect(note).toContainText('never reach the other end');
});
test('colorimeter: an undiluted reading is refused by the check, and the run survives a reload',async({page})=>{
 await page.goto('/experiment/dye-colorimeter');await press(page,'less than double');await slide(page,/^Wavelength/,505);
 for(const c of ['5','10','20','40','200']){await page.getByRole('combobox',{name:/^Concentration/}).selectOption(c);await press(page,'Record the absorbance');}await passed(page,'calibration');await passed(page,'limit');
 await press(page,'the drink','Record the absorbance');await expect(check(page,'result')).toContainText('diluted so that the absorbance');await page.reload();await passed(page,'limit');
});
test('enzyme: claims need data first',async({page})=>{
 await page.goto('/experiment/enzyme-inhibitor');await expect(page.getByRole('spinbutton')).toHaveCount(0);for(const c of ['0.5','2','4','8','32']){await page.getByRole('combobox',{name:/^Substrate/}).selectOption(c);await press(page,'Mix and record the rate');}await expect(page.getByRole('spinbutton')).toHaveCount(2);await expect(check(page,'series')).toHaveAttribute('data-passed','false');
});
test('tensile test: a broken bar cannot be pulled until a new one is mounted',async({page})=>{
 await page.goto('/experiment/tensile-test');await press(page,'at a higher stress');const pull=page.getByRole('button',{name:'2 mm',exact:true});for(let i=0;i<15&&await pull.isEnabled();i++)await pull.click();await expect(page.getByText('Bar 1: broken')).toBeVisible();await expect(pull).toBeDisabled();await press(page,'Mount a new bar');await expect(pull).toBeEnabled();
});
test('column: a poor feed position is not pure, and the cost is shown before building',async({page})=>{
 await page.goto('/experiment/distillation-column');await press(page,'it falls');await slide(page,/^Feed enters/,1);await press(page,'Run the column');await expect(check(page,'purity')).toHaveAttribute('data-passed','false');await slide(page,/^Stages/,24);await slide(page,/^Feed enters/,11);await slide(page,/^Reflux/,4);await expect(page.getByText(/thousand a year/)).toBeVisible();await press(page,'Run the column');await passed(page,'purity');
});

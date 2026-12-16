import {test,expect,type Page} from '@playwright/test';
// node types are not installed for the app tsconfig; load fs the same way ml-lab.spec does.
const readText=async(path:string):Promise<string>=>{const m:string='node:fs/promises';const fs=await import(/* @vite-ignore */ m) as {readFile:(p:string,e:string)=>Promise<string>};return fs.readFile(path,'utf8');};

const bench=(page:Page)=>page.locator('main.lab');
const checks=(page:Page)=>page.getByTestId('lab-checks');
async function addMl(page:Page,n:number){for(let i=0;i<n;i++)await page.getByRole('button',{name:'+1 mL'}).click();}

test('persona 3: a high-school student predicts, titrates to the end point and writes a report',async({page})=>{
 await page.goto('/catalog');
 await page.getByRole('group',{name:'Area'}).getByRole('button',{name:'Science'}).click();
 await page.getByLabel('Level').selectOption('high');
 await page.getByRole('group',{name:'Subject'}).getByRole('button',{name:'Chemistry'}).click();
 await page.getByTestId('content-acid-base-titration').getByRole('heading').getByRole('link').click();
 await expect(page).toHaveURL(/\/experiment\/acid-base-titration$/);
 await expect(page.getByRole('heading',{level:1})).toHaveText('Acid–base titration');

 // The notebook asks for a prediction first.
 const hyp=bench(page).locator('.lab-nb-hyp');await expect(hyp).toHaveAttribute('data-pending','true');
 await page.getByLabel('Predicted volume (mL)').fill('25');await page.getByRole('button',{name:'Record prediction'}).click();
 await expect(hyp).not.toHaveAttribute('data-pending','true');
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Phenolphthalein'}).click();
 await expect(page.getByTestId('ph-reading')).toHaveText('2.88');

 // Bulk then drop by drop; the flask stays colourless until the end point.
 await addMl(page,24);
 await expect(page.getByTestId('flask-liquid')).toHaveAttribute('data-color','#f6f4ef');
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'+5 drops'}).click();
 await page.getByRole('button',{name:'Swirl'}).click();
 await expect(page.getByTestId('burette-reading')).toHaveText('25.00 mL');
 await expect(page.getByTestId('ph-reading')).toHaveText('8.73');
 expect(await page.getByTestId('flask-liquid').getAttribute('data-color')).not.toBe('#f6f4ef');
 await expect(page.getByTestId('titration-curve').first().locator('[data-mark=Ve]')).toHaveCount(1);
 await expect(page.getByTestId('titration-curve').first().locator('[data-mark="½Ve"]')).toHaveCount(1);
 await page.getByRole('button',{name:'Record end point'}).click();
 for(const id of ['hypothesis','indicator','endpoint'])await expect(checks(page).locator(`[data-check=${id}]`)).toHaveAttribute('data-passed','true');
 await expect(page.getByText('All checks passed in this simulation.')).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('vibelearning.lab-events.v1')??'[]').some((e:{type:string;experiment:string})=>e.type==='experiment_check_passed'&&e.experiment==='acid-base-titration'))).toBe(true);

 // Conclusion and Markdown report.
 await page.getByLabel('4 · Conclusion').fill('The end point at 25.00 mL matches n(acid) = n(base).');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export report (Markdown)'}).click()]);
 expect(download.suggestedFilename()).toBe('acid-base-titration-report.md');
 const md=await readText((await download.path())!);
 expect(md).toContain('# Acid–base titration');expect(md).toContain('Predicted equivalence at 25 mL');expect(md).toContain('| 25.00 | 8.73 |');
 expect(md).toContain('- [x] Stopped at the end point');expect(md).toContain('matches n(acid) = n(base)');
});

test('titration mistakes get explanations and can be undone',async({page})=>{
 await page.goto('/experiment/acid-base-titration');
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Methyl orange'}).click();
 await expect(checks(page).locator('[data-check=indicator]')).toContainText('outside the jump');
 await addMl(page,1);
 await page.getByRole('group',{name:'Indicator'}).getByRole('button',{name:'Phenolphthalein'}).click();
 await expect(page.getByRole('alert')).toContainText('Add the indicator before titrating.');
 await page.getByRole('button',{name:'OK'}).click();
 await addMl(page,27);
 await expect(page.getByRole('status').filter({hasText:'Past the equivalence point by 3 mL.'})).toBeVisible();
 await page.getByRole('button',{name:'Undo',exact:true}).click();
 await expect(page.getByTestId('burette-reading')).toHaveText('27.00 mL');
 await page.getByLabel('Eye position').selectOption('above');
 await expect(page.getByTestId('burette-reading')).toHaveText('26.80 mL');
 await page.getByRole('button',{name:'↶ Undo'}).click();await expect(page.getByTestId('burette-reading')).toHaveText('27.00 mL');
 // The run survives a reload.
 await page.reload();await expect(page.getByTestId('burette-reading')).toHaveText('27.00 mL');
});

async function place(page:Page,kind:string){await page.getByRole('group',{name:'Add a part'}).getByRole('button',{name:`+ ${kind}`,exact:true}).click();}
async function wire(page:Page,a:string,b:string){
 await page.locator(`[data-port="${a}"] .lab-pin-hit`).click();await page.locator(`[data-port="${b}"] .lab-pin-hit`).click();
 await expect(page.getByRole('alert')).toHaveCount(0);
}
async function runTests(page:Page,total:number){await page.getByRole('button',{name:'Run test vectors'}).click();await expect(page.getByTestId('logic-test-summary')).toHaveText(`✓ All ${total} vectors pass.`);}
const ids=async(page:Page,type:string)=>page.locator(`.lab-part[data-type="${type}"]`).evaluateAll(els=>els.map(e=>e.getAttribute('data-id')!));

test('persona 4: from a half adder to a 4-bit adder whose carry settles after 4 full-adder delays',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/experiment');
 await page.getByTestId('content-digital-logic-adder').getByRole('heading').getByRole('link').click();
 await expect(page).toHaveURL(/\/experiment\/digital-logic-adder$/);
 const levels=page.getByRole('navigation',{name:'Levels'});

 // Half adder: wrong first (OR), see the failing vector, then fix with XOR.
 await levels.getByRole('button',{name:/Half adder/}).click();await expect(page).toHaveURL(/level=half-adder/);
 await place(page,'OR');await place(page,'AND');
 const [or]=await ids(page,'or'),[and]=await ids(page,'and');
 await wire(page,'A.y',`${or}.a`);await wire(page,'B.y',`${or}.b`);await wire(page,'A.y',`${and}.a`);await wire(page,'B.y',`${and}.b`);
 await wire(page,`${or}.y`,'S.a');await wire(page,`${and}.y`,'C.a');
 await page.getByRole('button',{name:'Run test vectors'}).click();
 await expect(page.getByTestId('logic-test-summary')).toHaveText('✗ 1 of 4 vectors fail.');
 await expect(page.getByTestId('logic-first-fail')).toContainText('inputs A=1 B=1 → expected S=0 C=1, got S=1 C=1');
 // Illegal wire is explained.
 await page.locator(`[data-port="${or}.y"] .lab-pin-hit`).click();await page.locator(`[data-port="${and}.y"] .lab-pin-hit`).click();
 await expect(page.getByRole('alert')).toContainText('Two outputs cannot be joined.');await page.getByRole('button',{name:'OK'}).click();
 await page.locator(`.lab-part[data-id="${or}"] rect`).first().click();await page.keyboard.press('Delete');
 await place(page,'XOR');const [x]=await ids(page,'xor');
 await wire(page,'A.y',`${x}.a`);await wire(page,'B.y',`${x}.b`);await wire(page,`${x}.y`,'S.a');
 await runTests(page,4);
 await expect(levels.getByRole('button',{name:/Half adder/})).toContainText('✓');

 // Full adder from two packaged half adders and an OR.
 await levels.getByRole('button',{name:/Full adder/}).click();
 await place(page,'half adder');await place(page,'half adder');await place(page,'OR');
 const [h1,h2]=await ids(page,'half-adder'),[o]=await ids(page,'or');
 for(const [a,b] of [['A.y',`${h1}.a`],['B.y',`${h1}.b`],[`${h1}.s`,`${h2}.a`],['Cin.y',`${h2}.b`],[`${h2}.s`,'S.a'],[`${h1}.c`,`${o}.a`],[`${h2}.c`,`${o}.b`],[`${o}.y`,'Cout.a']])await wire(page,a,b);
 await runTests(page,8);

 // 4-bit ripple-carry adder from packaged full adders.
 await levels.getByRole('button',{name:/4-bit/}).click();
 for(let i=0;i<4;i++)await place(page,'full adder');
 const fa=await ids(page,'full-adder');expect(fa).toHaveLength(4);
 for(let i=0;i<4;i++){await wire(page,`A.b${i}`,`${fa[i]}.a`);await wire(page,`B.b${i}`,`${fa[i]}.b`);await wire(page,`${fa[i]}.s`,`S.b${i}`);}
 await wire(page,'C0.y',`${fa[0]}.cin`);for(let i=0;i<3;i++)await wire(page,`${fa[i]}.cout`,`${fa[i+1]}.cin`);await wire(page,`${fa[3]}.cout`,'C4.a');
 await runTests(page,512);
 await expect(page.getByTestId('carry-settle')).toHaveText('C4 settles after 12 gate delays = 4 × 3 (one full-adder carry delay per stage).');
 await expect(page.getByTestId('logic-analyzer').locator('[data-trace]')).toHaveCount(4);
 // Interactive: 7 + 9 on the bus inputs.
 for(const b of [0,1,2])await page.getByRole('switch',{name:`A bit ${b}`}).click();
 for(const b of [0,3])await page.getByRole('switch',{name:`B bit ${b}`}).click();
 await expect(page.getByTestId('logic-outputs')).toHaveText('S=0 C4=1');
});

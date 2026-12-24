import {expect,test,type Page} from '@playwright/test';
import {smokeExperiment,smokeLesson} from './support/contentSmoke';

// The generated smoke tests use these helpers; run them on published content so they cannot rot.
smokeLesson('pl-stack-heap');
smokeExperiment('rc-circuit-basics');

test('catalog search understands both languages, abbreviations and synonyms',async({page})=>{
 await page.goto('/catalog');const box=page.getByRole('searchbox',{name:'Search'}),topics=page.getByRole('region',{name:'Topics'});
 for(const [q,topic] of [['导数','math/single-variable-calculus'],['eigenvalue','math/linear-algebra'],['OS','cs/operating-systems'],['编译','cs/compilers']]){await box.fill(q);await expect(topics.locator(`[data-topic="${topic}"]`),q).toBeVisible();}
 await expect(page).toHaveURL(/q=/);await expect(topics.locator('[data-topic="cs/compilers"]')).not.toContainText('Coming soon');
 await box.fill('markov chain');await expect(topics.locator('[data-topic="math/stochastic-processes"]')).toContainText('Coming soon');
 await page.locator('.u-filters summary').click();await page.getByLabel('Available only').click();await expect(page.getByLabel('Available only')).toBeChecked();await expect(topics).toHaveCount(0);
 await box.fill('zzzzqqq');await expect(page.getByRole('status').filter({hasText:'0 units'})).toBeVisible();
});
test('topic map: choosing a topic shows what comes before and after, and the link can be shared',async({page})=>{
 await page.goto('/catalog');await page.getByRole('button',{name:'Topic map'}).click();await expect(page).toHaveURL(/view=map/);
 await page.locator('.u-filters summary').click();await page.getByRole('combobox',{name:'Subject'}).selectOption({label:'Computer Science'});
 const node=page.locator('.ip-map-node').filter({hasText:'Compilers'});await node.focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/topic=cs%2Fcompilers/);
 const detail=page.getByRole('region',{name:'Selected topic'});await expect(detail.locator('[data-topic="cs/algorithms"]')).toBeVisible();await expect(detail.locator('[data-topic="cs/compiler-optimization"]')).toBeVisible();
 await page.reload();await expect(detail.getByRole('heading',{level:2})).toHaveText('Compilers');
 // The selected node is scrolled into view inside the map.
 await expect.poll(()=>page.locator('.ip-map-node[data-role=selected]').evaluate(n=>{const a=n.getBoundingClientRect(),b=n.closest('.ip-scroll')!.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;})).toBe(true);
 await detail.getByRole('link',{name:'Open this topic'}).click();await expect(page).toHaveURL(/\/catalog\/cs\/compilers$/);await expect(page.getByRole('heading',{level:1})).toHaveText('Compilers');
});
test('learning paths say plainly what has content today',async({page})=>{
 await page.goto('/catalog?view=paths');const cs=page.locator('[data-path="cs-core"]'),physics=page.locator('[data-path="physics-core"]');await expect(cs).toBeVisible();
 await expect(cs.getByText(/\d+ of \d+ topics have content now/)).toBeVisible();await expect(cs.locator('[data-availability="coming-soon"]')).toHaveCount(0);await expect(physics.locator('[data-availability="coming-soon"]')).toHaveCount(0);
 await cs.locator('[data-availability="available"] a').first().click();await expect(page).toHaveURL(/\/catalog\//);
});
// Everything published is reviewed today; the pending label is covered by src/pages/ReviewStatus.test.tsx.
test('the review state of explanations is shown on lessons and experiments, and a card says so when it is missing',async({page})=>{
 await page.goto('/catalog/electronics');await expect(page.getByTestId('content-rc-circuit-basics')).not.toContainText('not reviewed');
 for(const p of ['/interactive/pl-stack-heap','/experiment/rc-circuit-basics']){await page.goto(p);await expect(page.locator('[data-review=reviewed]')).toContainText('Text reviewed');}
});

const gallery=async(page:Page,query='')=>{await page.goto(`/gallery.html${query}`);await expect(page.getByTestId('ConceptMap')).toBeVisible();};
test('primitives can be read and driven from the keyboard',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await gallery(page);await expect(page.locator('.ip-invalid')).toHaveCount(0);
 const plot=page.getByTestId('Plot2D bars'),probe=plot.getByRole('slider');await probe.focus();for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight');
 await expect(probe).toHaveValue('5');await expect(plot.locator('output')).toContainText('Normal density: (');
 const code=page.getByTestId('CodeStepper'),before=await code.innerText();await code.getByRole('button',{name:/Next/}).press('Enter');await expect.poll(()=>code.innerText()).not.toBe(before);
 const sim=page.getByTestId('ParamSim'),period=await sim.innerText();await sim.getByRole('slider').first().focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>sim.innerText()).not.toBe(period);
 const life=page.getByTestId('Grid');await expect(life).toContainText('379 dead, 5 alive');await life.getByRole('button',{name:'Change this cell'}).click();await expect(life).toContainText('378 dead, 6 alive');
 expect(errors).toEqual([]);
});

const axePath=async()=>{const m:string='node:module';const {createRequire}=await import(/* @vite-ignore */ m) as {createRequire:(u:string)=>{resolve:(id:string)=>string}};return createRequire(import.meta.url).resolve('axe-core/axe.min.js');};
async function audit(page:Page,name:string){
 await page.waitForTimeout(150);await page.addScriptTag({path:await axePath()});
 const found=await page.evaluate(async()=>{const axe=(window as unknown as {axe:{run:(c:Document,o:unknown)=>Promise<{violations:{id:string;nodes:{target:string[];failureSummary:string}[]}[]}>}}).axe;return (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','best-practice']})).violations.map(v=>`${v.id}: ${v.nodes.slice(0,4).map(n=>n.target.join(' ')+' '+(n.failureSummary.match(/contrast of [\d.]+ \([^)]*\)/)?.[0]??'')).join(' | ')}`);});
 const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);return [...found,...(over>1?[`scrolls sideways by ${over}px`]:[])].map(x=>`${name} ${x}`);
}
for(const theme of ['dark','light'])for(const width of [1280,390])test(`no axe violations in the new views: ${theme}, ${width}px`,async({page})=>{
 test.setTimeout(120_000);await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(t=>localStorage.setItem('vibelearning.preferences.v1',JSON.stringify({version:1,onboarded:false,theme:t})),theme);const found:string[]=[];
 for(const p of ['/catalog?q=heap','/catalog?view=map&topic=cs/compilers','/catalog?view=paths','/catalog/cs/compilers','/interactive/os-scheduling','/interactive/opt-register-allocation','/interactive/dist-two-phase-commit','/experiment/raft-fault-injection','/interactive/ed-dipole','/interactive/qm-tunnelling','/experiment/michelson-interferometer','/experiment/gas-law-syringe','/interactive/dl-state-machines','/interactive/st-intervals','/experiment/fsm-code-lock','/experiment/cart-pole-pid','/interactive/ch-balance','/interactive/cr-packing','/interactive/ge-punnett','/interactive/mb-recycle','/experiment/tensile-test','/experiment/enzyme-inhibitor','/interactive/eb-ice','/interactive/qb-bloch','/experiment/checkout-staff','/experiment/grover-circuit','/interactive/tr-forces','/interactive/hm-window','/interactive/pp-astar','/experiment/truss-bridge','/experiment/orbit-docking','/experiment/line-robot']){await page.goto(p);await expect(page.locator('h1').first()).toBeVisible();await expect(page.getByText('Loading…')).toHaveCount(0);found.push(...await audit(page,p));}
 await gallery(page,`?theme=${theme}`);found.push(...await audit(page,'gallery'));expect(found).toEqual([]);
});

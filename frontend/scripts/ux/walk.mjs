import {readFileSync,readdirSync} from 'node:fs';
/** Opens one catalog entry and visits every step it has, calling `at(state)` in each. Returns what the entry offers. */
const settle=page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,60)))));
const press=async(l,o={})=>{try{await l.click({timeout:3000,...o});return true;}catch{try{await l.evaluate(e=>e.click());return true;}catch{return false;}}};
export const hrefOf=(c,course)=>UNITS_PATH[c.id]??(c.player==='lesson'?`/interactive/${c.id}`:c.player==='lab'?`/experiment/${c.id}`:`/?demo=local&lab=${c.subject}&course=${c.activityId}&topic=${c.activityId}${c.activityId==='harmonic-motion'?'&module=harmonic-motion':''}`);
const UNITS_PATH={'min-heap':'/interactive/min-heap','math-bayes':'/interactive/math-bayes','uniform-electric-field':'/experiment/uniform-electric-field'};

async function lesson(page,at,info){
 await page.locator('main.lp h1').waitFor();const steps=page.locator('.lp-steps button'),n=await steps.count();info.steps=await page.locator('.lp-steps .lp-kind').evaluateAll(e=>e.map(x=>x.dataset.kind));info.questions=0;info.animated=0;
 for(let i=0;i<n;i++){
  if(i)await press(steps.nth(i));await settle(page);await at(`${i+1}-${info.steps[i]}`);
  const range=page.locator('.lp-frames input[type=range]');let changed=false;
  if(await range.count()){info.animated++;await range.evaluate(e=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(e,e.max);e.dispatchEvent(new Event('input',{bubbles:true}));});changed=true;}
  const choices=page.locator('fieldset.lp-question button');
  if(await choices.count()){info.questions++;await press(page.locator('.lp-hint button'));await press(choices.first());changed=true;}
  if(changed){await settle(page);await at(`${i+1}-${info.steps[i]}-answered`);}
 }
 info.features=['steps','hint','feedback','reset-step','summary','related'];if(info.animated)info.features.push('animation');
}
async function lab(page,at,info){
 await page.locator('main.lab h1').waitFor();await settle(page);await page.locator('main.lab details').evaluateAll(d=>d.forEach(x=>{x.open=true;}));await settle(page);
 const levels=page.locator('.lab-levels button'),n=await levels.count();info.levels=n;info.steps=['predict','apparatus','bench','instruments','notebook'];
 await at('start');for(let i=1;i<n;i++){await press(levels.nth(i));await settle(page);await at(`level-${i+1}`);}
 info.features=['undo-redo','prediction','notebook','checks','export-report',...(n?['levels']:[]),...(await page.locator('.lab-safety').count()?['safety']:[])];
}
/** Units on the new page: their steps are read from the unit files, and each is opened as if the ones before it had been done. */
const DATA=new URL('../../src/unit/units/',import.meta.url),UNITS=Object.fromEntries(readdirSync(DATA).filter(f=>f.endsWith('Data.ts')).map(f=>{const t=readFileSync(new URL(f,DATA),'utf8');return [t.match(/version:1,id:'([^']+)'/)[1],[...t.matchAll(/\{id:'([a-z-]+)',kind:'([a-z]+)'/g)].map(m=>({id:m[1],kind:m[2]}))];}));
/** Units made from an older lesson have one step of each kind their path asks for. */
const json=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8')),PATHS=json('../../../shared/path-templates.json'),CARDS=json('../../../shared/catalog-copy.json').units;
const stepsOf=c=>UNITS[c.id]??PATHS.templates[PATHS.assign.content[c.id]??PATHS.assign.topics[`${c.subject}/${c.topic}`]??PATHS.assign.subjects[c.subject]??PATHS.assign.default].steps.filter(k=>k!=='code').map(k=>({id:k,kind:k}));
async function unit(page,c,at,info){
 const steps=stepsOf(c);info.steps=steps.map(s=>s.kind);info.features=['steps','hint','feedback','remedy','free-mode','tutor','about','menu'];
 const open=async(id,more={})=>{await page.evaluate(([id,s])=>localStorage.setItem('vibelearning.unit-progress.v1',JSON.stringify({v:1,units:{[id]:s}})),[c.id,{at:id,visited:steps.map(s=>s.id),skipped:[],remedied:[],guesses:{},touched:[],finished:[],ladder:{level:0,misses:0,done:false},answers:{},done:false,changed:1,...more}]);await page.reload();await page.locator('.u-card').waitFor();await page.waitForTimeout(400);await settle(page);};
 const tool=n=>page.locator('.u-tool').filter({hasText:n});
 await page.locator('.u-shell').waitFor();
 for(const [i,s] of steps.entries()){
  const name=`${i+1}-${s.id}`;await open(s.id);await at(name);
  const tabs=page.locator('.u-main .u-panels [role=tab]');for(let k=1;k<await tabs.count();k++){await press(tabs.nth(k));await settle(page);await at(`${name}-panel-${k+1}`);}
  const radio=page.locator('.u-main [role=radio]');
  if((s.kind==='practice'||s.kind==='posttest')&&await radio.count()){
   for(let k=0;k<await radio.count();k++){await press(radio.nth(k));await press(page.locator('.u-primary'));await settle(page);await at(`${name}-choice-${k+1}`);if(k<await radio.count()-1)await open(s.id);}
   if(s.kind==='practice'){await open(s.id);await press(tool(/^Hint$|^提示$/));await settle(page);await at(`${name}-hint`);const more=page.locator('.u-main button').filter({hasText:/next hint|solution|下一条|再给|解答|答案/i});for(let k=0;k<3&&await more.count();k++){await press(more.first());await settle(page);await at(`${name}-hint-${k+2}`);}}
  }
 }
 const mid=steps.find(s=>['visualize','explore'].includes(s.kind));await open(mid.id);
 const icon=n=>page.getByRole('button',{name:n});
 for(const [state,n] of [['steps',/^(All steps|全部步骤)$/],['about',/^(About this content|关于这些内容)$/],['menu',/^(More|更多)$/]]){if(!await icon(n).count())continue;await press(icon(n));await settle(page);await at(state);if(state==='menu'){await press(page.locator('.u-menu button').first());await settle(page);await at('free');await open(mid.id);}else await page.keyboard.press('Escape');await settle(page);}
 await press(tool(/^Ask$|^问一问$/));await settle(page);await at('ask');const field=page.locator('.u-shell form .u-field').last();await field.fill(/zh/.test(await page.locator('html').getAttribute('lang')??'')?'今天天气怎么样':'what is the weather');await field.press('Enter');await page.waitForTimeout(500);const asks=page.locator('.u-shell section button').filter({hasText:/[?？]$/});if(await asks.count())await press(asks.first());await settle(page);await at('ask-answered');
}
/** The older activities ask for a computed answer before each next stage. It is read from the page's own state. */
const expected=page=>page.locator('[data-testid=course-question] input').first().evaluate(el=>{let f=el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return)for(let h=f.memoizedState;h&&typeof h==='object'&&'next' in h;h=h.next){const v=h.memoizedState;if(v&&typeof v==='object'&&v.prediction&&v.practice&&'explorationKey' in v)return {prediction:v.prediction.expected,practice:v.practice.expected};}return null;});
async function activity(page,at,info){
 await page.locator('#demo-main button').first().waitFor();await page.waitForLoadState('networkidle').catch(()=>{});await settle(page);
 info.steps=[];info.features=['free-exploration','reset-progress','learning-analysis','videos','tutor'];info.canvas=await page.locator('canvas').count();
 await at('free');const actions=page.locator('.unified-course .journey-actions').first().locator('button');
 if(!await actions.count()){info.journey='original';
  const open=page.locator('.learning-journey button, .journey-actions button').first();if(await open.count()){await press(open);await settle(page);await at('guided');}
  const nav=page.locator('.journey-steps button');for(let i=0;i<await nav.count();i++)if(await nav.nth(i).isEnabled()){await press(nav.nth(i));await settle(page);await at(`stage-${i+1}`);info.steps.push(`stage-${i+1}`);}return;}
 info.journey='seven-stage';await press(actions.nth(3));await settle(page);await at('analysis');await press(actions.nth(3));await press(actions.nth(0));await settle(page);
 const nav=page.locator('.journey-steps button'),question=page.getByTestId('course-question');
 const answer=async key=>{await question.locator('input').waitFor({timeout:4000}).catch(()=>{});for(let i=0;i<3;i++){if(await question.locator('input').isDisabled()){for(const b of await page.locator('[data-testid=course-model] button').all())if(/pause|暂停/i.test(await b.textContent()??'')){await press(b);break;}}const v=await expected(page);if(!v)return;await question.locator('input').fill(String(v[key]));await press(question.locator('button'));await settle(page);if(await nav.nth(key==='prediction'?3:5).isEnabled())return;}};
 for(let s=0;s<7;s++){
  if(!await nav.nth(s).isEnabled()){info.stuck=s+1;break;}
  await press(nav.nth(s));await settle(page);await at(`stage-${s+1}`);info.steps.push(`stage-${s+1}`);
  if(s===2)await answer('prediction');
  if(s===3){const model=page.getByTestId('course-model');
   const step=model.locator('button:enabled').filter({hasText:/单步|下一步|^step|next step/i});
   for(const e of [...await model.locator('input[type=range]:enabled,input[type=number]:enabled').all(),...await step.all(),...await model.locator('select:enabled').all(),...await model.locator('.lab-presets button:enabled,button:enabled').all()]){
    if(await nav.nth(4).isEnabled())break;
    const tag=await e.evaluate(x=>x.tagName+(x.type??''));if(/language|语言|height|高度|speed|速度$|^实验$|^experiment$/i.test(await e.getAttribute('aria-label')??await e.evaluate(x=>x.labels?.[0]?.textContent??'')??''))continue;
    if(tag.startsWith('INPUT'))await e.evaluate(x=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set,st=+x.step||1,v=+x.value+st<=(+x.max||1e9)?+x.value+st:+x.value-st;set.call(x,String(+v.toFixed(6)));x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));});
    else if(tag.startsWith('SELECT'))await e.evaluate(x=>{x.selectedIndex=(x.selectedIndex+1)%x.options.length;x.dispatchEvent(new Event('change',{bubbles:true}));});
    else if(!/full|全屏|reset|重置|简体|English|assistant|助手|focus|专注|zoom|数字孪生|digital twin|放大|缩小|显示全部|fit all/i.test(await e.textContent()??''))await press(e);else continue;
    await settle(page);const record=page.locator('.unified-course button').filter({hasText:/Record course exploration|记录课程探索/});if(await record.isEnabled().catch(()=>false)){await press(record);await settle(page);}
   }}
  if(s===4)await answer('practice');
 }
}
export async function walk(page,c,at){const info={};await (CARDS[c.id]?(p,a,f)=>unit(p,c,a,f):c.player==='lesson'?lesson:c.player==='lab'?lab:activity)(page,at,info);return info;}

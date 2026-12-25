// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {afterEach,describe,expect,it} from 'vitest';
import {contentById} from '../../catalog/taxonomy';
import {LAB_RUNS_KEY} from '../../lab/bench/useRun';
import {decodeProgress,emptyProgress,PROGRESS_KEY} from '../../learning/progress';
import type {Localized} from '../../platform/domain/contracts';
import {baseContext,type ActivityId} from '../../learningContext/context';
import {useLanguageStore} from '../../stores/languageStore';
import {COURSE_PROGRESS_KEY,JOURNEY_KEY,openRecord,saveUnit,statuses} from '../player/progress';
import type {UnitModule} from '../player/types';
import {made,type SimSpec} from '../sims/sim';
import {unitLoaders} from '../units';

class NoResize{observe(){}unobserve(){}disconnect(){}}
globalThis.ResizeObserver??=NoResize as unknown as typeof ResizeObserver;
const labs=['gas-law-syringe','ising-magnet','double-pendulum-chaos','brewster-glass','photoelectric-effect-lab','stern-gerlach-chain','orbit-simulation-trust','heat-rod-fit','michelson-interferometer','rc-circuit-basics','oscilloscope-rc-filter','cart-pole-pid','fsm-code-lock'],sims=['kepler-orbital-mechanics','momentum-collisions','harmonic-motion','lorentz-force-2d','multi-zone-em','double-slit-interference'],maths=['math-functions','math-derivatives','math-integrals','unit-circle','math-surfaces','math-curvature','math-eigensystem','math-constrained-optimization','math-vectors','math-probability'],learning=['ml-gradient-descent','ml-neural-network','ml-cnn','ml-tokenization','ml-embeddings','ml-attention','ml-transformers','ml-inference','ml-rag','ml-evaluation'],running=[...sims,...maths,...learning];
const modules:[string,UnitModule][]=[];for(const id of [...labs,...running])modules.push([id,await unitLoaders[id]()]);
const BAD=/undefined|NaN|Infinity|\[object|`/,LANGS=['en','zh-CN'] as const;
type P=Record<string,number>;const spec=(id:string)=>made.get(id) as unknown as SimSpec<P>;
afterEach(()=>{cleanup();localStorage.clear();useLanguageStore.getState().setLanguage('en');});

describe('experiments of physics, mathematics and machine learning',()=>{
 it.each(modules)('%s draws every step in both languages and can say what is on screen',(_,{unit,useView})=>{for(const lang of LANGS){useLanguageStore.getState().setLanguage(lang);
  for(const step of unit.steps)for(const question of step.questions?.map(q=>q.id)??[null]){let said:string|null|undefined,facts={};const Shown=()=>{const v=useView({step,touch:()=>{},guesses:{},question});facts=v.facts;return <><div>{v.view(step)}</div><button data-testid="ask" onClick={()=>{said=v.explain?.(step,lang);}}/></>;},{container,getByTestId,unmount}=render(<MemoryRouter><Shown/></MemoryRouter>);
   expect(container.textContent,`${step.id} ${lang}`).not.toMatch(BAD);expect(container.querySelector('.ip-invalid'),step.id).toBeNull();
   if(['explore','explain','lab'].includes(step.kind)){fireEvent.click(getByTestId('ask'));expect(said,`${step.id} ${lang}`).toBeTruthy();expect(said).not.toMatch(BAD);expect(JSON.stringify(facts)).not.toMatch(/NaN|undefined/);}unmount();}}});
 it.each(modules)('%s also shows its help and its free view',(_,{unit,useView})=>{const Shown=()=>{const v=useView({step:null,touch:()=>{},guesses:{},question:null});return <><div>{v.remedy()}</div><div>{v.free()}</div></>;};const {container}=render(<MemoryRouter><Shown/></MemoryRouter>);expect(container.textContent!.length,unit.id).toBeGreaterThan(300);expect(container.textContent).not.toMatch(BAD);});
 it.each(modules)('%s notices when somebody tries something',(_,{unit,useView})=>{const step=unit.steps.find(s=>s.kind==='explore')!;let used=0;const Shown=()=><>{useView({step,touch:()=>{used++;},guesses:{},question:null}).view(step)}</>,{container}=render(<MemoryRouter><Shown/></MemoryRouter>),slide=container.querySelector<HTMLInputElement>('input[type=range]'),b=container.querySelector('button:not(:disabled)');if(slide)fireEvent.change(slide,{target:{value:slide.value===slide.max?slide.min:slide.max}});if(!used&&b)fireEvent.click(b);expect(used).toBeGreaterThan(0);});
 it.each(modules)('%s has no two answers alike and a reply to every wrong choice',(_,{unit})=>{for(const s of unit.steps)for(const q of s.questions??[]){for(const l of LANGS)expect(new Set(q.choices.map(c=>c.label[l])).size,q.id).toBe(q.choices.length);if(s.kind!=='predict')for(const c of q.choices)if(c.id!==q.answer)expect(q.wrong[c.id]?.why['zh-CN'],q.id).toBeTruthy();}});
 it.each(modules.filter(([,m])=>m.original).map(([id,m])=>[id,m.videoFacts] as const))('%s: the list of videos accepts what the unit gives it',(id,facts)=>{for(const lang of LANGS)expect(()=>baseContext(id as ActivityId,lang,facts??{})).not.toThrow();});
 it('leads on to pages that exist',()=>{for(const [id,m] of modules)expect(contentById(m.next!.id),id).toBeTruthy();});
});
describe('what was done on the pages before',()=>{
 it.each(modules.filter(([id])=>running.includes(id)))('%s carries the seven old stages over and leaves the old record alone',(id,{unit})=>{
  // Orientation, lesson, prediction, exploration, practice, analysis, summary. Whoever had predicted goes on with the picture, and the old practice counts as the experiment.
  for(const [stage,at] of [[0,'intro'],[1,'predict'],[2,'predict'],[3,'explore'],[4,'explain'],[5,'posttest'],[6,'posttest']] as const){localStorage.clear();const saved=JSON.stringify({version:1,courses:{[id]:{stage,completed:false,receipts:[]}}});localStorage.setItem(COURSE_PROGRESS_KEY,saved);const r=openRecord(unit,'anonymous');expect(r.at,`stage ${stage}`).toBe(at);expect(r.done).toBe(false);if(stage)expect(statuses('anonymous')(id)).toBe('started');saveUnit('anonymous',id,r);expect(localStorage.getItem(COURSE_PROGRESS_KEY)).toBe(saved);}
  localStorage.clear();localStorage.setItem(COURSE_PROGRESS_KEY,JSON.stringify({version:1,courses:{[id]:{stage:6,completed:true,receipts:[]}}}));expect(openRecord(unit,'anonymous').done).toBe(true);expect(statuses('anonymous')(id)).toBe('done');
 });
 it.each([['math-functions','mathFunctions'],['math-derivatives','mathDerivatives'],['math-integrals','mathIntegrals']] as const)('%s also carries over the record of the first maths pages',(id,name)=>{
  expect(JOURNEY_KEY).toBe(PROGRESS_KEY);const unit=modules.find(([k])=>k===id)![1].unit;
  for(const [step,at] of [[0,'intro'],[2,'predict'],[3,'explore'],[4,'explain'],[6,'posttest']] as const)for(const completed of step===6?[false,true]:[false]){const p=emptyProgress();p.lessons[name]={step,prediction:step>2,observed:step>3,practice:step>4,check:step>4,completed};const saved=JSON.stringify(p);expect(decodeProgress(saved)).toEqual(p);localStorage.setItem(PROGRESS_KEY,saved);
   const r=openRecord(unit,'anonymous');if(!completed)expect(r.at,`step ${step}`).toBe(at);expect(r.done).toBe(completed);expect(statuses('anonymous')(id)).toBe(completed?'done':step?'started':'new');expect(statuses('anonymous')('unit-circle')).toBe('new');expect(localStorage.getItem(PROGRESS_KEY)).toBe(saved);}
  localStorage.setItem(PROGRESS_KEY,'{"version":2,"lessons":{"'+name+'":{"step":99}}}');expect(openRecord(unit,'anonymous').at).toBe('intro');
 });
 it.each(modules.filter(([id])=>labs.includes(id)))('%s reopens an earlier run at the bench, and the guess becomes its prediction',(id,{unit,useView})=>{
  localStorage.setItem(LAB_RUNS_KEY,JSON.stringify({[`${id}:main`]:{actions:[{type:'x'}]}}));const r=openRecord(unit,'anonymous');expect(r.at).toBe('lab');expect(statuses('anonymous')(id)).toBe('started');localStorage.clear();
  const q=unit.steps.find(s=>s.kind==='predict')!.questions![0],lab=unit.steps.find(s=>s.kind==='lab')!,Shown=()=><>{useView({step:lab,touch:()=>{},guesses:{[q.id]:q.answer},question:null}).view(lab)}</>;render(<MemoryRouter><Shown/></MemoryRouter>);
  const runs=JSON.parse(localStorage.getItem(LAB_RUNS_KEY)!) as Record<string,{actions:{type:string}[]}>,mine=Object.entries(runs).filter(([k])=>k.startsWith(id));expect(mine).toHaveLength(1);expect(mine[0][1].actions.map(a=>a.type)).toEqual(['predict']);expect(screen.queryByText('Guess first')).toBeNull();expect(document.querySelector('[data-check="hypothesis"]')?.getAttribute('data-passed')??'true').toBe('true');
 });
});
describe('the phenomena that run in time',()=>{
 it.each(running)('%s says something true at every moment of every example',id=>{const s=spec(id);for(const e of [...s.examples,{id:'start',p:s.start},{id:'trial',p:s.trial.start}]){expect(s.problem(e.p),e.id).toBeNull();expect(s.read(JSON.parse(JSON.stringify(e.p))),e.id).toEqual(e.p);const n=s.span(e.p);
  for(const u of [0,.13,.4,.77,1]){const t=s.whole?Math.round(n*u):n*u,text=(x:unknown)=>JSON.stringify(x);for(const r of [...s.readings(e.p,t),...s.facts(e.p)]){if(typeof r.value==='number')expect(Number.isFinite(r.value),`${e.id} ${r.id}`).toBe(true);}for(const x of [s.say(e.p,t),s.when(t,e.p),s.trial.say(e.p),s.trial.row(e.p)])expect(text(x)).not.toMatch(/undefined|NaN|Infinity/);}
  expect(s.trial.row(e.p)).toHaveLength(s.trial.columns.length);}});
 it.each(running)('%s keeps its settings within what it can read back',id=>{const s=spec(id);for(const k of s.knobs)if(!k.options)for(const v of [k.min,k.max]){const p=k.put(s.start,v);if(!s.problem(p)){expect(s.read(p),`${k.id} ${v}`).not.toBeNull();const said:Localized=s.say(p,s.span(p));expect(said.en,`${k.id} ${v}`).not.toMatch(BAD);}}});
 it.each(running)('%s does not call its goal reached before it is',id=>{const s=spec(id);expect(s.trial.done([])).toBe(false);expect(s.trial.done([s.trial.start])).toBe(false);});
 const solved:Record<string,object[]>={'kepler-orbital-mechanics':[{a:1},{a:2},{a:4}],'momentum-collisions':[{mb:2,e:.5}],'harmonic-motion':[{m:1,k:9.9},{m:2,k:19.7}],'lorentz-force-2d':[{ey:30},{vx:5,ey:50}],'double-slit-interference':[{l:650,d:260},{l:450,d:180}],
  'math-functions':[{A:-1,b:-2,c:3}],'math-derivatives':[{a:1.5,h:.01}],'math-integrals':[{n:12,m:'midpoint'}],'unit-circle':[{a:30},{a:150}],'math-surfaces':[{d:63},{d:153}],'math-curvature':[{a:1},{a:-1,c:-1},{a:1,b:3}],'math-eigensystem':[{a:2,b:-1,c:2}],'math-constrained-optimization':[{c:-1},{c:3}],'math-vectors':[{u:-1,v:3},{u:1.5,v:-4.5}],'math-probability':[{samples:[3,3,7,7]}],
  'ml-gradient-descent':[{r:.6}],'ml-neural-network':[{r:.4}],'ml-cnn':[{k:[-1,1,-1,1]}],'ml-tokenization':[{text:'learninglearning'}],'ml-embeddings':[{x:.3,y:0}],'ml-attention':[{q:[-1,2.2,0,1]}],'ml-transformers':[{a:[1,0,0,1]},{a:[2,0,0,1]}],'ml-inference':[{T:.3},{T:1.8}],'ml-rag':[{text:'cache and gradient'},{text:'Who won the match?'}],'ml-evaluation':[{cut:70},{cut:20}]};
 it('multi-zone-em: the goal can be reached with one more field, and not without it',()=>{const s=made.get('multi-zone-em') as unknown as SimSpec<{regions:{electric_field:{x:number;y:number}}[]}>,p=s.trial.start,a=p.regions[0],first={...a,electric_field:{x:0,y:110}},second={...a,id:'zone-2',name:'zone-2',geometry:{type:'rectangle',x:0,y:-5,width:3,height:10},electric_field:{x:0,y:-300}};expect(s.trial.done([{...p,regions:[first]}])).toBe(false);expect(s.trial.done([{...p,regions:[first,second]}])).toBe(true);});
 it.each(Object.entries(solved))('%s: the goal can be reached',(id,rows)=>{const s=spec(id),list=rows.map(r=>({...s.trial.start,...r}));for(const p of list)expect(s.problem(p)).toBeNull();expect(s.trial.done(list)).toBe(true);expect(s.trial.done(list.slice(0,-1))).toBe(false);});
});

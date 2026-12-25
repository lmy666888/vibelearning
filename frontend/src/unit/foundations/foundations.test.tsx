// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {afterEach,describe,expect,it} from 'vitest';
import {leader} from '../../engines/raft';
import {simulate} from '../../computerTwin/systems/engine';
import {systemIds} from '../../computerTwin/systems/definitions';
import {LAB_RUNS_KEY} from '../../lab/bench/useRun';
import {COURSE_PROGRESS_KEY,openRecord,saveUnit,statuses} from '../player/progress';
import type {UnitModule} from '../player/types';
import {unitLoaders} from '../units';
import {useLanguageStore} from '../../stores/languageStore';
import {baseContext,type ActivityId} from '../../learningContext/context';
import {contentById} from '../../catalog/taxonomy';
import {listKit,reverse} from './list';
import {split,stopped} from './raft';
import type {Kit} from './shell';
import {systemKit} from './systems';
import {both} from './threads';
import {treeKit,visit,writeTree} from './tree';
import {compares,mixed,runTwin,twinKit,up,worstSearch} from './twin';

class NoResize{observe(){}unobserve(){}disconnect(){}}
globalThis.ResizeObserver??=NoResize as unknown as typeof ResizeObserver;
const ids=['reverse-linked-list','binary-tree-traversal','bst','hash-table','quick-sort','heap-sort','binary-search','computer-hardware','cpu-gpu-transfer','system-call','virtual-memory','process-threads','boot-sequence','cpp-call','cpp-allocation','java-method','java-allocation'],modules:[string,UnitModule][]=[];
for(const id of [...ids,'raft-fault-injection'])modules.push([id,await unitLoaders[id]()]);
const seven=modules.slice(0,17),raft=modules[17][1];
afterEach(()=>{cleanup();localStorage.clear();useLanguageStore.getState().setLanguage('en');});
const BAD=/undefined|NaN|(?<!= |为 )null(?!\.| as)|\[object|`/;

describe('the engines behind the pictures',()=>{
 const check=<I,T>(name:string,kit:Kit<I,T>,inputs:I[])=>{for(const input of inputs){const t=kit.run(input),n=kit.frames(t);expect(n,name).toBeGreaterThan(0);
  for(let i=0;i<n;i++)for(const lang of ['en','zh-CN'] as const){const say=(a:string,b:string)=>lang==='en'?a:b,w=kit.words(t,i,lang),at=`${name} ${JSON.stringify(input)} ${i} ${lang}`;expect(w,at).toBeTruthy();expect(w,at).not.toMatch(BAD);
   const g=kit.guess?.(t,i,say);if(g){expect(g.at,at).toBeGreaterThan(g.from);expect(g.from,at).toBeGreaterThanOrEqual(i);expect(g.choices.map(c=>c.id),at).toContain(g.answer);expect(new Set(g.choices.map(c=>c.label)).size,at).toBe(g.choices.length);expect(`${g.prompt}${g.right}${g.wrong}`,at).not.toMatch(BAD);}}}};
 it('list: says something true at every step',()=>{check('list',listKit,[[],[7],[1,2,3,4],[3,3,-5]]);expect(reverse([1,2,3]).result).toEqual([3,2,1]);});
 it('tree: says something true at every step, in every order',()=>{for(const order of ['preorder','inorder','postorder'] as const)check('tree',treeKit,[{values:[],order},{values:[1],order},{values:[5,3,8,null,4],order}]);expect(visit({values:[2,1,3],order:'postorder'}).result).toEqual([1,3,2]);expect(writeTree([1,null,2])).toContain('-');});
 it.each(['quick-sort','heap-sort','binary-search','bst','hash-table'] as const)('%s: says something true at every step',a=>{check(a,twinKit(a),[[1],[8,3,7,1,5],[2,2,2],[-4,0,9,17,34]].map(values=>({values:a==='binary-search'?[...values].sort((x,y)=>x-y):values,target:values[0]})));});
 it.each(systemIds.filter(i=>i!=='garbage-collection'))('%s: says something true at every step',id=>{check(id,systemKit(id as Exclude<typeof id,'garbage-collection'>,{}),([0,1,2] as const).flatMap(variant=>[0,42,255].map(value=>({variant,value}))));});
 it('counts what the pictures claim',()=>{for(const n of [4,8,16]){expect([...mixed(n)].sort((a,b)=>a-b)).toEqual(up(n));expect(worstSearch('bst',mixed(n))).toBeLessThan(worstSearch('bst',up(n)));expect(compares('quick-sort',up(n))).toBe(n*(n-1)/2);expect(compares('quick-sort',mixed(n))).toBeLessThan(n*(n-1)/2);}expect(runTwin('heap-sort',{values:[3,1,2]}).steps.at(-1)!.array).toEqual([1,2,3]);expect(both(42,false).end).toBe(43);expect(both(42,true).end).toBe(44);expect(simulate('virtual-memory',{variant:0,value:0}).steps.at(-1)!.memory.physicalAddress).toBe(28672);});
 it('Raft works with two nodes off and not with three, and the smaller side cannot agree on anything',()=>{expect([0,1,2,3,4].map(n=>stopped(n).done.length>0)).toEqual([true,true,true,false,false]);const {s,old,far}=split();expect(s.done).toHaveLength(0);expect(far).toContain(leader(s.c)!.id);expect(old).not.toBe(leader(s.c)!.id);});
});
describe('the last computer science units',()=>{
 it.each(modules)('%s draws every step in both languages',(_,{unit,useView})=>{for(const lang of ['en','zh-CN'] as const){useLanguageStore.getState().setLanguage(lang);
  for(const step of unit.steps)for(const question of step.questions?.map(q=>q.id)??[null]){const Shown=()=>{const v=useView({step,touch:()=>{},guesses:{},question});return <div>{v.view(step)}{v.explain?.(step,lang)}</div>;},{container,unmount}=render(<MemoryRouter><Shown/></MemoryRouter>);expect(container.textContent,`${step.id} ${lang}`).not.toMatch(/undefined|NaN|\[object|`/);unmount();}}});
 it.each(modules)('%s also shows its help and its free view',(_,{unit,useView})=>{const Shown=()=>{const v=useView({step:null,touch:()=>{},guesses:{},question:null});return <><div>{v.remedy()}</div><div>{v.free()}</div></>;};const {container}=render(<MemoryRouter><Shown/></MemoryRouter>);expect(container.textContent!.length,unit.id).toBeGreaterThan(200);});
 it.each(modules)('%s notices when somebody tries something',(_,{unit,useView})=>{for(const step of unit.steps.filter(s=>['visualize','explore','lab'].includes(s.kind))){let used=0;const Shown=()=>{const v=useView({step,touch:()=>{used++;},guesses:{},question:null});return <>{v.view(step)}</>;};
  const {container,unmount}=render(<MemoryRouter><Shown/></MemoryRouter>),b=[...container.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')].find(x=>/next|until something/i.test(x.getAttribute('aria-label')??x.textContent??''));expect(b,step.id).toBeTruthy();fireEvent.click(b!);expect(used,step.id).toBeGreaterThan(0);unmount();}});
 it.each(modules)('%s has no two answers alike and a reply to every wrong choice',(_,{unit})=>{for(const s of unit.steps)for(const q of s.questions??[]){for(const l of ['en','zh-CN'] as const)expect(new Set(q.choices.map(c=>c.label[l])).size,q.id).toBe(q.choices.length);if(s.kind!=='predict')for(const c of q.choices)if(c.id!==q.answer)expect(q.wrong[c.id]?.why['zh-CN'],q.id).toBeTruthy();}});
 it('leads on to pages that exist',()=>{for(const [id,m] of modules)expect(contentById(m.next!.id),id).toBeTruthy();});
 it.each(seven)('%s carries the seven old stages over and leaves the old record alone',(id,{unit})=>{
  const has=(k:string)=>unit.steps.some(s=>s.kind===k),want:Record<number,string>={0:'intro',1:'predict',2:'predict',3:'visualize',4:'explain',5:has('code')?'code':'posttest',6:has('code')?'code':'posttest'};
  for(const [stage,at] of Object.entries(want)){localStorage.clear();const saved=JSON.stringify({version:1,courses:{[id]:{stage:Number(stage),completed:false,receipts:[]}}});localStorage.setItem(COURSE_PROGRESS_KEY,saved);const r=openRecord(unit,'anonymous');expect(r.at,`${id} stage ${stage}`).toBe(at);expect(r.done).toBe(false);if(Number(stage)>0)expect(statuses('anonymous')(id)).toBe('started');saveUnit('anonymous',id,r);expect(localStorage.getItem(COURSE_PROGRESS_KEY)).toBe(saved);}
  localStorage.clear();localStorage.setItem(COURSE_PROGRESS_KEY,JSON.stringify({version:1,courses:{[id]:{stage:6,completed:true,receipts:[]}}}));expect(openRecord(unit,'anonymous').done).toBe(true);expect(statuses('anonymous')(id)).toBe('done');
 });
 it('Raft reopens an earlier run, and the guess becomes its prediction',()=>{
  localStorage.setItem(LAB_RUNS_KEY,JSON.stringify({'raft-fault-injection:main':{actions:[{type:'x'}]}}));expect(openRecord(raft.unit,'anonymous').visited).toContain('explain');localStorage.clear();
  const right=raft.unit.steps.find(s=>s.kind==='predict')!.questions![0].answer,lab=raft.unit.steps.find(s=>s.kind==='lab')!;expect(right).toBe('2');
  const Shown=()=>{const v=raft.useView({step:lab,touch:()=>{},guesses:{'may-fail':right},question:null});return <>{v.view(lab)}</>;};render(<MemoryRouter><Shown/></MemoryRouter>);
  expect(JSON.parse(localStorage.getItem(LAB_RUNS_KEY)!)['raft-fault-injection:main'].actions).toEqual([{type:'predict',value:2}]);for(let i=0;i<12;i++)fireEvent.click(screen.getByRole('button',{name:'Until something happens'}));expect(screen.getAllByText(/leads? \(term/).length).toBeGreaterThan(0);
 });
});
describe('videos and readings at the end',()=>{
 it.each(modules.filter(([,m])=>m.original).map(([id,m])=>[id,m.videoFacts] as const))('%s: the list accepts what the unit gives it',(id,facts)=>{for(const lang of ['en','zh-CN'] as const)expect(()=>baseContext(id as ActivityId,lang,facts??{})).not.toThrow();});
});

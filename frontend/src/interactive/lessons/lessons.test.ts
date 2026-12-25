import {describe,expect,it} from 'vitest';
import {checkSpec} from '../primitives/schema';
import {evalSpec,heapGraphSpec,stackHeapSpec,classGraphSpec} from '../adapters';
import {graphOf} from '../engines/gc';
import {ancestors,checkChronology,descendants} from '../engines/chains';
import {lessonLoaders} from './index';
import * as evaluation from './evaluationStrategy';
import * as stackHeap from './stackHeap';
import * as gc from './garbageCollection';
import * as dispatch from './dynamicDispatch';
import * as ir from './industrialRevolution';
import {taxonomy} from '../../catalog/taxonomy';
import {answer,parseProgress} from '../player/progress';

describe('lesson definitions',()=>{
 it('every player entry in the taxonomy has a lesson and vice versa',async()=>{
  const player=taxonomy.content.filter(c=>c.player==='lesson').map(c=>c.id).sort();
  expect(Object.keys(lessonLoaders).sort()).toEqual(player);
  for(const id of player)expect((await lessonLoaders[id]()).id).toBe(id);
 // Loads every lesson, and many of them calculate their answers while loading. A busy machine needs more than the usual 5 seconds.
 },30_000);
 it('every question has a computed answer among its choices and three-part feedback for every wrong choice',async()=>{
  for(const load of Object.values(lessonLoaders)){const l=await load();
   expect(l.steps[0].kind).toBe('predict');expect(l.steps.at(-1)!.kind).toBe('summary');expect(l.steps.some(s=>s.kind==='practice')).toBe(true);
   const ids=new Set<string>();
   for(const s of l.steps){expect(ids.has(s.id)).toBe(false);ids.add(s.id);expect(s.id).toMatch(/^[a-z0-9-]{1,80}$/);
    for(const v of [s.title,s.body])expect(v.en&&v['zh-CN']).toBeTruthy();
    if(!s.question)continue;const q=s.question;
    expect(q.choices.map(c=>c.id)).toContain(q.answer);
    for(const c of q.choices)if(c.id!==q.answer){const f=q.wrong[c.id];expect(f,`${l.id}/${s.id}/${c.id}`).toBeDefined();for(const v of [f.what,f.why,f.next])expect(v.en&&v['zh-CN']).toBeTruthy();}
    expect(Object.keys(q.wrong)).not.toContain(q.answer);
   }}
 });
});

describe('known answers the lessons rely on',()=>{
 it('evaluation strategy: 1 / 2 / 1 evaluations of the argument, unused argument only by value',()=>{
  expect(evaluation.STRATEGIES.map(s=>evaluation.squareRuns[s].stats.byParam['square.x'])).toEqual([1,2,1]);
  expect(evaluation.STRATEGIES.map(s=>evaluation.squareRuns[s].display)).toEqual(['9','9','9']);
  expect(evaluation.STRATEGIES.map(s=>evaluation.unusedRuns[s].stats.byParam['first.b']??0)).toEqual([1,0,0]);
  expect(evaluation.lesson.steps[0].question!.answer).toBe('n2');
  expect(evaluation.lesson.steps.find(s=>s.id==='practice-unused')!.question!.answer).toBe('value');
 });
 it('stack/heap: the made node escapes; deepest stack is 2 frames',()=>{
  expect(stackHeap.lesson.steps[0].question!.answer).toBe('heap');
  expect(stackHeap.lesson.steps.find(s=>s.id==='practice-depth')!.question!.answer).toBe('d2');
 });
 it('gc: cycle leaks under refcount; chain d→c frees d then c',()=>{
  expect(gc.lesson.steps[0].question!.answer).toBe('neither');
  expect(gc.lesson.steps.find(s=>s.id==='practice-chain')!.question!.answer).toBe('d-c');
  const {A,B}=gc.ids;
  expect(gc.collect('refcount',[{root:'a'},{root:'b'}]).leaked.sort()).toEqual([A,B].sort());
  expect(gc.collect('mark-sweep',[{root:'a'},{root:'b'}]).reclaimed.sort()).toEqual([A,B].sort());
  expect(gc.collect('mark-sweep',[]).reclaimed).toEqual([]);
 });
 it('dispatch: Square.describe finds area in Rect; Rect receiver checks only Rect',()=>{
  expect(dispatch.result.display).toBe('1009');
  expect(dispatch.lesson.steps[0].question!.answer).toBe('Rect');
  expect(dispatch.lesson.steps.find(s=>s.id==='practice-variant')!.question!.answer).toBe('Rect');
  expect(dispatch.variant.display).toBe('1010');
 });
 it('industrial revolution: links run forward in time and the mule has two parents',()=>{
  expect(()=>checkChronology(ir.EVENTS,ir.LINKS)).not.toThrow();
  expect(()=>checkChronology(ir.EVENTS,[...ir.LINKS,{from:'liverpool-manchester',to:'newcomen'}])).toThrow(/backwards_link/);
  expect(ir.lesson.steps.find(s=>s.id==='practice-combine')!.question!.answer).toBe('spinning-mule');
  expect(ir.lesson.steps[0].question!.answer).toBe('yarn');
  expect(ancestors(ir.LINKS,'power-loom').sort()).toEqual(['flying-shuttle','spinning-jenny','spinning-mule','water-frame']);
  expect(descendants(ir.LINKS,'newcomen')).toContain('liverpool-manchester');
 });
});

describe('engine output always passes primitive schemas',()=>{
 it('every eval trace frame and stack/heap snapshot validates',()=>{
  for(const r of [...Object.values(evaluation.squareRuns),stackHeap.result,dispatch.result]){
   for(let i=0;i<r.steps.length;i++){checkSpec('eval-trace',evalSpec(r,i));checkSpec('call-stack-heap',stackHeapSpec(r.steps[i].snapshot));}
  }
 });
 it('heap graphs, class graphs and timelines validate',()=>{
  checkSpec('graph',heapGraphSpec(graphOf(stackHeap.result.checkpoints[0].snapshot),new Map()));
  for(const c of ['mark-sweep','refcount'] as const)checkSpec('graph',gc.collect(c,[{root:'a'},{from:gc.ids.C,field:'next'}]).spec);
  for(const d of dispatch.result.dispatches)checkSpec('graph',classGraphSpec(dispatch.result.program.classes,d.checked,d.found));
  for(const lang of ['en','zh-CN'] as const)checkSpec('timeline',ir.timelineSpec(lang,'spinning-mule',ir.chainOf('spinning-mule')));
 });
 it('rejects specs that invent fields or states',()=>{
  expect(()=>checkSpec('graph',{direction:'down',nodes:[{id:'x',label:'x',state:'haunted'}],edges:[]})).toThrow();
  expect(()=>checkSpec('timeline',{...ir.timelineSpec('en',null,[]),extra:1})).toThrow();
 });
});

describe('lesson progress storage',()=>{
 it('retries keep first-try status and never lose a correct answer',()=>{
  const a=answer(undefined,'x','y');expect(a).toEqual({choice:'x',attempts:1,firstTryCorrect:false,correct:false});
  const b=answer(a,'y','y');expect(b).toEqual({choice:'y',attempts:2,firstTryCorrect:false,correct:true});
  expect(answer(b,'x','y').correct).toBe(true);
 });
 it('drops malformed or oversized data',()=>{
  expect(parseProgress('not json')).toEqual({});
  expect(parseProgress(JSON.stringify({v:2,lessons:{}}))).toEqual({});
  const ok={step:2,done:false,answers:{q:{choice:'a',attempts:1,firstTryCorrect:true,correct:true},'BAD ID':{choice:'a',attempts:1,firstTryCorrect:true,correct:true}}};
  expect(parseProgress(JSON.stringify({v:1,lessons:{'pl-x':ok,'pl-y':{step:-1,done:false,answers:{}},'pl-z':{step:1,done:'yes',answers:{}}}}))).toEqual({'pl-x':{...ok,answers:{q:ok.answers.q}}});
 });
});

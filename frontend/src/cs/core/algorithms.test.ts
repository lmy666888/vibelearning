import {describe,it,expect} from 'vitest';
import {listTrace,validateList} from '../algorithms/list';
import {treeTrace,validateTree} from '../algorithms/tree';
import {heapTrace,validateHeap} from '../algorithms/heap';
import {algorithms} from '../algorithms/registry';
import {LIMITS,traceBuilder} from './trace';
import type {TraceStep,TraversalOrder} from './contracts';
import {executionContext,validateExecutionContext} from '../ai/context';
import {checkpoint,assessPrediction} from '../learning/checkpoints';
describe('linked list reference transitions',()=>{
 it.each([[],[1],[1,2,3,4],[2,2,-1,0],Array.from({length:12},(_,i)=>i)].map(values=>({values})))('reverses $values preserving acyclic stable objects',({values})=>{
  const t=listTrace({kind:'list',values});expect(t.result).toEqual([...values].reverse());
  for(const s of t.steps){if(s.state.kind!=='linked-list')throw Error();const nodes=s.state.nodes;expect(new Set(nodes.map(n=>n.id)).size).toBe(values.length);
   for(const start of nodes){const seen=new Set<string>();let ref:string|null=start.id;while(ref){expect(seen.has(ref)).toBe(false);seen.add(ref);const n=nodes.find(n=>n.id===ref);expect(n).toBeDefined();ref=n!.next;}}
   if(s.event.operation==='pointer_update'){const e=s.event,p=t.steps[s.index-1].state;if(p.kind!=='linked-list')throw Error();expect(p.nodes.find(n=>n.id===e.nodeId)!.next).toBe(e.before);expect(nodes.find(n=>n.id===e.nodeId)!.next).toBe(e.after);expect(s.state.nextNode).toBe(e.before);expect(s.state.prev).toBe(e.after);expect(nodes.filter(n=>n.id!==e.nodeId)).toEqual(p.nodes.filter(n=>n.id!==e.nodeId));}
  }
 });
});
describe('recursive tree control flow',()=>{
 it.each<[TraversalOrder,number[]]>([['preorder',[4,2,1,3,6,5,7]],['inorder',[1,2,3,4,5,6,7]],['postorder',[1,3,2,5,7,6,4]]])('%s has exact output and stack transitions',(order,expected)=>{
  const t=treeTrace({kind:'tree',values:[4,2,6,1,3,5,7],order});expect(t.result).toEqual(expected);const stack:string[]=[];
  for(const s of t.steps){const e=s.event;if(e.operation==='stack_push')stack.push(e.frameId);if(e.operation==='stack_pop')expect(stack.pop()).toBe(e.frameId);expect(s.frames.map(f=>f.id)).toEqual(stack);expect(s.frames.length).toBeLessThanOrEqual(LIMITS.depth+1);}
  expect(stack).toEqual([]);expect(t.steps.filter(s=>s.event.operation==='node_visit')).toHaveLength(7);
 });
 it.each([[],[null],[8],[1,null,2,null,3],[3,2,null,1]].map(values=>({values})))('handles empty/single/skewed $values',({values})=>{
  for(const order of ['preorder','inorder','postorder']){const t=treeTrace({kind:'tree',values,order});expect([...t.result].sort((a,b)=>a-b)).toEqual(values.filter(v=>v!==null).sort((a,b)=>a-b));expect(t.steps.at(-1)!.frames).toEqual([]);}
 });
 it('rejects orphan and over-limit tree entries',()=>{for(const values of [[null,2],[1,null,null,2],Array.from({length:17},(_,i)=>i%2?null:i)])expect(()=>validateTree({kind:'tree',values,order:'inorder'})).toThrow();});
});
describe('heap correctness and synchronized identity',()=>{
 it.each([[],[1],[9,4,7,1,3,6,2],[3,3,1,1],[-3,-9,2,0],Array.from({length:15},(_,i)=>15-i)].map(values=>({values})))('heapifies $values',({values})=>{
  const t=heapTrace({kind:'heap',values});expect([...t.result].sort((a,b)=>a-b)).toEqual([...values].sort((a,b)=>a-b));for(let i=1;i<t.result.length;i++)expect(t.result[Math.floor((i-1)/2)]).toBeLessThanOrEqual(t.result[i]);
  for(const s of t.steps){if(s.state.kind!=='binary-heap')throw Error();expect(s.state.items.map(v=>v.id).sort()).toEqual(values.map((_,i)=>`h${i}`).sort());if(s.event.operation==='array_swap'){const e=s.event,p=t.steps[s.index-1].state;if(p.kind!=='binary-heap')throw Error();expect(s.state.items[e.left]).toEqual(p.items[e.right]);expect(s.state.items[e.right]).toEqual(p.items[e.left]);expect(e.objects).toEqual([p.items[e.left].id,p.items[e.right].id]);}}
 });
 it('selects the smaller right child; equal values never swap',()=>{const t=heapTrace({kind:'heap',values:[9,4,2]});expect(t.steps.filter(s=>s.event.operation==='array_swap').map(s=>s.event)).toEqual([{operation:'array_swap',left:0,right:2,objects:['h0','h2']}]);expect(t.result).toEqual([2,4,9]);expect(heapTrace({kind:'heap',values:[2,2,2]}).steps.some(s=>s.event.operation==='array_swap')).toBe(false);});
});
describe('trace contracts and local CS contexts',()=>{
 it.each(algorithms.map(d=>[d.title,d] as const))('%s deterministic frozen source-bounded random access',(_,d)=>{
  const a=d.generateTrace(d.defaultInput);expect(a).toEqual(d.generateTrace(d.defaultInput));expect(a.steps.length).toBeLessThanOrEqual(LIMITS.steps);expect(new TextEncoder().encode(JSON.stringify(a)).length).toBeLessThanOrEqual(LIMITS.bytes);
  for(const [index,s] of a.steps.entries()){expect(s.index).toBe(index);expect(s.sourceLine).toBeGreaterThan(0);expect(s.sourceLine).toBeLessThanOrEqual(d.code.length);expect(Object.isFrozen(s.state)).toBe(true);}
  expect(()=>Object.assign(a.steps[0].state,{kind:'tampered'})).toThrow();expect(a.steps.at(-1)!.event.operation).toBe('complete');expect(a.steps.at(-1)!.frames).toEqual([]);
  for(const index of [0,Math.floor(a.steps.length/2),a.steps.length-1]){const c=executionContext(a,index,'Why this operation?');expect(()=>validateExecutionContext(c)).not.toThrow();expect(c.variables).toEqual(a.steps[index].variables);expect(()=>validateExecutionContext({...c,sourceLine:999})).toThrow();}
 });
 it.each([undefined,{},[1],{kind:'list',values:[true]},{kind:'list',values:[1.5]},{kind:'list',values:[Infinity]},{kind:'list',values:[1000]},{kind:'list',values:Array(13).fill(1)},{kind:'list',values:[1],extra:1}])('rejects invalid list input %#',value=>expect(()=>validateList(value)).toThrow());
 it('rejects wrong heap kinds and traversal orders',()=>{expect(()=>validateHeap({kind:'list',values:[]})).toThrow();expect(()=>validateHeap({kind:'heap',values:Array(16).fill(1)})).toThrow();expect(()=>validateTree({kind:'tree',values:[1],order:'levelorder'})).toThrow();});
 it('enforces step, line and byte limits',()=>{
  const input={kind:'list' as const,values:[]};const step:Omit<TraceStep,'index'>={sourceLine:1,event:{operation:'complete'},variables:{},state:{kind:'linked-list',nodes:[],head:null,prev:null,curr:null,nextNode:null},frames:[],result:[],explanation:''};
  const b=traceBuilder('reverse-linked-list',input,1);expect(()=>b.emit({...step,sourceLine:2})).toThrow();for(let i=0;i<LIMITS.steps;i++)b.emit(step);expect(()=>b.emit(step)).toThrow();const large=traceBuilder('reverse-linked-list',input,1);large.emit({...step,explanation:'x'.repeat(LIMITS.bytes)});expect(()=>large.finish([])).toThrow();
 });
 it.each(algorithms.map(d=>[d.title,d] as const))('%s has deterministic prediction assessment',(_,d)=>{const t=d.generateTrace(d.defaultInput),c=checkpoint(t);expect(c.stepIndex).toBeLessThan(t.steps.length);expect(c.options).toContain(c.answer);expect(assessPrediction(c.answer,c).correct).toBe(true);expect(assessPrediction('wrong',c).correct).toBe(false);});
});

it('fixed-seed arrays preserve linked identity and satisfy independently checked heap order',()=>{
 let seed=20261028;
 for(let k=0;k<40;k++){
  const length=k%13,values=Array.from({length},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%31-15;});
  expect(listTrace({kind:'list',values}).result).toEqual([...values].reverse());const h=heapTrace({kind:'heap',values});
  expect([...h.result].sort((a,b)=>a-b)).toEqual([...values].sort((a,b)=>a-b));for(let i=1;i<h.result.length;i++)expect(h.result[Math.floor((i-1)/2)]).toBeLessThanOrEqual(h.result[i]);
 }
});
it('rejects sparse array holes as missing values',()=>{expect(()=>validateList({kind:'list',values:Array(3)})).toThrow();});

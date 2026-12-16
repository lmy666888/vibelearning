import type {ClassDecl} from './engines/lang';
import {classChain} from './engines/interp';
import type {Cell,HeapObject,RunResult,Snapshot} from './engines/interp';
import {escapedObjects,type HeapGraph} from './engines/gc';
import type {CallStackHeapSpec,EvalTraceSpec,GraphSpec,ObjectState,ValueRef} from './primitives';

/** Engine output → primitive specs. No numbers are invented here: everything is read from a run. */
export function valueRef(cell:Cell,heap:readonly HeapObject[]):ValueRef{
 if(cell.kind==='thunk'){const t=heap.find(o=>o.id===cell.id)?.thunk;return {text:`thunk #${cell.id}${t?.cached?` = ${t.cached.t==='num'?t.cached.n:'…'}`:''}`,ref:cell.id};}
 const v=cell.v;return v.t==='num'?{text:String(v.n),ref:null}:v.t==='null'?{text:'null',ref:null}:{text:`#${v.id}`,ref:v.id};
}
export function stackHeapSpec(s:Snapshot,states:ReadonlyMap<number,ObjectState>=new Map(),highlight:number|null=null):CallStackHeapSpec{
 const escaped=new Set(escapedObjects(s));
 return {highlight,
  frames:s.frames.map(f=>({id:f.id,name:f.name,vars:f.vars.map(v=>({name:v.name,value:valueRef(v.cell,s.heap)}))})),
  objects:s.heap.map(o=>({id:o.id,label:o.label.slice(0,80),kind:o.kind,state:states.get(o.id)??(escaped.has(o.id)?'escaped':'live'),
   fields:[...o.fields.map(([name,cell])=>({name,value:valueRef(cell,s.heap)})),
    ...(o.thunk?[{name:'evaluated',value:{text:`${o.thunk.evaluations}×`,ref:null}},{name:'cache hits',value:{text:`${o.thunk.hits}`,ref:null}}]:[])]}))};
}
export function evalSpec(r:RunResult,current:number,kinds?:readonly string[]):EvalTraceSpec{
 const steps=r.steps.filter(s=>!kinds||kinds.includes(s.kind)).map(s=>({span:s.span,label:s.label.slice(0,200),kind:s.kind}));
 return {source:r.program.source,steps,current:Math.max(0,Math.min(current,steps.length-1))};
}
export function heapGraphSpec(g:HeapGraph,states:ReadonlyMap<number,ObjectState>,edgeStates:ReadonlyMap<string,GraphSpec['edges'][number]['state']>=new Map(),badges:ReadonlyMap<number,string>=new Map()):GraphSpec{
 const roots=[...new Set(g.roots.map(r=>r.name))];
 return {direction:'right',
  nodes:[...roots.map(n=>({id:`root:${n}`,label:`${n} (stack)`,state:'live' as const,badge:'root'})),...g.nodes.map(n=>({id:`#${n.id}`,label:`#${n.id} ${n.label}`.slice(0,80),state:states.get(n.id)??'live',badge:badges.get(n.id)}))],
  edges:[...g.roots.map(r=>({from:`root:${r.name}`,to:`#${r.to}`,state:edgeStates.get(`root:${r.name}`)??'normal' as const})),
   ...g.edges.map(e=>({from:`#${e.from}`,to:`#${e.to}`,label:e.field,state:edgeStates.get(`#${e.from}.${e.field}`)??'normal' as const}))]};
}
/** Class hierarchy (child → parent), with the classes a lookup checked highlighted. */
export function classGraphSpec(classes:readonly ClassDecl[],checked:readonly string[]=[],found:string|null=null):GraphSpec{
 const byName=new Map(classes.map(c=>[c.name,c]));
 return {direction:'down',
  nodes:classes.map(c=>({id:c.name,label:`${c.name}${c.methods.length?` · ${c.methods.map(m=>m.name).join(', ')}`:''}`.slice(0,80),state:c.name===found?'marked':checked.includes(c.name)?'checked':'class',badge:c.name===found?'✓ found':checked.includes(c.name)?'checked':undefined})),
  edges:classes.filter(c=>c.parent).map(c=>({from:c.name,to:c.parent!,label:'extends',state:checked.includes(c.name)&&checked.includes(c.parent!)?'highlight' as const:'normal' as const})).filter(e=>byName.has(e.to))};
}
export {classChain};

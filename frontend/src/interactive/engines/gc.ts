import type {Cell,HeapObject,Snapshot} from './interp';

/** Reference graph of one heap snapshot. Roots are the variables of live stack frames. */
export interface HeapGraph {
 roots:{name:string;frame:string;to:number}[];
 nodes:{id:number;kind:HeapObject['kind'];label:string}[];
 edges:{from:number;field:string;to:number}[];
}
const target=(c:Cell)=>c.kind==='thunk'?c.id:c.v.t==='ref'?c.v.id:null;

export function graphOf(s:Snapshot):HeapGraph{
 const roots=s.frames.flatMap(f=>f.vars.flatMap(v=>{const to=target(v.cell);return to===null?[]:[{name:v.name,frame:f.name,to}];}));
 const nodes=s.heap.map(o=>({id:o.id,kind:o.kind,label:o.label}));
 const edges=s.heap.flatMap(o=>o.fields.flatMap(([field,c])=>{const to=target(c);return to===null?[]:[{from:o.id,field,to}];}));
 return {roots,nodes,edges};
}
const outgoing=(g:HeapGraph,id:number)=>g.edges.filter(e=>e.from===id);

/** Depth-first marking from roots in declaration order; returns the order objects are marked. */
export function markSweep(g:HeapGraph){
 const marked=new Set<number>(),order:number[]=[];
 const visit=(id:number)=>{if(marked.has(id))return;marked.add(id);order.push(id);for(const e of outgoing(g,id))visit(e.to);};
 for(const r of g.roots)visit(r.to);
 return {order,marked,swept:g.nodes.map(n=>n.id).filter(id=>!marked.has(id))};
}
export const reachable=(g:HeapGraph)=>markSweep(g).marked;

/** Incoming references per object, counting stack roots. */
export function refCounts(g:HeapGraph){
 const counts=new Map(g.nodes.map(n=>[n.id,0]));
 for(const r of g.roots)counts.set(r.to,(counts.get(r.to)??0)+1);
 for(const e of g.edges)counts.set(e.to,(counts.get(e.to)??0)+1);
 return counts;
}
/**
 * Reference counting: free every object whose count is zero, decrement what it pointed to, repeat.
 * Unreachable cycles keep each other's counts above zero and are reported as leaked.
 */
export function refCountCollect(g:HeapGraph){
 const counts=refCounts(g),freed:number[]=[],queue=[...counts].filter(([,c])=>c===0).map(([id])=>id).sort((a,b)=>a-b);
 while(queue.length){const id=queue.shift()!;if(freed.includes(id))continue;freed.push(id);for(const e of outgoing(g,id)){const c=(counts.get(e.to)??0)-1;counts.set(e.to,c);if(c===0)queue.push(e.to);}}
 const live=reachable(g);
 return {freed,counts,leaked:g.nodes.map(n=>n.id).filter(id=>!live.has(id)&&!freed.includes(id))};
}

/** Remove a reference: a root variable (`root`) or an object field (`from`.`field`). Pure. */
export function cut(g:HeapGraph,ref:{root:string}|{from:number;field:string}):HeapGraph{
 return 'root' in ref?{...g,roots:g.roots.filter(r=>r.name!==ref.root)}:{...g,edges:g.edges.filter(e=>!(e.from===ref.from&&e.field===ref.field))};
}

/**
 * Minor (young-generation) collection. Only young objects are traced; old→young references
 * (the remembered set) act as extra roots. Unreachable old objects are not examined: they float
 * until a major collection.
 */
export function minorGC(g:HeapGraph,old:ReadonlySet<number>){
 const young=new Set(g.nodes.map(n=>n.id).filter(id=>!old.has(id)));
 const remembered=g.edges.filter(e=>old.has(e.from)&&young.has(e.to));
 const marked=new Set<number>();
 const visit=(id:number)=>{if(!young.has(id)||marked.has(id))return;marked.add(id);for(const e of outgoing(g,id))visit(e.to);};
 for(const r of g.roots)visit(r.to);for(const e of remembered)visit(e.to);
 const live=reachable(g);
 return {remembered,promoted:[...marked].sort((a,b)=>a-b),collected:[...young].filter(id=>!marked.has(id)).sort((a,b)=>a-b),floating:[...old].filter(id=>!live.has(id)&&g.nodes.some(n=>n.id===id)).sort((a,b)=>a-b)};
}

/** Objects still referenced after the frame that allocated them returned: they must live on the heap. */
export function escapedObjects(s:Snapshot){const live=reachable(graphOf(s));return s.heap.filter(o=>o.kind==='object'&&s.popped.includes(o.allocFrame)&&live.has(o.id)).map(o=>o.id);}

import {useMemo,useState} from 'react';
import {run} from '../engines/interp';
import {cut,graphOf,markSweep,minorGC,refCountCollect,type HeapGraph} from '../engines/gc';
import {heapGraphSpec} from '../adapters';
import {Graph,type GraphSpec,type ObjectState} from '../primitives';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Source,Visual,choice,ensureChoice,fb} from './common';

export const PROGRAM=`class Node { field next; }
let a = new Node(null) in
let b = new Node(a) in
let c = new Node(null) in
let d = new Node(c) in
a.next := b; gc()`;
export const heap=graphOf(run(PROGRAM).checkpoints[0].snapshot);
const id=(root:string)=>heap.roots.find(r=>r.name===root)!.to;
const [A,B,C,D]=['a','b','c','d'].map(id);
type Cut={root:string}|{from:number;field:string};
const key=(c:Cut)=>'root' in c?`root:${c.root}`:`#${c.from}.${c.field}`;
const apply=(g:HeapGraph,cuts:readonly Cut[])=>cuts.reduce(cut,g);

export type Collector='mark-sweep'|'refcount';
/** Node/edge states for one collector after the given references were removed. Pure. */
export function collect(collector:Collector,cuts:readonly Cut[]):{spec:GraphSpec;reclaimed:number[];leaked:number[];order:number[]}{
 const g=apply(heap,cuts),edges=new Map(cuts.map(c=>[key(c),'cut' as const])),states=new Map<number,ObjectState>(),badges=new Map<number,string>();
 if(collector==='mark-sweep'){const r=markSweep(g);r.order.forEach((n,i)=>{states.set(n,'marked');badges.set(n,`mark ${i+1}`);});r.swept.forEach(n=>{states.set(n,'unreachable');badges.set(n,'swept');});return {spec:heapGraphSpec(heap,states,edges,badges),reclaimed:r.swept,leaked:[],order:r.order};}
 const r=refCountCollect(g);
 for(const n of heap.nodes){const c=r.counts.get(n.id)??0;badges.set(n.id,`rc ${Math.max(0,c)}`);}
 r.freed.forEach(n=>{states.set(n,'freed');badges.set(n,'freed');});r.leaked.forEach(n=>states.set(n,'leaked'));
 return {spec:heapGraphSpec(heap,states,edges,badges),reclaimed:r.freed,leaked:r.leaked,order:r.freed};
}
const summary=(lang:StageProps['lang'],r:ReturnType<typeof collect>)=>lang==='zh-CN'?`回收：${r.reclaimed.map(n=>'#'+n).join('、')||'无'}；泄漏：${r.leaked.map(n=>'#'+n).join('、')||'无'}`:`Reclaimed: ${r.reclaimed.map(n=>'#'+n).join(', ')||'none'}. Leaked: ${r.leaked.map(n=>'#'+n).join(', ')||'none'}.`;

function ExploreStage({lang}:StageProps){
 const zh=lang==='zh-CN',[collector,setCollector]=useState<Collector>('mark-sweep'),[cuts,setCuts]=useState<Cut[]>([]);
 const r=useMemo(()=>collect(collector,cuts),[collector,cuts]),toggle=(c:Cut)=>setCuts(x=>x.some(y=>key(y)===key(c))?x.filter(y=>key(y)!==key(c)):[...x,c]);
 const on=(c:Cut)=>cuts.some(y=>key(y)===key(c));
 return <><Visual><Graph lang={lang} spec={r.spec} label={zh?'堆的引用图':'Heap reference graph'} summary={summary(lang,r)}/></Visual>
  <Controls label={zh?'回收器与引用':'Collector and references'}>
   <div className="lp-segmented">{(['mark-sweep','refcount'] as const).map(c=><button key={c} aria-pressed={collector===c} onClick={()=>setCollector(c)}>{c==='mark-sweep'?(zh?'标记–清除':'Mark–sweep'):(zh?'引用计数':'Reference counting')}</button>)}</div>
   <p className="lp-detail">{zh?'断开引用（再点一次恢复）：':'Remove a reference (click again to restore):'}</p>
   <div className="lp-segmented">{heap.roots.map(x=><button key={x.name} aria-pressed={on({root:x.name})} onClick={()=>toggle({root:x.name})}>{zh?`${x.name} 离开作用域`:`${x.name} leaves scope`}</button>)}
    {heap.edges.map(e=><button key={`${e.from}.${e.field}`} aria-pressed={on({from:e.from,field:e.field})} onClick={()=>toggle({from:e.from,field:e.field})}>{`#${e.from}.${e.field} := null`}</button>)}</div>
   <p className="lp-detail" data-testid="gc-result" role="status">{summary(lang,r)}</p></Controls></>;
}
function GenerationalStage({lang}:StageProps){
 const zh=lang==='zh-CN',g=apply(heap,[{root:'b'},{root:'c'},{root:'d'}]),old=new Set([A]),r=minorGC(g,old);
 const states=new Map<number,ObjectState>([[A,'old'],...r.promoted.map(n=>[n,'promoted'] as [number,ObjectState]),...r.collected.map(n=>[n,'unreachable'] as [number,ObjectState])]);
 const edges=new Map<string,GraphSpec['edges'][number]['state']>([...r.remembered.map(e=>[`#${e.from}.${e.field}`,'remembered'] as [string,'remembered']),['root:b','cut'],['root:c','cut'],['root:d','cut']]);
 const badges=new Map<number,string>([[A,'old'],...r.promoted.map(n=>[n,'survives → old'] as [number,string]),...r.collected.map(n=>[n,'collected'] as [number,string])]);
 return <><Visual><Graph lang={lang} spec={heapGraphSpec(heap,states,edges,badges)} label={zh?'一次年轻代回收':'A minor collection'} summary={zh?`#${A} 在老年代。年轻代回收只追踪年轻对象：#${r.promoted.join('、#')} 通过记忆集中的引用存活并晋升，#${r.collected.join('、#')} 被回收。`:`#${A} is old. A minor collection traces only young objects: #${r.promoted.join(', #')} survive through the remembered-set reference and are promoted; #${r.collected.join(', #')} are collected.`}/></Visual>
  <Controls label={zh?'记忆集':'Remembered set'}><p className="lp-detail">{zh?'虚线橙色边 = 记忆集：老对象指向年轻对象的引用，被当作额外的根。':'Dashed orange edge = remembered set: an old→young reference treated as an extra root.'}</p></Controls></>;
}
function ProgramStage({lang}:StageProps){return <Visual><Source code={PROGRAM} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;}

const cycle=refCountCollect(apply(heap,[{root:'a'},{root:'b'}])).freed;
const predictChoices=[choice('both','Both objects','两个对象都回收'),choice('neither','Neither of them','一个都不回收'),choice('one','Only one of them','只回收其中一个')];
const chain=refCountCollect(apply(heap,[{root:'c'},{root:'d'}])).freed.map(n=>n===C?'c':n===D?'d':'?').join('-')||'nothing';
const practiceChoices=[choice('nothing','Nothing','什么都不回收'),choice('d','Only d’s object','只回收 d 指向的对象'),choice('d-c','d’s object, then c’s','先回收 d 的对象，再回收 c 的'),choice('c-d','c’s object, then d’s','先回收 c 的对象，再回收 d 的')];

export const lesson:LessonDef={
 id:'pl-garbage-collection',
 title:L('Garbage collection strategies','垃圾回收策略'),
 lead:L('Cut references by hand and see what mark–sweep, reference counting and a generational collector reclaim.','亲手断开引用，看看标记–清除、引用计数和分代回收器各自回收了什么。'),
 steps:[
  {id:'predict-cycle',kind:'predict',title:L('Predict','先预测'),Stage:ProgramStage,
   body:L(`After \`a.next := b\`, objects #${A} and #${B} point at each other: a cycle.\n\nNow imagine the variables \`a\` and \`b\` go out of scope.`,`执行 \`a.next := b\` 后，#${A} 和 #${B} 互相指向，形成一个环。\n\n现在设想变量 \`a\` 和 \`b\` 离开了作用域。`),
   question:{prompt:L('Which of the two objects does reference counting reclaim?','引用计数会回收这两个对象中的哪些？'),choices:predictChoices,answer:ensureChoice(cycle.length===2?'both':cycle.length===1?'one':'neither',predictChoices),
    correct:L('Each object in the cycle is still referenced once by the other, so neither count drops to zero. The cycle leaks.','环里的每个对象都还被对方引用一次，计数都不会降到 0，于是整个环泄漏了。'),
    hint:L('After the variables disappear, how many references point at each object?','变量消失后，每个对象还有几个引用指向它？'),
    wrong:{both:fb(L('That is what a tracing collector (mark–sweep) does.','那是追踪式回收器（标记–清除）的结果。'),L('Reference counting frees an object only when its count reaches 0; inside a cycle it never does.','引用计数只在计数降到 0 时才释放对象，而环里的计数永远不会降到 0。'),L('In the next step, choose “Reference counting” and try it.','到下一步选“引用计数”试一试。')),
     one:fb(L('The cycle is symmetric.','这个环是对称的。'),L('Both objects keep a count of 1 from each other.','两个对象都因为对方而保持计数 1。'),L('Count incoming arrows for each object.','数一数每个对象有几条指向它的箭头。'))}}},
  {id:'explore',kind:'explore',title:L('Cut references','断开引用'),Stage:ExploreStage,
   body:L('Click a variable to take it off the stack, or a field to set it to null. Switch between collectors.\n\nMark–sweep marks everything reachable from the stack and sweeps the rest. Reference counting frees an object when its count drops to zero.','点击变量把它从栈上移除，或点击字段把它设为 null，并在两种回收器之间切换。\n\n标记–清除从栈出发标记所有可达对象，再清除其余的。引用计数在计数降到 0 时释放对象。')},
  {id:'explain',kind:'explain',title:L('Generations','分代回收'),Stage:GenerationalStage,
   body:L('Most objects die young. A generational collector traces young objects often and old ones rarely.\n\nTo stay correct it must treat old→young references as roots (the remembered set, kept up to date by a write barrier). Unreachable old objects are not looked at: they float until the next major collection.','大多数对象“朝生夕死”。分代回收器频繁检查年轻对象，很少检查老对象。\n\n为了保证正确，它必须把“老对象指向年轻对象”的引用当作根（记忆集，由写屏障维护）。不可达的老对象这次不会被检查，要等下一次完整回收。')},
  {id:'practice-chain',kind:'practice',title:L('Variation: a chain','变式：一条链'),Stage:ProgramStage,
   body:L(`\`d\`'s object (#${D}) points at \`c\`'s object (#${C}). There is no cycle here.`,`\`d\` 指向的对象（#${D}）引用了 \`c\` 指向的对象（#${C}），这里没有环。`),
   question:{prompt:L('Variables `c` and `d` go out of scope. What does reference counting free, and in what order?','变量 `c` 和 `d` 离开作用域。引用计数会释放哪些对象，顺序如何？'),choices:practiceChoices,answer:ensureChoice(chain,practiceChoices),
    correct:L('Dropping `d` makes its object’s count 0, so it is freed; freeing it removes its reference to #'+C+', whose count then also reaches 0.','移除 `d` 后它的对象计数变为 0 被释放；释放时去掉了它对 #'+C+' 的引用，#'+C+' 的计数也随之归 0。'),
    hint:L('Freeing an object also removes the references it holds.','释放一个对象时，它持有的引用也会一并移除。'),
    wrong:{nothing:fb(L('This is a chain, not a cycle.','这是一条链，不是环。'),L('Without a cycle, counts do reach zero.','没有环，计数就能降到 0。'),L('Find the object whose count reaches zero first.','找出计数最先归 0 的对象。')),
     d:fb(L('The release cascades.','释放会连锁进行。'),L(`Freeing #${D} drops #${C}'s count to zero too.`,`释放 #${D} 会让 #${C} 的计数也归 0。`),L('Follow the arrow out of the freed object.','顺着被释放对象发出的箭头看。')),
     'c-d':fb(L('The order is reversed.','顺序反了。'),L(`#${C} is still referenced by #${D} until #${D} is freed.`,`在 #${D} 被释放之前，#${C} 仍被它引用。`),L('Which count reaches zero first?','哪个计数先归 0？'))}}},
  {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:ExploreStage,
   body:L('Tracing (mark–sweep): reclaims everything unreachable, cycles included, but tracing usually needs pauses in the program.\n\nReference counting: frees immediately and incrementally, but leaks cycles without a backup cycle collector.\n\nGenerational: traces young objects cheaply, using a remembered set for old→young references.','追踪式（标记–清除）：回收所有不可达对象（包括环），但追踪时通常需要暂停程序。\n\n引用计数：立即、增量地释放，但没有额外的环检测时会泄漏环。\n\n分代：低成本地追踪年轻对象，用记忆集处理“老指向新”的引用。')},
 ],
};
export const ids={A,B,C,D};

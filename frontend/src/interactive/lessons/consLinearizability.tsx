import {useState} from 'react';
import {linearization,sequentialOrder,type HistoryOp} from '../../engines/distributed';
import {Lanes} from '../primitives/Lanes';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Pick,isZh,no} from './parts';

const op=(id:string,process:string,kind:'read'|'write',value:number,start:number,end:number):HistoryOp=>({id,process,kind,value,start,end});
/** Histories of one register that starts at 0. */
export const HISTORIES={stale:[op('w','A','write',1,0,2),op('r','B','read',0,3,5)],overlap:[op('w','A','write',1,0,6),op('r1','B','read',0,1,2),op('r2','B','read',1,3,5)],back:[op('w','A','write',1,0,8),op('r1','B','read',1,1,3),op('r2','C','read',0,4,6)],never:[op('w1','A','write',1,0,1),op('w2','A','write',2,2,3),op('r1','B','read',2,4,5),op('r2','B','read',1,6,7)]} as const;
export type Name=keyof typeof HISTORIES;
export const verdict=(h:Name)=>({lin:!!linearization(HISTORIES[h]),seq:!!sequentialOrder(HISTORIES[h])});
const NAMES:Record<Name,[string,string]>={stale:['Read after the write','写完之后读'],overlap:['Reads during the write','写的过程中读'],back:['Two readers','两个读者'],never:['New value, then old','先新后旧']};
const show=(o:HistoryOp)=>`${o.kind==='write'?'W':'R'}(${o.value})`;
export function Chart({name,lang}:{name:Name;lang:StageProps['lang']}){const zh=isZh(lang),ops=HISTORIES[name],ps=[...new Set(ops.map(o=>o.process))];return <Lanes lang={lang} label={zh?'操作历史':'History'} spec={{axis:{label:zh?'真实时间':'Real time',min:0,max:Math.max(...ops.map(o=>o.end))},lanes:ps.map(p=>({id:p,label:zh?`客户端 ${p}`:`Client ${p}`})),spans:ops.map(o=>({lane:o.process,from:o.start,to:o.end,label:show(o),slot:o.kind==='write'?0:1}))}}/>;}
function Stale({lang}:StageProps){return <Visual><Chart name="stale" lang={lang}/></Visual>;}
function Back({lang}:StageProps){return <Visual><Chart name="back" lang={lang}/></Visual>;}
function Explore({lang}:StageProps){
 const zh=isZh(lang),[h,setH]=useState<Name>('stale'),ops:readonly HistoryOp[]=HISTORIES[h],order=(ids:string[]|null)=>ids?ids.map(i=>show(ops.find(o=>o.id===i)!)).join(' → '):(zh?'不存在':'none');
 return <><Visual><Chart name={h} lang={lang}/></Visual><Controls label={zh?'历史':'History'}><Pick label={zh?'历史':'History'} value={h} options={(Object.keys(NAMES) as Name[]).map(k=>[k,NAMES[k][zh?1:0]])} onChange={setH}/><Note id="lin-note">{zh?`线性一致的顺序：${order(linearization(ops))}`:`Linearizable order: ${order(linearization(ops))}`}</Note><Note>{zh?`顺序一致的顺序：${order(sequentialOrder(ops))}`:`Sequentially consistent order: ${order(sequentialOrder(ops))}`}</Note></Controls></>;
}
const yn=[choice('yes','Yes: the new value simply has not arrived yet','允许：新值只是还没传到'),choice('no','No: the write had already finished','不允许：写入已经完成')],who=[choice('fine','Yes: both reads overlap the write, so either value is fine','是：两次读取都与写入重叠，读到哪个值都可以'),choice('bad','No: once somebody saw 1, a later read must not return 0','不是：有人看到 1 之后，更晚的读取不能再返回 0')];
export const lesson:LessonDef={id:'cons-linearizability',title:L('Linearizable or eventual?','线性一致还是最终一致？'),lead:L('Decide which answers a replicated register may give.','判断一个多副本寄存器可以给出哪些回答。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),Stage:Stale,body:L('A register starts at 0 and is copied to several servers. Client A writes 1 and gets a confirmation. After that, client B reads and gets 0.','寄存器初始为 0，并复制到几台服务器上。客户端 A 写入 1 并收到确认。在那之后，客户端 B 读到了 0。'),
  question:{prompt:L('Does a linearizable system allow this?','线性一致的系统允许这种情况吗？'),choices:yn,answer:ensureChoice(verdict('stale').lin?'yes':'no',yn),correct:L('Linearizable means: as if there were one copy, and each operation took effect at one instant between its start and its end. The write ended before the read began.','线性一致的意思是：就像只有一份数据，每个操作在开始与结束之间的某一瞬间生效。这里写入在读取开始之前就已结束。'),hint:L('Would this be possible with a single copy?','如果只有一份数据，可能发生吗？'),
   wrong:{yes:no(['That describes eventual consistency.','那描述的是最终一致。'],['There, replicas may lag; linearizability hides the replicas completely.','最终一致允许副本落后，而线性一致要求完全看不出有副本。'],['Imagine one variable in one place.','想象某处只有一个变量。'])}}},
 {id:'explore',kind:'explore',title:L('Search for an order','寻找一个顺序'),Stage:Explore,body:L('The checker tries every order of the operations in which each read returns the latest write. Linearizable orders must also respect real time; sequentially consistent ones only the order within each client.','检查器尝试所有让每次读取都返回最近写入值的操作顺序。线性一致还要求符合真实时间，顺序一致只要求符合每个客户端自己的先后。')},
 {id:'practice',kind:'practice',title:L('Variation: two readers','变式：两个读者'),Stage:Back,body:L('A’s write is still in progress. B reads 1 and finishes. Then C reads 0.','A 的写入仍在进行。B 读到 1 并结束，之后 C 读到 0。'),
  question:{prompt:L('Is this history linearizable?','这段历史是线性一致的吗？'),choices:who,answer:ensureChoice(verdict('back').lin?'fine':'bad',who),correct:L('B’s read fixes the write before the end of B. C starts later, so it must see 1 as well. Such “new, then old” reads happen when C asks a replica that lags behind.','B 的读取说明写入在 B 结束前就已生效。C 开始得更晚，也必须看到 1。C 询问了落后的副本时，就会出现这种“先新后旧”。'),hint:L('Place the write at one instant. Is there a position that suits both readers?','把写入放在某一瞬间，有没有位置能同时满足两个读者？'),
   wrong:{fine:no(['Each read alone would be fine, but not both together.','单看每次读取都可以，合在一起就不行。'],['The write takes effect once: before B’s read or after C’s, not both.','写入只生效一次：要么在 B 读取之前，要么在 C 读取之后，不能两者都是。'],['Try to draw the instant of the write.','试着画出写入生效的瞬间。'])}}},
 {id:'explain',kind:'explain',title:L('Three promises','三种承诺'),Stage:Explore,body:L('Linearizable: behaves like one copy, in real time.\n\nSequentially consistent: some single order that respects each client’s own order.\n\nEventually consistent: if writing stops, all copies agree in the end; until then a read may return an old value.\n\nDuring a network partition a linearizable system has to refuse some requests, while an eventually consistent one can keep answering.','线性一致：在真实时间上表现得像只有一份数据。\n\n顺序一致：存在某个统一的顺序，符合每个客户端自己的先后。\n\n最终一致：停止写入后，所有副本终将相同；在此之前可能读到旧值。\n\n网络分区时，线性一致的系统不得不拒绝部分请求，最终一致的系统则可以继续回答。')},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Stale,body:L('To check linearizability, find one instant for each operation inside its interval.\n\nStronger guarantees are easier to program with, but cost waiting and availability.','检查线性一致性，就是在每个操作的区间内找到一个生效的瞬间。\n\n保证越强，编程越容易，但要付出等待和可用性的代价。')},
]};

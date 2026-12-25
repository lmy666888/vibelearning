import {useState} from 'react';
import {maxFlow,type Pipe} from '../../engines/graphs';
import {Network} from '../primitives/Network';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Pick,Steps,isZh,no,useStep,values} from './parts';

const pipes=(xs:[string,string,number][]):Pipe[]=>xs.map(([from,to,capacity])=>({from,to,capacity}));
export const DIAMOND=pipes([['s','a',1],['s','b',1],['a','b',1],['a','t',1],['b','t',1]]),WIDE=pipes([['s','a',7],['s','b',4],['a','b',3],['a','c',3],['b','d',5],['d','c',2],['c','t',6],['d','t',4]]);
const POS:Record<string,{x:number;y:number}>={s:{x:0,y:50},a:{x:33,y:5},b:{x:33,y:95},c:{x:67,y:5},d:{x:67,y:95},t:{x:100,y:50}},CENTRE:typeof POS={...POS,a:{x:50,y:0},b:{x:50,y:100}};
const FIRST=[['s','a','b','t']];
export const stuck=maxFlow(DIAMOND,'s','t',{first:FIRST,cancel:false}).total,best=maxFlow(DIAMOND,'s','t',{first:FIRST}),wide=maxFlow(WIDE,'s','t');
export const cutSize=WIDE.filter(p=>wide.reachable.includes(p.from)&&!wide.reachable.includes(p.to)).reduce((s,p)=>s+p.capacity,0);
export function Drawing({net,flow,path=[],lang,side}:{net:Pipe[];flow?:readonly number[];path?:readonly string[];lang:StageProps['lang'];side?:readonly string[]}){const zh=isZh(lang),pos=net===DIAMOND?CENTRE:POS,ids=[...new Set(net.flatMap(p=>[p.from,p.to]))],on=(p:Pipe)=>path.some((n,i)=>n===p.from&&path[i+1]===p.to||n===p.to&&path[i+1]===p.from);
 return <Network lang={lang} label={zh?'管道网络（流量/容量）':'Network (flow/capacity)'} spec={{nodes:ids.map(id=>({id,label:id,...pos[id],tone:side?(side.includes(id)?'a':'b'):id==='s'||id==='t'?'a':'plain',...(side?{badge:side.includes(id)?(zh?'s 一侧':'s side'):(zh?'t 一侧':'t side')}:{})})),edges:net.map((p,i)=>({from:p.from,to:p.to,directed:true,label:`${flow?.[i]??0}/${p.capacity}`,state:side?(side.includes(p.from)&&!side.includes(p.to)?'cut':'normal'):on(p)?'hot':'normal'}))}}/>;}
function Stuck({lang}:StageProps){return <Visual><Drawing net={DIAMOND} flow={best.steps[0].flow} path={best.steps[0].path} lang={lang}/></Visual>;}
function Explore({lang}:StageProps){
 const zh=isZh(lang),[id,setId]=useState<'diamond'|'wide'>('diamond'),[cancel,setCancel]=useState(1),net=id==='diamond'?DIAMOND:WIDE,r=maxFlow(net,'s','t',{cancel:cancel===1,first:id==='diamond'?FIRST:[]}),[i,setI]=useStep(r.steps.length+1),s=r.steps[i-1];
 return <><Visual><Drawing net={net} flow={s?.flow} path={s?.path} lang={lang}/></Visual><Controls label={zh?'网络与步骤':'Network and steps'}><Pick label={zh?'网络':'Network'} value={id} options={[['diamond',zh?'小网络':'Small'],['wide',zh?'大网络':'Larger']]} onChange={v=>{setId(v);setI(0);}}/><Pick label={zh?'允许退回流量':'Allow sending flow back'} value={cancel} options={[[1,zh?'是':'yes'],[0,zh?'否':'no']]} onChange={v=>{setCancel(v);setI(0);}}/><Steps lang={lang} at={i} length={r.steps.length+1} onChange={setI}/>
  <Note id="flow-note">{!s?(zh?'还没有流量。':'No flow yet.'):`${s.path.map((n,k)=>k?`${s.back[k-1]?' ⇠ ':' → '}${n}`:n).join('')}: +${s.amount}. ${zh?`总流量 ${s.total}。`:`Total ${s.total}.`}${s.back.includes(true)?(zh?' ⇠ 表示把已有的流量退回去。':' ⇠ sends existing flow back.'):''}${i===r.steps.length?(zh?' 找不到更多路径了。':' No further path exists.'):''}`}</Note></Controls></>;
}
export function Cut({lang}:StageProps){const zh=isZh(lang);return <><Visual><Drawing net={WIDE} flow={wide.steps.at(-1)!.flow} side={wide.reachable} lang={lang}/></Visual><Controls label={zh?'最小割':'Minimum cut'}><Note>{zh?`虚线管道的容量之和：${cutSize}。最大流：${wide.total}。`:`Capacity of the dashed pipes: ${cutSize}. Maximum flow: ${wide.total}.`}</Note></Controls></>;}
const c1=[choice(String(stuck),`${stuck}: no path from s to t is left`,`${stuck}：从 s 到 t 已经没有路径`),choice(String(best.total),`${best.total}: the first choice can be corrected`,`${best.total}：第一次的选择可以纠正`),choice('3','3: all pipes can be filled','3：可以填满所有管道')];
const c2=[choice('wider','Any pipe that is full','任何一条已满的管道'),choice('cut','Only a pipe that crosses the minimum cut','只有跨过最小割的管道'),choice('s','Any pipe that leaves s','任何从 s 出发的管道')];
/** Pipes whose enlargement by 1 raises the maximum flow. */
export const helpful=WIDE.filter((_,i)=>maxFlow(WIDE.map((p,j)=>i===j?{...p,capacity:p.capacity+1}:p),'s','t').total>wide.total);
const crosses=(p:Pipe)=>wide.reachable.includes(p.from)&&!wide.reachable.includes(p.to);
export const lesson:LessonDef={id:'alg-max-flow',title:L('Maximum flow','最大流'),lead:L('Push as much as possible through a network, and undo bad choices.','让尽可能多的流量通过网络，并能撤销不好的选择。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),Stage:Stuck,body:L('Every pipe carries at most 1. An algorithm sent 1 unit along s → a → b → t (highlighted).','每条管道最多通过 1。算法沿 s → a → b → t 送了 1 个单位（高亮部分）。'),
  question:{prompt:L('What is the most that can flow from s to t in total?','从 s 到 t 总共最多能流过多少？'),choices:c1,answer:ensureChoice(String(best.total),c1),correct:L('Use s → a → t and s → b → t. An algorithm gets there by sending the unit on a → b back, which frees both sides.','使用 s → a → t 和 s → b → t。算法把 a → b 上的那个单位退回去，两边就都空出来了。'),hint:L('Would you choose the same first path again?','如果重来，你还会选同一条路吗？'),
   wrong:{[String(stuck)]:no(['The simple method is stuck, but the network is not full.','简单方法卡住了，但网络并没有满。'],['Each pipe leaving s could still carry 1.','从 s 出发的每条管道都还能送 1。'],['Plan both units from the start.','从头规划两个单位的走法。']),'3':no(['Only two pipes leave s.','从 s 出发的只有两条管道。'],['Together they carry at most 2.','它们加起来最多送 2。'],['Look for the narrowest place.','找出最窄的地方。'])}}},
 {id:'explore',kind:'explore',title:L('Augment step by step','逐步增广'),Stage:Explore,body:L('Each step finds a path with room left and fills it. Turn off “sending back” and see how much is lost in the small network.','每一步找出一条还有余量的路径并填满它。关闭“退回流量”，看看小网络会损失多少。')},
 {id:'explain',kind:'explain',title:L('Why it stops at the right place','为什么它停得恰到好处'),Stage:Cut,body:L('When no path is left, look at everything still reachable from s. The pipes leaving that set are all full: they form a cut, and nothing can pass except through it.\n\nSo the largest flow equals the smallest cut. The cut is also a proof that no better flow exists.','当没有路径时，看看从 s 还能到达哪些节点。离开这个集合的管道全都满了：它们构成一个割，任何流量都必须经过它。\n\n因此最大流等于最小割，而这个割也证明了不存在更大的流。')},
 {id:'practice',kind:'practice',title:L('Variation: widen one pipe','变式：加宽一条管道'),Stage:Cut,body:L('You may enlarge a single pipe of this network.','你可以加宽这个网络中的一条管道。'),
  question:{prompt:L('Which pipes are worth enlarging?','加宽哪些管道才有用？'),choices:c2,answer:ensureChoice(helpful.length>0&&helpful.every(crosses)?'cut':'wider',c2),correct:L(`A pipe away from the cut leaves the bottleneck as it was. In this network, enlarging ${helpful.map(p=>`${p.from}→${p.to}`).join(' or ')} helps.`,`远离割的管道不会改变瓶颈。在这个网络中，加宽 ${helpful.map(p=>`${p.from}→${p.to}`).join(' 或 ')} 有用。`),hint:L('Which pipes limit the total?','哪些管道限制了总量？'),
   wrong:{wider:no(['A full pipe may still not be the bottleneck.','满的管道不一定是瓶颈。'],['More water would arrive and be stopped at the cut.','更多的流量过来后，仍会被挡在割那里。'],['Follow the flow after the pipe you enlarged.','看看加宽之后流量往哪里走。']),s:no(['Only if they belong to the cut.','只有属于割时才有用。'],['Otherwise the limit is further downstream.','否则限制在更下游的地方。'],['Look at the dashed pipes.','看看虚线管道。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Cut,body:L('Find a path with room, fill it, repeat; let paths send flow back.\n\nMaximum flow = minimum cut. Matching people to jobs and many other problems can be turned into a flow.','找到有余量的路径，填满，重复；并允许路径退回流量。\n\n最大流 = 最小割。人员与岗位的匹配等许多问题都能转化为流。')},
]};

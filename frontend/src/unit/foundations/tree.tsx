import {treeCode,treeNodes,treeTrace} from '../../cs/algorithms/tree';
import type {AlgorithmTrace,TraversalOrder,TreeState} from '../../cs/core/contracts';
import {useSay} from '../../pages/ui';
import type {Language} from '../../stores/languageStore';
import {Readout,Segmented} from '../ui';
import {Tree} from './draw';
import {NumberField} from './list';
import {Facts,Lines,type Kit,type Say} from './shell';

/** The tree engine, joined to the page. */
export interface TreeAsk {values:readonly (number|null)[];order:TraversalOrder}
export const visit=(a:TreeAsk):AlgorithmTrace=>treeTrace({kind:'tree',values:[...a.values],order:a.order});
const state=(t:AlgorithmTrace,i:number)=>t.steps[i].state as TreeState,minus=(v:number)=>v<0?`−${-v}`:String(v);
const val=(s:TreeState,id:string|null)=>{const n=s.nodes.find(x=>x.id===id);return n?minus(n.value):null;};
export const orderName=(o:TraversalOrder,say:Say)=>({preorder:say('node first (preorder)','先自己（前序）'),inorder:say('node in the middle (inorder)','自己在中间（中序）'),postorder:say('node last (postorder)','最后自己（后序）')})[o];
export function TreePicture({t,i,plain=false}:{t:AlgorithmTrace;i:number;plain?:boolean}){
 const {say}=useSay(),s=state(t,i),out=t.steps[i].result.map(minus).join(', ');
 return <Tree label={say('The tree.','这棵树。')} root={s.nodes[0]?.id??null} nodes={s.nodes.map(n=>({id:n.id,text:minus(n.value),left:n.left,right:n.right,tone:s.active===n.id?'pick':s.visited.includes(n.id)?'done':'idle',note:s.visited.includes(n.id)?`${s.visited.indexOf(n.id)+1}`:undefined}))}
  summary={out?say(`Written down so far: ${out}.`,`已经写下：${out}。`):say('Nothing is written down yet.','还没有写下任何数。')} legend={plain?[]:[{id:'a',text:say('Here now','现在在这里'),tone:'pick'},{id:'d',text:say('Written down, with its turn','已写下，下面是第几个'),tone:'done'}]}/>;
}
function words(t:AlgorithmTrace,i:number,lang:Language):string{
 const x=t.steps[i],s=state(t,i),e=x.event,say:Say=(a,b)=>lang==='zh-CN'?b:a,here=val(s,s.active);
 switch(e.operation){
  case 'initialize':return say('Start at the top of the tree.','从树的最上面开始。');
  case 'stack_push':return e.nodeId===null?say('We go to a place where there is no node.','走到一个没有节点的位置。'):say(`We arrive at ${here}.`,`来到 ${here}。`);
  case 'compare':return e.result?say('Nothing is here, so we turn back at once.','这里什么都没有，马上返回。'):say(`There is a node here: ${here}. Now follow the order.`,`这里有节点 ${here}，接着按顺序做。`);
  case 'call':{const left=x.sourceLine===5,to=val(s,e.argument);return left?say(`From ${here}, go left${to===null?', where there is nothing':` to ${to}`}. ${here} waits.`,`从 ${here} 往左走${to===null?'，那里是空的':`，去 ${to}`}。${here} 先等着。`):say(`From ${here}, go right${to===null?', where there is nothing':` to ${to}`}. ${here} waits.`,`从 ${here} 往右走${to===null?'，那里是空的':`，去 ${to}`}。${here} 先等着。`);}
  case 'node_visit':return say(`Write down ${here}.`,`写下 ${here}。`);
  case 'return':return here===null?say('Nothing to do here.','这里没有要做的事。'):say(`${here} is finished: left side, right side and itself.`,`${here} 处理完了：左边、右边和它自己。`);
  case 'stack_pop':return s.active===null?say('Back at the very start.','回到最开始的地方。'):say(`Back to ${here}, which was waiting.`,`回到正在等的 ${here}。`);
  default:return say(`Done. The order is ${x.result.map(minus).join(', ')||'empty'}.`,`完成。顺序是 ${x.result.map(minus).join('、')||'空'}。`);
 }
}
/** Rows from top to bottom. “-” or null stands for a missing node. */
export const readTree=(text:string):(number|null)[]|null=>{const v=text.replace(/^\s*\[|\]\s*$/g,'').replaceAll('−','-').split(/[\s,，、]+/).filter(Boolean).map(w=>w==='-'||/^null$/i.test(w)?null:Number(w));return v.length<=15&&v.every(x=>x===null||Number.isInteger(x)&&Math.abs(x)<=999)?v:null;};
export const writeTree=(v:readonly (number|null)[])=>v.map(x=>x===null?'-':minus(x)).join(', ');
export const treeKit:Kit<TreeAsk,AlgorithmTrace>={
 run:visit,frames:t=>t.steps.length,Picture:TreePicture,words,
 views:(t,i,say)=>{const x=t.steps[i],s=state(t,i),none=say('nothing','空');return [
  {id:'code',name:say('Code','代码'),node:<Lines lines={treeCode} at={x.sourceLine}/>},
  {id:'stack',name:say('Who is waiting','谁在等'),node:<Facts empty={say('Nobody. No call is running.','没有，现在没有正在进行的调用。')} rows={[...x.frames].reverse().map((f,k)=>({id:f.id,name:k?say('waiting','在等'):say('working now','正在做'),value:val(s,f.locals.node as string|null)??none,hot:!k}))}/>},
  {id:'map',name:say('Below each node','每个节点下面'),node:<Facts empty={say('The tree is empty.','树是空的。')} rows={s.nodes.map(n=>({id:n.id,name:minus(n.value),value:say(`left ${val(s,n.left)??'–'}, right ${val(s,n.right)??'–'}`,`左 ${val(s,n.left)??'无'}，右 ${val(s,n.right)??'无'}`),hot:s.active===n.id}))}/>},
 ];},
 Input:function TreeInput({input,onInput}){const {say}=useSay();return <div className="u-split"><div><NumberField label={say('Your tree, row by row','你的树，一层一层写')} help={say('Up to 15 entries. Write - where a node is missing, for example 5, 3, 8, -, 4.','最多 15 项。没有节点的地方写 -，例如 5, 3, 8, -, 4。')} start={writeTree(input.values)} button={say('Use this tree','用这棵树')} onRead={text=>{const v=readTree(text),bad=say('Use whole numbers between −999 and 999, and - for a missing node. Nothing can hang below a missing node.','请用 −999 到 999 的整数，缺少的节点写 -。空位置下面不能再有节点。');if(!v)return bad;try{treeNodes(v);visit({...input,values:v});}catch{return bad;}onInput({...input,values:v});}}/></div>
  <div><Segmented label={say('When is a node written down?','什么时候写下节点？')} options={(['preorder','inorder','postorder'] as const).map(o=>({id:o,label:orderName(o,say)}))} value={input.order} onPick={order=>onInput({...input,order})}/></div></div>;},
 Result:function TreeResult({t}){const {say}=useSay();return <Readout items={[{id:'r',label:say('Order','顺序'),value:t.result.map(minus).join(', ')||say('empty','空'),main:true}]}/>;},
 guess:(t,i,say)=>{const at=t.steps.findIndex((s,k)=>k>i+1&&s.event.operation==='node_visit');if(at<0)return null;const s=state(t,at),rest=s.nodes.filter(n=>!state(t,at-1).visited.includes(n.id));if(rest.length<2||new Set(rest.map(n=>n.value)).size!==rest.length)return null;
  const right=(t.steps[at].event as {nodeId:string}).nodeId,others=rest.filter(n=>n.id!==right).slice(0,2),choices=[...others,s.nodes.find(n=>n.id===right)!].sort((a,b)=>a.value-b.value).map(n=>({id:n.id,label:minus(n.value)}));
  return {from:i,at,prompt:say('Which number is written down next?','下一个写下的是哪个数？'),choices,answer:right,right:say('Its turn has come in this order.','按这个顺序，正好轮到它。'),wrong:say('Follow the way: which part must be finished first?','顺着走一遍：哪一部分要先做完？')};},
 facts:(t,i)=>({moment:i+1,moments:t.steps.length,count:state(t,i).nodes.length}),
};

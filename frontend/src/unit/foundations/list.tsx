import {useId,useState} from 'react';
import {listCode,listTrace} from '../../cs/algorithms/list';
import type {AlgorithmTrace,ListState} from '../../cs/core/contracts';
import {useSay} from '../../pages/ui';
import type {Language} from '../../stores/languageStore';
import {Readout} from '../ui';
import {Figure,type Tone} from './draw';
import {Facts,Lines,type Kit,type Say} from './shell';

/** The list engine, joined to the page. */
export const reverse=(values:readonly number[]):AlgorithmTrace=>listTrace({kind:'list',values:[...values]});
const state=(t:AlgorithmTrace,i:number)=>t.steps[i].state as ListState,minus=(v:number)=>v<0?`−${-v}`:String(v);
const num=(s:ListState,id:string|null)=>{const n=s.nodes.find(x=>x.id===id);return n?minus(n.value):null;};
/** Numbers in the order in which following the arrows meets them. */
export function follow(s:ListState,from:string|null):string[]{const out:string[]=[];let at=from;while(at!==null&&out.length<=s.nodes.length){const n=s.nodes.find(x=>x.id===at)!;out.push(minus(n.value));at=n.next;}return out;}
export function ListPicture({t,i,plain=false}:{t:AlgorithmTrace;i:number;plain?:boolean}){
 const {say,lang}=useSay(),s=state(t,i),n=s.nodes,done=t.steps[i].sourceLine>=9,turned=(k:number)=>k===0?n[0].next===null&&(n.length>1||done):n[k].next===n[k-1].id,names=(id:string)=>[s.prev===id&&'prev',s.curr===id&&'curr',s.nextNode===id&&s.nextNode!==s.curr&&'next'].filter(Boolean) as string[];
 const tone=(k:number):Tone=>!plain&&s.curr===n[k].id?'pick':turned(k)?'done':'idle',end=say('end','末尾'),chain=(from:string|null)=>follow(s,from).join(' → ');
 const words=plain?`${chain(done?s.prev:s.head)}`:say(`Turned round so far: ${chain(s.prev)||'nothing'}. Still to do: ${chain(s.curr)||'nothing'}.`,`已经掉头：${chain(s.prev)||'还没有'}。还没处理：${chain(s.curr)||'没有了'}。`);
 return <Figure label={plain?say('The list, following the arrows:','沿着箭头读这个链表：'):say('Each box points to one other box.','每个方框指向另一个方框。')} summary={n.length?words:say('It is empty.','它是空的。')} legend={plain?[]:[{id:'c',text:say('Current box (curr)','当前方框（curr）'),tone:'pick'},{id:'d',text:say('Already turned','已经掉头'),tone:'done'}]}>
  <ul className="f-chain" lang={lang}>{n.length>0&&turned(0)&&<li><i data-end>{end}</i><i data-new>←</i></li>}{n.map((x,k)=>{const later=n[k+1],back=later&&later.next===x.id,on=x.next===later?.id;return <li key={x.id}><span><b className="f-tone" data-tone={tone(k)}>{minus(x.value)}</b>{!plain&&names(x.id).map(a=><em key={a}>{a}</em>)}</span>{later?<i data-new={back||undefined}>{on?'→':back?'←':'·'}</i>:x.next===null&&!turned(k)&&<><i>→</i><i data-end>{end}</i></>}</li>;})}</ul></Figure>;
}
function words(t:AlgorithmTrace,i:number,lang:Language):string{
 const x=t.steps[i],s=state(t,i),e=x.event,say:Say=(a,b)=>lang==='zh-CN'?b:a,c=num(s,s.curr),p=num(s,s.prev),nx=num(s,s.nextNode);
 switch(e.operation){
  case 'initialize':return say('Start: `prev` is empty and `curr` stands on the first box.','开始：`prev` 是空的，`curr` 站在第一个方框上。').replaceAll('`','');
  case 'compare':return c===null?say('curr has run past the end, so every arrow has been turned.','curr 已经走过末尾，所有箭头都掉头了。'):say(`curr stands on ${c}, so there is still an arrow to turn.`,`curr 站在 ${c} 上，还有箭头要掉头。`);
  case 'variable_assign':return e.target==='nextNode'?(nx===null?say(`Remember what comes after ${c}: nothing, it is the last box.`,`先记住 ${c} 后面是谁：后面没有了，它是最后一个。`):say(`Remember what comes after ${c}: it is ${nx}. Otherwise the rest would be lost.`,`先记住 ${c} 后面是 ${nx}，否则后面的就找不到了。`)):e.target==='prev'?say(`prev moves on to ${p}, the front of the turned part.`,`prev 移到 ${p}，它是已掉头部分的开头。`):c===null?say('curr moves on. There is no box left.','curr 往后移，已经没有方框了。'):say(`curr moves on to ${c}, the box we remembered.`,`curr 移到刚才记住的 ${c}。`);
  case 'pointer_update':return p===null?say(`Turn the arrow of ${c}. It now points to nothing: ${c} will be the end.`,`把 ${c} 的箭头掉头。它现在不指向任何方框：${c} 会成为末尾。`):say(`Turn the arrow of ${c}. It now points back to ${p}.`,`把 ${c} 的箭头掉头，现在指回 ${p}。`);
  case 'return':return p===null?say('Give back an empty list.','返回空链表。'):say(`Give back ${p}. It was the last box and is now the first.`,`返回 ${p}。它原来是最后一个，现在是第一个。`);
  default:return say(`Done. The list now reads ${x.result.map(minus).join(', ')||'nothing'}.`,`完成。现在的顺序是 ${x.result.map(minus).join('、')||'空'}。`);
 }
}
/** Numbers typed by the learner. `null` when they do not fit. */
export const readNumbers=(text:string,max:number):number[]|null=>{const v=text.replace(/^\s*\[|\]\s*$/g,'').replaceAll('−','-').split(/[\s,，、]+/).filter(Boolean).map(Number);return v.length<=max&&v.every(x=>Number.isInteger(x)&&Math.abs(x)<=999)?v:null;};
export function NumberField({label,help,start,button,onRead}:{label:string;help:string;start:string;button?:string;/** Returns what is wrong, or nothing. */onRead:(text:string)=>string|undefined}){
 const {say}=useSay(),id=useId(),[text,setText]=useState(start),[bad,setBad]=useState<string>();
 return <form className="u-code" onSubmit={e=>{e.preventDefault();setBad(onRead(text));}}><label className="u-field-label" htmlFor={id}>{label}</label><input id={id} className="u-field" autoComplete="off" value={text} onChange={e=>setText(e.target.value)} aria-invalid={!!bad} aria-describedby={`${id}-help`}/><p id={`${id}-help`} className="u-muted" role={bad?'alert':undefined}>{bad??help}</p><div><button className="u-button" type="submit">{button??say('Use these numbers','用这些数')}</button></div></form>;
}
export const listKit:Kit<readonly number[],AlgorithmTrace>={
 run:reverse,frames:t=>t.steps.length,Picture:ListPicture,words,
 views:(t,i,say)=>{const x=t.steps[i],s=state(t,i),none=say('nothing','空'),name=(id:string|null)=>num(s,id)??none;return [
  {id:'code',name:say('Code','代码'),node:<Lines lines={listCode} at={x.sourceLine}/>},
  {id:'vars',name:say('Values','变量'),node:<><Facts rows={[{id:'h',name:say('head (first box at the start)','head（原来的第一个）'),value:name(s.head)},{id:'p',name:say('prev (front of the turned part)','prev（已掉头部分的开头）'),value:name(s.prev)},{id:'c',name:say('curr (box we are at)','curr（当前方框）'),value:name(s.curr)},{id:'n',name:say('nextNode (remembered)','nextNode（记住的下一个）'),value:name(s.nextNode)}]}/><p><b>{say('Running now:','正在执行：')}</b> <code>{x.frames.at(-1)?.functionName??say('finished','已结束')}</code></p></>},
  {id:'map',name:say('Arrows','箭头'),node:<Facts empty={say('The list is empty.','链表是空的。')} rows={s.nodes.map(n=>({id:n.id,name:say(`${minus(n.value)} points to`,`${minus(n.value)} 指向`),value:name(n.next),hot:x.event.operation==='pointer_update'&&x.event.nodeId===n.id}))}/>},
 ];},
 Input:function ListInput({input,onInput}){const {say}=useSay();return <NumberField label={say('Your numbers','你的数')} help={say('Up to 12 whole numbers with commas between them. Nothing at all is fine too.','最多 12 个整数，用逗号隔开。什么都不填也可以。')} start={input.join(', ')} onRead={text=>{const v=readNumbers(text,12);if(!v)return say('Use at most 12 whole numbers between −999 and 999.','请输入最多 12 个整数，范围 −999 到 999。');onInput(v);}}/>;},
 Result:function ListResult({t}){const {say}=useSay(),n=t.steps.filter(s=>s.event.operation==='pointer_update').length;return <Readout items={[{id:'r',label:say('Reversed','反转后'),value:t.result.map(minus).join(', ')||say('empty','空'),main:true},{id:'n',label:say('Arrows turned','掉头的箭头'),value:say(`${n}`,`${n} 个`)}]}/>;},
 guess:(t,i,say)=>{const at=t.steps.findIndex((s,k)=>k>i+1&&s.event.operation==='pointer_update');if(at<0)return null;const before=state(t,at-1),after=state(t,at),e=t.steps[at].event as {after:string|null},none=say('nothing','空（谁也不指）'),c=num(before,before.curr)!;
  const ids=[before.prev,before.nextNode,...before.nodes.filter(n=>n.id!==before.curr).map(n=>n.id)].filter((x,k,a)=>a.indexOf(x)===k).slice(0,3),choices=ids.map(id=>({id:String(id),label:num(after,id)??none}));
  if(new Set(choices.map(x=>x.label)).size!==choices.length||choices.length<2)return null;
  return {from:at-1,at,prompt:say(`The arrow of ${c} is turned next. Where will it point?`,`接下来 ${c} 的箭头要掉头。它会指向谁？`),choices,answer:String(e.after),right:say('It points to prev, the part that is already turned.','它指向 prev，也就是已经掉头的那部分。'),wrong:say('Look at prev: the arrow turns back to it.','看看 prev：箭头要转回去指向它。')};},
 facts:(t,i)=>({moment:i+1,moments:t.steps.length,count:state(t,i).nodes.length}),
};

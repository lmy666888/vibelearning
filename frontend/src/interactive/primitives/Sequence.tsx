import {arr,checkShape,num,obj,str} from './schema';
import {Figure,Invalid,fmt,sayer,useValid,useWidth,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Messages between a few parties, time running down. `received: null` means the message was lost. */
export interface SequenceSpec {actors:{id:string;label:string}[];messages:{from:string;to:string;sent:number;received:number|null;label:string}[];notes?:{actor:string;at:number;text:string}[];/** Only what was sent by then is drawn. */until?:number;/** Pixels per time unit. */scale?:number}
const schema=obj({actors:arr(obj({id:str(40),label:str(24)}),6,2),messages:arr(obj({from:str(40),to:str(40),sent:num(0),received:{type:['number','null']},label:str(40)}),400),notes:arr(obj({actor:str(40),at:num(0),text:str(40)}),60),until:num(0),scale:num(4,120)},['actors','messages']);
export const checkSequence=(s:SequenceSpec)=>checkShape('sequence',schema,s,v=>{const ids=new Set(v.actors.map(a=>a.id));return [...(ids.size===v.actors.length?[]:['$.actors: duplicate id']),
 ...v.messages.flatMap((m,i)=>!ids.has(m.from)||!ids.has(m.to)||m.from===m.to?[`$.messages[${i}]: unknown or same actor`]:m.received!==null&&m.received<m.sent?[`$.messages[${i}]: received before sent`]:[]),...(v.notes??[]).flatMap((n,i)=>ids.has(n.actor)?[]:[`$.notes[${i}]: unknown actor`])];});
/** Rough width of a small label; Chinese characters are twice as wide. */
const wide=(t:string,px=6.6)=>[...t].reduce((w,c)=>w+(c.charCodeAt(0)>0x2e80?12:px),0);
const shown=(s:SequenceSpec)=>s.messages.filter(m=>s.until===undefined||m.sent<=s.until);
export function summarizeSequence(s:SequenceSpec,lang:Lang){
 const say=sayer(lang),ms=shown(s),lost=ms.filter(m=>m.received===null).length,last=ms.at(-1),name=(id:string)=>s.actors.find(a=>a.id===id)!.label;
 return say(`${ms.length} message${ms.length===1?'':'s'}${lost?`, ${lost} lost`:''}.${last?` Latest: ${name(last.from)} to ${name(last.to)}, ${last.label}.`:''}`,`${ms.length} 条消息${lost?`，丢失 ${lost} 条`:''}。${last?`最近一条：${name(last.from)} 发给 ${name(last.to)}，${last.label}。`:''}`);
}
export function Sequence({spec:raw,lang,label}:PrimitiveProps<SequenceSpec>){
 const {spec,error}=useValid(checkSequence,raw),{ref,width}=useWidth(560,680),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 const end=Math.max(1,...spec.messages.flatMap(m=>[m.sent,m.received??m.sent]),...(spec.notes??[]).map(n=>n.at)),k=spec.scale??Math.max(14,Math.min(56,380/end)),y=(t:number)=>46+t*k,n=spec.actors.length,pad=Math.min(80,width/(n+1)),
  // Notes of the last party stand to the right of its line, so that they never seem to belong to its neighbour.
  right=Math.max(pad,...(spec.notes??[]).filter(o=>o.actor===spec.actors[n-1].id).map(o=>wide(o.text)+14)),left=right>pad?Math.max(wide(spec.actors[0].label,7.5)/2+4,2*pad-right):pad,gap=(width-left-right)/(n-1),x=(id:string)=>left+spec.actors.findIndex(a=>a.id===id)*gap,crowded=spec.actors.some((a,i)=>i>0&&(wide(a.label,7.5)+wide(spec.actors[i-1].label,7.5))/2+8>gap),H=y(end)+34,ms=shown(spec),name=(id:string)=>spec.actors.find(a=>a.id===id)!.label;
 const text=summarizeSequence(spec,lang),until=spec.until??Infinity;
 return <Figure label={label} summary={text} className="ip-seq"><div ref={ref}><svg width={width} height={H} role="img" aria-label={text}>
  <defs><marker id="ip-seq-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z"/></marker></defs>
  {spec.actors.map((a,i)=><g key={a.id}><line className="ip-seq-life" x1={x(a.id)} x2={x(a.id)} y1={34} y2={H-8}/><text className="ip-lane" x={x(a.id)} y={crowded?(i%2?12:28):20} textAnchor="middle">{a.label}</text></g>)}
  {ms.map((m,i)=>{const a=x(m.from),b=x(m.to),lost=m.received===null,flight=lost?spec.messages.find(o=>o.received!==null&&o.from===m.from&&o.to===m.to):undefined,down=lost?(flight?flight.received!-flight.sent:1)*.5:m.received!-m.sent,bx=lost?a+(b-a)*.5:b,y1=y(m.sent),y2=y(m.sent+down),span=(o:typeof m)=>Math.abs(x(o.to)-x(o.from)),same=ms.filter(o=>o.from===m.from&&o.sent===m.sent&&o.label===m.label&&o.received!==null),twin=!lost&&same.length>1,named=!twin||same.every(o=>span(o)<=span(m)),many=(f:(o:typeof m)=>boolean)=>ms.filter(f).length>1,at=twin?.62:many(o=>o.from===m.from&&o.sent===m.sent)?.75:many(o=>o.to===m.to&&o.received===m.received&&o.received!==null)?.5:.3,tx=a+(b-a)*(lost?.25:at),ty=y1+(y2-y1)*(lost?.5:at)-5;
   return <g key={i} className="ip-seq-msg" data-lost={lost} data-new={m.sent===spec.until}><line x1={a} y1={y1} x2={bx} y2={y2} markerEnd={lost?undefined:'url(#ip-seq-arrow)'}/>{lost&&<path d={`M${bx-6},${y2-6}l12,12m0,-12l-12,12`}/>}{named&&<text x={tx} y={ty} textAnchor="middle">{m.label}</text>}</g>;})}
  {spec.notes?.filter(o=>o.at<=until).map((o,i)=><text key={i} className="ip-seq-note" x={x(o.actor)+8} y={y(o.at)+14}>{o.text}</text>)}
 </svg></div><details className="ip-data"><summary>{say('Message list','消息列表')}</summary><ul>{ms.map((m,i)=><li key={i}>{`${fmt(m.sent)}: ${name(m.from)} → ${name(m.to)} ${m.label}${m.received===null?say(' (lost)','（丢失）'):''}`}</li>)}</ul></details></Figure>;
}

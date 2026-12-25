import {arr,bool,checkShape,int,num,obj,str} from './schema';
import {Figure,Invalid,fmt,sayer,ticks,useValid,useWidth,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Spans on parallel time lanes: Gantt charts and overlapping operations. The label is written in or under each span, so the fill is never the only sign. */
export interface LanesSpec {axis:{label:string;min:number;max:number};lanes:{id:string;label:string}[];spans:{lane:string;from:number;to:number;label:string;slot:number;/** Drawn heavier. */hot?:boolean}[];cursor?:number}
const schema=obj({axis:obj({label:str(40),min:num(),max:num()}),lanes:arr(obj({id:str(40),label:str(24)}),10,1),spans:arr(obj({lane:str(40),from:num(),to:num(),label:str(24),slot:int(0,3),hot:bool},['lane','from','to','label','slot']),300),cursor:num()},['axis','lanes','spans']);
export const checkLanes=(s:LanesSpec)=>checkShape('lanes',schema,s,v=>[...(v.axis.max>v.axis.min?[]:['$.axis: empty range']),...v.spans.flatMap((x,i)=>!v.lanes.some(l=>l.id===x.lane)?[`$.spans[${i}]: unknown lane`]:x.to<=x.from||x.from<v.axis.min||x.to>v.axis.max?[`$.spans[${i}]: outside the axis or empty`]:[])]);
export function summarizeLanes(s:LanesSpec,lang:Lang){const say=sayer(lang);return say(`${s.lanes.length} rows. `,`共 ${s.lanes.length} 行。`)+s.lanes.map(l=>{const xs=s.spans.filter(x=>x.lane===l.id);return `${l.label}${say(': ','：')}${xs.map(x=>`${x.label===fmt(x.to-x.from)?'':`${x.label} `}${fmt(x.from)}–${fmt(x.to)}`).join(say(', ','，'))||say('nothing','无')}`;}).join(say('. ','。'))+say('.','。');}
export function Lanes({spec:raw,lang,label}:PrimitiveProps<LanesSpec>){
 const {spec,error}=useValid(checkLanes,raw),{ref,width}=useWidth(600,760);if(!spec)return <Invalid error={error}/>;
 const left=Math.min(96,16+Math.max(...spec.lanes.map(l=>[...l.label].reduce((w,c)=>w+(c.charCodeAt(0)>0x2e80?12:7),0)))),W=width-left-12,x=(t:number)=>left+(t-spec.axis.min)/(spec.axis.max-spec.axis.min)*W,h=44,H=spec.lanes.length*h,text=summarizeLanes(spec,lang);
 return <Figure label={label} summary={text} className="ip-lanes"><div ref={ref}><svg width={width} height={H+40} role="img" aria-label={text}>
  {ticks(spec.axis,Math.min(10,Math.floor(width/60))).map(t=><g key={t}><line className="ip-gridline" x1={x(t)} x2={x(t)} y1={0} y2={H}/><text className="ip-tick" x={x(t)} y={H+15} textAnchor="middle">{fmt(t)}</text></g>)}
  {spec.lanes.map((l,i)=><text key={l.id} className="ip-lane" x={0} y={i*h+27}>{l.label}</text>)}
  {spec.spans.map((s,i)=>{const at=spec.lanes.findIndex(l=>l.id===s.lane)*h+7,w=x(s.to)-x(s.from),fits=w>=[...s.label].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e80?12:7),4);return <g key={i} className="ip-span" data-slot={s.slot} data-hot={s.hot}><rect x={x(s.from)+1} y={at} width={Math.max(2,w-2)} height={30} rx={4}/>{fits&&<text x={x(s.from)+w/2} y={at+20} textAnchor="middle">{s.label}</text>}</g>;})}
  {spec.cursor!==undefined&&<line className="ip-cursor" x1={x(spec.cursor)} x2={x(spec.cursor)} y1={0} y2={H}/>}
  <text className="ip-axis-title" x={left+W/2} y={H+34} textAnchor="middle">{spec.axis.label}</text></svg></div></Figure>;
}

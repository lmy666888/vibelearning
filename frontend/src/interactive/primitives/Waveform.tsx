import {useState,type PointerEvent} from 'react';
import {arr,checkShape,num,obj,oneOf,str} from './schema';
import {Figure,fmt,Invalid,Probe,sayer,ticks,useValid,useWidth,withUnit,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Equally spaced samples. `time`: analog curves or digital 0/1 steps. `frequency`: one stem per bin. */
export interface WaveformSpec {domain:'time'|'frequency';axis:{label:string;unit?:string;start:number;step:number};signals:{id:string;label:string;kind:'analog'|'digital';unit?:string;samples:number[]}[]}
const schema=obj({domain:oneOf('time','frequency'),axis:obj({label:str(60),unit:str(20),start:num(),step:num()},['label','start','step']),signals:arr(obj({id:str(40),label:str(60),kind:oneOf('analog','digital'),unit:str(20),samples:arr(num(),20_000,2)},['id','label','kind','samples']),8,1)});
export const checkWaveform=(s:WaveformSpec)=>checkShape('waveform',schema,s,v=>[...(v.axis.step>0?[]:['$.axis.step: must be positive']),...(new Set(v.signals.map(x=>x.id)).size===v.signals.length?[]:['$.signals: duplicate id']),...(v.signals.every(x=>x.samples.length===v.signals[0].samples.length)?[]:['$.signals: lengths differ']),
 ...v.signals.flatMap((x,i)=>x.kind==='digital'&&(v.domain==='frequency'||x.samples.some(y=>y!==0&&y!==1))?[`$.signals[${i}]: digital samples are 0 or 1 in time`]:[])]);
export function summarizeWaveform(s:WaveformSpec,lang:Lang){
 const say=sayer(lang),n=s.signals[0].samples.length,at=(i:number)=>withUnit(s.axis.start+i*s.axis.step,s.axis.unit,3);
 return [say(`${s.signals.length} signal${s.signals.length>1?'s':''} from ${at(0)} to ${at(n-1)}.`,`${s.signals.length} 路信号，从 ${at(0)} 到 ${at(n-1)}。`),...s.signals.map(x=>{
  if(x.kind==='digital'){const rise=x.samples.filter((v,i)=>i>0&&v>x.samples[i-1]).length,ones=x.samples.filter(v=>v===1).length;return say(`${x.label}: ${rise} rising edge${rise===1?'':'s'}, high ${Math.round(ones/n*100)}% of the time.`,`${x.label}：${rise} 个上升沿，${Math.round(ones/n*100)}% 的时间为高电平。`);}
  let lo=0,hi=0;x.samples.forEach((v,i)=>{if(v<x.samples[lo])lo=i;if(v>x.samples[hi])hi=i;});return say(`${x.label}: lowest ${withUnit(x.samples[lo],x.unit,3)}, highest ${withUnit(x.samples[hi],x.unit,3)} at ${at(hi)}.`,`${x.label}：最低 ${withUnit(x.samples[lo],x.unit,3)}，最高 ${withUnit(x.samples[hi],x.unit,3)}（在 ${at(hi)}）。`);})].join(lang==='zh-CN'?'':' ');
}
export function Waveform({spec:raw,lang,label}:PrimitiveProps<WaveformSpec>){
 const {spec,error}=useValid(checkWaveform,raw),{ref,width:W}=useWidth(),[at,setAt]=useState<number|null>(null),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 const n=spec.signals[0].samples.length,L=58,R=12,PW=W-L-R,x=(i:number)=>L+i/(n-1)*PW,end=spec.axis.start+(n-1)*spec.axis.step,text=summarizeWaveform(spec,lang);let top=6;
 const lanes=spec.signals.map(s=>{const h=s.kind==='digital'?34:spec.signals.length>2?84:124,digital=s.kind==='digital';let lo=digital||spec.domain==='frequency'?0:Infinity,hi=digital?1:-Infinity;if(!digital)for(const v of s.samples){lo=Math.min(lo,v);hi=Math.max(hi,v);}if(hi<=lo){hi=lo+1;if(!digital&&spec.domain==='time')lo-=1;}
  const y0=top+20,y=(v:number)=>y0+h-(v-lo)/(hi-lo)*h;top=y0+h+12;
  let d='';if(spec.domain==='frequency')s.samples.forEach((v,i)=>{d+=`M${x(i).toFixed(1)},${y(0).toFixed(1)}V${y(v).toFixed(1)}`;});else s.samples.forEach((v,i)=>{d+=i===0?`M${x(0)},${y(v).toFixed(1)}`:digital?`H${x(i).toFixed(1)}${v!==s.samples[i-1]?`V${y(v).toFixed(1)}`:''}`:`L${x(i).toFixed(1)},${y(v).toFixed(1)}`;});
  return {s,y0,h,lo,hi,y,d,digital};});
 const H=top+38,value=(i:number)=>`${spec.axis.label} ${withUnit(spec.axis.start+i*spec.axis.step,spec.axis.unit)} — ${spec.signals.map(s=>`${s.label}: ${withUnit(s.samples[i],s.unit)}`).join(' · ')}`;
 const hover=(e:PointerEvent<SVGSVGElement>)=>{const b=e.currentTarget.getBoundingClientRect(),p=((e.clientX-b.left)*W/b.width-L)/PW;setAt(p>=0&&p<=1?Math.round(p*(n-1)):null);};
 return <Figure label={label} summary={text} className="ip-wave"><div ref={ref}><svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={text} onPointerMove={hover} onPointerLeave={()=>setAt(null)}>
  {ticks({label:'',min:spec.axis.start,max:end},W<420?4:6).map(t=>{const px=L+(t-spec.axis.start)/(end-spec.axis.start)*PW;return <g key={t}><line className="ip-gridline" x1={px} x2={px} y1={6} y2={top}/><text className="ip-tick" x={px} y={top+14} textAnchor="middle">{fmt(t)}</text></g>;})}
  {lanes.map(l=><g key={l.s.id}><text className="ip-lane" x={L} y={l.y0-6}>{l.s.unit?`${l.s.label} (${l.s.unit})`:l.s.label}</text><line className="ip-axis" x1={L} x2={L+PW} y1={l.y(Math.max(l.lo,Math.min(l.hi,0)))} y2={l.y(Math.max(l.lo,Math.min(l.hi,0)))}/>
   {[l.lo,l.hi].map(v=><text key={v} className="ip-tick" x={L-7} y={l.y(v)+4} textAnchor="end">{fmt(v,3)}</text>)}<path className="ip-line" data-slot={0} data-kind={spec.domain==='frequency'?'stem':l.s.kind} d={l.d}/>{at!==null&&<g className="ip-dots ip-near" data-slot={0}><circle cx={x(at)} cy={l.y(l.s.samples[at])} r={4}/></g>}</g>)}
  {at!==null&&<line className="ip-cursor" x1={x(at)} x2={x(at)} y1={6} y2={top}/>}<text className="ip-axis-title" x={L+PW/2} y={H-5} textAnchor="middle">{spec.axis.unit?`${spec.axis.label} (${spec.axis.unit})`:spec.axis.label}</text>
 </svg></div><div className="ip-inspect"><Probe label={say(`Read values along ${spec.axis.label}`,`沿${spec.axis.label}读数`)} max={n-1} value={at??0} onChange={setAt} text={value(at??0)}/><output>{at===null?say('Move along the signal to read values.','在波形上移动可读取数值。'):value(at)}</output></div></Figure>;
}

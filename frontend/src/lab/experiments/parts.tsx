import {useContext,useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {BenchShell} from '../bench/shell';
import {useSay} from '../../pages/ui';
import {err,type LabError} from '../engine/types';
import type {Localized} from '../../platform/domain/contracts';

/** Small pieces shared by the physics experiments. */
export const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
/** A refusal that says what happened, why, and what to do instead. */
export const refuse=(code:string,what:[string,string],why:[string,string],fix:[string,string])=>err<LabError>({code,message:L(...what),why:L(...why),fix:L(...fix)});
export const predictedCheck=(first:boolean,done:Localized)=>first?{passed:true,detail:done}:{passed:false,detail:L('Record a prediction before the first measurement. Use undo to go back.','请在第一次测量之前记录预测，可以用撤销退回。')};
/** Least-squares line through points. */
export function fitLine(p:readonly (readonly [number,number])[]){const n=p.length,mx=p.reduce((s,q)=>s+q[0],0)/n,my=p.reduce((s,q)=>s+q[1],0)/n,sxx=p.reduce((s,q)=>s+(q[0]-mx)**2,0),slope=p.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/sxx;return {slope,offset:my-slope*mx};}

/** Slider that moves freely and records one step when it is released (or per key press), so the history stays readable. */
const useUnit=()=>useContext(BenchShell)!==null;
export function Dial({label,value,min,max,step,unit='',onSet}:{label:string;value:number;min:number;max:number;step:number;unit?:string;onSet:(v:number)=>void}){
 const [draft,setDraft]=useState(value),ref=useRef<HTMLInputElement>(null),send=useRef(onSet),now=useRef(value);
 useEffect(()=>{setDraft(value);now.current=value;},[value]);useEffect(()=>{send.current=onSet;});
 useEffect(()=>{const el=ref.current!,done=()=>{const v=Number(el.value);if(v!==now.current)send.current(v);};el.addEventListener('change',done);return()=>el.removeEventListener('change',done);},[]);
 const {say}=useSay(),id=useId(),unitPage=useUnit(),press=(by:number)=>onSet(Number(Math.min(max,Math.max(min,Math.round((value+by)/step)*step)).toFixed(10)));
 if(unitPage)return <div className="u-slider"><label htmlFor={id}>{label}</label><output htmlFor={id}>{`${String(draft).replace('-','−')}${unit&&(unit==='°'?unit:` ${unit}`)}`}</output><button className="u-iconbtn" disabled={value<=min} aria-label={say(`Less: ${label}`,`减小：${label}`)} onClick={()=>press(-step)}><i aria-hidden="true">−</i></button>
  <input id={id} ref={ref} type="range" min={min} max={max} step={step} value={draft} aria-valuetext={`${draft} ${unit}`} onChange={e=>setDraft(Number(e.target.value))}/><button className="u-iconbtn" disabled={value>=max} aria-label={say(`More: ${label}`,`增大：${label}`)} onClick={()=>press(step)}><i aria-hidden="true">+</i></button></div>;
 return <label className="lab-field"><span>{label}: {draft}{unit&&` ${unit}`}</span><input ref={ref} type="range" min={min} max={max} step={step} value={draft} aria-valuetext={`${draft} ${unit}`} onChange={e=>setDraft(Number(e.target.value))}/></label>;
}
export function Options<T extends string|number>({label,value,options,onPick}:{label:string;value:T|null;options:readonly (readonly [T,string])[];onPick:(v:T)=>void}){
 if(useUnit())return <div className="u-segmented" role="group" aria-label={label}><span>{label}</span><div>{options.map(([v,text])=><button key={v} aria-pressed={v===value} onClick={()=>onPick(v)}>{text}</button>)}</div></div>;
 return <div role="group" aria-label={label}><p>{label}</p><div className="lab-row">{options.map(([v,text])=><button key={v} aria-pressed={v===value} onClick={()=>onPick(v)}>{text}</button>)}</div></div>;
}
/** The learner's own result, typed in. */
export function Claim({label,unit,value,step,onClaim}:{label:string;unit:string;value:number|null;step:number;onClaim:(v:number)=>void}){
 const {say}=useSay(),id=useId(),[text,setText]=useState(value===null?'':String(value)),v=Number(text);
 return <form className="lab-field" onSubmit={e=>{e.preventDefault();if(text.trim()&&Number.isFinite(v))onClaim(v);}}><label htmlFor={id}>{label}{unit&&` (${unit})`}</label><div className="lab-row"><input id={id} type="number" step={step} value={text} onChange={e=>setText(e.target.value)} style={{width:'9em'}}/><button type="submit" disabled={!text.trim()||!Number.isFinite(v)}>{say('Record my result','记录我的结果')}</button></div>{value!==null&&<p>{say(`Recorded: ${value} ${unit}`,`已记录：${value} ${unit}`)}</p>}</form>;
}
export function Readouts({items}:{items:readonly (readonly [string,ReactNode])[]}){
 if(useUnit())return <dl className="u-readout">{items.map(([k,v],i)=><div key={k} data-main={!i||undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
 return <>{items.map(([k,v])=><div className="lab-readout" key={k}><span>{k}</span><output>{v}</output></div>)}</>;}

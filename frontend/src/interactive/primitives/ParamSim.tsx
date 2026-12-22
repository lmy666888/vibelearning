import {arr,checkShape,num,obj,str} from './schema';
import {Figure,fmt,Invalid,sayer,useValid,withUnit,type PrimitiveProps} from './kit';
import {checkPlot2D,Plot2D,summarizePlot,type Plot2DSpec} from './Plot2D';
import type {Lang} from '../player/types';

export interface SimParam {id:string;label:string;min:number;max:number;step:number;value:number;unit?:string}
/** The lesson owns the numbers: moving a slider asks it to run its engine again and pass a new spec. */
export interface ParamSimSpec {params:SimParam[];plot:Plot2DSpec;readouts:{label:string;value:number;unit?:string}[]}
const own=obj({params:arr(obj({id:str(40),label:str(80),min:num(),max:num(),step:num(),value:num(),unit:str(20)},['id','label','min','max','step','value']),6,1),
 readouts:arr(obj({label:str(80),value:num(),unit:str(20)},['label','value']),8)});
export const checkParamSim=(s:ParamSimSpec)=>{const {plot,...rest}=s;
 checkShape('param-sim',own,rest,v=>v.params.flatMap((p,i)=>p.max>p.min&&p.step>0&&p.value>=p.min&&p.value<=p.max?[]:[`$.params[${i}]: value, step or range`]));checkPlot2D(plot);return s;};
export function summarizeSim(s:ParamSimSpec,lang:Lang){
 const say=sayer(lang),sep=say(', ','，'),of=(l:string,v:string)=>`${l} = ${v}`;
 return [say('With ','当 ')+s.params.map(p=>of(p.label,withUnit(p.value,p.unit))).join(sep)+say(':','：'),...(s.readouts.length?[s.readouts.map(r=>of(r.label,withUnit(r.value,r.unit))).join(sep)+say('.','。')]:[]),summarizePlot(s.plot,lang)].join(lang==='zh-CN'?'':' ');
}
export function ParamSim({spec:raw,lang,label,onChange,onReset}:PrimitiveProps<ParamSimSpec>&{onChange:(id:string,value:number)=>void;onReset?:()=>void}){
 const {spec,error}=useValid(checkParamSim,raw),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 return <Figure label={label} summary={summarizeSim(spec,lang)} className="ip-sim">
  <div className="ip-params" role="group" aria-label={say('Parameters','参数')}>{spec.params.map(p=><label key={p.id}><span>{p.label} <b>{withUnit(p.value,p.unit)}</b></span><input type="range" min={p.min} max={p.max} step={p.step} value={p.value} aria-valuetext={withUnit(p.value,p.unit)} onChange={e=>onChange(p.id,Number(e.target.value))}/><small aria-hidden="true">{fmt(p.min)}<i/>{fmt(p.max)}</small></label>)}
   {onReset&&<button onClick={onReset}>{say('Reset parameters','重置参数')}</button>}</div>
  {spec.readouts.length>0&&<dl className="ip-readouts">{spec.readouts.map(r=><div key={r.label}><dt>{r.label}</dt><dd>{withUnit(r.value,r.unit)}</dd></div>)}</dl>}
  <Plot2D spec={spec.plot} lang={lang} label={say('Result','结果')} summary={say('Chart of the current result.','当前结果的图。')}/>
 </Figure>;
}

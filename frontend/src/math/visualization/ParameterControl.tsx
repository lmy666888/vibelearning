import {useEffect,useState} from 'react';
import {t} from '../../i18n/index';
export function NumberControl({label,value,min,max,step,onChange}:{label:string;value:number;min:number;max:number;step:number;onChange:(value:number)=>void}){
 const [draft,setDraft]=useState(String(value));useEffect(()=>setDraft(String(value)),[value]);
 return <label className="math-number">{label}<input aria-label={label} type="number" min={min} max={max} step={step===1?1:'any'} value={draft} onBlur={()=>setDraft(String(value))} onChange={e=>{setDraft(e.target.value);onChange(e.target.value===''?NaN:Number(e.target.value));}}/><input aria-label={`${label} ${t('math:slider')}`} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>;
}

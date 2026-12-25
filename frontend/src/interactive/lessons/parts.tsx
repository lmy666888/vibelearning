import {useState,type ReactNode} from 'react';
import type {Lang} from '../player/types';
import {choice,fb,L} from './common';
import '../primitives/primitives.css';
import '../primitives/stem.css';
import './parts.css';

/** Small building blocks shared by the lesson stages. */
/** A number for a table: very small ones as 4.5 × 10⁻⁵ instead of a row of zeros. */
export const small=(x:number,digits=2)=>{if(x===0||Math.abs(x)>=.001)return x.toPrecision(digits);const [m,e]=x.toExponential(digits-1).split('e');return `${m} × 10${[...String(Number(e))].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')}`;};
/** Long digit strings in groups of three behind the point: 0.499 600 36. */
export const grouped=(s:string)=>s.replace(/\.(\d+)/,(_,d:string)=>`.${d.replace(/(\d{3})(?=\d)/g,'$1\u202f')}`);
/** Cells that hold only numbers get a real minus sign. */
const minus=(c:ReactNode)=>/^[-\d.,() ]+$/.test(String(c))&&(typeof c==='number'||typeof c==='string')?String(c).replace(/(^|[( ])-(?=\d)/g,'$1−'):c;
export const isZh=(lang:Lang)=>lang==='zh-CN';
/** Feedback as three pairs: what is wrong, why, what to try next. */
export const no=(what:[string,string],why:[string,string],next:[string,string])=>fb(L(...what),L(...why),L(...next));
/** Choices whose ID is the value itself, so an engine result picks its own choice. */
export const values=(xs:readonly (number|string)[],en=(x:number|string)=>String(x),zh=en)=>xs.map(x=>choice(String(x),en(x),zh(x)));

export function Pick<T extends string|number>({label,value,options,onChange}:{label:string;value:T;options:readonly (readonly [T,string])[];onChange:(v:T)=>void}){
 return <div role="group" aria-label={label}><p className="lp-detail">{label}</p><div className="lp-segmented">{options.map(([v,text])=><button key={v} aria-pressed={v===value} onClick={()=>onChange(v)}>{text}</button>)}</div></div>;
}
export function Range({label,value,min,max,step=1,onChange,unit=''}:{label:string;value:number;min:number;max:number;step?:number;onChange:(v:number)=>void;unit?:string}){
 return <label className="lp-detail" style={{display:'grid'}}><span>{label}: <b>{minus(value)}{unit&&` ${unit}`}</b></span><input type="range" min={min} max={max} step={step} value={value} aria-valuetext={`${value} ${unit}`} onChange={e=>onChange(Number(e.target.value))}/></label>;
}
/** Position in a trace whose length may change with the settings; it is kept inside the trace. */
export function useStep(length:number,from=0):[number,(i:number)=>void]{const [i,set]=useState(from);return [Math.max(0,Math.min(i,length-1)),set];}
export function Steps({lang,at,length,onChange}:{lang:Lang;at:number;length:number;onChange:(i:number)=>void}){const zh=isZh(lang);
 return <div role="group" aria-label={zh?'步骤':'Steps'}><Range label={zh?`步骤（共 ${length} 步）`:`Step (of ${length})`} value={at+1} min={1} max={Math.max(1,length)} onChange={v=>onChange(v-1)}/><div className="lp-segmented"><button disabled={at===0} onClick={()=>onChange(at-1)}>{zh?'‹ 上一步':'‹ Back'}</button><button disabled={at>=length-1} onClick={()=>onChange(at+1)}>{zh?'下一步 ›':'Next step ›'}</button></div></div>;
}
export function Note({children,id}:{children:ReactNode;id?:string}){return <p className="lp-detail" aria-live="polite" data-testid={id}>{children}</p>;}
export function Table({caption,head,rows,current}:{caption:string;head:readonly ReactNode[];rows:readonly (readonly ReactNode[])[];/** Row to mark. */current?:number}){
 return <div style={{overflowX:'auto'}} tabIndex={0} role="region" aria-label={caption}><table className="lp-table"><caption style={{textAlign:'left',fontWeight:600}}>{caption}</caption><thead><tr>{head.map((h,i)=>h===''?<td key={i}/>:<th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i} aria-current={i===current?true:undefined}>{r.map((c,j)=><td key={j}>{minus(c)}</td>)}</tr>)}</tbody></table></div>;
}
/** n + 1 evenly spaced numbers from a to b. */
export const span=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
/** The offered value closest to a computed one. */
export const closest=(x:number,xs:readonly number[])=>String(xs.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a));

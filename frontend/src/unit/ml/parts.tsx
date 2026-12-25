import {useId,useState,type ReactNode} from 'react';
import {advancedModel,initialAdvanced,validateAdvanced,type AdvancedState} from '../../machineLearning/advanced/state';
import type {AdvancedId} from '../../machineLearning/advanced/definitions';
import {useSay} from '../../pages/ui';
import {formatValue} from '../format';
import {earlier} from '../maths/plane';
import './ml.css';

/** A number for the reader. Noise of the calculation reads as 0. */
export const v=(x:number,digits=3)=>formatValue(Math.abs(x)<1e-9?0:x,{digits});
export const share=(x:number)=>formatValue(Math.abs(x)<1e-9?0:x,{percent:true});
export const pair=(p:readonly number[])=>`(${p.map(x=>v(x)).join(', ')})`;
export const same=(a:readonly number[],b:readonly number[])=>a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<1e-9);
export const put=(list:readonly number[],i:number,x:number)=>list.map((y,j)=>j===i?x:y);
export const isList=(x:unknown,n:number,limit:number):x is number[]=>Array.isArray(x)&&x.length===n&&x.every(k=>typeof k==='number'&&Number.isFinite(k)&&Math.abs(k)<=limit);
/** What the page before had stored, if it belongs to this unit. */
export const old=(id:AdvancedId)=>earlier(`vibelearning.advanced.${id}.v1`,raw=>{const s=validateAdvanced(raw);return s.id===id?s:null;});
export const asOld=(id:AdvancedId,p:Partial<AdvancedState>):AdvancedState=>({...initialAdvanced(id),...p});
/** The list of videos wants the settings together with two results. */
export function facts(id:AdvancedId){const s=initialAdvanced(id),m=advancedModel(s);return {model:id,variant:s.variant,inputA:s.inputA,inputB:s.inputB,inputC:s.inputC,p1:s.p1,p2:s.p2,selected:s.selected,result:m.prediction,aux:m.practice,rows:id==='ml-cnn'?3:2,columns:2,stage:'inspect',tokenCount:id==='ml-tokenization'?Array.from(s.text).length:0,caseId:'bounded-v1'};}

/** Text of a learner that is only used in this browser. */
export function TextLine({label,value,button,change}:{label:string;value:string;button:string;change:(text:string)=>void}){
 const {say}=useSay(),id=useId(),[text,setText]=useState<string|null>(null),[bad,setBad]=useState(false);
 return <form className="u-stack" onSubmit={e=>{e.preventDefault();if(text===null)return;const ok=text.trim().length>0&&Array.from(text).length<=64;setBad(!ok);if(ok){change(text);setText(null);}}}>
  <label className="u-field-label" htmlFor={id}>{label}</label><input id={id} className="u-field" value={text??value} autoComplete="off" onChange={e=>{setText(e.target.value);setBad(false);}} aria-invalid={bad}/>
  <button className="u-button" disabled={text===null}>{button}</button>{bad&&<p role="alert">{say('Please type 1 to 64 characters.','请输入 1 到 64 个字符。')}</p>}</form>;
}
const read=(text:string)=>{const t=text.trim().replace(/−/g,'-').replace(',','.');return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)?Number(t):null;};
/** A small table of numbers that can be typed. A number that is not possible is marked and not used. */
export function Cells({name,list,columns,limit,change}:{name:string;list:readonly number[];columns:number;limit:number;change:(list:number[])=>void}){
 const {say}=useSay(),[open,setOpen]=useState<{i:number;text:string}|null>(null),bad=(i:number)=>{if(open?.i!==i)return false;const x=read(open.text);return x===null||Math.abs(x)>limit;};
 return <fieldset className="a-cells" style={{'--n':columns} as React.CSSProperties}><legend>{name}</legend>{list.map((x,i)=><input key={i} className="u-field" aria-label={say(`${name}, row ${Math.floor(i/columns)+1}, column ${i%columns+1}`,`${name}，第 ${Math.floor(i/columns)+1} 行第 ${i%columns+1} 列`)} value={open?.i===i?open.text:v(x,4)} aria-invalid={bad(i)||undefined}
  onFocus={e=>e.currentTarget.select()} onBlur={()=>setOpen(null)} onChange={e=>{const text=e.target.value,n=read(text);setOpen({i,text});if(n!==null&&Math.abs(n)<=limit)change(put(list,i,n));}}/>)}</fieldset>;
}
/** Enlarges a drawing around a place, and never leaves its edges. */
export function Magnified({zoom,width,height,x,y,children}:{zoom:number;width:number;height:number;x:number;y:number;children:ReactNode}){
 const dx=Math.min(0,Math.max(width-width*zoom,width/2-x*zoom)),dy=Math.min(0,Math.max(height-height*zoom,height/2-y*zoom));
 return <svg width={width} height={height} aria-hidden="true"><g transform={zoom===1?undefined:`translate(${dx} ${dy}) scale(${zoom})`}>{children}</g></svg>;
}
/** Text in the middle of a drawing part. */
export const Mid=({x,y,size=14,bold=false,color='var(--text)',children}:{x:number;y:number;size?:number;bold?:boolean;color?:string;children:ReactNode})=><text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={bold?650:400} fill={color}>{children}</text>;

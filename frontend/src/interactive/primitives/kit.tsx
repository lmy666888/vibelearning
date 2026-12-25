import {useEffect,useMemo,useRef,useState,type ReactNode,useLayoutEffect} from 'react';
import type {Lang} from '../player/types';
import {num,obj,str} from './schema';
import './stem.css';

/** Shared parts of the STEM primitives: validation, number formatting, axes, responsive width and the keyboard probe. */
export interface PrimitiveProps<T> {spec:T;lang:Lang;label:string}
export const sayer=(lang:Lang)=>(en:string,zh:string)=>lang==='zh-CN'?zh:en;

export {Invalid} from './Invalid';
export function useValid<T>(check:(spec:T)=>T,spec:T){return useMemo(()=>{try{return {spec:check(spec),error:null};}catch(error){return {spec:null,error};}},[check,spec]);}
export function Figure({label,summary,children,className='',...rest}:{label:string;summary:string;children:ReactNode;className?:string}&Record<`data-${string}`,string>){
 return <figure className={`ip-fig ${className}`} aria-label={label} {...rest}>{children}<figcaption>{summary}</figcaption></figure>;
}

const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Up to `digits` significant digits, a real minus sign, and ×10ⁿ outside 0.001–99999. */
export function fmt(x:number,digits=4):string{
 if(!Number.isFinite(x))return '—';if(x===0)return '0';
 const a=Math.abs(x),sign=x<0?'−':'';
 if(a<1e-3||a>=1e5){const [m,e]=a.toExponential(Math.max(0,digits-1)).split('e'),n=Number(e);return `${sign}${m.includes('.')?m.replace(/\.?0+$/,''):m}×10${n<0?'⁻':''}${[...String(Math.abs(n))].map(d=>SUP[+d]).join('')}`;}
 return sign+String(Number(a.toPrecision(digits)));
}
export const withUnit=(x:number,unit?:string,digits?:number)=>unit?`${fmt(x,digits)} ${unit}`:fmt(x,digits);

export interface Axis {label:string;min:number;max:number;unit?:string;scale?:'linear'|'log'}
export const axisSchema=obj({label:str(60),min:num(),max:num(),unit:str(20),scale:{enum:['linear','log']}},['label','min','max']);
export const axisProblems=(name:string,a:Axis)=>[...(a.max>a.min?[]:[`${name}: max must exceed min`]),...(a.scale==='log'&&a.min<=0?[`${name}: a log axis needs positive limits`]:[])];
export const axisTitle=(a:Axis)=>a.unit?`${a.label} (${a.unit})`:a.label;
/** Data value → 0…1 along the axis. */
export function position(a:Axis,v:number){return a.scale==='log'?(v>0?Math.log(v/a.min)/Math.log(a.max/a.min):NaN):(v-a.min)/(a.max-a.min);}
export function valueAt(a:Axis,p:number){return a.scale==='log'?a.min*(a.max/a.min)**p:a.min+p*(a.max-a.min);}
/** Round tick values: 1, 2 or 5 times a power of ten; whole decades on a log axis. */
export function ticks(a:Axis,target=5):number[]{
 if(a.scale==='log'){const lo=Math.ceil(Math.log10(a.min)-1e-9),hi=Math.floor(Math.log10(a.max)+1e-9),every=Math.max(1,Math.ceil((hi-lo+1)/(target+1)));const out:number[]=[];for(let e=lo;e<=hi;e+=every)out.push(Number(`1e${e}`));return out.length>1?out:[a.min,a.max];}
 const raw=(a.max-a.min)/target,p=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(m=>m*p).find(s=>s>=raw*(1-1e-9))!,out:number[]=[];
 for(let i=Math.ceil(a.min/step-1e-9);i*step<=a.max+step*1e-9;i++)out.push(Number((i*step).toPrecision(12)));return out;
}
/** Decades on an axis read 10⁻⁴, not 1×10⁻⁴. */
export const tickText=(x:number)=>fmt(x).replace(/^(−?)1×/,'$1');
/** Rendered width, so SVG text keeps its size on a phone instead of shrinking with the drawing. */
export function useWidth(fallback=640,max=760){
 const ref=useRef<HTMLDivElement>(null),[width,setWidth]=useState(fallback);
 // Measured before the first paint, so a phone never shows the picture at the fallback width.
 useLayoutEffect(()=>{const el=ref.current;if(!el||typeof ResizeObserver==='undefined')return;const measure=()=>{const w=el.clientWidth;if(w>0)setWidth(Math.max(260,Math.min(max,Math.floor(w))));};measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect();},[max]);
 return {ref,width};
}
/** A slider that reads values off a drawing: the keyboard, touch and screen-reader counterpart of hovering. */
export function Probe({label,max,value,onChange,text}:{label:string;max:number;value:number;onChange:(v:number)=>void;text:string}){
 return <label className="ip-probe"><span>{label}</span><input type="range" min={0} max={max} step={1} value={value} onChange={e=>onChange(Number(e.target.value))} aria-valuetext={text}/></label>;
}
/** Runs when the page switches theme, for drawings that copy token colours into a canvas. */
export function useThemeVersion(){
 const [v,set]=useState(0);useEffect(()=>{const o=new MutationObserver(()=>set(x=>x+1));o.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>o.disconnect();},[]);return v;
}

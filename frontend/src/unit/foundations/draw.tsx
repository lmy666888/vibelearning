import type {ReactNode} from 'react';
import {useSay} from '../../pages/ui';
import {ExploreStage} from '../ui';

export type Tone='idle'|'dim'|'look'|'pick'|'done';
/** A picture made of page elements, so it wraps by itself. The words below it say the same. */
export function Figure({label,summary,legend=[],children}:{label:string;summary:string;legend?:{id:string;text:string;tone:Tone}[];children:ReactNode}){
 return <figure className="u-stage f-figure"><div aria-hidden="true">{children}</div>{legend.length>0&&<ul className="u-legend">{legend.map(l=><li key={l.id}><i className="f-tone" data-tone={l.tone}/>{l.text}</li>)}</ul>}<figcaption><b>{label}</b> {summary}</figcaption></figure>;
}
export interface Cell {text:string;tone:Tone;/** Small text below: the place. */place?:string;/** 0 to 1. */bar?:number;mark?:string}
export function Cells({cells,small=false}:{cells:Cell[];small?:boolean}){
 return <ul className="f-cells" data-small={small||undefined}>{cells.map((c,i)=><li key={i} data-tone={c.tone}>{c.bar!==undefined&&<span className="f-bar"><i style={{height:`${Math.round(8+c.bar*92)}%`}}/></span>}<b className="f-tone" data-tone={c.tone}>{c.text}</b>{c.place!==undefined&&<small>{c.place}</small>}{cells.some(x=>x.mark)&&<em>{c.mark}</em>}</li>)}</ul>;
}
export interface Leaf {id:string;text:string;left:string|null;right:string|null;tone:Tone;/** Shown next to it, for example when it was visited. */note?:string}
/** Every number stands left of what is larger in order, so any tree fits and nothing overlaps. */
export function Tree({nodes,root,label,summary,legend=[]}:{nodes:Leaf[];root:string|null;label:string;summary:string;legend?:{id:string;text:string;tone:Tone}[]}){
 const {say}=useSay(),by=new Map(nodes.map(n=>[n.id,n])),at=new Map<string,{k:number;d:number}>();let k=0,deep=0;
 const place=(id:string|null,d:number)=>{const n=id===null?undefined:by.get(id);if(!n)return;place(n.left,d+1);at.set(n.id,{k:k++,d});deep=Math.max(deep,d);place(n.right,d+1);};place(root,0);
 const height=Math.max(120,Math.min(430,(deep+1)*(deep>5?38:62)+36)),COLOR={idle:'var(--surface-2)',dim:'var(--surface)',look:'var(--accent-soft)',pick:'var(--accent-strong)',done:'var(--success-soft)'};
 return <ExploreStage label={label} summary={summary} minHeight={height} maxHeight={height} legend={legend.map(l=>({id:l.id,text:l.text,color:COLOR[l.tone]}))}>{({width})=>{
  const n=Math.max(1,at.size),gap=Math.min(64,(width-28)/n),r=Math.max(13,Math.min(20,gap*.85)),x0=(width-gap*(n-1))/2,rows=(height-2*r-26)/Math.max(1,deep),X=(p:{k:number})=>x0+p.k*gap,Y=(p:{d:number})=>r+6+p.d*rows;
  return <svg width={width} height={height} aria-hidden="true" textAnchor="middle" fontSize={r<16?12:15} fontWeight="650">{!at.size&&<text x={width/2} y={height/2} fontWeight="400" fill="var(--text-muted)">{say('No nodes yet','还没有节点')}</text>}
   {nodes.flatMap(p=>[p.left,p.right].map(c=>{const a=at.get(p.id),b=c===null?undefined:at.get(c);if(!a||!b)return null;const dx=X(b)-X(a),dy=Y(b)-Y(a),d=Math.hypot(dx,dy);return <line key={c} x1={X(a)+dx*r/d} y1={Y(a)+dy*r/d} x2={X(b)-dx*r/d} y2={Y(b)-dy*r/d} stroke="var(--border-strong)" strokeWidth="1.5"/>;}))}
   {nodes.map(m=>{const p=at.get(m.id);if(!p)return null;const on=m.tone==='look'||m.tone==='pick';return <g key={m.id}><circle cx={X(p)} cy={Y(p)} r={r} fill={COLOR[m.tone]} stroke={on?'var(--accent)':m.tone==='done'?'var(--success)':'var(--border-strong)'} strokeWidth={on?3:1.5}/><text x={X(p)} y={Y(p)} dominantBaseline="central" fill={m.tone==='pick'?'var(--on-accent)':m.tone==='dim'?'var(--text-muted)':'var(--text)'}>{m.text}</text>{m.note&&<text x={X(p)} y={Y(p)+r+11} dominantBaseline="central" fontSize={12} fontWeight="400" fill="var(--text-muted)">{m.note}</text>}</g>;})}</svg>;}}</ExploreStage>;
}
/** Two or three amounts next to each other, each with its number. */
export function Amounts({label,items}:{label:string;items:{id:string;name:string;value:number;main?:boolean}[]}){
 const top=Math.max(1,...items.map(i=>i.value));return <figure className="u-stage f-figure"><div className="f-amounts">{items.map(i=><div key={i.id} data-main={i.main||undefined}><span>{i.name}</span><b>{i.value}</b><i aria-hidden="true"><u style={{width:`${Math.max(1,i.value/top*100)}%`}}/></i></div>)}</div><figcaption>{label}</figcaption></figure>;
}

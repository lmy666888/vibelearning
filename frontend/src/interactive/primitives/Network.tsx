import {arr,bool,checkShape,num,obj,oneOf,str} from './schema';
import {Figure,Invalid,sayer,useValid,useWidth,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Nodes at given places joined by links. Positions run from 0 to 100 on both axes. A node's group is written in its badge as well as coloured. */
export const NODE_TONES=['plain','a','b','c','d','off'] as const;
export interface NetworkSpec {nodes:{id:string;label:string;x:number;y:number;tone:typeof NODE_TONES[number];badge?:string;/** Drawn with a heavy outline. */hot?:boolean}[];edges:{from:string;to:string;label?:string;state:'normal'|'hot'|'cut';directed?:boolean}[]}
const schema=obj({nodes:arr(obj({id:str(40),label:str(14),x:num(0,100),y:num(0,100),tone:oneOf(...NODE_TONES),badge:str(28),hot:bool},['id','label','x','y','tone']),24,1),edges:arr(obj({from:str(40),to:str(40),label:str(16),state:oneOf('normal','hot','cut'),directed:bool},['from','to','state']),120)});
export const checkNetwork=(s:NetworkSpec)=>checkShape('network',schema,s,v=>{const ids=new Set(v.nodes.map(n=>n.id));return [...(ids.size===v.nodes.length?[]:['$.nodes: duplicate id']),...v.edges.flatMap((e,i)=>ids.has(e.from)&&ids.has(e.to)&&e.from!==e.to?[]:[`$.edges[${i}]: unknown or same node`])];});
export function summarizeNetwork(s:NetworkSpec,lang:Lang){const say=sayer(lang),name=(id:string)=>s.nodes.find(n=>n.id===id)!.label,hot=s.edges.filter(e=>e.state==='hot'),badges=s.nodes.filter(n=>n.badge);
 return say(`${s.nodes.length} nodes, ${s.edges.length} links.`,`${s.nodes.length} 个节点，${s.edges.length} 条连线。`)+(badges.length?say(' ','')+badges.map(n=>`${n.label}${say(': ','：')}${n.badge}`).join(say('; ','；'))+say('.','。'):'')+(hot.length?say(' Highlighted: ','突出显示：')+hot.map(e=>`${name(e.from)}${e.directed?'→':'–'}${name(e.to)}`).join(say(', ','、'))+say('.','。'):'');}
/** Evenly spaced on a circle, first one at the top. */
export const ring=<T extends string>(ids:readonly T[],r=40):Record<T,{x:number;y:number}>=>Object.fromEntries(ids.map((id,i)=>[id,{x:50+r*Math.sin(2*Math.PI*i/ids.length),y:50-r*Math.cos(2*Math.PI*i/ids.length)}])) as Record<T,{x:number;y:number}>;
const R=21;
export function Network({spec:raw,lang,label,ratio=.62}:PrimitiveProps<NetworkSpec>&{ratio?:number}){
 const {spec,error}=useValid(checkNetwork,raw),{ref,width}=useWidth(560,680),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 const H=Math.max(230,width*ratio),pos=new Map(spec.nodes.map(n=>[n.id,{x:44+n.x/100*(width-88),y:30+n.y/100*(H-76)}])),text=summarizeNetwork(spec,lang),name=(id:string)=>spec.nodes.find(n=>n.id===id)!.label;
 return <Figure label={label} summary={text} className="ip-net"><div ref={ref}><svg width={width} height={H} role="img" aria-label={text}>
  <defs><marker id="ip-net-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z"/></marker></defs>
  {spec.edges.map((e,i)=>{const a=pos.get(e.from)!,b=pos.get(e.to)!,l=Math.hypot(b.x-a.x,b.y-a.y)||1,ux=(b.x-a.x)/l,uy=(b.y-a.y)/l,off=spec.edges.some(o=>o.from===e.to&&o.to===e.from)?7:0,sx=-uy*off,sy=ux*off,mx=a.x+(b.x-a.x)*.42+sx,my=a.y+(b.y-a.y)*.42+sy;
   return <g key={i} className="ip-net-edge" data-state={e.state}><line x1={a.x+ux*R+sx} y1={a.y+uy*R+sy} x2={b.x-ux*(R+2)+sx} y2={b.y-uy*(R+2)+sy} markerEnd={e.directed?'url(#ip-net-arrow)':undefined}/>{e.label&&<text x={mx} y={my+4} textAnchor="middle">{e.label}</text>}</g>;})}
  {spec.nodes.map(n=>{const p=pos.get(n.id)!;return <g key={n.id} className="ip-net-node" data-tone={n.tone} data-hot={n.hot}><circle cx={p.x} cy={p.y} r={R}/><text x={p.x} y={p.y+5} textAnchor="middle">{n.label}</text>{n.badge&&<text className="ip-net-badge" x={p.x} y={p.y+R+15} textAnchor="middle">{n.badge}</text>}</g>;})}
 </svg></div><details className="ip-data"><summary>{say('Link list','连线列表')}</summary><ul>{spec.edges.map((e,i)=><li key={i}>{`${name(e.from)} ${e.directed?'→':'–'} ${name(e.to)}${e.label?` (${e.label})`:''}`}</li>)}</ul></details></Figure>;
}

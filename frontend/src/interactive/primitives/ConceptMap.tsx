import {useEffect,useMemo,useRef} from 'react';
import {arr,checkShape,obj,oneOf,str} from './schema';
import {Figure,Invalid,sayer,useValid,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

export interface ConceptMapSpec {nodes:{id:string;label:string;/** Small line above the label, such as the subject. */group?:string;status:'available'|'planned'}[];edges:{from:string;to:string;kind:'prerequisite'|'related'}[];selected:string|null}
const schema=obj({nodes:arr(obj({id:str(80),label:str(80),group:str(60),status:oneOf('available','planned')},['id','label','status']),400,1),edges:arr(obj({from:str(80),to:str(80),kind:oneOf('prerequisite','related')}),1200),selected:{type:['string','null']}});
/** Longest prerequisite chain ending at each node, or null when the prerequisites form a cycle. */
export function depths(s:ConceptMapSpec):Map<string,number>|null{
 const into=new Map(s.nodes.map(n=>[n.id,0])),pre=s.edges.filter(e=>e.kind==='prerequisite'),out=new Map<string,string[]>();for(const e of pre){into.set(e.to,into.get(e.to)!+1);out.set(e.from,[...(out.get(e.from)??[]),e.to]);}
 const d=new Map<string,number>(),q=s.nodes.filter(n=>!into.get(n.id)).map(n=>n.id);q.forEach(id=>d.set(id,0));
 for(let i=0;i<q.length;i++)for(const to of out.get(q[i])??[]){d.set(to,Math.max(d.get(to)??0,d.get(q[i])!+1));into.set(to,into.get(to)!-1);if(!into.get(to))q.push(to);}
 return q.length===s.nodes.length?d:null;
}
export const checkConceptMap=(s:ConceptMapSpec)=>checkShape('concept-map',schema,s,v=>{const ids=new Set(v.nodes.map(n=>n.id)),bad=v.edges.flatMap((e,i)=>ids.has(e.from)&&ids.has(e.to)?[]:[`$.edges[${i}]: unknown node`]);
 return [...(ids.size===v.nodes.length?[]:['$.nodes: duplicate id']),...bad,...(v.selected===null||ids.has(v.selected)?[]:['$.selected: unknown node']),...(!bad.length&&!depths(v)?['$.edges: prerequisites form a cycle']:[])];});
function chain(s:ConceptMapSpec,from:string,up:boolean){const seen=new Set<string>(),q=[from];while(q.length){const id=q.pop()!;for(const e of s.edges)if(e.kind==='prerequisite'&&(up?e.to:e.from)===id){const n=up?e.from:e.to;if(!seen.has(n)){seen.add(n);q.push(n);}}}return seen;}
export function summarizeMap(s:ConceptMapSpec,lang:Lang){
 const say=sayer(lang),pre=s.edges.filter(e=>e.kind==='prerequisite').length,names=(ids:Set<string>)=>s.nodes.filter(n=>ids.has(n.id)).map(n=>n.label).join(say(', ','、'))||say('none','无');
 const base=say(`${s.nodes.length} topics and ${pre} “learn first” links, read from left to right.`,`${s.nodes.length} 个主题，${pre} 条“先学”关系，从左到右阅读。`);if(!s.selected)return base;
 return base+say(` ${s.nodes.find(n=>n.id===s.selected)!.label}: learn first ${names(chain(s,s.selected,true))}; leads to ${names(chain(s,s.selected,false))}.`,`${s.nodes.find(n=>n.id===s.selected)!.label}：先学 ${names(chain(s,s.selected,true))}；后续 ${names(chain(s,s.selected,false))}。`);
}
const W=176,H=76,GX=60,GY=14;
/** Columns by depth; a few barycentre sweeps put linked topics near each other. Pure and deterministic. */
export function layoutMap(s:ConceptMapSpec){
 const d=depths(s)!,cols:string[][]=[];for(const n of s.nodes)(cols[d.get(n.id)!]??=[]).push(n.id);
 const near=new Map<string,string[]>(s.nodes.map(n=>[n.id,[]]));for(const e of s.edges){near.get(e.from)!.push(e.to);near.get(e.to)!.push(e.from);}
 const at=new Map<string,number>(),tall=Math.max(...cols.map(c=>c.length)),place=(c:string[])=>c.forEach((id,i)=>at.set(id,i+(tall-c.length)/2));cols.forEach(place);
 for(let k=0;k<8;k++)for(const c of k%2?[...cols].reverse():cols){const key=new Map(c.map(id=>{const n=near.get(id)!;return [id,n.length?n.reduce((a,b)=>a+at.get(b)!,0)/n.length:at.get(id)!];}));c.sort((a,b)=>key.get(a)!-key.get(b)!);place(c);}
 const pos=new Map<string,{x:number;y:number}>();cols.forEach((c,x)=>c.forEach(id=>pos.set(id,{x:x*(W+GX)+4,y:at.get(id)!*(H+GY)+4})));
 return {pos,cols,width:cols.length*(W+GX)-GX+8,height:tall*(H+GY)-GY+8};
}
export function ConceptMap({spec:raw,lang,label,onSelect}:PrimitiveProps<ConceptMapSpec>&{onSelect?:(id:string|null)=>void}){
 const {spec,error}=useValid(checkConceptMap,raw),box=useRef<HTMLDivElement>(null),shape=spec?.nodes,edges=spec?.edges,say=sayer(lang);
 const layout=useMemo(()=>shape&&edges?layoutMap({nodes:shape,edges,selected:null}):null,[shape,edges]);
 const target=spec?.selected?layout?.pos.get(spec.selected):undefined;
 // Bring the selected topic into view inside the map only; the page itself never moves.
 useEffect(()=>{const el=box.current;if(!el||!target)return;if(target.x<el.scrollLeft||target.x+W>el.scrollLeft+el.clientWidth)el.scrollLeft=target.x-(el.clientWidth-W)/2;if(target.y<el.scrollTop||target.y+H>el.scrollTop+el.clientHeight)el.scrollTop=target.y-(el.clientHeight-H)/2;},[target]);
 if(!spec||!layout)return <Invalid error={error}/>;
 const {pos,cols,width,height}=layout,sel=spec.selected,up=sel?chain(spec,sel,true):null,down=sel?chain(spec,sel,false):null;
 const role=(id:string)=>!sel?undefined:id===sel?'selected':up!.has(id)?'before':down!.has(id)?'after':'other',hot=(e:{from:string;to:string})=>!!sel&&((up!.has(e.from)&&(up!.has(e.to)||e.to===sel))||(down!.has(e.to)&&(down!.has(e.from)||e.from===sel)));
 const node=new Map(spec.nodes.map(n=>[n.id,n]));
 return <Figure label={label} summary={summarizeMap(spec,lang)} className="ip-map"><div className="ip-scroll" ref={box} tabIndex={0} role="region" aria-label={label}><div className="ip-map-canvas" style={{width,height}}>
  <svg width={width} height={height} aria-hidden="true"><defs><marker id="ip-map-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z"/></marker></defs>
   {[...spec.edges].sort((a,b)=>+hot(a)-+hot(b)).map(e=>{const a=pos.get(e.from)!,b=pos.get(e.to)!,back=b.x<=a.x,x1=a.x+W,y1=a.y+H/2,x2=back?b.x+W:b.x-2,y2=b.y+H/2,c=back?50:Math.max(26,(x2-x1)/2);return <path key={`${e.from} ${e.to} ${e.kind}`} className="ip-map-edge" data-kind={e.kind} data-hot={hot(e)} data-dim={!!sel&&!hot(e)} d={`M${x1},${y1}C${x1+c},${y1} ${back?x2+c:x2-c},${y2} ${x2},${y2}`} markerEnd="url(#ip-map-arrow)"/>;})}</svg>
  {cols.flat().map(id=>{const n=node.get(id)!,p=pos.get(id)!,r=role(id),tags=[...(r==='before'?[say('Learn first','先学')]:r==='after'?[say('Comes later','后续')]:[]),...(n.status==='planned'?[say('Coming soon','即将推出')]:[])],inside=<>{n.group&&<small>{n.group}</small>}<span>{n.label}</span>{tags.length>0&&<em>{tags.join(' · ')}</em>}</>,props={className:'ip-map-node','data-status':n.status,'data-role':r,'data-node':id,style:{left:p.x,top:p.y,width:W,height:H}};
   return onSelect?<button key={id} {...props} aria-pressed={id===sel} onClick={()=>onSelect(id===sel?null:id)}>{inside}</button>:<div key={id} {...props}>{inside}</div>;})}
 </div></div></Figure>;
}

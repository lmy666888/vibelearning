import {useEffect,useLayoutEffect,useMemo,useRef,useState,type KeyboardEvent,type ReactNode} from 'react';
import {checkSpec,SpecError,type OBJECT_STATES,type EDGE_STATES} from './schema';
import './primitives.css';

/** Pure, data-driven visual primitives. Each validates its spec and renders nothing it was not given. */
export interface ValueRef {text:string;ref:number|null}
export type ObjectState=typeof OBJECT_STATES[number];
export interface EvalTraceSpec {source:string;current:number;steps:{span:[number,number];label:string;kind:string}[]}
export interface CallStackHeapSpec {frames:{id:number;name:string;vars:{name:string;value:ValueRef}[]}[];objects:{id:number;label:string;kind:'object'|'closure'|'thunk';state:ObjectState;fields:{name:string;value:ValueRef}[]}[];highlight:number|null}
export interface GraphSpec {direction:'down'|'right';nodes:{id:string;label:string;state:ObjectState|'class'|'checked';badge?:string}[];edges:{from:string;to:string;label?:string;state:typeof EDGE_STATES[number]}[]}
export interface TimelineSpec {range:[number,number];lanes:{id:string;label:string}[];events:{id:string;year:number;lane:string;label:string}[];links:{from:string;to:string;label?:string}[];selected:string|null;highlight?:string[]}

function Invalid({error}:{error:unknown}){return <div className="ip-invalid" role="alert">{error instanceof SpecError?`Invalid ${error.primitive} spec: ${error.errors.slice(0,3).join('; ')}`:'Invalid visual spec'}</div>;}
function useChecked<T>(name:Parameters<typeof checkSpec>[0],spec:T){return useMemo(()=>{try{return {spec:checkSpec(name,spec),error:null};}catch(error){return {spec:null,error};}},[name,spec]);}

/** Source with the expression being evaluated highlighted, plus the recent evaluation steps. */
export function EvalTrace({spec:raw,label}:{spec:EvalTraceSpec;label:string}){
 const {spec,error}=useChecked('eval-trace',raw);if(!spec)return <Invalid error={error}/>;
 const cur=spec.steps[Math.min(spec.current,spec.steps.length-1)],[a,b]=cur.span,recent=spec.steps.slice(Math.max(0,spec.current-5),spec.current+1);
 return <figure className="ip-eval" aria-label={label}>
  <pre className="ip-source"><code>{spec.source.slice(0,a)}<mark data-kind={cur.kind}>{spec.source.slice(a,b)}</mark>{spec.source.slice(b)}</code></pre>
  <ol className="ip-steps" start={Math.max(0,spec.current-5)+1} aria-live="polite">{recent.map((s,i)=><li key={i} data-kind={s.kind} aria-current={s===cur?'step':undefined}><span className="ip-kind">{s.kind}</span>{s.label}</li>)}</ol>
  <figcaption>{`Step ${spec.current+1} of ${spec.steps.length}: ${cur.label}`}</figcaption>
 </figure>;
}

/** Stack frames (newest on top) beside heap objects, with pointer arrows from references to objects. */
export function CallStackHeap({spec:raw,label}:{spec:CallStackHeapSpec;label:string}){
 const {spec,error}=useChecked('call-stack-heap',raw),box=useRef<HTMLDivElement>(null),[arrows,setArrows]=useState<{d:string;key:string;hot:boolean}[]>([]);
 useLayoutEffect(()=>{
  const el=box.current;if(!el||!spec)return;
  const measure=()=>{const base=el.getBoundingClientRect(),out:{d:string;key:string;hot:boolean}[]=[];
   el.querySelectorAll<HTMLElement>('[data-ref]').forEach((from,i)=>{const id=from.dataset.ref!,to=el.querySelector<HTMLElement>(`[data-object="${id}"]`);if(!to)return;
    const f=from.getBoundingClientRect(),t=to.getBoundingClientRect(),x1=f.right-base.left,y1=f.top+f.height/2-base.top,x2=t.left-base.left,y2=t.top+14-base.top;
    const back=x2<x1,c=back?Math.max(40,Math.abs(y2-y1)/2):Math.max(30,(x2-x1)/2);
    out.push({key:`${i}-${id}`,hot:Number(id)===spec.highlight,d:back?`M${x1},${y1} C${x1+c},${y1} ${t.right-base.left+c},${y2} ${t.right-base.left},${y2}`:`M${x1},${y1} C${x1+c},${y1} ${x2-c},${y2} ${x2},${y2}`});});
   setArrows(out);};
  measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect();
 },[spec]);
 if(!spec)return <Invalid error={error}/>;
 const cell=(v:ValueRef)=>v.ref===null?<code>{v.text}</code>:<code className="ip-ref" data-ref={v.ref}>{v.text}</code>;
 return <figure className="ip-stackheap" aria-label={label} ref={box}>
  <section aria-label="Stack"><h4>Stack</h4>{[...spec.frames].reverse().map((f,i)=><div key={f.id} className="ip-frame" data-top={i===0}><div className="ip-frame-name">{f.name}{i===0&&<small> ← top</small>}</div>
   {f.vars.length?<dl>{f.vars.map((v,j)=><div key={j}><dt>{v.name}</dt><dd>{cell(v.value)}</dd></div>)}</dl>:<p className="ip-empty">no locals</p>}</div>)}</section>
  <section aria-label="Heap"><h4>Heap</h4><div className="ip-heap">{spec.objects.length?spec.objects.map(o=><div key={o.id} className="ip-object" data-object={o.id} data-kind={o.kind} data-state={o.state} data-hot={o.id===spec.highlight}>
   <div className="ip-object-head"><b>#{o.id}</b> {o.label}<span className="ip-state">{o.state}</span></div>
   {o.fields.length>0&&<dl>{o.fields.map((f,j)=><div key={j}><dt>{f.name}</dt><dd>{cell(f.value)}</dd></div>)}</dl>}</div>):<p className="ip-empty">empty</p>}</div></section>
  <svg className="ip-arrows" aria-hidden="true"><defs><marker id="ip-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z"/></marker></defs>
   {arrows.map(a=><path key={a.key} d={a.d} data-hot={a.hot} markerEnd="url(#ip-arrow)"/>)}</svg>
 </figure>;
}

const NODE_W=132,NODE_H=40;
/** Layered node-link diagram for heaps and class hierarchies. Layout is a pure function of the spec. */
/** Layered layout. Uses every edge, cut ones included, so positions stay put while the learner cuts references. */
export function layoutGraph(spec:GraphSpec){
 const incoming=new Map(spec.nodes.map(n=>[n.id,0]));for(const e of spec.edges)incoming.set(e.to,(incoming.get(e.to)??0)+1);
 const depth=new Map<string,number>();
 const bfs=(seeds:string[],d:number)=>{const queue=[...seeds];seeds.forEach(id=>depth.set(id,d));while(queue.length){const id=queue.shift()!;for(const e of spec.edges)if(e.from===id&&!depth.has(e.to)){depth.set(e.to,depth.get(id)!+1);queue.push(e.to);}}};
 bfs(spec.nodes.filter(n=>!incoming.get(n.id)).map(n=>n.id),0);
 for(const n of spec.nodes)if(!depth.has(n.id))bfs([n.id],1); // a cycle nobody points into
 const layers=new Map<number,string[]>();for(const n of spec.nodes){const d=depth.get(n.id)!;layers.set(d,[...(layers.get(d)??[]),n.id]);}
 const pos=new Map<string,{x:number;y:number}>(),gapMain=spec.direction==='right'?200:90,gapCross=spec.direction==='right'?92:170;
 for(const [d,ids] of layers)ids.forEach((id,i)=>pos.set(id,spec.direction==='right'?{x:10+d*gapMain,y:10+i*gapCross}:{x:10+i*gapCross,y:10+d*gapMain}));
 const width=Math.max(...[...pos.values()].map(p=>p.x))+NODE_W+20,height=Math.max(...[...pos.values()].map(p=>p.y))+NODE_H+20;
 return {pos,width,height};
}
export function Graph({spec:raw,label,summary}:{spec:GraphSpec;label:string;summary:string}){
 const {spec,error}=useChecked('graph',raw);
 const layout=useMemo(()=>spec?layoutGraph(spec):null,[spec]);
 if(!spec||!layout)return <Invalid error={error}/>;
 const {pos,width,height}=layout;
 return <figure className="ip-graph" aria-label={label}><div className="ip-scroll" tabIndex={0} role="region" aria-label={label}><svg width={width} height={height} role="img" aria-label={summary}>
  <defs><marker id="ip-garrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z"/></marker></defs>
  {spec.edges.map((e,i)=>{const a=pos.get(e.from),b=pos.get(e.to);if(!a||!b)return null;
   const self=e.from===e.to,ax=a.x+NODE_W/2,ay=a.y+NODE_H/2,bx=b.x+NODE_W/2,by=b.y+NODE_H/2,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
   const shrink=(t:number)=>Math.min(Math.abs((NODE_W/2+4)/(dx/len||1e-9)),Math.abs((NODE_H/2+4)/(dy/len||1e-9)))*t;
   const s=shrink(1),x1=ax+dx/len*s,y1=ay+dy/len*s,x2=bx-dx/len*s,y2=by-dy/len*s,bend=spec.edges.some(o=>o.from===e.to&&o.to===e.from)?28:0;
   const mx=(x1+x2)/2-dy/len*bend,my=(y1+y2)/2+dx/len*bend;
   return <g key={i} className="ip-edge" data-state={e.state}>{self?<path d={`M${ax+NODE_W/2},${ay} c40,-40 40,30 0,8`} markerEnd="url(#ip-garrow)"/>:<path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} markerEnd="url(#ip-garrow)"/>}
    {e.label&&<text x={mx} y={my-4} textAnchor="middle">{e.state==='cut'?`✂ ${e.label}`:e.label}</text>}</g>;})}
  {spec.nodes.map(n=>{const p=pos.get(n.id)!;return <g key={n.id} className="ip-node" data-state={n.state} transform={`translate(${p.x},${p.y})`}>
   <rect width={NODE_W} height={NODE_H} rx="8"/><text x={NODE_W/2} y={NODE_H/2+4} textAnchor="middle">{n.label}</text>
   {n.badge&&<text className="ip-badge" x={NODE_W-6} y={-4} textAnchor="end">{n.badge}</text>}</g>;})}
 </svg></div><figcaption>{summary}</figcaption></figure>;
}

/** Approximate rendered width of an 11px label (CJK glyphs are about twice as wide). */
const textWidth=(t:string)=>[...t].reduce((w,c)=>w+(c.charCodeAt(0)>0x2e80?11:6.2),0);
/** Greedy label placement per lane: above/below the line, two levels each, so labels never overlap. */
export function labelSlots(events:{id:string;lane:string;x:number;label:string}[]){
 const out=new Map<string,{below:boolean;level:number}>(),taken=new Map<string,[number,number][]>();
 for(const e of [...events].sort((a,b)=>a.x-b.x)){
  const half=textWidth(e.label)/2+6,options=[[false,0],[true,0],[false,1],[true,1]] as const;
  const free=options.find(([b,l])=>!(taken.get(`${e.lane}/${b}/${l}`)??[]).some(([a,z])=>e.x-half<z&&e.x+half>a))??options[0];
  const k=`${e.lane}/${free[0]}/${free[1]}`;taken.set(k,[...(taken.get(k)??[]),[e.x-half,e.x+half]]);out.set(e.id,{below:free[0],level:free[1]});
 }
 return out;
}
/** Horizontal multi-lane timeline; links show which development enabled which. Events are selectable. */
export function Timeline({spec:raw,label,onSelect,summary}:{spec:TimelineSpec;label:string;summary:string;onSelect?:(id:string)=>void}){
 const {spec,error}=useChecked('timeline',raw),scroller=useRef<HTMLDivElement>(null);
 const focusYear=spec?(spec.events.find(e=>e.id===spec.selected)??spec.events.find(e=>spec.highlight?.includes(e.id)))?.year:undefined;
 useEffect(()=>{const el=scroller.current;if(!el||!spec||focusYear===undefined)return;const [a,b]=spec.range,w=Math.max(760,(b-a)*8);el.scrollLeft=Math.max(0,120+(focusYear-a)/(b-a)*(w-150)-el.clientWidth/3);},[focusYear,spec]);
 if(!spec)return <Invalid error={error}/>;
 const [y0,y1]=spec.range,LEFT=120,W=Math.max(760,(y1-y0)*8),LANE=136,H=30+spec.lanes.length*LANE;
 const x=(year:number)=>LEFT+(year-y0)/(y1-y0)*(W-LEFT-30),laneY=(id:string)=>34+spec.lanes.findIndex(l=>l.id===id)*LANE+LANE/2;
 const at=new Map(spec.events.map(e=>[e.id,{x:x(e.year),y:laneY(e.lane)}])),hot=new Set(spec.highlight??[]);
 const ticks:number[]=[];for(let t=Math.ceil(y0/20)*20;t<=y1;t+=20)ticks.push(t);
 const key=(e:KeyboardEvent,id:string)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect?.(id);}};
 const slot=labelSlots(spec.events.map(e=>({id:e.id,lane:e.lane,x:at.get(e.id)!.x,label:e.label})));
 const node:ReactNode[]=spec.events.map(ev=>{const p=at.get(ev.id)!,sel=spec.selected===ev.id,{below,level}=slot.get(ev.id)!,off=16+level*26;
  return <g key={ev.id} className="ip-tl-event" data-selected={sel} data-hot={hot.has(ev.id)} role={onSelect?'button':undefined} tabIndex={onSelect?0:undefined} aria-pressed={onSelect?sel:undefined}
   aria-label={`${ev.year}: ${ev.label}`} onClick={()=>onSelect?.(ev.id)} onKeyDown={e=>key(e,ev.id)} data-event={ev.id}>
   <circle cx={p.x} cy={p.y} r={sel?9:7}/>{sel&&<circle cx={p.x} cy={p.y} r={13} className="ip-tl-ring"/>}
   <text x={p.x} y={below?p.y+off+8:p.y-off} textAnchor="middle">{ev.label}</text><text x={p.x} y={below?p.y+off+20:p.y-off-12} textAnchor="middle" className="ip-tl-year">{ev.year}</text></g>;});
 return <figure className="ip-timeline" aria-label={label}><div className="ip-scroll" tabIndex={0} role="region" aria-label={label} ref={scroller}><svg width={W} height={H} role="group" aria-label={summary}>
  <defs><marker id="ip-tarrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z"/></marker></defs>
  {spec.lanes.map(l=><g key={l.id}><line x1={LEFT-8} x2={W-10} y1={laneY(l.id)} y2={laneY(l.id)} className="ip-tl-lane"/><text x={8} y={laneY(l.id)+4} className="ip-tl-lanelabel">{l.label}</text></g>)}
  {ticks.map(t=><g key={t}><line x1={x(t)} x2={x(t)} y1={22} y2={H-4} className="ip-tl-tick"/><text x={x(t)} y={16} textAnchor="middle" className="ip-tl-year">{t}</text></g>)}
  {spec.links.map((l,i)=>{const a=at.get(l.from),b=at.get(l.to);if(!a||!b)return null;const on=hot.has(l.from)&&hot.has(l.to);
   return <path key={i} className="ip-tl-link" data-hot={on} d={`M${a.x},${a.y} C${a.x+40},${a.y} ${b.x-40},${b.y} ${b.x-8},${b.y}`} markerEnd="url(#ip-tarrow)"/>;})}
  {node}
 </svg></div><figcaption>{summary}</figcaption></figure>;
}

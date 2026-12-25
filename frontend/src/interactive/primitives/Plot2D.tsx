import {useMemo,useState,type PointerEvent} from 'react';
import {arr,checkShape,num,obj,oneOf,str} from './schema';
import {axisProblems,axisSchema,axisTitle,Figure,fmt,Invalid,position,Probe,sayer,ticks,tickText,useValid,useWidth,valueAt,withUnit,type Axis,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Up to four series: more than that is not readable. `y: null` breaks a line, so many trajectories can share one series. */
export interface PlotSeries {id:string;label:string;kind:'line'|'points'|'bars';points:[number,number|null][]}
export interface Plot2DSpec {x:Axis;y:Axis;series:PlotSeries[];/** Same scale on both axes, for geometry. */equal?:boolean;arrows?:{x:number;y:number;dx:number;dy:number}[];markers?:{x:number;y:number;label:string}[]}
const schema=obj({x:axisSchema,y:axisSchema,
 series:arr(obj({id:str(40),label:str(80),kind:oneOf('line','points','bars'),points:arr(arr({type:['number','null']},2,2),20_000,1)}),4),
 equal:{type:'boolean'},arrows:arr(obj({x:num(),y:num(),dx:num(),dy:num()}),900),markers:arr(obj({x:num(),y:num(),label:str(60)}),12)},['x','y','series']);
export const checkPlot2D=(s:Plot2DSpec)=>checkShape('plot-2d',schema,s,v=>[...axisProblems('$.x',v.x),...axisProblems('$.y',v.y),
 ...(new Set(v.series.map(x=>x.id)).size===v.series.length?[]:['$.series: duplicate id']),...(v.series.some(x=>x.points.some(p=>p[0]===null))?['$.series: x cannot be null']:[]),
 ...(v.series.length||v.arrows?.length||v.markers?.length?[]:['$: nothing to draw'])]);

export function summarizePlot(s:Plot2DSpec,lang:Lang):string{
 const say=sayer(lang),parts=[say(`${axisTitle(s.y)} against ${axisTitle(s.x)}.`,`横轴为${axisTitle(s.x)}，纵轴为${axisTitle(s.y)}。`)];
 for(const x of s.series){const p=x.points.filter((q):q is [number,number]=>q[1]!==null);if(!p.length)continue;
  const first=p[0],last=p.at(-1)!,hi=p.reduce((a,b)=>b[1]>a[1]?b:a),lo=p.reduce((a,b)=>b[1]<a[1]?b:a),edge=s.x.scale==='log'?0:1e-9*p.reduce((m,q)=>Math.max(m,Math.abs(q[0])),0),X=(v:number)=>withUnit(Math.abs(v)<edge?0:v,s.x.unit,3),
   // On a linear axis a value far below the drawing's own resolution reads as zero, not as 2×10⁻²¹⁸.
   floor=s.y.scale==='log'?0:1e-5*Math.max(Math.abs(hi[1]),Math.abs(lo[1])),Y=(v:number)=>withUnit(Math.abs(v)<floor?0:v,s.y.unit,3);
  parts.push(p.length===1?say(`${x.label}: ${Y(first[1])} at ${X(first[0])}.`,`${x.label}：在 ${X(first[0])} 处为 ${Y(first[1])}。`)
   :say(`${x.label}: from ${Y(first[1])} to ${Y(last[1])}; highest ${Y(hi[1])} at ${X(hi[0])}, lowest ${Y(lo[1])} at ${X(lo[0])}.`,`${x.label}：从 ${Y(first[1])} 到 ${Y(last[1])}；最高 ${Y(hi[1])}（在 ${X(hi[0])}），最低 ${Y(lo[1])}（在 ${X(lo[0])}）。`));}
 if(s.arrows?.length)parts.push(say(`${s.arrows.length} arrows show direction.`,`${s.arrows.length} 个箭头表示方向。`));
 if(s.markers?.length)parts.push(say('Marked: ','标记：')+s.markers.map(m=>m.label).join(say(', ','、'))+say('.','。'));
 return parts.join(lang==='zh-CN'?'':' ');
}
/** Point shape repeats the identity that colour and dash already carry. */
function Dot({slot,x,y}:{slot:number;x:number;y:number}){return slot===0?<circle cx={x} cy={y} r={4}/>:slot===1?<rect x={x-3.6} y={y-3.6} width={7.2} height={7.2}/>:slot===2?<path d={`M${x},${y-5}L${x+4.6},${y+3.6}H${x-4.6}Z`}/>:<path d={`M${x},${y-5}L${x+5},${y}L${x},${y+5}L${x-5},${y}Z`}/>;}
const r1=(v:number)=>Math.round(v*10)/10;

export function Plot2D({spec:raw,lang,label,inspect=true,summary}:PrimitiveProps<Plot2DSpec>&{inspect?:boolean;summary?:string}){
 const {spec,error}=useValid(checkPlot2D,raw),{ref,width:W}=useWidth(),[at,setAt]=useState<number|null>(null),say=sayer(lang);
 const L=62,R=14,T=14,B=46,H=spec?.equal?Math.min(560,(W-L-R)*(spec.y.max-spec.y.min)/(spec.x.max-spec.x.min)+T+B):Math.max(250,Math.min(380,W*.56));
 // An equal-scale plot that hit the height limit narrows instead of distorting.
 const PW=spec?.equal?Math.min(W-L-R,(H-T-B)*(spec.x.max-spec.x.min)/(spec.y.max-spec.y.min)):W-L-R,PH=H-T-B;
 const X=(v:number)=>L+position(spec!.x,v)*PW,Y=(v:number)=>T+(1-position(spec!.y,v))*PH;
 const paths=useMemo(()=>spec?.series.map(s=>{if(s.kind!=='line')return '';let d='',pen=false;for(const [x,y] of s.points){const a=X(x),b=y===null?NaN:Y(y);if(!Number.isFinite(a)||!Number.isFinite(b)){pen=false;continue;}d+=`${pen?'L':'M'}${r1(a)},${r1(Math.max(-1e5,Math.min(1e5,b)))}`;pen=true;}return d;}),[spec,W,H]); // eslint-disable-line react-hooks/exhaustive-deps
 if(!spec)return <Invalid error={error}/>;
 const text=summary??summarizePlot(spec,lang),STEPS=200,atX=at===null?null:valueAt(spec.x,at/STEPS);
 /** Nearest given sample: the readout never interpolates a value the engine did not produce. */
 const near=atX===null?[]:spec.series.map((s,i)=>{let best:[number,number]|null=null;for(const p of s.points)if(p[1]!==null&&(!best||Math.abs(p[0]-atX)<Math.abs(best[0]-atX)))best=p as [number,number];return {s,i,p:best};});
 const readout=atX===null?'':near.filter(n=>n.p).map(n=>`${n.s.label}: (${withUnit(n.p![0],spec.x.unit,3)}, ${withUnit(n.p![1],spec.y.unit,3)})`).join(' · ');
 const hover=(e:PointerEvent<SVGSVGElement>)=>{const b=e.currentTarget.getBoundingClientRect(),p=((e.clientX-b.left)*W/b.width-L)/PW;setAt(p>=0&&p<=1?Math.round(p*STEPS):null);};
 const probing=inspect&&spec.series.length>0,longest=Math.max(1e-300,...(spec.arrows??[]).map(a=>Math.hypot(a.dx,a.dy))),clip=`ip-clip-${W}-${Math.round(H)}`;
 // A marker's name goes right of it and above; if that place is taken, or outside the picture, the next free corner is used.
 const boxes:[number,number,number][]=[],marks=(spec.markers??[]).map(m=>{const x=X(m.x),y=Y(m.y),w=[...m.label].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e80?13:7.5),4);
  const place=(left:boolean,below:boolean,up=0)=>{const from=left?x-8-w:x+8,v=(below?y+18:y-8)-up;return {left,from,v,inside:from>=0&&from+w<=L+PW&&v>=T+14&&v<=T+PH,free:boxes.every(([a,b,u])=>from>b||from+w<a||Math.abs(u-v)>15)};};
  const all=[place(false,false),place(false,true),place(true,false),place(true,true),place(false,false,16),place(true,false,16)],best=all.find(p=>p.inside&&p.free)??all.find(p=>p.inside)??all.find(p=>p.free)??all[0];
  boxes.push([best.from,best.from+w,best.v]);return {m,x,y,left:best.left,v:best.v};});
 return <Figure label={label} summary={text} className="ip-plot"><div ref={ref}>
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={text} onPointerMove={probing?hover:undefined} onPointerLeave={probing?()=>setAt(null):undefined}>
   <defs><clipPath id={clip}><rect x={L} y={T} width={PW} height={PH}/></clipPath></defs>
   {ticks(spec.y).map(t=><g key={t}><line className="ip-gridline" x1={L} x2={L+PW} y1={Y(t)} y2={Y(t)}/><text className="ip-tick" x={L-7} y={Y(t)+4} textAnchor="end">{tickText(t)}</text></g>)}
   {ticks(spec.x,W<420?4:6).map(t=><g key={t}><line className="ip-gridline" y1={T} y2={T+PH} x1={X(t)} x2={X(t)}/><text className="ip-tick" x={X(t)} y={T+PH+17} textAnchor="middle">{tickText(t)}</text></g>)}
   <path className="ip-axis" d={`M${L},${T}V${T+PH}H${L+PW}`}/>
   <text className="ip-axis-title" x={L+PW/2} y={H-6} textAnchor="middle">{axisTitle(spec.x)}</text><text className="ip-axis-title" transform={`translate(12 ${T+PH/2}) rotate(-90)`} textAnchor="middle">{axisTitle(spec.y)}</text>
   <g clipPath={`url(#${clip})`}>
    {spec.arrows?.map((a,i)=>{const ux=a.dx/(spec.x.max-spec.x.min)*PW,uy=-a.dy/(spec.y.max-spec.y.min)*PH,l=Math.hypot(ux,uy);if(!l)return null;const n=7+9*Math.hypot(a.dx,a.dy)/longest,cx=X(a.x),cy=Y(a.y),dx=ux/l*n,dy=uy/l*n;
     return <path key={i} className="ip-vector" d={`M${r1(cx-dx/2)},${r1(cy-dy/2)}l${r1(dx)},${r1(dy)}m${r1(-dx*.4-dy*.25)},${r1(-dy*.4+dx*.25)}L${r1(cx+dx/2)},${r1(cy+dy/2)}l${r1(-dx*.4+dy*.25)},${r1(-dy*.4-dx*.25)}`}/>;})}
    {spec.series.map((s,i)=>s.kind==='line'?<path key={s.id} className="ip-line" data-slot={i} d={paths![i]}/>
     :s.kind==='points'?<g key={s.id} className="ip-dots" data-slot={i}>{s.points.map((p,j)=>p[1]===null?null:<Dot key={j} slot={i} x={X(p[0])} y={Y(p[1])}/>)}</g>
     :<g key={s.id} className="ip-bars" data-slot={i}>{s.points.map((p,j)=>{if(p[1]===null)return null;const w=Math.max(1,(s.points.length>1?Math.abs(X(s.points[1][0])-X(s.points[0][0])):40)-2),base=Y(Math.max(spec.y.min,Math.min(spec.y.max,spec.y.scale==='log'?spec.y.min:0))),y=Y(p[1]);return <rect key={j} x={X(p[0])-w/2} width={w} y={Math.min(y,base)} height={Math.abs(base-y)} rx={Math.min(3,w/4)}/>;})}</g>)}
    {atX!==null&&<line className="ip-cursor" x1={X(atX)} x2={X(atX)} y1={T} y2={T+PH}/>}
    {near.map(n=>n.p&&<g key={n.s.id} className="ip-dots ip-near" data-slot={n.i}><Dot slot={n.i} x={X(n.p[0])} y={Y(n.p[1])}/></g>)}
   </g>
   {marks.map(({m,x,y,left,v},i)=>{return <g key={i} className="ip-marker"><path d={`M${x-5},${y}H${x+5}M${x},${y-5}V${y+5}`}/><text x={left?x-8:x+8} y={v} textAnchor={left?'end':'start'}>{m.label}</text></g>;})}
  </svg></div>
  {spec.series.length>1&&<ul className="ip-legend">{spec.series.map((s,i)=><li key={s.id}><svg width="30" height="12" aria-hidden="true">{s.kind==='line'?<path className="ip-line" data-slot={i} d="M1,6H29"/>:<g className={s.kind==='bars'?'ip-bars':'ip-dots'} data-slot={i}>{s.kind==='bars'?<rect x="9" y="1" width="12" height="10" rx="2"/>:<Dot slot={i} x={15} y={6}/>}</g>}</svg>{s.label}</li>)}</ul>}
  {probing&&<div className="ip-inspect"><Probe label={say(`Read values along ${spec.x.label}`,`沿${spec.x.label}读数`)} max={STEPS} value={at??0} onChange={setAt} text={readout||say('not started','尚未开始')}/><output>{readout||say('Move along the chart to read exact values.','在图上移动可读取精确数值。')}</output></div>}
  {spec.series.length>0&&<details className="ip-data"><summary>{say('Data table','数据表')}</summary><div className="ip-scroll" tabIndex={0} role="region" aria-label={say('Data table','数据表')}>{spec.series.map(s=>{const p=s.points.filter(q=>q[1]!==null),every=Math.max(1,Math.ceil(p.length/20)),rows=p.filter((_,i)=>i%every===0||i===p.length-1);
   return <table key={s.id}><caption>{s.label}{every>1&&say(` (${rows.length} of ${p.length} points)`,`（${p.length} 个点中的 ${rows.length} 个）`)}</caption><thead><tr><th scope="col">{axisTitle(spec.x)}</th><th scope="col">{axisTitle(spec.y)}</th></tr></thead><tbody>{rows.map((q,i)=><tr key={i}><td>{fmt(q[0])}</td><td>{fmt(q[1]!)}</td></tr>)}</tbody></table>;})}</div></details>}
 </Figure>;
}

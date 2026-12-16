import type {Bit} from './sim';

export interface Trace {label:string;points:[number,Bit][]}
/** Logic-analyzer view: one square-wave row per signal; X (unknown) is drawn as a hatched band. */
export function Waveform({traces,tMax,marks=[],label,summary}:{traces:Trace[];tMax:number;marks?:{t:number;label:string}[];label:string;summary:string}){
 const W=560,row=34,left=56,H=24+traces.length*row,x=(t:number)=>left+Math.min(t,tMax)/tMax*(W-left-10);
 const ticks:number[]=[];const step=tMax<=40?2:tMax<=120?10:20;for(let t=0;t<=tMax;t+=step)ticks.push(t);
 return <figure style={{margin:0}} aria-label={label}><svg className="lab-chart lab-wave" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} data-testid="logic-analyzer">
  <defs><pattern id="lab-x" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--warning)" strokeWidth="2"/></pattern></defs>
  {ticks.map(t=><g key={t}><line className="grid" x1={x(t)} x2={x(t)} y1={6} y2={H-18}/><text x={x(t)} y={H-4} textAnchor="middle">{t}</text></g>)}
  {traces.map((tr,i)=>{const top=10+i*row,hi=top+4,lo=top+row-12;
   const segs=tr.points.map((p,j)=>({t0:p[0],t1:j+1<tr.points.length?tr.points[j+1][0]:tMax,v:p[1]})).filter(s=>s.t0<=tMax);
   let d='';for(const s of segs){const yv=s.v===1?hi:lo;d+=`${d?'L':'M'}${x(s.t0)},${yv} L${x(s.t1)},${yv} `;}
   return <g key={tr.label} data-trace={tr.label}><text x={4} y={(hi+lo)/2+4}>{tr.label}</text>
    {segs.filter(s=>s.v==='x').map((s,k)=><rect key={k} x={x(s.t0)} y={hi} width={Math.max(1,x(s.t1)-x(s.t0))} height={lo-hi} fill="url(#lab-x)" opacity=".7"/>)}
    <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2"/></g>;})}
  {marks.map(m=><g key={m.label} className="mark"><line x1={x(m.t)} x2={x(m.t)} y1={4} y2={H-18}/><text x={x(m.t)+4} y={H-22}>{m.label}</text></g>)}
 </svg><figcaption className="lab-sr">{summary}</figcaption></figure>;
}

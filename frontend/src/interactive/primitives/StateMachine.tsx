import {arr,bool,checkShape,int,obj,str} from './schema';
import {Figure,Invalid,sayer,useValid,useWidth,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** `current` is a set, so the same drawing serves deterministic and nondeterministic machines. */
export interface StateMachineSpec {states:{id:string;label:string;accepting:boolean}[];start:string;transitions:{from:string;to:string;label:string}[];current:string[];/** Index of the transition just taken. */taken:number|null;tape?:{symbols:string[];head:number}}
const schema=obj({states:arr(obj({id:str(40),label:str(12),accepting:bool}),16,1),start:str(40),transitions:arr(obj({from:str(40),to:str(40),label:str(24)}),120),current:arr(str(40),16),taken:{type:['integer','null']},tape:obj({symbols:arr(str(8),200),head:int(-1,200)})},['states','start','transitions','current','taken']);
export const checkStateMachine=(s:StateMachineSpec)=>checkShape('state-machine',schema,s,v=>{const ids=new Set(v.states.map(x=>x.id));return [
 ...(ids.size===v.states.length?[]:['$.states: duplicate id']),...(ids.has(v.start)?[]:['$.start: unknown state']),...(v.current.every(c=>ids.has(c))?[]:['$.current: unknown state']),
 ...v.transitions.flatMap((t,i)=>ids.has(t.from)&&ids.has(t.to)?[]:[`$.transitions[${i}]: unknown state`]),...(v.taken===null||v.taken>=0&&v.taken<v.transitions.length?[]:['$.taken: no such transition']),...(v.tape&&v.tape.head>v.tape.symbols.length?['$.tape.head: outside the tape']:[])];});
export function summarizeMachine(s:StateMachineSpec,lang:Lang){
 const say=sayer(lang),name=(id:string)=>s.states.find(x=>x.id===id)!.label,sep=say(', ','、'),acc=s.states.filter(x=>x.accepting),t=s.taken===null?null:s.transitions[s.taken];
 return [say(`${s.states.length} state${s.states.length===1?'':'s'}, start ${name(s.start)}, accepting: ${acc.map(x=>x.label).join(sep)||'none'}.`,`${s.states.length} 个状态，起始 ${name(s.start)}，接受状态：${acc.map(x=>x.label).join(sep)||'无'}。`),
  s.current.length?say(`Now in ${s.current.map(name).join(sep)}${s.current.some(c=>acc.some(a=>a.id===c))?' (accepting)':''}.`,`当前在 ${s.current.map(name).join(sep)}${s.current.some(c=>acc.some(a=>a.id===c))?'（接受）':''}。`):say('No active state.','没有活动状态。'),
  ...(t?[say(`Last move: ${name(t.from)} to ${name(t.to)} on ${t.label}.`,`上一步：读入 ${t.label}，从 ${name(t.from)} 到 ${name(t.to)}。`)]:[]),
  ...(s.tape?[s.tape.head>=0&&s.tape.head<s.tape.symbols.length?say(`Reading “${s.tape.symbols[s.tape.head]}”, symbol ${s.tape.head+1} of ${s.tape.symbols.length}.`,`正在读第 ${s.tape.head+1} 个符号“${s.tape.symbols[s.tape.head]}”，共 ${s.tape.symbols.length} 个。`):say('Input finished.','输入已读完。')]:[])].join(lang==='zh-CN'?'':' ');
}
const RAD=24;
/** States on an ellipse: a straight chord can never run through a third state. */
export function layoutMachine(s:StateMachineSpec,room=Infinity){
 const n=s.states.length,rx=n===1?0:Math.min(Math.max(110,n*30),Math.max(84,(room-126)/2)),ry=n<3?0:Math.max(80,n*19),cx=rx+90,cy=ry+90,pos=new Map(s.states.map((x,i)=>{const a=Math.PI+2*Math.PI*i/n;return [x.id,{x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a),a}];}));
 return {pos,width:cx+rx+36,height:2*cy};
}
export function StateMachine({spec:raw,lang,label}:PrimitiveProps<StateMachineSpec>){
 const {spec,error}=useValid(checkStateMachine,raw),say=sayer(lang),{ref,width:room}=useWidth(560,760);if(!spec)return <Invalid error={error}/>;
 const {pos,width,height}=layoutMachine(spec,room),text=summarizeMachine(spec,lang),name=(id:string)=>spec.states.find(x=>x.id===id)!.label;
 // Parallel transitions share one arrow with a combined label.
 const edges=new Map<string,{from:string;to:string;labels:string[];hot:boolean}>();spec.transitions.forEach((t,i)=>{const k=JSON.stringify([t.from,t.to]),e=edges.get(k)??{from:t.from,to:t.to,labels:[],hot:false};e.labels.push(t.label);e.hot||=i===spec.taken;edges.set(k,e);});
 const start=pos.get(spec.start)!;
 return <Figure label={label} summary={text} className="ip-machine">
  {spec.tape&&<ol className="ip-tape" aria-label={say('Input','输入')}>{spec.tape.symbols.map((x,i)=><li key={i} aria-current={i===spec.tape!.head?'true':undefined} data-read={i<spec.tape!.head}>{x}</li>)}</ol>}
  <div className="ip-scroll" tabIndex={0} role="region" aria-label={label} ref={ref}><svg width={width} height={height} role="img" aria-label={text}>
   <defs><marker id="ip-sm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z"/></marker></defs>
   <path className="ip-sm-edge" d={`M${start.x-62},${start.y}H${start.x-RAD-3}`} markerEnd="url(#ip-sm-arrow)"/><text className="ip-sm-start" x={start.x-64} y={start.y-7}>{say('start','起始')}</text>
   {[...edges.values()].map(e=>{const a=pos.get(e.from)!,b=pos.get(e.to)!;let d:string,lx:number,ly:number,anchor:'start'|'middle'|'end'='middle';
    if(e.from===e.to){const up=a.y<=height/2,s=up?-1:1;d=`M${a.x-10},${a.y+s*(RAD-2)}C${a.x-32},${a.y+s*66} ${a.x+32},${a.y+s*66} ${a.x+10},${a.y+s*(RAD+1)}`;lx=a.x;ly=a.y+s*62+(up?0:8);}
    else{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),bend=edges.has(JSON.stringify([e.to,e.from]))?26:0,mx=(a.x+b.x)/2-dy/l*bend,my=(a.y+b.y)/2+dx/l*bend,edge=(p:{x:number;y:number},gap:number)=>{const k=Math.hypot(mx-p.x,my-p.y);return `${p.x+(mx-p.x)/k*gap},${p.y+(my-p.y)/k*gap}`;};
     d=`M${edge(a,RAD)}Q${mx},${my} ${edge(b,RAD+3)}`;lx=(a.x+b.x)/4+mx/2-dy/l*11;ly=(a.y+b.y)/4+my/2+dx/l*11+4;if(Math.abs(dy/l)>.35){anchor=dy>0?'end':'start';lx+=dy/l*5;}
     // Chords through the middle would put their labels on top of each other; move them towards their start.
     if(!bend&&Math.hypot(mx-(width+54)/2,my-height/2)<8){lx-=dx*.2;ly-=dy*.2;}}
    return <g key={`${e.from} ${e.to}`} className="ip-sm-edge" data-hot={e.hot}><path d={d} markerEnd="url(#ip-sm-arrow)"/><text x={lx} y={ly} textAnchor={anchor}>{e.labels.join(', ')}</text></g>;})}
   {spec.states.map(x=>{const p=pos.get(x.id)!;return <g key={x.id} className="ip-sm-state" data-current={spec.current.includes(x.id)}><circle cx={p.x} cy={p.y} r={RAD}/>{x.accepting&&<circle cx={p.x} cy={p.y} r={RAD-5} className="ip-sm-ring"/>}<text x={p.x} y={p.y+5} textAnchor="middle">{x.label}</text></g>;})}
  </svg></div>
  <details className="ip-data"><summary>{say('Transition list','转移列表')}</summary><ul>{spec.transitions.map((t,i)=><li key={i}>{`${name(t.from)} —${t.label}→ ${name(t.to)}`}</li>)}</ul></details>
 </Figure>;
}

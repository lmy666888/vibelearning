import {useEffect,useMemo,useRef,useState,type KeyboardEvent as RKeyboardEvent} from 'react';
import {useSearchParams} from 'react-router';
import {useSay} from '../../../pages/ui';
import {motionReduced} from '../../../settings/motion';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {COLS,EDGES,NODES,PART_NAMES,ROWS,RUNS,TASKS,VALUES,circuit,ends,formatSI,measuredTau,nodeXY,now,partValue,taskById,voltmeter,type CircuitAction,type CircuitState,type EdgeId,type LogPoint,type Part,type PartType,type TaskId} from './definition';

type Tool='select'|PartType|'red'|'black';
const PITCH=110,PAD=48,W=(COLS-1)*PITCH+2*PAD,H=(ROWS-1)*PITCH+2*PAD;
const xy=(n:number)=>{const p=nodeXY(n);return {x:PAD+p.x*PITCH,y:PAD+p.y*PITCH};};
const mid=(e:EdgeId)=>{const [a,b]=ends(e).map(xy);return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,vertical:a.x===b.x};};
const dotName=(n:number)=>`${'ABCDEF'[nodeXY(n).x]}${nodeXY(n).y+1}`;
const PARTS:PartType[]=['battery','resistor','capacitor','switch','wire'];
/** Current in the edge's own direction (low → high dot). */
const along=(p:Part,i:number)=>p.type==='battery'&&p.flip?-i:i;
/** Nearest item in an arrow-key direction, preferring straight lines. */
function neighbour<T>(items:readonly T[],from:T,at:(t:T)=>{x:number;y:number},key:string):T{
 const o=at(from),d=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]} as Record<string,[number,number]>)[key];let best=from,score=Infinity;
 for(const t of items){const p=at(t),f=(p.x-o.x)*d[0]+(p.y-o.y)*d[1],side=Math.abs((p.x-o.x)*d[1])+Math.abs((p.y-o.y)*d[0]);if(f<=0||side>f*1.01)continue;const c=f+side*.9;if(c<score){score=c;best=t;}}
 return best;
}

function Symbol({p}:{p:Part}){
 const h=PITCH/2,m=mid(p.edge);
 return <g transform={`translate(${m.x} ${m.y})${m.vertical?' rotate(90)':''}`} className="cir-symbol">
  {p.type==='wire'&&<line x1={-h} x2={h} y1="0" y2="0"/>}
  {p.type==='resistor'&&<><path d={`M${-h} 0H-26L-22 -9L-13 9L-4 -9L5 9L14 -9L22 9L26 0H${h}`}/></>}
  {p.type==='capacitor'&&<path d={`M${-h} 0H-6M-6 -17V17M6 -17V17M6 0H${h}`}/>}
  {p.type==='battery'&&<g transform={p.flip?'scale(-1 1)':undefined}><path d={`M${-h} 0H-6M-6 -20V20M6 0H${h}`}/><path d="M6 -10V10" strokeWidth="6"/><path d="M-20 -13h8M-16 -17v8" strokeWidth="2"/></g>}
  {p.type==='switch'&&<><path d={`M${-h} 0H-20M20 0H${h}`}/><line x1="-20" y1="0" x2={p.closed?20:14} y2={p.closed?0:-22} className="cir-lever"/><circle cx="-20" r="4"/><circle cx="20" r="4"/></>}
 </g>;
}
function Current({p,i}:{p:Part;i:number}){
 const a=along(p,i),m=Math.abs(a);if(m<1e-6)return null;
 const [lo,hi]=ends(p.edge).map(xy),[from,to]=a>0?[lo,hi]:[hi,lo],speed=Math.min(140,18+30*Math.log10(m/1e-6)),c=mid(p.edge),angle=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI;
 return <g className="cir-current" data-current={p.id} aria-hidden="true"><line className="cir-dots" x1={from.x} y1={from.y} x2={to.x} y2={to.y} style={{animationDuration:`${(22/speed).toFixed(2)}s`}}/>
  <path className="cir-arrow" d="M-6 -6L6 0L-6 6Z" transform={`translate(${c.x+(to.x-from.x)*.36} ${c.y+(to.y-from.y)*.36}) rotate(${angle})`}/></g>;
}

function Board({s,view,tool,selected,select,dispatch}:{s:CircuitState;view:{v:readonly number[];i:Record<string,number>}|null;tool:Tool;selected:EdgeId|null;select:(e:EdgeId|null)=>void;dispatch:(a:CircuitAction)=>void}){
 const {say,loc}=useSay(),probing=tool==='red'||tool==='black',svg=useRef<SVGSVGElement>(null);
 const [focusEdge,setFocusEdge]=useState<EdgeId>(s.parts[0]?.edge??EDGES[0]),[focusDot,setFocusDot]=useState(0);
 const byEdge=new Map(s.parts.map(p=>[p.edge,p]));
 const activate=(e:EdgeId)=>{const p=byEdge.get(e);
  if(tool==='select'){if(p?.type==='switch')dispatch({type:'toggle',edge:e});select(p?e:null);}
  else if(!probing){if(p)select(e);else{dispatch({type:'place',part:tool,edge:e});select(e);}}};
 const focus=(sel:string)=>(svg.current?.querySelector(sel) as SVGElement|null)?.focus();
 const edgeKey=(e:RKeyboardEvent,id:EdgeId)=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(id);}
  else if((e.key==='Delete'||e.key==='Backspace')&&byEdge.has(id)){e.preventDefault();dispatch({type:'remove',edge:id});select(null);}
  else if(e.key.startsWith('Arrow')){e.preventDefault();const n=neighbour(EDGES,id,mid,e.key);setFocusEdge(n);focus(`[data-edge="${n}"]`);}};
 const dotKey=(e:RKeyboardEvent,n:number)=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();dispatch({type:'probe',lead:tool as 'red'|'black',node:n});}
  else if(e.key.startsWith('Arrow')){e.preventDefault();const m=neighbour(DOTS,n,xy,e.key);setFocusDot(m);focus(`[data-dot="${m}"]`);}};
 const edgeLabel=(e:EdgeId)=>{const p=byEdge.get(e),[a,b]=ends(e).map(dotName),where=`${a}–${b}`;if(!p)return say(`${where}: empty`,`${where}：空`);
  const i=view?Math.abs(view.i[p.id]??0):0;return `${where}: ${loc(PART_NAMES[p.type])} ${partValue(p)}${p.type==='switch'?p.closed?say('closed','闭合'):say('open','断开'):''}, ${formatSI(i<1e-9?0:i,'A')}`;};
 return <svg ref={svg} className="lab-board cir-board" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={say('Circuit board. Arrow keys move, Enter uses the chosen tool, Delete removes.','电路板。方向键移动，回车使用当前工具，Delete 删除。')} data-testid="circuit-board" data-tool={tool}>
  {EDGES.map(e=>{const p=byEdge.get(e),[a,b]=ends(e).map(xy);return <g key={e} className="cir-edge" data-edge={e} data-part={p?.type} data-selected={selected===e||undefined} data-closed={p?.type==='switch'?String(!!p.closed):undefined}
   {...(probing?{'aria-hidden':true}:{role:'button',tabIndex:focusEdge===e?0:-1,'aria-label':edgeLabel(e),'aria-pressed':selected===e})}
   onFocus={()=>setFocusEdge(e)} onClick={()=>{if(!probing)activate(e);}} onKeyDown={k=>edgeKey(k,e)}>
   <rect className="cir-hit" x={Math.min(a.x,b.x)-(a.x===b.x?17:0)} y={Math.min(a.y,b.y)-(a.y===b.y?17:0)} width={a.x===b.x?34:b.x-a.x} height={a.y===b.y?34:b.y-a.y}/><path className="cir-reach" d={a.x===b.x?`M${a.x} ${a.y}l${PITCH/2} ${PITCH/2}L${b.x} ${b.y}l${-PITCH/2} ${-PITCH/2}Z`:`M${a.x} ${a.y}l${PITCH/2} ${-PITCH/2}L${b.x} ${b.y}l${-PITCH/2} ${PITCH/2}Z`}/>{p?<Symbol p={p}/>:<line className="cir-ghost" x1={a.x} y1={a.y} x2={b.x} y2={b.y}/>}</g>;})}
  {view&&s.parts.map(p=><Current key={p.id} p={p} i={view.i[p.id]??0}/>)}
  {s.parts.filter(p=>p.type!=='wire'&&p.type!=='switch').map(p=>{const m=mid(p.edge);return <text key={p.id} className="cir-label" x={m.vertical?m.x+26:m.x} y={m.vertical?m.y+5:m.y-26} textAnchor={m.vertical?'start':'middle'}>{partValue(p)}</text>;})}
  {DOTS.map(n=>{const q=xy(n);return <g key={n} className="cir-dot" data-dot={n} {...(probing?{role:'button',tabIndex:focusDot===n?0:-1,'aria-label':say(`Dot ${dotName(n)}`,`点 ${dotName(n)}`)}:{'aria-hidden':true})}
   onFocus={()=>setFocusDot(n)} onClick={()=>{if(probing)dispatch({type:'probe',lead:tool,node:n});}} onKeyDown={k=>{if(probing)dotKey(k,n);}}>{probing&&<><circle className="cir-reach" cx={q.x} cy={q.y} r={PITCH/2-3}/><circle className="cir-hit" cx={q.x} cy={q.y} r="22"/></>}<circle cx={q.x} cy={q.y} r="4.5"/></g>;})}
  {([['red',s.red],['black',s.black]] as const).map(([lead,n])=>n===null?null:<g key={lead} className="cir-probe" data-lead={lead} data-node={n} aria-hidden="true" transform={`translate(${xy(n).x} ${xy(n).y})`}><path d={lead==='red'?'M0 0L14 -26':'M0 0L-14 -26'}/><circle cx={lead==='red'?16:-16} cy="-32" r="10"/><text x={lead==='red'?16:-16} y="-28" textAnchor="middle">{lead==='red'?'+':'−'}</text></g>)}
 </svg>;
}
const DOTS=Array.from({length:NODES},(_,n)=>n);

function Scope({s,log,cursor}:{s:CircuitState;log:LogPoint[];cursor:number|null}){
 const {say}=useSay(),pts=s.red===null||s.black===null?[]:log.map(p=>({t:p.t,v:p.v[s.red!]-p.v[s.black!]}));
 const tMax=Math.max(1,s.t),hi=Math.max(1,...pts.map(p=>p.v)),lo=Math.min(0,...pts.map(p=>p.v)),top=Math.ceil(hi/3)*3,bottom=Math.floor(lo/3)*3;
 const w=480,h=230,l=42,b=32,x=(t:number)=>l+t/tMax*(w-l-10),y=(v:number)=>16+(top-v)/(top-bottom)*(h-b-16);
 const label=pts.length>1?say(`Oscilloscope: ${pts[0].v.toFixed(2)} V to ${pts.at(-1)!.v.toFixed(2)} V over ${s.t} s.`,`示波器：${s.t} s 内从 ${pts[0].v.toFixed(2)} V 变到 ${pts.at(-1)!.v.toFixed(2)} V。`):say('Oscilloscope: no trace yet.','示波器：还没有曲线。');
 return <figure style={{margin:0}}><svg className="lab-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} data-testid="scope">
  {Array.from({length:(top-bottom)/3+1},(_,k)=>bottom+3*k).map(v=><g key={v}><line className="grid" x1={l} x2={w-10} y1={y(v)} y2={y(v)}/><text x={l-6} y={y(v)+4} textAnchor="end">{v}</text></g>)}
  {[0,.25,.5,.75,1].map(f=><text key={f} x={x(f*tMax)} y={h-8} textAnchor={f===1?'end':'middle'}>{Number((f*tMax).toFixed(2))}{f===1?' s':''}</text>)}
  {s.closedAt!==null&&s.log.length>0&&<g className="mark"><line x1={x(s.closedAt)} x2={x(s.closedAt)} y1={10} y2={h-b}/></g>}
  {pts.length>1&&<polyline className="curve" points={pts.map(p=>`${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')}/>}
  {cursor!==null&&<line className="now" x1={x(cursor)} x2={x(cursor)} y1={10} y2={h-b}/>}
 </svg><figcaption className="lab-sr">{label}</figcaption></figure>;
}

/** Plays a finished run back in real time; null when nothing is playing. Undo, edits and reduced motion skip to the end. */
function usePlayback(s:CircuitState,cursor:number){
 const [at,setAt]=useState<number|null>(null),prev=useRef({t:s.t,cursor});
 useEffect(()=>{const from=prev.current;prev.current={t:s.t,cursor};
  if(cursor!==from.cursor+1||s.t<=from.t||motionReduced()){setAt(null);return;}
  let frame=0;const t0=performance.now();const tick=(n:number)=>{const t=from.t+(n-t0)/1000;if(t>=s.t){setAt(null);return;}setAt(Math.max(from.t,t));frame=requestAnimationFrame(tick);};
  setAt(from.t);frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[s.t,cursor]);
 return at;
}

function TaskBench({task}:{task:TaskId}){
 const {say,loc}=useSay(),[,setParams]=useSearchParams(),info=taskById(task)!;
 const api=useRun(circuit,`rc-circuit-basics:${task}`,{task}),s=api.state,{dispatch}=api;
 const [tool,setTool]=useState<Tool>('select'),[selected,setSelected]=useState<EdgeId|null>(null),[guess,setGuess]=useState(s.prediction?.toString()??''),[tau,setTau]=useState(s.tau?.toString()??''),[scan,setScan]=useState<number|null>(null);
 const playing=usePlayback(s,api.run.cursor),live=useMemo(()=>now(s),[s]);
 const log=playing===null?s.log:s.log.filter(p=>p.t<=playing),view=playing===null?live:log.at(-1)??live;
 const part=s.parts.find(p=>p.edge===selected)??null,volts=voltmeter(s,view?.v),battery=s.parts.find(p=>p.type==='battery');
 const cursor=scan===null?null:Math.min(scan,s.t),reading=cursor===null||!s.log.length?null:s.log.reduce((a,b)=>Math.abs(b.t-cursor)<Math.abs(a.t-cursor)?b:a),scanV=voltmeter(s,reading?.v);
 const m=measuredTau(s);
 const tools:[Tool,string][]=[['select',say('Select','选择')],...PARTS.map(p=>[p,loc(PART_NAMES[p])] as [Tool,string]),['red',say('Red lead (+)','红表笔（+）')],['black',say('Black lead (−)','黑表笔（−）')]];
 const rows=s.log.filter((_,k)=>k%Math.max(1,Math.ceil(s.log.length/40))===0||k===s.log.length-1).map(p=>{const v=voltmeter(s,p.v);return [p.t.toFixed(2),v===null?'—':v.toFixed(3),battery?formatSI(Math.abs(p.i[battery.id]),'A'):'—'];});
 return <LabBench def={circuit} api={api} steps={api.run.actions.slice(0,api.run.cursor).filter(a=>a.type!=='probe').map(a=>circuit.describe(a))} lead={info.goal}
  extraActions={<button onClick={()=>{setSelected(null);setGuess('');setTau('');setScan(null);api.restart({task});}}>{say('Start over','重新开始')}</button>}
  apparatus={<>
   <nav aria-label={say('Tasks','任务')}><ol className="lab-levels">{TASKS.map((t,k)=><li key={t.id}><button aria-current={t.id===task?'step':undefined} onClick={()=>setParams(p=>{const n=new URLSearchParams(p);if(k)n.set('task',t.id);else n.delete('task');return n;},{preventScrollReset:true})}><span aria-hidden="true">{k+1}</span>{loc(t.name)}</button></li>)}</ol></nav>
   <div className="lab-field"><span id="cir-tools">{say('Tool','工具')}</span><div className="lab-row" role="group" aria-labelledby="cir-tools">{tools.map(([id,name])=><button key={id} aria-pressed={tool===id} onClick={()=>setTool(id)}>{name}</button>)}</div></div>
   {part?<div className="lab-field" data-testid="part-inspector"><span>{say('Selected','已选中')}</span><strong>{loc(PART_NAMES[part.type])}</strong>
     {part.type in VALUES&&<label className="lab-row">{say('Value','数值')}<select value={part.value} onChange={e=>dispatch({type:'value',edge:part.edge,value:Number(e.target.value)})}>{VALUES[part.type as keyof typeof VALUES].map(v=><option key={v} value={v}>{partValue({type:part.type,value:v})}</option>)}</select></label>}
     <div className="lab-row">{part.type==='switch'&&<button onClick={()=>dispatch({type:'toggle',edge:part.edge})}>{part.closed?say('Open switch','断开开关'):say('Close switch','闭合开关')}</button>}
      {part.type==='battery'&&<button onClick={()=>dispatch({type:'flip',edge:part.edge})}>{say('Reverse','反转极性')}</button>}
      <button onClick={()=>{dispatch({type:'remove',edge:part.edge});setSelected(null);}}>{say('Remove','删除')}</button></div></div>
    :<p className="m6-note">{tool==='select'?say('Click a part to change it, or a switch to operate it.','点击元件可以修改，点击开关可以拨动。'):tool==='red'||tool==='black'?say('Click a dot to place the lead.','点击一个点放置表笔。'):say('Click a gap between two dots to place the part.','点击两个点之间的间隙放置元件。')}</p>}
  </>}
  bench={<div className="lab-board-wrap"><Board s={s} view={view} tool={tool} selected={selected} select={setSelected} dispatch={dispatch}/>
   <div className="lab-row" role="group" aria-label={say('Time','时间')}>
    <span>{say('Run time:','时间前进：')}</span>{RUNS.map(r=><button key={r} disabled={playing!==null} onClick={()=>dispatch({type:'run',seconds:r})}>+{r} s</button>)}
    <button disabled={playing!==null} onClick={()=>{setScan(null);dispatch({type:'discharge'});}}>{say('Reset time','重置时间')}</button><output data-testid="sim-time">t = {(playing??s.t).toFixed(2)} s</output></div>
   <p className="m6-note">{say('Moving dots show conventional current (+ to −); faster means larger, on a logarithmic scale.','流动的点表示电流方向（由正到负）；越快表示电流越大（对数比例）。')}</p></div>}
  instruments={<>
   <div className="lab-readout"><span>{say('Voltmeter (red − black)','电压表（红 − 黑）')}</span><output data-testid="volt-reading">{volts===null?'— V':`${(Math.abs(volts)<.005?0:volts).toFixed(2)} V`}</output>{volts===null&&<small className="m6-note">{say('Place both leads on the same circuit.','把两支表笔放到同一个电路上。')}</small>}</div>
   <div className="lab-readout"><span>{part&&part.type!=='battery'?say(`Current in selected ${PART_NAMES[part.type].en.toLowerCase()}`,`所选${PART_NAMES[part.type]['zh-CN']}的电流`):say('Battery current','电池电流')}</span><output data-testid="amp-reading">{view&&(part??battery)?formatSI(Math.abs(view.i[(part??battery)!.id]??0)<1e-7?0:Math.abs(view.i[(part??battery)!.id]),'A'):'— A'}</output></div>
   <Scope s={s} log={log} cursor={cursor}/>
   {s.log.length>1&&playing===null&&<label className="lab-field"><span>{say('Scope cursor','示波器光标')}</span><input type="range" min={0} max={s.t} step={s.t/500||.01} value={cursor??0} onChange={e=>setScan(Number(e.target.value))} aria-valuetext={reading?`${reading.t.toFixed(2)} s, ${scanV===null?'—':scanV.toFixed(2)} V`:undefined}/>
     <output data-testid="scope-reading">{reading?`${say('t','t')} = ${(reading.t-(s.closedAt??0)).toFixed(3)} s ${s.closedAt!==null?say('after closing','（闭合后）'):''} · ${scanV===null?'—':scanV.toFixed(2)} V`:say('Drag to read the trace.','拖动来读取曲线。')}</output></label>}
   {task==='rc'&&<div className="lab-row"><label className="lab-row">{say('Time constant (s)','时间常数（s）')}<input type="number" min={0} step={0.01} value={tau} onChange={e=>setTau(e.target.value)} style={{width:'6em'}}/></label><button onClick={()=>dispatch({type:'tau',value:Number(tau)})} disabled={tau===''}>{say('Record','记录')}</button></div>}
   <p className="m6-note">{say('Model: ideal parts, nodal analysis with trapezoidal integration.','模型：理想元件，节点分析 + 梯形积分。')}</p>
  </>}
  notebook={{hypothesisPrompt:info.prompt,hypothesisDone:s.prediction!==null,
   hypothesisControl:<div className="lab-row"><label className="lab-row">{say(`Prediction (${info.unit})`,`预测（${info.unit}）`)}<input type="number" min={0} max={info.max} step="any" value={guess} onChange={e=>setGuess(e.target.value)} style={{width:'7em'}}/></label><button onClick={()=>dispatch({type:'predict',value:Number(guess)})} disabled={guess===''}>{say('Record prediction','记录预测')}</button>{s.prediction!==null&&<span>{say('Recorded','已记录')}: {s.prediction} {info.unit}</span>}</div>,
   table:{caption:say('Samples while time runs (auto-recorded, thinned to 40 rows)','时间前进时的采样（自动记录，精简为 40 行）'),columns:['t / s',say('Voltmeter / V','电压表 / V'),say('Battery current','电池电流')],rows},
   results:[...(volts!==null?[{label:say('Voltmeter','电压表'),value:`${volts.toFixed(2)} V`}]:[]),...(battery&&live?[{label:say('Battery current','电池电流'),value:formatSI(Math.abs(live.i[battery.id])<1e-7?0:Math.abs(live.i[battery.id]),'A')}]:[]),...(s.tau!==null&&m?[{label:say('Time constant (yours / trace)','时间常数（你的 / 曲线）'),value:`${s.tau} s / ${m.tau.toFixed(3)} s`}]:[])]}}/>;
}
export default function CircuitBench(){const [params]=useSearchParams(),task=taskById(params.get('task'))?.id??'ohm';return <TaskBench key={task} task={task}/>;}

import {useCallback,useRef,useState} from 'react';
import {heapCode} from '../../cs/algorithms/heap';
import type {AlgorithmTrace,TraceStep} from '../../cs/core/contracts';
import {comparePublicSample} from '../../cs/practice/compare';
import {codingProblem} from '../../cs/judge/catalog';
import {runPractice} from '../../cs/practice/runner';
import {ExploreStage,Feedback,Panels,Readout,Timeline,type StageSize} from '../../unit/ui';
import {useSay} from '../../pages/ui';
import {build,explainMoment,heapOf,swaps} from './heapUnit';

/** List cells and tree, laid out for the width at hand. The same number has the same place in both. */
function Drawing({s,width,height,row=true}:{s:TraceStep;row?:boolean}&StageSize){
 const h=heapOf(s),n=h.items.length,levels=Math.floor(Math.log2(Math.max(1,n)))+1,cell=Math.min(44,(width-16)/Math.max(1,n)),x0=(width-cell*n)/2,top=row?66:14,r=Math.min(19,(width-12)/2**levels*.42),gap=(height-top-2*r-24)/Math.max(1,levels-1);
 const at=(i:number)=>{const d=Math.floor(Math.log2(i+1)),k=i+1-2**d;return {x:width*(k+.5)/2**d,y:top+r+d*gap};},on=(i:number)=>h.active.includes(i),small=(i:number)=>h.selected===i&&h.active.length>0;
 const tone=(i:number)=>small(i)?{fill:'var(--accent-strong)',stroke:'var(--accent)',text:'var(--on-accent)'}:on(i)?{fill:'var(--accent-soft)',stroke:'var(--accent)',text:'var(--text)'}:{fill:'var(--surface-2)',stroke:'var(--border-strong)',text:'var(--text)'};
 const places=cell>=20;
 return <svg width={width} height={height} aria-hidden="true" textAnchor="middle" fontSize={r<13?12:15} fontWeight="650">
  {row&&h.items.map((it,i)=>{const c=tone(i);return <g key={i}><rect x={x0+i*cell+1.5} y={8} width={cell-3} height={30} rx={5} fill={c.fill} stroke={c.stroke} strokeWidth={small(i)?3:1.5}/><text x={x0+(i+.5)*cell} y={23} dominantBaseline="central" fill={c.text}>{it.value}</text>{places&&<text x={x0+(i+.5)*cell} y={48} dominantBaseline="central" fontSize={12} fontWeight="400" fill="var(--text-muted)">{i}</text>}</g>;})}
  {h.items.map((_,i)=>{if(!i)return null;const p=at((i-1)>>1),q=at(i),d=Math.hypot(q.x-p.x,q.y-p.y);return <line key={i} x1={p.x+(q.x-p.x)*r/d} y1={p.y+(q.y-p.y)*r/d} x2={q.x-(q.x-p.x)*r/d} y2={q.y-(q.y-p.y)*r/d} stroke="var(--border-strong)" strokeWidth="1.5"/>;})}
  {h.items.map((it,i)=>{const p=at(i),c=tone(i);return <g key={i}><circle cx={p.x} cy={p.y} r={r} fill={c.fill} stroke={c.stroke} strokeWidth={small(i)?3:1.5}/><text x={p.x} y={p.y} dominantBaseline="central" fill={c.text}>{it.value}</text></g>;})}</svg>;
}
export function HeapPicture({s,row=false,legend=false}:{s:TraceStep;row?:boolean;legend?:boolean}){
 const {say}=useSay(),h=heapOf(s),v=h.items.map(i=>i.value).join(', ');
 return <ExploreStage label={say('The numbers as a tree.','把数画成一棵树。')} summary={say(`In list order: ${v}.`,`按列表顺序是：${v}。`)} ratio={.58} minHeight={row?230:180} maxHeight={320} legend={legend?[{id:'now',text:say('Being compared','正在比较'),color:'var(--accent-soft)'},{id:'small',text:say('Smallest so far','目前最小'),color:'var(--accent-strong)'}]:undefined}>{size=><Drawing s={s} row={row} {...size}/>}</ExploreStage>;
}
export function NumberRow({values}:{values:readonly number[]}){return <ul className="u-row pv-numbers">{values.map((v,i)=><li key={i}>{v}</li>)}</ul>;}

const NAMES:Record<string,[string,string]>={i:['i (place being tidied)','i（正在整理的位置）'],root:['root (number moving down)','root（往下换的数）'],min:['min (smallest so far)','min（目前最小）'],length:['length (how many)','length（一共几个）']};
/** The old lab's columns — tree and list, code, variables with call stack, place table — as one player. */
export function HeapPlayer({trace,frame,onFrame}:{trace:AlgorithmTrace;frame:number;onFrame:(f:number)=>void}){
 const {say,lang}=useSay(),s=trace.steps[frame],h=heapOf(s);
 return <div className="u-split"><div><HeapPicture s={s} row legend/></div><div><Timeline frame={frame} frames={trace.steps.length} onFrame={onFrame} caption={explainMoment(s,lang)}/>
  <Panels label={say('More views','更多视图')} panels={[
   {id:'code',name:say('Code','代码'),node:<ol className="u-codelines" aria-label={say('The method, line by line','做法，一行一行')}>{heapCode.map((l,i)=><li key={i} aria-current={i+1===s.sourceLine?'step':undefined}><code>{l}</code></li>)}</ol>},
   {id:'vars',name:say('Values','变量'),node:<><Readout items={Object.entries(s.variables).map(([k,v])=>({id:k,label:say(...(NAMES[k]??[k,k])),value:v===null?'—':String(v)}))}/><p><b>{say('Running now:','正在执行：')}</b> <code>{s.frames.length?s.frames.map(x=>x.functionName).join(' → '):say('finished','已结束')}</code></p><p><b>{say('List now:','当前的列表：')}</b> {s.result.join(', ')}</p></>},
   {id:'map',name:say('Places','位置'),node:<table className="u-table"><thead><tr><th scope="col">{say('Number','数')}</th><th scope="col">{say('Place','位置')}</th><th scope="col">{say('Number above','上面的数')}</th></tr></thead><tbody>{h.items.map((it,i)=><tr key={it.id}><td>{it.value}</td><td>{i}</td><td>{i?h.items[(i-1)>>1].value:say('none (top)','没有（最上面）')}</td></tr>)}</tbody></table>},
  ]}/></div></div>;
}
export function HeapInput({trace,onTrace}:{trace:AlgorithmTrace;onTrace:(t:AlgorithmTrace)=>void}){
 const {say}=useSay(),[text,setText]=useState(trace.steps[0].result.join(', ')),[bad,setBad]=useState(false),n=swaps(trace);
 const apply=()=>{const v=text.split(/[\s,，、]+/).filter(Boolean).map(Number);if(!v.length||v.length>15||v.some(x=>!Number.isInteger(x)||Math.abs(x)>999)){setBad(true);return;}setBad(false);onTrace(build(v));};
 return <div className="u-split"><div><HeapPicture s={trace.steps[0]} row/></div><div>
  <form className="u-code" onSubmit={e=>{e.preventDefault();apply();}}><label className="u-field-label" htmlFor="heap-input">{say('Your numbers','你的数')}</label><input id="heap-input" className="u-field" inputMode="text" value={text} onChange={e=>setText(e.target.value)} aria-invalid={bad} aria-describedby="heap-input-help"/><p id="heap-input-help" className="u-muted">{bad?say('Use 1 to 15 whole numbers between −999 and 999, with commas between them.','请输入 1 到 15 个整数，范围 −999 到 999，用逗号隔开。'):say('1 to 15 whole numbers, for example 9, 4, 7.','1 到 15 个整数，例如 9, 4, 7。')}</p><div className="u-row"><button className="u-button" type="submit">{say('Use these numbers','用这些数')}</button></div></form>
  <Readout items={[{id:'swaps',label:say('Swaps needed','需要交换'),value:say(`${n} time${n===1?'':'s'}`,`${n} 次`),main:true}]}/>{n===0&&<Feedback tone="correct" title={say('Already a heap','本来就是一个堆')}><p>{say('Every number is no larger than the two below it.','每个数都不大于它下面的两个数。')}</p></Feedback>}</div></div>;
}

const STARTER='def solve(values):\n    # tidy the list here\n    return values\n',HARNESS='\nimport json, sys\nprint(json.dumps(solve(json.load(sys.stdin))))\n';
/** The learner sees only `solve`; reading and printing are added behind the scenes. Runs in the browser like today's practice. */
export function PythonEditor(){
 const {say}=useSay(),[code,setCode]=useState(STARTER),[state,setState]=useState<'idle'|'busy'|'same'|'different'|'error'|'unavailable'>('idle'),[out,setOut]=useState(''),stop=useRef<AbortController|null>(null),example=codingProblem('min-heap').examples[0];
 const run=useCallback(async()=>{const c=new AbortController();stop.current=c;setState('busy');setOut('');try{const r=await runPractice(code+HARNESS,JSON.stringify(example.input)+'\n',()=>{},c.signal);if(r.status==='completed'){setOut(r.stdout.trim());setState(comparePublicSample('min-heap',0,r.stdout)==='matches'?'same':'different');}else if(r.status==='load_error')setState('unavailable');else{setOut(r.stderr.trim().split('\n').slice(-1)[0]??'');setState(r.status==='cancelled'?'idle':'error');}}catch{setState('unavailable');}},[code,example]);
 return <div className="u-code"><label className="u-field-label" htmlFor="heap-code">{say('Your code','你的代码')}</label><textarea id="heap-code" value={code} onChange={e=>setCode(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off"/>
  <p>{say('Example:','例子：')} <code>{(example.input as number[]).join(', ')}</code></p><div className="u-row"><button className="u-button" disabled={state==='busy'} onClick={()=>void run()}>{state==='busy'?say('Running…','正在运行…'):say('Run and compare','运行并比对')}</button>{state==='busy'?<button className="u-button" onClick={()=>stop.current?.abort()}>{say('Stop','停止')}</button>:<button className="u-button" onClick={()=>{setCode(STARTER);setState('idle');}}>{say('Start over','重新写')}</button>}</div>
  {state==='same'&&<Feedback tone="correct" title={say('A correct heap for this example','这个例子的结果是正确的堆')}><p>{out}</p></Feedback>}{state==='different'&&<Feedback tone="wrong" title={say('It ran, but this is not a heap yet','能运行，但结果还不是堆')}><p>{out}</p></Feedback>}{state==='error'&&<Feedback tone="wrong" title={say('Python stopped with a message','Python 停下来了，并给出提示')}><p>{out||say('It took too long or printed too much.','运行太久，或输出太多。')}</p></Feedback>}{state==='unavailable'&&<Feedback tone="note" title={say('Python cannot run at this address','当前地址不能运行 Python')}><p>{say('It works on this computer and on the published site.','在本机地址和正式网站上可以运行。')}</p></Feedback>}</div>;
}

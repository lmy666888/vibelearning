import {lazy,Suspense,useCallback,useEffect,useRef,useState,type ComponentType} from 'react';
import {STATIC} from '../../../deployment';
import {codingProblem} from '../../../cs/judge/catalog';
import {validSource} from '../../../cs/judge/drafts';
import type {ProblemId} from '../../../cs/judge/contracts';
import {comparePublicSample} from '../../../cs/practice/compare';
import {loadPracticeDraft,practiceStarter,savePracticeDraft} from '../../../cs/practice/drafts';
import {runPractice} from '../../../cs/practice/runner';
import {useSay} from '../../../pages/ui';
import {learningStorage} from '../../../sync/scope';
import {Feedback,Segmented} from '../../ui';

type Editor=ComponentType<{value:string;onChange:(v:string)=>void;height:number;onRun:()=>void;onSubmit:()=>void;onReady:()=>void}>;
// Written out, not `STATIC`: the bundler drops the chunk only when the condition is constant in this file.
const Judge=import.meta.env.VITE_DEPLOYMENT==='static'?null:lazy(()=>import('./Judge'));
const STARTER='def solve(values):\n    # tidy the list here\n    return values\n',HARNESS='\nimport json, sys\nprint(json.dumps(solve(json.load(sys.stdin))))\n';
/** Drafts written on the old page are whole programs that read their own input; they run unchanged. */
export const program=(code:string)=>/\bstdin\b|\binput\s*\(/.test(code)?code:code+HARNESS;
/** Up to 64 whole numbers within ±999, the same limits as the judge. */
export function parseList(text:string):number[]|null{const v=text.replace(/^\s*\[|\]\s*$/g,'').split(/[\s,，、]+/).filter(Boolean).map(Number);return v.length&&v.length<=64&&v.every(x=>Number.isInteger(x)&&Math.abs(x)<=999)?v:null;}
const isHeap=(out:number[],input:readonly number[])=>out.length===input.length&&JSON.stringify([...out].sort((a,b)=>a-b))===JSON.stringify([...input].sort((a,b)=>a-b))&&out.every((v,i)=>!i||out[(i-1)>>1]<=v);

type State='idle'|'busy'|'same'|'different'|'format'|'error'|'unavailable';
/** Write `solve`, run it in the browser, compare. The draft is the one the old page keeps, so nothing written before is lost. */
export function PythonCode({id,onRan}:{id:ProblemId;onRan?:()=>void}){
 const {say}=useSay(),[storage]=useState(learningStorage),[draft]=useState(()=>loadPracticeDraft(id,storage)),[code,setCode]=useState(()=>draft.source===practiceStarter(id)?STARTER:draft.source);
 const box=useRef<HTMLDivElement>(null),[roomy,setRoomy]=useState(false),[plain,setPlain]=useState(false),[Rich,setRich]=useState<Editor|null>(null);
 const [saved,setSaved]=useState<'yes'|'no'|'long'|null>(draft.recovered?'no':null),[example,setExample]=useState('0'),[own,setOwn]=useState('5, 2, 8, 1'),[bad,setBad]=useState(false),[state,setState]=useState<State>('idle'),[out,setOut]=useState(''),[sure,setSure]=useState(false),stop=useRef<AbortController|null>(null),problem=codingProblem(id);
 useEffect(()=>{const el=box.current;if(!el)return;const read=()=>setRoomy(el.clientWidth>=560);read();const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 useEffect(()=>()=>stop.current?.abort(),[]);
 // The large editor is for computers. On a phone the plain box works better with the on-screen keyboard.
 useEffect(()=>{if(!roomy||plain||Rich||typeof Worker==='undefined')return;let live=true;void import('../../../cs/judge/MonacoPython').then(m=>{if(live)setRich(()=>m.default as Editor);}).catch(()=>{if(live)setPlain(true);});return()=>{live=false;};},[roomy,plain,Rich]);
 const edit=useCallback((v:string)=>{if(!validSource(v)){setSaved('long');return;}setCode(v);try{savePracticeDraft(id,v,storage);setSaved('yes');}catch{setSaved('no');}},[id,storage]);
 const run=async()=>{
  if(stop.current)return;const mine=example==='own'?parseList(own):null;if(example==='own'&&!mine){setBad(true);return;}setBad(false);
  const input=mine??problem.examples[+example].input as number[],c=new AbortController();stop.current=c;setState('busy');setOut('');onRan?.();
  try{const r=await runPractice(program(code),JSON.stringify(input)+'\n',()=>{},c.signal);
   if(r.status==='load_error')setState('unavailable');else if(r.status==='cancelled')setState('idle');else if(r.status!=='completed'){setOut(r.stderr.trim().split('\n').slice(-1)[0]??'');setState('error');}
   else{setOut(r.stdout.trim());let v:unknown=null;try{v=JSON.parse(r.stdout);}catch{/* not a list */}
    if(!mine)setState(({matches:'same',different:'different',format:'format'} as const)[comparePublicSample(id,+example,r.stdout)]);
    else setState(!Array.isArray(v)||!v.every(Number.isInteger)?'format':isHeap(v as number[],mine)?'same':'different');}
  }catch{if(!c.signal.aborted)setState('unavailable');}finally{stop.current=null;}
 };
 const rich=roomy&&!plain&&Rich;
 return <div className="u-code" ref={box}><label className="u-field-label" htmlFor="unit-code">{say('Your code','你的代码')}</label>
  {rich?<div className="u-editor"><Rich value={code} onChange={edit} height={320} onRun={()=>void run()} onSubmit={()=>{}} onReady={()=>{}}/></div>
   :<textarea id="unit-code" value={code} onChange={e=>edit(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();void run();}}}/>}
  <p className="u-muted" role="status">{saved==='yes'?say('Your code is saved in this browser.','代码已保存在这个浏览器里。'):saved==='no'?say('This browser did not save your code. Copy it before you leave.','浏览器没有保存这段代码，离开前请自己复制。'):saved==='long'?say('That is too long. The last change was not kept.','代码太长，最后一次修改没有保留。'):say('Your code will be saved in this browser.','代码会保存在这个浏览器里。')}</p>
  <Segmented label={say('Try it on','用哪组数试')} options={[...problem.examples.map((e,i)=>({id:String(i),label:(e.input as number[]).join(', ')||say('an empty list','空列表')})),{id:'own',label:say('My own numbers','我自己的数')}]} value={example} onPick={v=>{setExample(v);setState('idle');}}/>
  {example==='own'&&<><label className="u-field-label" htmlFor="unit-code-own">{say('Your numbers','你的数')}</label><input id="unit-code-own" className="u-field" value={own} onChange={e=>setOwn(e.target.value)} aria-invalid={bad} aria-describedby="unit-code-help"/><p id="unit-code-help" className="u-muted">{bad?say('Use 1 to 64 whole numbers between −999 and 999.','请输入 1 到 64 个整数，范围 −999 到 999。'):say('Whole numbers with commas between them.','整数，用逗号隔开。')}</p></>}
  <div className="u-row"><button className="u-button" disabled={state==='busy'} onClick={()=>void run()}>{state==='busy'?say('Running…','正在运行…'):say('Run and compare','运行并比对')}</button>{state==='busy'?<button className="u-button" onClick={()=>stop.current?.abort()}>{say('Stop','停止')}</button>:<button className="u-button" onClick={()=>setSure(true)}>{say('Start over','重新写')}</button>}{roomy&&<button className="u-button" onClick={()=>setPlain(!plain)}>{plain?say('Use the large editor','用完整编辑器'):say('Use a plain text box','用普通输入框')}</button>}</div>
  {sure&&<section className="u-feedback" data-tone="wrong"><p>{say('Your code will be replaced by the empty start.','你的代码会被换成最初的样子。')}</p><div className="u-row"><button className="u-button" onClick={()=>{edit(STARTER);setSure(false);setState('idle');}}>{say('Replace it','替换')}</button><button className="u-button" onClick={()=>setSure(false)}>{say('Keep my code','保留我的代码')}</button></div></section>}
  {state==='same'&&<Feedback tone="correct" title={say('Correct for these numbers','这组数的结果正确')}><p>{out}</p></Feedback>}{state==='different'&&<Feedback tone="wrong" title={say('It ran, but this is not a heap yet','能运行，但结果还不是堆')}><p>{out}</p></Feedback>}{state==='format'&&<Feedback tone="wrong" title={say('It ran, but the answer is not a list of whole numbers','能运行，但结果不是一列整数')}><p>{out||say('Nothing was given back.','没有返回内容。')}</p></Feedback>}{state==='error'&&<Feedback tone="wrong" title={say('Python stopped with a message','Python 停下来了，并给出提示')}><p>{out||say('It took too long or printed too much.','运行太久，或输出太多。')}</p></Feedback>}{state==='unavailable'&&<Feedback tone="note" title={say('Python cannot run at this address','当前地址不能运行 Python')}><p>{say('It works on this computer and on the published site.','在本机地址和正式网站上可以运行。')}</p></Feedback>}
  {!STATIC&&Judge&&<Suspense fallback={null}><Judge id={id} code={code}/></Suspense>}</div>;
}

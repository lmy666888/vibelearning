import {useEffect,useRef,useState} from 'react';
import {cancelSubmission,capabilities,JudgeClientError,pause,pollSubmission,runCode,submitCode} from '../../../cs/judge/client';
import type {Capability,ProblemId,SubmissionResult,Verdict} from '../../../cs/judge/contracts';
import {useSay} from '../../../pages/ui';
import {Feedback} from '../../ui';
import {task} from './tasks';

/** The judge on the server: visible examples and up to three lists of your own, or the full set of hidden checks. Full version only. */
export default function Judge({id,code}:{id:ProblemId;code:string}){
 const {say}=useSay(),[open,setOpen]=useState(false),[cap,setCap]=useState<Capability|null>(null),[checked,setChecked]=useState(false),[tests,setTests]=useState(''),[result,setResult]=useState<SubmissionResult|null>(null),[busy,setBusy]=useState(false),[problem,setProblem]=useState('');
 const pending=useRef<AbortController|null>(null),remote=useRef<string|null>(null);
 const look=(refresh=false)=>{setChecked(false);void capabilities(AbortSignal.timeout(15000),refresh).then(setCap,()=>setCap(null)).finally(()=>setChecked(true));};
 useEffect(()=>{if(open&&!checked&&!cap)look();},[open]); // eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{if(!cap?.readiness||!cap.executionEnabled)return;const t=setTimeout(()=>setCap(c=>c&&{...c,executionEnabled:false}),cap.readiness.expiresInSeconds*1000);return()=>clearTimeout(t);},[cap]);
 const stop=()=>{pending.current?.abort();pending.current=null;if(remote.current){void cancelSubmission(remote.current,AbortSignal.timeout(5000)).catch(()=>{});remote.current=null;}setBusy(false);};
 useEffect(()=>stop,[]); // eslint-disable-line react-hooks/exhaustive-deps
 const go=async(mode:'run'|'submit')=>{
  if(pending.current)return;const lines=tests.split('\n').filter(l=>l.trim()),own=lines.map(task(id).read);if(mode==='run'&&(own.length>3||own.some(v=>!v))){setProblem(say('Write at most 3 lists, one per line, each with 1 to 64 whole numbers.','最多写 3 组数，一行一组，每组 1 到 64 个整数。'));return;}
  const c=new AbortController(),signal=AbortSignal.any([c.signal,AbortSignal.timeout(55000)]);pending.current=c;setBusy(true);setResult(null);setProblem('');
  try{let v=mode==='run'?await runCode(id,code,own as number[][],signal):await submitCode(id,code,signal);
   if(mode==='submit'){remote.current=v.submissionId;for(let i=0;i<100&&['QUEUED','RUNNING'].includes(v.state);i++){await pause(500,signal);v=await pollSubmission(v.submissionId,id,signal);}}remote.current=null;setResult(v);
  }catch(e){if(!c.signal.aborted)setProblem(e instanceof JudgeClientError&&['judge_rate_limited','judge_daily_limit','judge_capacity'].includes(e.code)?say('Too many tries for now. Wait a little and try again.','现在试的人太多或次数太多，请稍后再试。'):say('The checker did not answer. Your code was not judged.','判题服务没有回应，这次没有得到结果。'));}
  finally{if(pending.current===c){pending.current=null;setBusy(false);}}
 };
 const verdict=(v:Verdict|null)=>v?({ACCEPTED:say('All correct','全部正确'),WRONG_ANSWER:say('A wrong result','有结果不对'),TIME_LIMIT_EXCEEDED:say('Too slow','运行超时'),MEMORY_LIMIT_EXCEEDED:say('Used too much memory','占用内存太多'),RUNTIME_ERROR:say('Stopped with an error','运行中出错'),COMPILATION_ERROR:say('Python could not read the code','代码有语法错误'),INVALID_SUBMISSION:say('This code was not accepted','代码不符合要求'),INTERNAL_ERROR:say('The checker had a problem','判题服务出了问题')})[v]:say('Not finished','还没有结果');
 return <details className="u-more" onToggle={e=>setOpen(e.currentTarget.open)}><summary>{say('Official check','正式判题')}</summary><div className="u-code">
  <p>{say('Runs your code on the server with more lists than the ones shown here.','在服务器上运行你的代码，会用比这里更多的数据检查。')}</p><p role="status">{!checked?say('Looking for the checker…','正在查询判题服务…'):cap?.executionEnabled?say('Ready.','可以使用。'):say('The official check is not available right now. The run above still works.','正式判题现在不能用，上面的“运行并比对”不受影响。')}</p>
  <label className="u-field-label" htmlFor="judge-own">{say('Your own lists (optional, one per line)','你自己的数据（可以不写，一行一组）')}</label><textarea id="judge-own" className="u-note" rows={3} value={tests} onChange={e=>setTests(e.target.value)} maxLength={4000}/>
  <div className="u-row"><button className="u-button" disabled={busy||!cap?.executionEnabled} onClick={()=>void go('run')}>{say('Check the examples','检查例子')}</button><button className="u-button" disabled={busy||!cap?.executionEnabled} onClick={()=>void go('submit')}>{say('Submit','提交')}</button>{busy&&<button className="u-button" onClick={stop}>{say('Stop','停止')}</button>}<button className="u-button" disabled={busy||!checked} onClick={()=>look(true)}>{say('Look again','重新查询')}</button></div>
  {problem&&<p role="alert">{problem}</p>}{busy&&<p role="status">{say('Checking…','正在检查…')}</p>}
  {result&&<Feedback tone={result.verdict==='ACCEPTED'?'correct':'wrong'} title={verdict(result.verdict)}><p>{say(`${result.passed} of ${result.total} correct`,`${result.total} 组中 ${result.passed} 组正确`)}{result.durationMs!==null&&say(`, ${Math.round(result.durationMs)} ms`,`，用时 ${Math.round(result.durationMs)} 毫秒`)}</p>
   {result.cases.length>0&&<table className="u-table"><thead><tr><th scope="col">{say('Numbers','输入')}</th><th scope="col">{say('Yours','你的结果')}</th><th scope="col">{say('For example','参考结果')}</th></tr></thead><tbody>{result.cases.map(c=><tr key={c.caseIndex}><td>{c.input.map(v=>v??'-').join(', ')||'—'}</td><td>{c.actual?.join(', ')||verdict(c.verdict)}{c.diagnostic&&<><br/>{c.diagnostic}</>}{c.stdout&&<><br/>{c.stdout}</>}</td><td>{c.expected.join(', ')||'—'}</td></tr>)}</tbody></table>}</Feedback>}
 </div></details>;
}

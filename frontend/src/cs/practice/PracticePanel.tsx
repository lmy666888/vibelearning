import {STATIC} from '../../deployment';
import {comparePublicSample} from './compare';
import {learningStorage} from '../../sync/scope';
import {evidence} from '../../intelligence/evidence';
import {journey} from '../../learning/progress';
import {useEffect,useRef,useState} from 'react';
import {t,l,useLocale} from '../../i18n/index';
import {CSCodeEditor} from '../judge/CSCodeEditor';
import {codingProblem} from '../judge/catalog';
import type {ProblemId} from '../judge/contracts';
import {loadPracticeDraft,savePracticeDraft,practiceStarter} from './drafts';
import {runPractice,type PracticeResult} from './runner';
export function PracticePanel({id,onVariantChange}:{id:ProblemId;onVariantChange:(order:'preorder'|'inorder'|'postorder')=>void}){useLocale();
 const [storage]=useState(learningStorage);const p=codingProblem(id),[draft]=useState(()=>loadPracticeDraft(id,storage)),[source,setSource]=useState(draft.source),[sample,setSample]=useState(0),[phase,setPhase]=useState('idle'),[result,setResult]=useState<PracticeResult|null>(null),[comparison,setComparison]=useState<'matches'|'different'|'format'|'unavailable'|null>(null),[saved,setSaved]=useState(!draft.recovered),[replace,setReplace]=useState(false),[changed,setChanged]=useState(false);
 const revision=useRef(0);const pending=useRef<AbortController|null>(null);const busy=phase==='loading'||phase==='running'||phase==='comparing';
 useEffect(()=>()=>{pending.current?.abort();pending.current=null;},[]);
 useEffect(()=>{if(saved)return;const warn=(e:BeforeUnloadEvent)=>e.preventDefault();window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[saved]);
 function edit(value:string){revision.current++;setSource(value);setChanged(true);try{savePracticeDraft(id,value,storage);setSaved(true);}catch{setSaved(false);}}
 async function run(){
  if(pending.current)return;const evidenceTicket=evidence.ticket(),ticket=journey.ticket('cs'),startedRevision=revision.current;const controller=new AbortController();pending.current=controller;setResult(null);setComparison(null);setChanged(false);
  try{
   const r=await runPractice(source,JSON.stringify(p.examples[sample].input)+'\n',setPhase,controller.signal);
   if(controller.signal.aborted)return;setResult(r);if(!storage.namespace&&id==='reverse-linked-list'&&r.status!=='completed'&&startedRevision===revision.current)evidence.record('cs','practice','incomplete',sample as 0|1,evidenceTicket);
   if(r.status==='completed'){
    setPhase('comparing');
    const record=(outcome:'matches'|'different'|'format')=>{
     if(controller.signal.aborted)return;setComparison(outcome);
     if(storage.namespace||id!=='reverse-linked-list'||startedRevision!==revision.current)return;
     evidence.record('cs','practice',outcome==='format'?'incomplete':outcome==='matches'?'correct':'incorrect',sample as 0|1,evidenceTicket);
     if(sample===0&&outcome==='matches')journey.practice('cs',ticket);
    };
    try{
     if(STATIC){const c=comparePublicSample(id,sample,r.stdout);record(c);return;}
     const response=await fetch('/api/v2/cs/practice/compare',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(5000)]),body:JSON.stringify({mode:r.mode,problemId:id,sampleIndex:sample,stdout:r.stdout})});
     const text=await response.text();if(text.length>4096)throw Error();const c=JSON.parse(text);
     if(!response.ok||c.mode!==r.mode||c.official!==false||typeof c.matchesPublicSample!=='boolean'||typeof c.validOutputFormat!=='boolean')throw Error();
     record(c.validOutputFormat?(c.matchesPublicSample?'matches':'different'):'format');
    }catch{if(!controller.signal.aborted){setComparison('unavailable');if(!storage.namespace&&id==='reverse-linked-list'&&startedRevision===revision.current)evidence.record('cs','practice','incomplete',sample as 0|1,evidenceTicket);}}
   }
  }catch{if(!controller.signal.aborted)setResult({mode:'browser_practice_v1',status:'load_error',stdout:'',stderr:'',wallMs:0,python:''});}
  finally{if(pending.current===controller){pending.current=null;setPhase('idle');}}
 }
 function stop(){pending.current?.abort();pending.current=null;setPhase('idle');setComparison(null);setResult({mode:'browser_practice_v1',status:'cancelled',stdout:'',stderr:'',wallMs:0,python:''});}
 return <section className="lab-bottom cs-coding" aria-label={t('judge:browser_practice')}><h2>{t('judge:browser_practice')}</h2><p role="note">{t('judge:practice_boundary')}</p><p><code>browser_practice_v1 · cs-stdio-v1 · solve(values)</code></p>
 {id.startsWith('tree-')&&<label>{t('judge:traversal_coding_variant')}<select disabled={busy} aria-label={t('judge:traversal_coding_variant')} value={id.slice(5)} onChange={e=>onVariantChange(e.target.value as 'preorder'|'inorder'|'postorder')}>{['preorder','inorder','postorder'].map(o=><option key={o} value={o}>{l(o)}</option>)}</select></label>}
 <CSCodeEditor practice problemId={`practice-${id}`} value={source} onChange={edit} onRun={()=>void run()} onSubmit={()=>{}}/>
 <p role="status">{t(saved?'judge:practice_saved':'judge:practice_unsaved')}</p><label>{t('judge:practice_sample')}<select aria-label={t('judge:practice_sample')} disabled={busy} value={sample} onChange={e=>{revision.current++;setSample(Number(e.target.value));setChanged(true);}}>{p.examples.map((_,i)=><option key={i} value={i}>{i+1}</option>)}</select></label>
 <div className="lab-button-row"><button className="primary" disabled={busy||!source.trim()} onClick={()=>void run()}>{t('judge:practice_run')}</button><button disabled={!busy} onClick={stop}>{t('judge:practice_stop')}</button>{!STATIC&&<button disabled aria-disabled="true">{t('judge:official_submit_unavailable')}</button>}<button disabled={busy} onClick={()=>setReplace(true)}>{t('judge:practice_load_starter')}</button></div>
 {replace&&<div role="group" aria-label={t('judge:replace_local_draft')}><p>{t('judge:practice_replace_note')}</p><button onClick={()=>{edit(practiceStarter(id));setReplace(false);}}>{t('judge:confirm_replace_with_starter')}</button><button onClick={()=>setReplace(false)}>{t('judge:keep_my_draft')}</button></div>}
 {busy&&<p role="status">{t(`judge:practice_${phase}`)}</p>}
 <h3>{t('judge:visible_tests')}</h3>{p.examples.map((e,i)=><p key={i}>{i+1}: <code>{JSON.stringify(e.input)}</code> → <code>{JSON.stringify(e.expected)}</code></p>)}
 {result&&<section aria-label={t('judge:practice_result')}><h3 data-testid="practice-status">{t(`judge:practice_${result.status}`)}</h3>{changed&&<p role="status">{t('judge:practice_stale')}</p>}<p>{t('judge:practice_observed_time',{ms:result.wallMs.toFixed(0),python:result.python||'—'})}</p><label>stdout<pre data-testid="practice-stdout">{result.stdout}</pre></label><label>stderr<pre data-testid="practice-stderr">{result.stderr}</pre></label>{comparison&&<p data-testid="practice-comparison">{t(`judge:practice_${comparison}`)}</p>}<p>{t('judge:practice_not_official')}</p></section>}
 </section>;
}

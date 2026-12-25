import {useEffect,useId,type ReactNode} from 'react';
import {downloadText,reportMarkdown} from '../../lab/bench/report';
import {recordLabEvent} from '../../lab/bench/events';
import type {RunApi} from '../../lab/bench/useRun';
import type {ExperimentDefinition} from '../../lab/engine/types';
import type {Localized} from '../../platform/domain/contracts';
import {useSay} from '../../pages/ui';
import {Feedback} from '../ui';
/** Parts shared by the experiments that run on the existing lab engine. */
type Api=Pick<RunApi<unknown,unknown>,'undo'|'redo'|'canUndo'|'canRedo'|'error'|'dismiss'|'checks'|'conclusion'|'setConclusion'|'hypothesis'|'setHypothesis'>;
const typing=(t:EventTarget|null)=>t instanceof HTMLElement&&(t.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(t.tagName));
export function UndoRedo({api,children}:{api:Api;children?:ReactNode}){
 const {say}=useSay(),{undo,redo}=api;
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(!(e.metaKey||e.ctrlKey)||typing(e.target))return;const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();(e.shiftKey?redo:undo)();}else if(k==='y'){e.preventDefault();redo();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[undo,redo]);
 return <div className="u-row"><button className="u-button" disabled={!api.canUndo} onClick={undo}>{say('Undo','撤销')}</button><button className="u-button" disabled={!api.canRedo} onClick={redo}>{say('Redo','重做')}</button>{children}</div>;
}
/** What went wrong, why, and what to do instead. */
export function Problem({api}:{api:Api}){const {say,loc}=useSay(),e=api.error;return e&&<Feedback tone="wrong" title={loc(e.message)}><p>{loc(e.why)}</p><p>{loc(e.fix)}</p><button className="u-button" onClick={api.dismiss}>{say('Got it','知道了')}</button></Feedback>;}
export function Checks({api,words={}}:{api:Api;/** Plainer words for a check. */words?:Record<string,{label:Localized;detail?:Localized}>}){const {say,loc}=useSay();return <ul className="u-tests">{api.checks.map(c=><li key={c.id} data-check={c.id} data-passed={c.passed}><b><span aria-hidden="true">{c.passed?'✓':'○'}</span> {loc(words[c.id]?.label??c.label)}</b><span className="u-sr">{c.passed?say('done','已完成'):say('not yet','还没完成')}</span><p>{loc(!c.passed&&words[c.id]?.detail||c.detail)}</p></li>)}</ul>;}
export function Table({caption,columns,rows}:{caption:string;columns:string[];rows:(string|number)[][]}){return <div className="u-wide" tabIndex={0} role="region" aria-label={caption}><table className="u-table"><caption>{caption}</caption><thead><tr>{columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}>{x}</td>)}</tr>)}</tbody></table></div>;}
export function Expectation({api,label}:{api:Api;label:string}){const id=useId();return <><label className="u-field-label" htmlFor={id}>{label}</label><textarea id={id} className="u-field u-text" rows={2} maxLength={4000} value={api.hypothesis} onChange={e=>api.setHypothesis(e.target.value)}/></>;}
/** Steps so far, the conclusion and the report as a file. */
export function Notes<S,A>({def,api,steps,table,results}:{def:ExperimentDefinition<S,A>;api:Api;steps:Localized[];table:{columns:string[];rows:(string|number)[][]};results:{label:string;value:string}[]}){
 const {say,loc,lang}=useSay(),id=useId();
 const save=()=>{downloadText(`${def.id}-report.md`,reportMarkdown({title:loc(def.title),date:new Date().toISOString().slice(0,10),hypothesis:api.hypothesis,steps:steps.map(loc),table,results,checks:api.checks.map(c=>({label:loc(c.label),passed:c.passed,detail:loc(c.detail)})),conclusion:api.conclusion,note:say('From a simulated experiment on VibeLearning. The values come from a model, not from a real measurement.','来自 VibeLearning 的模拟实验。数值由模型算出，不是真实测量。')},lang));recordLabEvent(def.id,'experiment_report_exported');};
 return <><label className="u-field-label" htmlFor={id}>{say('What did you find?','你发现了什么？')}</label><textarea id={id} className="u-field u-text" rows={3} maxLength={4000} value={api.conclusion} onChange={e=>api.setConclusion(e.target.value)} placeholder={say('One or two sentences. Only kept in this browser.','写一两句话，只保存在本浏览器。')}/>
  {steps.length>0&&<details className="u-more"><summary>{say(`What you did (${steps.length})`,`做过的步骤（${steps.length}）`)}</summary><ol className="u-log">{steps.map((s,i)=><li key={i}>{loc(s)}</li>)}</ol></details>}
  <div className="u-row"><button className="u-button" onClick={save}>{say('Save my report as a file','把实验报告存成文件')}</button></div></>;
}

import {t,l,useLocale,errorText} from '../../i18n/index';
import {useEffect,useRef} from 'react';
import type {AlgorithmDefinition,TraceStep} from '../core/contracts';
export const display=(value:string|number|boolean|null)=>value===null?'null':String(value);
export function CodeView({definition,step}:{definition:AlgorithmDefinition;step:TraceStep}) {useLocale();
 const active=useRef<HTMLLIElement>(null);
 useEffect(()=>{
  const line=active.current,container=line?.closest('ol');if(!line||!container)return;
  const reveal=()=>{if(!container.clientHeight)return;const top=line.getBoundingClientRect().top-container.getBoundingClientRect().top+container.scrollTop;if(top<container.scrollTop||top+line.offsetHeight>container.scrollTop+container.clientHeight)container.scrollTop=Math.max(0,top-container.clientHeight/2);};
  reveal();const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(reveal);observer?.observe(container);return()=>observer?.disconnect();
 },[step.sourceLine]);
 return <section className="lab-bottom cs-code" aria-label={t("cs:read_only_algorithm_code")}><h2>{t("cs:source_pseudocode")}</h2><p>{t("cs:read_only_built_in_algorithm_this_view_does_not_execute_or_accept_user_code")}</p><ol>{definition.code.map((line,i)=><li key={i} ref={i+1===step.sourceLine?active:undefined} aria-current={i+1===step.sourceLine?'step':undefined} data-source-line={i+1}><span className="cs-line-number" aria-hidden="true">{i+1}</span><code>{line.split(/(\b(?:function|let|while|return|if|for|break|null|true|false)\b)/).map((part,k)=>/^(function|let|while|return|if|for|break|null|true|false)$/.test(part)?<span className="cs-keyword" key={k}>{part}</span>:part)}</code></li>)}</ol></section>;
}
export function Inspectors({step}:{step:TraceStep}) {useLocale();
 const state=step.state;
 return <section className="lab-section cs-inspectors"><h2>{t("cs:variables_memory")}</h2><dl aria-label={t("cs:local_variables")}>{Object.entries(step.variables).map(([name,value])=><div key={name}><dt>{name}</dt><dd data-variable={name}>{display(value)}</dd></div>)}</dl>
 <h3>{t("cs:call_stack")} <small>{t("cs:bottom_top")}</small></h3><ol className="cs-stack" aria-label={t("cs:call_stack")}>{step.frames.map((f,i)=><li key={f.id} data-frame={f.id}><b>{f.functionName}</b><span>{f.id}{i===step.frames.length-1?t("cs:active"):''}</span><code>{Object.entries(f.locals).map(([k,v])=>`${k}=${display(v)}`).join(', ')}</code></li>)}</ol>{!step.frames.length&&<p>{t("cs:no_active_frames")}</p>}
 <h3>{state.kind==='binary-heap'?t("cs:array_tree_mapping"):t("cs:objects_references")}</h3><p>{t("cs:pedagogical_object_identities_not_physical_memory_addresses")}</p>
 <div className="cs-table"><table aria-label={t("cs:memory_objects")}><thead><tr><th>{t("cs:object")}</th><th>{t("cs:value")}</th><th>{t("cs:references_position")}</th></tr></thead><tbody>
 {state.kind==='linked-list'&&state.nodes.map(n=><tr key={n.id}><th>{n.id}</th><td>{n.value}</td><td>next → {n.next??'null'}</td></tr>)}
 {state.kind==='binary-tree'&&state.nodes.map(n=><tr key={n.id}><th>{n.id}</th><td>{n.value}</td><td>L → {n.left??'null'}; R → {n.right??'null'}</td></tr>)}
 {state.kind==='binary-heap'&&state.items.map((n,i)=><tr key={n.id}><th>{n.id}</th><td>{n.value}</td><td>{t("cs:index")} {i}{t("cs:parent")} {i?Math.floor((i-1)/2):'null'}</td></tr>)}
 </tbody></table></div><h3>{t("cs:current_output")}</h3><output className="cs-result" aria-label={t("cs:current_algorithm_output")}>[{step.result.join(', ')}]</output></section>;
}

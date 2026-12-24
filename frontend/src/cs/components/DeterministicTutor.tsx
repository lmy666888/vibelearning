import {STATIC} from '../../deployment';
import {t,l,useLocale,errorText} from '../../i18n/index';
import {useEffect,useState} from 'react';
import type {AlgorithmTrace,TraceStep} from '../core/contracts';
import {assessPrediction,checkpoint,invariantFacts} from '../learning/checkpoints';
import {executionContext} from '../ai/context';
export function DeterministicTutor({trace,step,seek}:{trace:AlgorithmTrace;step:TraceStep;seek:(n:number)=>void}) {useLocale();
 const [choice,setChoice]=useState(''),[feedback,setFeedback]=useState(''),[hint,setHint]=useState(false),[topic,setTopic]=useState('step');const c=checkpoint(trace);
 useEffect(()=>{setChoice('');setFeedback('');setHint(false);setTopic('step');},[trace.traceId]);
 const facts=executionContext(trace,step.index,c.question);
 return <section className="lab-section cs-tutor" aria-label={t("cs:cs_learning_tutor")}><span className="lab-badge">{t("cs:deterministic_learning_guide")}</span><h2>{t("cs:trace_tutor")}</h2><p className="cs-ai-status" role="note">{t("cs:live_ai_is_disabled_for_cs_lab_no_model_request_is_sent_explanations_and_prediction_assessment_")}</p>{!STATIC&&<button disabled aria-disabled="true">{t("cs:ask_live_ai_unavailable")}</button>}
 <label htmlFor="cs-guide-topic">{t("cs:explore_this_snapshot")}</label><select id="cs-guide-topic" value={topic} onChange={e=>setTopic(e.target.value)}><option value="step">{t("cs:explain_current_step")}</option><option value="variables">{t("cs:explain_variables_pointers")}</option><option value="invariants">{t("cs:explain_invariants")}</option><option value="hint">{t("cs:give_a_hint")}</option></select>
 {topic==='step'&&<p>{l(step.explanation)}</p>}
 {topic==='variables'&&<ul>{Object.entries(facts.variables).map(([k,v])=><li key={k}><code>{k}</code> = {v===null?t("cs:null_no_reference"):String(v)}{['head','prev','curr','nextNode'].includes(k)?` · ${{head:t("cs:original_entry_reference"),prev:t("cs:head_of_the_reversed_prefix"),curr:t("cs:next_node_to_process"),nextNode:t("cs:saved_original_successor")}[k]}`:''}</li>)}</ul>}
 {topic==='invariants'&&<ul>{invariantFacts(step).map(t=><li key={t}>{l(t)}</li>)}</ul>}
 {topic==='hint'&&<p>{t("cs:read_the_active_source_line_inspect_its_operands_and_predict_its_effect_before_advancing_rewind")}</p>}
 <details><summary>{t("cs:execution_facts_separate_from_generated_prose")}</summary><p>{t("cs:trace")} {facts.traceId} {t("cs:version")} {facts.algorithmVersion} {t("cs:step_2")} {facts.stepIndex+1} {t("cs:source_line_2")} {facts.sourceLine} · {l(facts.event.operation.replaceAll('_',' '))}</p><p>{t("cs:no_backend_attestation_or_live_model_verification_is_claimed")}</p></details>
 <h3>{t("cs:prediction_checkpoint")}</h3><button onClick={()=>{seek(c.stepIndex);setFeedback('');}}>{t("cs:go_to_prediction_step")}</button><form onSubmit={e=>{e.preventDefault();setFeedback(assessPrediction(choice,c).feedback);}}><label htmlFor="cs-prediction">{l(c.question)}</label><select id="cs-prediction" value={choice} onChange={e=>setChoice(e.target.value)}><option value="">{t("cs:choose_an_answer")}</option>{c.options.map(v=><option key={v} value={v}>{l(v)}</option>)}</select><button disabled={!choice} type="submit">{t("cs:check_prediction")}</button></form>{feedback&&<p role="status">{l(feedback)}</p>}<button onClick={()=>setHint(!hint)}>{hint?t("cs:hide_hint"):t("cs:show_hint")}</button>{hint&&<p>{t("cs:use_the_current_variables_code_and_invariant_you_can_step_forward_to_inspect_the_transition_the")}</p>}
 <p>{t("cs:prediction_feedback_checks_this_bounded_algorithm_fact_it_is_not_a_measure_of_overall_mastery")}</p></section>;
}

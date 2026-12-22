import {GeneratedLanguageNotice} from '../../i18n/GeneratedLanguageNotice';
import {t,l,useLocale,errorText} from '../../i18n/index';
import {AIUsageFeedback} from '../ai/AIUsageFeedback';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLearningStore } from '../../stores/learningStore';
import { useSimulationStore } from '../../stores/simulationStore';
import { useLanguageStore } from '../../stores/languageStore';
import { capturePlanRequest, planIsCurrent, same } from '../../services/actions';
import { generateLesson, evaluateObservation } from '../../services/learning';
import { PhysicsPreviewTable } from '../ai/PhysicsPreviewTable';
export function AIGuidedLearning(){useLocale();
  const s=useLearningStore(v=>v.session), flow=useLearningStore.getState();
  const revision=useSimulationStore(v=>v.parameterRevision),language=useLanguageStore(v=>v.language);
  const [goal,setGoal]=useState(''),[notice,setNotice]=useState('');
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>{pending.current?.abort();pending.current=null;const current=useLearningStore.getState().session;if(current.status==='generating'||current.status==='evaluating')useLearningStore.getState().fail('Request cancelled when leaving guided learning. Retry when ready.');},[]);
  async function generate(event:FormEvent){event.preventDefault();if(pending.current)return;
    let request;try{request=capturePlanRequest(goal,useSimulationStore.getState());}catch{setNotice('Enter a learning goal between 1 and 2000 characters.');return;}
    const token=flow.start(),controller=new AbortController();pending.current=controller;setNotice('');
    try{const result=await generateLesson(goal,language,request,controller.signal);if(pending.current!==controller||controller.signal.aborted)return;
      if(result.status==='unsupported_capability')flow.fail(result.reason);else flow.loaded(token,result);
    }catch(error){if(pending.current===controller&&!controller.signal.aborted)flow.fail(error instanceof Error?error.message:'Lesson generation failed.');}
    finally{if(pending.current===controller)pending.current=null;}
  }
  function perform(action:()=>void){try{setNotice('');action();}catch(error){setNotice((error as Error).message);}}
  async function evaluate(){if(pending.current||s.status!=='awaiting_observation')return;
    try{const {token,request}=flow.evaluating(),controller=new AbortController();pending.current=controller;
      try{const value=await evaluateObservation(s.plan,s.index,s.answers[s.plan.steps[s.index].step_id],request,controller.signal);
        if(pending.current===controller&&!controller.signal.aborted)flow.feedback(token,value);
      }catch(error){if(pending.current===controller&&!controller.signal.aborted)flow.fail(error instanceof Error?error.message:'Feedback failed.');}
      finally{if(pending.current===controller)pending.current=null;}
    }catch(error){setNotice((error as Error).message);}
  }
  const active='plan'in s,step=active?s.plan.steps[s.index]:null;
  const busy=s.status==='generating'||s.status==='evaluating';
  const stale=active&&s.appliedRevision!==null&&s.appliedRevision!==revision;
  const previewStale=s.status==='awaiting_confirmation'&&!planIsCurrent(s.request,useSimulationStore.getState());
  return <section className="panel learning-panel ai-guided" aria-label={t("tutor:ai_guided_learning")}><AIUsageFeedback/>
    <span className="eyebrow">{t("tutor:ai_guided_learning_human_confirmed_experiments")}</span><h2>{t("tutor:guided_learning")}</h2>
    <p>{t("tutor:one_step_at_a_time_physics_readings_are_deterministic_generated_guidance_can_be_mistaken_your_p")}</p>
    {(!active&&s.status!=='generating'&&s.status!=='error')&&<form onSubmit={generate}><label htmlFor="learning-goal">{t("tutor:learning_goal")}</label><textarea id="learning-goal" rows={3} value={goal} maxLength={2000} onChange={e=>setGoal(e.target.value)} placeholder={t("tutor:teach_me_why_positive_and_negative_charges_accelerate_in_opposite_directions")}/><button className="primary" disabled={!goal.trim()} type="submit">{t("tutor:generate_lesson")}</button></form>}
    {s.status==='generating'&&<p role="status">{t("tutor:generating_a_bounded_lesson_simulation_remains_available")}</p>}
    {s.status==='error'&&<div role="alert"><p>{errorText(s.message)}</p><button onClick={flow.recover}>{t("tutor:return_and_retry")}</button></div>}
    {active&&step&&<><GeneratedLanguageNotice text={s.plan.title+" "+step.explanation} requestedLocale={s.plan.language}/>
      <h3>{s.plan.title}</h3><p>{t("tutor:lesson_language")} {s.plan.language} {t("cs:step_3")} {s.index+1} {t("cs:of")} {s.plan.steps.length}</p>
      {s.plan.language!==language&&<p role="status">{t("tutor:existing_lesson_keeps_its_original_language_exit_and_generate_a_new_lesson_to_use_the_new_prefe")}</p>}
      <ul>{s.plan.learning_objectives.map(text=><li key={text}>{text}</li>)}</ul>
      <ol className="lesson-stepper">{s.plan.steps.map((item,i)=><li key={item.step_id}><button disabled={busy||s.status==='awaiting_confirmation'||i>0&&!s.progress.includes(i-1)} aria-current={s.index===i?'step':undefined} onClick={()=>perform(()=>flow.select(i))}>{s.progress.includes(i)?'✓ ':''}{item.title}</button></li>)}</ol>
      <h3>{step.title}</h3><p><strong>{t("physics:objective")}</strong> {step.objective}</p><p>{step.expected_behavior}</p>
      <p>{t("tutor:completion_submit_an_observation_and_receive_a_correct_assessment_you_can_retry")}</p>
      {stale&&<p role="status" className="stale-notice">{t("tutor:experiment_changed_preview_and_confirm_this_step_again_before_observing_or_continuing")}</p>}
      {['ready','experimenting','awaiting_observation','feedback'].includes(s.status)&&<button onClick={()=>perform(flow.preview)}>{t("tutor:preview_step_setup")}</button>}
      {s.status==='awaiting_confirmation'&&<article aria-label={t("tutor:lesson_step_proposal")}><p>{t("physics:review_all")} {step.experiment_actions.length} {t("tutor:action_s_nothing_changes_before_confirmation")}</p>
        {!same(s.request.simulation_context.parameters,step.before)&&<p>{t("tutor:current_parameters_differ_from_the_planned_starting_state_confirming_restores_the_validated_set")}</p>}
        <PhysicsPreviewTable before={s.request.simulation_context.parameters} after={step.after}/>
        <p>{t("tutor:confirmation_required_applies_all_changes_together_pauses_playback_and_resets_time_trajectory_t")}</p>
        {previewStale&&<p role="status" className="stale-notice">{t("tutor:stale_lesson_preview_cancel_and_preview_again")}</p>}
        <div className="buttons"><button className="primary" disabled={previewStale} onClick={()=>perform(flow.confirm)}>{t("tutor:confirm_step_setup")}</button><button onClick={()=>{perform(flow.cancelPreview);setNotice('Step changes cancelled. Experiment unchanged.');}}>{t("tutor:cancel_step_changes")}</button></div>
      </article>}
      {s.status==='experimenting'&&<><p role="status">{t("tutor:setup_applied_use_play_pause_to_observe_the_existing_simulation")}</p><button disabled={stale} onClick={()=>perform(flow.observe)}>{t("tutor:finish_observing")}</button></>}
      {s.status==='awaiting_observation'&&<form onSubmit={e=>{e.preventDefault();void evaluate();}}><label htmlFor="observation-answer">{step.observation_question}</label><textarea id="observation-answer" aria-label={t("tutor:student_observation_answer")} rows={3} maxLength={2000} value={s.answers[step.step_id]??''} onChange={e=>flow.answer(e.target.value)}/><button className="primary" disabled={stale||!s.answers[step.step_id]?.trim()} type="submit">{t("tutor:submit_observation")}</button></form>}
      {s.status==='evaluating'&&<p role="status">{t("tutor:evaluating_your_observation_against_verified_physics")}</p>}
      {s.status==='feedback'&&<article aria-label={t("tutor:observation_feedback")}><h3>{l(s.response.assessment)}</h3><p>{s.response.feedback}</p><p>{s.response.explanation}</p>{s.response.hint&&<p>{t("tutor:hint")} {s.response.hint}</p>}<p>{step.explanation}</p><button onClick={()=>perform(flow.retryAnswer)}>{t("tutor:retry_observation")}</button>{s.response.assessment==='correct'&&s.response.next_action==='continue'&&<button className="primary" disabled={stale} onClick={()=>perform(flow.next)}>{s.index===s.plan.steps.length-1?t("tutor:complete_lesson"):t("tutor:next_lesson_step")}</button>}</article>}
      {s.status==='completed'&&<p role="status">{t("tutor:lesson_completed_you_explored_the_steps_and_answered_observations_continue_practicing_to_streng")}</p>}
      <div className="buttons"><button disabled={busy||s.status==='awaiting_confirmation'||s.index===0} onClick={()=>perform(()=>flow.select(s.index-1))}>{t("tutor:previous_lesson_step")}</button><button disabled={busy||s.status==='awaiting_confirmation'} onClick={()=>perform(flow.restart)}>{t("tutor:restart_lesson")}</button></div>
    </>}
    {s.status!=='idle'&&s.status!=='cancelled'&&<button onClick={()=>{pending.current?.abort();pending.current=null;flow.exit();setNotice('Lesson exited. Experiment unchanged.');}}>{t("tutor:exit_lesson")}</button>}
    {notice&&<p role="status">{l(notice)}</p>}
  </section>;
}

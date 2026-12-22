import {activityRecords} from './activityRecords';
import {baseContext,type ActivityId} from '../learningContext/context';
import {track,scopeFor,meaningfulInteraction,completedActivity} from '../analytics';
import {PRACTICE_EVENT} from '../learningLoop/ports';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {useStore} from 'zustand';
import {t,useLocale} from '../i18n/index';
import {LearningIntelligenceAccess} from '../intelligence/Access';
import {evidence} from '../intelligence/evidence';
import type {Stage} from '../math/curriculum';
import {journey,type Lesson} from './progress';
import './journey.css';
import type {LearningContext} from '../learningContext/context';
const stages=['objective','concept','prediction','activity','practice','feedback','completion'];
export function LearningJourney({lesson,setup,observe,practice,nextHref,onPracticeSetup,educationStage,activitySlot,practiceSlot,reviewSlot,tutorSlot,onProcess,onReset,analysisContext}:{lesson:Lesson;analysisContext?:LearningContext;educationStage?:Stage|'unspecified';nextHref?:string;onPracticeSetup?:()=>void;setup:(double?:boolean)=>void;observe:(double?:boolean)=>boolean;practice:()=>void;activitySlot?:ReactNode;practiceSlot?:ReactNode;reviewSlot?:ReactNode;tutorSlot?:ReactNode;onReset?:()=>void;onProcess?:(kind:'prediction'|'exploration'|'practice'|'completion',outcome:'correct'|'incorrect'|'observed',value?:'correct'|'wrong')=>void}){
 const locale=useLocale();const {progress,blocked,saveError}=useStore(journey.store),p=progress.lessons[lesson];
 const heading=useRef<HTMLHeadingElement>(null);
 const [answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(''),[confirm,setConfirm]=useState(false);
 useEffect(()=>journey.load(),[]);useEffect(()=>{if(p.step>0&&progress.mode==='guided')heading.current?.focus();},[p.step,progress.mode]);useEffect(()=>{setAnswer('');setFeedback('');},[p.step,lesson,progress.mode]);
 const isMath=lesson.startsWith('math'),text=(key:string)=>t(`common:journey_${key}`),content=(key:string)=>isMath?t(`math:${lesson}_${key}`):text(`${lesson}_${key}`);
 const tracked:Lesson[]=isMath?['mathFunctions','mathDerivatives','mathIntegrals']:['cs','physics'];
 const analyticsScope=scopeFor(lesson);
 function startPractice(){meaningfulInteraction();if(analyticsScope)track('practice_started',{...analyticsScope,activityId:lesson});}
 function check(){if(!answer)return;const correct=answer==='correct';meaningfulInteraction();if(p.step===4&&analyticsScope)track('practice_submitted',{...analyticsScope,activityId:lesson,result:correct?'correct':'incorrect'});evidence.record(lesson,p.step===2?'prediction':'comprehension',correct?'correct':'incorrect');onProcess?.(p.step===2?'prediction':'practice',correct?'correct':'incorrect',answer as 'correct'|'wrong');setFeedback(correct?'correct':`${lesson}_${p.step===2?'retry':'check_retry'}`);if(correct)journey.update(lesson,p.step===2?{prediction:true}:{check:true});}
 useEffect(()=>{const open=(event:Event)=>{if((event as CustomEvent).detail!==lesson)return;startPractice();journey.mode('guided');journey.update(lesson,{step:2});requestAnimationFrame(()=>{heading.current?.scrollIntoView?.({block:'center'});heading.current?.focus();});};document.addEventListener(PRACTICE_EVENT,open);return()=>document.removeEventListener(PRACTICE_EVENT,open);},[lesson]);
 const canNext=p.step===2?p.prediction:p.step===3?p.observed:p.step===4?p.practice&&p.check:true;
 function record(double=false){const ok=observe(double);evidence.record(lesson,'exploration',ok?'observed':'incomplete');if(ok){journey.update(lesson,double?{practice:true}:{observed:true});onProcess?.('exploration','observed');}setFeedback(ok?'recorded':`${lesson}_observe_help`);}
 return <section data-learning-lesson={lesson} className="learning-journey" aria-label={text('title')}>
 <h2>{text('title')}</h2><p>{text('welcome')}</p>
 <div className="journey-actions"><button aria-pressed={progress.mode==='guided'} disabled={blocked} onClick={()=>{startPractice();journey.mode('guided');}}>{text('guided')}</button><button aria-pressed={progress.mode==='free'} disabled={blocked} onClick={()=>journey.mode('free')}>{text('free')}</button><button onClick={()=>setConfirm(true)}>{text('reset')}</button></div>
 {confirm&&<div role="group" aria-label={text('reset')}><p>{text('reset_note')}</p><button onClick={()=>{journey.reset(lesson);onReset?.();setConfirm(false);setFeedback('');}}>{text('confirm_reset')}</button><button onClick={()=>setConfirm(false)}>{text('cancel')}</button></div>}
 {(blocked||saveError)&&<p role="alert">{text(blocked?'blocked':'save_error')}</p>}
 <p>{text('local_note')} · {text('progress')}: {tracked.filter(id=>progress.lessons[id].completed).length}/{tracked.length}</p>
 {progress.mode==='free'?<p>{text('free_help')}</p>:<>
 <h3>{content('title')}</h3><nav className="journey-steps" aria-label={text('steps')}>{stages.map((name,i)=><button key={name} disabled={i>2&&(!p.prediction||i>3&&(!p.observed||i>4&&(!p.practice||!p.check)))} aria-current={i===p.step?'step':undefined} onClick={()=>journey.update(lesson,{step:i})}>{i+1}. {text(name)}</button>)}</nav>
 <h4 ref={heading} tabIndex={-1}>{p.step+1}. {text(stages[p.step])}</h4>
 {p.step===0&&<p>{content('objective')}</p>}
 {p.step===1&&<><p>{content('concept')}</p>{tutorSlot}</>}
 {p.step===2&&<><p>{content('prediction')}</p><fieldset><legend>{text('choose')}</legend>{['wrong','correct'].map(value=><label key={value}><input type="radio" name={`journey-${lesson}-${p.step}`} checked={answer===value} onChange={()=>setAnswer(value)}/>{content(`prediction_${value}`)}</label>)}</fieldset><button disabled={!answer} onClick={check}>{text('check')}</button></>}
 {p.step===3&&<><p>{content('activity')}</p><button onClick={()=>{setup();setFeedback(isMath?'math_setup_done':'setup_done');}}>{text('setup')}</button>{activitySlot}<button onClick={()=>record()}>{text('record')}</button>{p.observed&&<p>{text('recorded')}</p>}</>}
 {p.step===4&&<><p>{content('practice')}</p>{isMath?<><button onClick={()=>{onPracticeSetup?.();setFeedback(isMath?'math_setup_done':'setup_done');}}>{t('math:practice_setup')}</button><button onClick={()=>record(true)}>{text('record')}</button></>:lesson==='cs'?<button onClick={practice}>{text('open_practice')}</button>:<><button onClick={()=>{setup(true);setFeedback(isMath?'math_setup_done':'setup_done');}}>{text('double_field')}</button><button onClick={()=>record(true)}>{text('record_double')}</button></>}
 {activitySlot}{practiceSlot}<p>{content('check')}</p><fieldset><legend>{text('choose')}</legend>{['wrong','correct'].map(value=><label key={value}><input type="radio" name={`journey-${lesson}-${p.step}`} checked={answer===value} onChange={()=>setAnswer(value)}/>{content(`check_${value}`)}</label>)}</fieldset><button disabled={!answer} onClick={check}>{text('check')}</button><p role="status">{text(p.practice?'practice_done':'practice_pending')}</p></>}
 {p.step===5&&<><p>{content('explanation')}</p><p>{content('mistakes')}</p>{reviewSlot}{tutorSlot}</>}
 {p.step===6&&<><p>{content('completion')}</p>{reviewSlot}{!p.completed&&<button onClick={()=>{if(p.prediction&&p.observed&&p.practice&&p.check){const id:ActivityId=lesson==='cs'?'reverse-linked-list':lesson==='physics'?'uniform-electric-field':lesson==='mathFunctions'?'math-functions':lesson==='mathDerivatives'?'math-derivatives':'math-integrals';if(!activityRecords.append(analysisContext??baseContext(id,locale,{}),'completion','observed',null,`${lesson}-completion-v1`)){journey.store.setState({saveError:true});return;}journey.update(lesson,{completed:true});if(journey.store.getState().progress.lessons[lesson].completed){completedActivity();if(analyticsScope)track('learning_loop_completed',{...analyticsScope,activityId:lesson,kind:'ordinary_lesson'});}}}}>{text('complete')}</button>}{p.completed&&<p role="status">{text('completed')}</p>}<a href={nextHref??(lesson==='cs'?'/?demo=local':'/?demo=local&lab=cs')}>{isMath?t('math:next_lesson'):text('next')}</a>{isMath&&<><button onClick={()=>journey.update(lesson,{step:3})}>{t('math:revisit_exploration')}</button><button onClick={()=>journey.mode('free')}>{t('math:return_lab')}</button></>}</>}
 {feedback&&<p role="status">{feedback.startsWith('math')?t(`math:${feedback}`):text(feedback)}</p>}
 <div className="journey-actions"><button disabled={p.step===0} onClick={()=>journey.update(lesson,{step:p.step-1})}>{text('back')}</button><button disabled={p.step===6||!canNext||blocked} onClick={()=>journey.update(lesson,{step:p.step+1})}>{text('continue')}</button></div>
 </>}
 <LearningIntelligenceAccess context={analysisContext} lesson={lesson} educationStage={educationStage} onReturn={()=>heading.current?.focus()}/>
 </section>;
}

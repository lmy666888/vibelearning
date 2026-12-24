import {lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {useStore} from 'zustand';
import {STATIC} from '../../deployment';
import {accountStore} from '../../account/state';
import {contentById,contentHref,contentName,taxonomy} from '../../catalog/taxonomy';
import {AppLink,useSay} from '../../pages/ui';
import {ReviewStatus} from '../../pages/ReviewStatus';
import {answer as nextAnswer,loadProgress,saveProgress,type LessonProgress} from './progress';
import type {LessonDef,StepDef} from './types';
import {recordLearning} from '../../review/evidence';
import './player.css';
const NextReview=lazy(()=>import('../../review/NextReview'));

/** Lesson text is plain; `backticks` mark inline code. No HTML is ever interpreted. */
export function rich(text:string){return text.split('`').map((part,i)=>i%2?<code key={i}>{part}</code>:part);}
const KIND:Record<StepDef['kind'],[string,string]>={predict:['Predict','预测'],explore:['Explore','动手探索'],explain:['Explain','讲解'],practice:['Practice','变式练习'],summary:['Summary','小结']};
const typing=(t:EventTarget|null)=>t instanceof HTMLElement&&(t.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(t.tagName));
const pressable=(t:EventTarget|null)=>t instanceof HTMLElement&&(['BUTTON','A','SUMMARY'].includes(t.tagName)||t.getAttribute('role')==='button');

/**
 * Unified Lesson Player: predict → explore → feedback → explain → variant practice → summary.
 * Left: steps and explanation (collapsible). Centre: visual. Right: controls, hints and feedback.
 * Keys: → / ← step, Space play/pause, R reset, H hint.
 */
/** `?review=1` (from the review queue): open the first practice question again, unanswered, for retrieval practice. */
export function reviewStart(lesson:LessonDef,p:LessonProgress):LessonProgress{
 if(typeof window==='undefined'||new URLSearchParams(window.location.search).get('review')!=='1')return p;
 const i=lesson.steps.findIndex(s=>s.kind==='practice'&&s.question),at=i>=0?i:lesson.steps.findIndex(s=>s.question);if(at<0)return p;
 const answers={...p.answers};delete answers[lesson.steps[at].id];return {...p,step:at,answers};
}
export function LessonPlayer({lesson}:{lesson:LessonDef}){
 const {say,lang,loc}=useSay(),account=useStore(accountStore,s=>s.account);
 const [progress,setProgress]=useState<LessonProgress>(()=>reviewStart(lesson,loadProgress(lesson.id)));
 const [frame,setFrame]=useState(0),[playing,setPlaying]=useState(false),[hint,setHint]=useState(false),[resetKey,setResetKey]=useState(0),[navOpen,setNavOpen]=useState(true);
 const stepIndex=Math.min(progress.step,lesson.steps.length-1),step=lesson.steps[stepIndex],frames=step.frames??1,record=progress.answers[step.id];
 const heading=useRef<HTMLHeadingElement>(null);
 const update=useCallback((f:(p:LessonProgress)=>LessonProgress)=>setProgress(p=>{const n=f(p);saveProgress(lesson.id,n);return n;}),[lesson.id]);
 const go=useCallback((i:number)=>{const n=Math.max(0,Math.min(lesson.steps.length-1,i));if(n>stepIndex)recordLearning({eventType:'step_completed',contentId:lesson.id,step:Math.min(stepIndex,49)});update(p=>({...p,step:n,done:p.done||n===lesson.steps.length-1}));setFrame(0);setPlaying(false);setHint(false);},[lesson.steps.length,lesson.id,stepIndex,update]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[stepIndex]);
 useEffect(()=>{if(!playing)return;const t=setInterval(()=>setFrame(f=>{if(f>=frames-1){setPlaying(false);return f;}return f+1;}),900);return()=>clearInterval(t);},[playing,frames]);
 const reset=useCallback(()=>{setFrame(0);setPlaying(false);setHint(false);setResetKey(k=>k+1);update(p=>{const answers={...p.answers};delete answers[step.id];return {...p,answers};});},[step.id,update]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.metaKey||e.ctrlKey||e.altKey||typing(e.target))return;
   if(e.key==='ArrowRight'){e.preventDefault();go(stepIndex+1);}
   else if(e.key==='ArrowLeft'){e.preventDefault();go(stepIndex-1);}
   else if(e.key===' '&&!pressable(e.target)&&frames>1){e.preventDefault();setPlaying(p=>{if(!p&&frame>=frames-1)setFrame(0);return !p;});}
   else if(e.key==='r'||e.key==='R')reset();
   else if(e.key==='h'||e.key==='H')setHint(h=>!h);
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[go,stepIndex,frames,frame,reset]);

 const choose=(id:string)=>{const q=step.question!,prev=progress.answers[step.id],next=nextAnswer(prev,id,q.answer);
  // Evidence for the learner model: every attempt until the question is answered correctly.
  if(!prev?.correct){const correct=id===q.answer,attempts=Math.min(20,next.attempts);
   recordLearning(step.kind==='predict'?{eventType:'prediction_made',contentId:lesson.id,correct,attempts}:{eventType:'answer_submitted',contentId:lesson.id,correct,attempts,hintUsed:hint});}
  update(p=>({...p,answers:{...p.answers,[step.id]:next}}));setHint(false);};
 const questions=lesson.steps.filter(s=>s.question),firstTry=questions.filter(s=>progress.answers[s.id]?.firstTryCorrect).length,answered=questions.filter(s=>progress.answers[s.id]?.correct).length;
 const entry=contentById(lesson.id),related=taxonomy.content.filter(c=>c.id!==lesson.id&&c.topic===entry?.topic&&c.availability==='available').slice(0,3);
 const openAccount=()=>{const d=document.querySelector<HTMLDetailsElement>('.account-panel');if(d){d.open=true;d.querySelector('summary')?.focus();d.scrollIntoView({block:'nearest'});}};
 const reviewing=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('review')==='1';
 const Stage=step.Stage;

 return <main className="lp" id="demo-main" tabIndex={-1} data-lesson={lesson.id}>
  <div className="lp-head"><div><p className="m6-meta">{say('Interactive lesson','交互课')} · {say(`Step ${stepIndex+1} of ${lesson.steps.length}`,`第 ${stepIndex+1} 步，共 ${lesson.steps.length} 步`)}</p><h1>{loc(lesson.title)}</h1><p className="m6-lead">{loc(lesson.lead)}</p>{entry&&<ReviewStatus c={entry} long/>}</div>
   <progress max={lesson.steps.length-1} value={stepIndex} aria-label={say('Lesson progress','课程进度')}/></div>
  <div className="lp-grid" data-nav={navOpen?'open':'closed'}>
   <aside className="lp-nav" aria-label={say('Steps and explanation','步骤与讲解')}>
    <button className="lp-collapse" aria-expanded={navOpen} onClick={()=>setNavOpen(o=>!o)}>{navOpen?say('Hide steps','收起步骤'):say('Steps','步骤')}</button>
    {navOpen&&<><ol className="lp-steps">{lesson.steps.map((s,i)=>{const a=progress.answers[s.id];return <li key={s.id}><button aria-current={i===stepIndex?'step':undefined} onClick={()=>go(i)}>
     <span className="lp-kind" data-kind={s.kind}>{say(...KIND[s.kind])}</span>{loc(s.title)}{a?.correct&&<span className="lp-done" aria-label={say('answered','已作答')}> ✓</span>}</button></li>;})}</ol>
     <section className="lp-text" aria-live="polite"><h2 ref={heading} tabIndex={-1}>{loc(step.title)}</h2>{loc(step.body).split('\n\n').map((p,i)=><p key={i}>{rich(p)}</p>)}</section></>}
   </aside>
   <div className="lp-stage" key={`${step.id}:${resetKey}`}>
    {Stage?<Stage frame={frame} lang={lang} answered={!!record?.correct}/>:<div className="lp-visual"/>}
   </div>
   <aside className="lp-side" aria-label={say('Controls, hints and feedback','控件、提示与反馈')}>
    {!navOpen&&<section className="lp-text lp-text-compact"><h2 ref={heading} tabIndex={-1}>{loc(step.title)}</h2>{loc(step.body).split('\n\n').map((p,i)=><p key={i}>{rich(p)}</p>)}</section>}
    {frames>1&&<div className="lp-frames" role="group" aria-label={say('Animation','动画')}>
     <button onClick={()=>setFrame(f=>Math.max(0,f-1))} disabled={frame===0} aria-label={say('Previous frame','上一帧')}>‹</button>
     <button onClick={()=>{if(!playing&&frame>=frames-1)setFrame(0);setPlaying(p=>!p);}} aria-pressed={playing}>{playing?say('Pause','暂停'):say('Play','播放')}</button>
     <button onClick={()=>setFrame(f=>Math.min(frames-1,f+1))} disabled={frame>=frames-1} aria-label={say('Next frame','下一帧')}>›</button>
     <input type="range" min={0} max={frames-1} value={frame} onChange={e=>setFrame(Number(e.target.value))} aria-label={say('Frame','帧')}/><span className="lp-count">{frame+1}/{frames}</span></div>}
    {step.question&&<fieldset className="lp-question"><legend>{rich(loc(step.question.prompt))}</legend>
     {step.question.choices.map(c=><button key={c.id} className="lp-choice" aria-pressed={record?.choice===c.id} data-result={record?.choice===c.id?(c.id===step.question!.answer?'correct':'wrong'):undefined} onClick={()=>choose(c.id)}>{rich(loc(c.label))}</button>)}
    </fieldset>}
    {step.question&&record&&<div className="lp-feedback" role="status" data-result={record.choice===step.question.answer?'correct':'wrong'}>
     {record.choice===step.question.answer?<><strong>{say('✓ Correct','✓ 正确')}</strong><p>{rich(loc(step.question.correct))}</p></>
      :<><strong>{say('✗ Not quite — try again','✗ 还不对——再试一次')}</strong>
       <dl><dt>{say('What went wrong','哪里错了')}</dt><dd>{rich(loc(step.question.wrong[record.choice].what))}</dd><dt>{say('Why','为什么')}</dt><dd>{rich(loc(step.question.wrong[record.choice].why))}</dd><dt>{say('Try next','下一步试试')}</dt><dd>{rich(loc(step.question.wrong[record.choice].next))}</dd></dl></>}
    </div>}
    {reviewing&&step.question&&record?.correct&&<Suspense fallback={null}><NextReview current={lesson.id}/></Suspense>}
    {step.question&&!record?.correct&&<div className="lp-hint">{hint?<p role="note"><strong>{say('Hint: ','提示：')}</strong>{rich(loc(step.question.hint))}</p>:<button onClick={()=>setHint(true)}>{say('Show a hint (H)','显示提示（H）')}</button>}</div>}
    {step.kind==='summary'&&<section className="lp-summary" data-testid="lesson-summary">
     <p className="lp-complete">{say('Lesson complete','本课已完成')}</p>
     <p>{say(`${answered} of ${questions.length} questions answered correctly, ${firstTry} on the first try. Retrying is part of learning; nothing here is a grade.`,`共 ${questions.length} 题，答对 ${answered} 题，其中 ${firstTry} 题一次答对。重试是学习的一部分，这里不是考试成绩。`)}</p>
     {STATIC?<p>{say('Your answers and review queue are saved in this browser.','你的作答和复习队列保存在本浏览器。')}</p>:account?<p>{say('Your answers here are saved to your account and feed your review queue. The step you are on is kept in this browser.','你在这里的作答会保存到账号并用于复习队列；当前所在步骤保存在本浏览器。')}</p>
      :<div className="lp-signin"><button className="m6-primary" onClick={openAccount}>{say('Sign in to save progress','登录以保存进度')}</button><small>{say('Right now your progress stays in this browser only. Signed in, your answers are saved to your account and your review queue follows you.','目前进度只保存在本浏览器。登录后，作答会保存到账号，复习队列也会跟着你。')}</small></div>}
     {related.length>0&&<><h3>{say('Keep going','继续学习')}</h3><ul>{related.map(c=><li key={c.id}><AppLink to={contentHref(c)!}>{loc(contentName(c))}</AppLink></li>)}</ul></>}
    </section>}
    {lesson.note&&step.kind==='summary'&&<p className="m6-note">{loc(lesson.note)}</p>}
    <div className="lp-nav-buttons"><button onClick={()=>go(stepIndex-1)} disabled={stepIndex===0}>{say('← Back','← 上一步')}</button>
     {stepIndex<lesson.steps.length-1&&<button className="m6-primary" onClick={()=>go(stepIndex+1)}>{say('Continue →','继续 →')}</button>}
     <button onClick={reset} title={say('Reset this step (R)','重置本步（R）')}>{say('Reset','重置')}</button></div>
    <p className="lp-keys">{say('Keys: ← → steps · Space play · R reset · H hint','快捷键：← → 切换步骤 · 空格 播放 · R 重置 · H 提示')}</p>
   </aside>
  </div>
 </main>;
}

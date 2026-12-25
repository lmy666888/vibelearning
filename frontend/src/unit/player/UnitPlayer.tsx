import {lazy,Suspense,useCallback,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {useNavigate} from 'react-router';
import {STATIC} from '../../deployment';
import {contentById,contentHref,contentName,subjectById} from '../../catalog/taxonomy';
import {useSay} from '../../pages/ui';
import {ReviewStatus} from '../../pages/ReviewStatus';
import {recordLearning} from '../../review/evidence';
import {reasonText} from '../../review/text';
import {usePreferences} from '../../settings/preferences';
import {useLanguageStore} from '../../stores/languageStore';
import type {Step,UnitQuestion} from '../contract';
import {climb,startLadder} from '../ladder';
import {advance,answered,back,current,jump,showSkipped,type PathState} from '../path';
import {answerDirect,localTutor,overlapMatcher,STATE_ID,type AiContext,type AiTutorProvider,type MatchLimits} from '../tutor';
import {AiTutorPanel,CoachMark,Feedback,Goals,HintLadder,NextUp,PracticeLadder,PredictQuestion,Recap,StepCard,stepName,UnitShell,type MenuItem,type SheetId,type TutorTurn} from '../ui';
import {rich,unmarked} from '../rich';
import {FIRST_UNITS} from '../units/ids';
import {blank,fromPath,loadUnits,openRecord,saveUnit,toPath,type UnitRecord} from './progress';
import {familiarity,nextReview,stateOf} from './review';
import type {UnitModule} from './types';
import {useTips} from './tips';
import {useKeys} from './keys';

const Report=lazy(()=>import('./Report'));
const Videos=lazy(()=>import('./Videos'));
const NextReview=lazy(()=>import('../../review/NextReview'));
/** Used only until the trained matcher has arrived, or if it cannot be loaded. */
const PLAIN:MatchLimits={sure:.42,margin:.06,maybe:.16};
const plus=(list:string[],id:string)=>list.includes(id)?list:[...list,id];

export default function UnitPlayer({module,scope,review=false}:{module:UnitModule;scope:string;/** Opened from the review list: straight to a question. */review?:boolean}){
 const {unit}=module,{say,loc,lang}=useSay(),go=useNavigate();
 const [rec,setRec]=useState<UnitRecord>(()=>openRecord(unit,scope));
 const [path,setPath]=useState<PathState>(()=>{const p=toPath(unit.steps,rec);if(review){const i=p.steps.findIndex(s=>s.kind==='posttest'||s.kind==='practice');return {...p,index:i,visited:p.steps.slice(0,i+1).map(s=>s.id).concat(p.visited).filter((x,k,a)=>a.indexOf(x)===k)};}return rec.done?{...p,index:0}:p;});
 const step=current(path),def=unit.steps.find(s=>s.id===(step.remedyFor??step.id))!,easy=!!step.remedyFor;
 const [free,setFree]=useState(false),[sheet,setSheet]=useState<SheetId|null>(null),[extra,setExtra]=useState<{title:string;node:ReactNode}|undefined>();
 const [pick,setPick]=useState<string|null>(null),[checked,setChecked]=useState(false),[hint,setHint]=useState(0),[hintOpen,setHintOpen]=useState(false),[level,setLevel]=useState(rec.ladder.level),[post,setPost]=useState(0);
 const [asking,setAsking]=useState(false),[turns,setTurns]=useState<TutorTurn[]>([]),lastTurn=useRef(0);
 const update=useCallback((f:(r:UnitRecord)=>UnitRecord)=>setRec(old=>f(old)),[]);
 const first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return;}saveUnit(scope,unit.id,{...rec,...fromPath(path)});},[rec,path,scope,unit.id]);

 const touch=useCallback(()=>update(r=>r.touched.includes(def.id)?r:{...r,touched:[...r.touched,def.id]}),[update,def.id]);
 // Questions: one at a time in practice (by level) and in the closing check (in order).
 const asked:UnitQuestion|null=easy||free?null:def.kind==='practice'?def.questions![Math.min(level,def.questions!.length-1)]:def.kind==='posttest'?def.questions![post]:null;
 const view=module.useView({step:free||easy?null:def,touch,guesses:rec.guesses,question:asked?.id??null});
 const tips=useTips(unit.id,free?'':step.kind);

 const enter=useCallback((p:PathState)=>{setPath(p);setChecked(false);setPick(null);setHint(0);setHintOpen(false);setPost(0);},[]);
 /** Leaves the current step forwards and files what was learned about it, once. */
 const forward=()=>{
  const index=unit.steps.indexOf(def),guessed=def.kind==='predict'?def.questions!:[];
  if(!easy&&!rec.finished.includes(def.id)){recordLearning({eventType:'step_completed',contentId:unit.id,step:index});
   for(const q of guessed)recordLearning({eventType:'prediction_made',contentId:unit.id,correct:rec.guesses[q.id]===q.answer,attempts:1});}
  const next=advance(path,{allCorrect:guessed.length>0&&guessed.every(q=>rec.guesses[q.id]===q.answer),familiarity:def.kind==='predict'?familiarity(unit.id,scope):null});
  update(r=>({...r,finished:easy?r.finished:plus(r.finished,def.id),done:r.done||current(next).kind==='recap'}));enter(next);
 };

 const right=!!asked&&pick===asked.answer,passed=def.kind==='practice'?rec.ladder.done:def.kind==='posttest'&&def.questions!.every(q=>rec.answers[q.id]?.correct);
 const check=()=>{
  if(!asked||!pick)return;setChecked(true);const old=rec.answers[asked.id],used=Math.max(hintOpen?hint:0,old&&!old.correct?old.hints:0),attempts=(old?.attempts??0)+1;
  recordLearning({eventType:'answer_submitted',contentId:unit.id,correct:right,attempts:Math.min(20,attempts),hintUsed:used>0});
  update(r=>({...r,answers:{...r.answers,[asked.id]:{pick,correct:right||!!old?.correct,attempts,firstTry:old?old.firstTry:right,hints:Math.max(old?.hints??0,used)}},ladder:def.kind==='practice'?climb(r.ladder,right,def.questions!.length):r.ladder}));
 };
 const after=()=>{
  const p=answered(path,right,def.gate?.remedy);
  if(def.kind==='posttest'){if(!right){setChecked(false);setPick(null);return;}if(post<def.questions!.length-1){setPost(post+1);setChecked(false);setPick(null);return;}forward();return;}
  if(right&&rec.ladder.done){forward();return;}
  const moved=rec.ladder.level!==level;setChecked(false);setPick(null);setLevel(rec.ladder.level);if(moved){setHint(0);setHintOpen(false);}
  if(current(p).id!==step.id)enter(p);else setPath(p);if(!right){setHint(Math.max(1,hint));setHintOpen(true);}
 };
 const again=()=>{update(r=>({...r,ladder:startLadder()}));setLevel(0);setPost(0);setPick(null);setChecked(false);};

 // Tutor: the unit's own questions and the state on screen. The trained matcher is fetched when the panel is first opened.
 const [local,setLocal]=useState<{make:(explain:()=>string|null)=>AiTutorProvider}|null>(null);
 useEffect(()=>{if(!asking||local)return;let live=true;void import('../match').then(m=>m.loadMatcher(unit.id)).then(m=>{if(live)setLocal({make:e=>localTutor(m.matcher,m.limits,e)});}).catch(()=>{if(live)setLocal({make:e=>localTutor(overlapMatcher,PLAIN,e)});});return()=>{live=false;};},[asking,local]);
 const context:AiContext={unitId:unit.id,stepId:def.id,kind:def.kind,locale:lang,facts:Object.fromEntries(Object.entries(view.facts).filter(([k])=>def.aiContext.facts.includes(k)))},explain=()=>view.explain(def,lang);
 const say2=(question:string,reply:TutorTurn['reply'])=>setTurns(t=>[...t.slice(-19),{id:lastTurn.current++,question,reply}]);
 const askTutor=(q:string)=>{const p=local?.make(explain)??localTutor(overlapMatcher,PLAIN,explain);void p.ask({question:q,context,faq:unit.faq}).then(r=>say2(q,r));};

 const cont=say('Continue','继续'),missing=def.kind==='predict'&&def.questions!.some(q=>!rec.guesses[q.id]),waiting=(def.gate?.needs==='interaction'||def.gate?.needs==='record')&&!rec.touched.includes(def.id);
 const nextUnit=useMemo(()=>{
  const all=loadUnits(scope),isFirst=(FIRST_UNITS as readonly string[]).includes(unit.id),other=FIRST_UNITS.find(id=>id!==unit.id&&!all[id]?.done);
  if(isFirst&&!other)return {label:say('Next','接下来'),title:say('Your review page','看看复习页'),reason:say('What you just learned is waiting there, with the reason why.','刚学的内容已经放在那里，还写明了为什么要复习。'),href:'/review?from=first'};
  const id=isFirst&&other?other:module.next.id,c=contentById(id)!;
  return {title:loc(contentName(c)),reason:isFirst&&other?say('The second of the two starter units. This one is an experiment.','两个入门单元中的第二个，这次是做实验。'):loc(module.next.why),href:contentHref(c)!};
 },[scope,unit.id,module.next,lang]); // eslint-disable-line react-hooks/exhaustive-deps
 const action=free?{label:say(`Back to step ${path.index+1}`,`回到第 ${path.index+1} 步`),onPress:()=>setFree(false)}
  :easy?{label:say('Back to the question','回到那道题'),onPress:()=>enter(advance(path))}
  :def.kind==='intro'?{label:say('Start','开始'),onPress:forward}
  :def.kind==='predict'?{label:cont,disabled:missing,reason:say('Pick one answer for each question. It is not graded.','每题选一个，猜错也没关系，不计分。'),onPress:forward}
  :asked?(checked?{label:right?cont:say('Try again','再试一次'),onPress:after}:passed&&!pick&&!review?{label:cont,onPress:forward}:{label:say('Check','检查'),onPress:check,disabled:!pick,reason:say('Choose an answer first.','先选一个答案。')})
  :def.kind==='recap'?{label:nextUnit.label??say('Next unit','下一个单元'),onPress:()=>go(nextUnit.href)}
  :{label:cont,disabled:waiting,reason:view.reasons?.[def.id]?loc(view.reasons[def.id]):say('Try it once first.','先动手试一次。'),onPress:forward};

 const text=def.body?.map((b,i)=><p key={i}>{rich(loc(b))}</p>),choices=(q:UnitQuestion)=>q.choices.map(c=>({id:c.id,label:loc(c.label)}));
 const levels=[say('Warm-up','热身'),say('Core','核心'),say('Challenge','挑战')];
 const question=asked&&<><PredictQuestion prompt={loc(asked.prompt)} choices={choices(asked)} value={pick} onPick={setPick} locked={checked} result={checked?(right?'correct':'wrong'):null}/>
  {checked&&(right?<Feedback tone="correct" title={say('Correct','答对了')}><p>{rich(loc(asked.correct))}</p></Feedback>:pick&&asked.wrong[pick]&&<Feedback tone="wrong" title={say('Not quite','还差一点')}><p>{rich(loc(asked.wrong[pick].why))}</p><p>{rich(loc(asked.wrong[pick].next))}</p></Feedback>)}
  {review&&checked&&right&&<Suspense fallback={null}><NextReview current={unit.id}/></Suspense>}
  {hintOpen&&asked.hints&&<HintLadder hints={asked.hints.map(loc)} solution={loc(asked.solution!)} shown={Math.max(1,hint)} onMore={()=>setHint(Math.max(1,hint)+1)}/>}</>;
 const guessed=()=>unit.steps.filter(s=>s.kind==='predict').flatMap(s=>s.questions!).filter(q=>rec.guesses[q.id]).map(q=>{const mine=q.choices.find(c=>c.id===rec.guesses[q.id]),ok=rec.guesses[q.id]===q.answer,answer=q.choices.find(c=>c.id===q.answer)!;if(!mine)return null;
  return <Feedback key={q.id} tone={ok?'correct':'note'} title={ok?say('Your guess was right','你猜对了'):say('Your guess was different','和你猜的不一样')}><p>{rich(loc(q.prompt))}</p><p>{rich(ok?say(`You said: ${loc(mine.label)}`,`你选的是：${loc(mine.label)}`):say(`You said: ${loc(mine.label)}. It is: ${loc(answer.label)}`,`你选的是：${loc(mine.label)}。结果是：${loc(answer.label)}`))}</p><p>{rich(loc(q.correct))}</p></Feedback>;});
 const recap=()=>{
  const s=stateOf(unit.id,scope),n=nextReview(s,Date.now()),days=n?Math.round((n.at-Date.now())/864e5):0,open=(kind:Step['kind'])=>unit.steps.find(x=>x.kind===kind);
  const weak=unit.steps.flatMap(x=>(x.questions??[]).filter(q=>{const a=rec.answers[q.id];return a&&(!a.firstTry||a.hints>0);}).map(q=>({q,a:rec.answers[q.id]}))),look=open('visualize')??open('explore')??open('explain')!;
  return <><Recap learned={def.body!.map(loc)} review={!n?{when:say('After your first answer.','答过题以后。'),why:say('Questions you answer here decide what comes back.','你在这里答过的题，会决定以后复习什么。')}
    :{when:days<=0?say('Today.','今天。'):days===1?say('Tomorrow.','明天。'):say(`In ${days} days.`,`${days} 天后。`),why:n.reason?reasonText(n.reason,lang):say('That is about when it starts to fade.','大约到那时候会开始忘。')}}
   again={weak.slice(0,3).map(({q,a})=>({id:q.id,title:loc(look.title),why:a.firstTry?say(`You used a hint for “${unmarked(loc(q.prompt))}”`,`做“${unmarked(loc(q.prompt))}”时看过提示`):say(`It took you ${a.attempts} tries: “${unmarked(loc(q.prompt))}”`,`这道题试了 ${a.attempts} 次：“${unmarked(loc(q.prompt))}”`),onOpen:()=>enter(jump(path,look.id))}))}
   resources={unit.resources?.map(r=>({title:loc(r.title),href:r.href,kind:r.kind==='video'?say('Video','视频'):say('Reading','阅读')}))} more={module.original?<Suspense fallback={null}><Videos id={unit.id} facts={module.videoFacts}/></Suspense>:undefined}/>
   <NextUp {...nextUnit} onFree={()=>setFree(true)}/></>;
 };
 const card=()=>{
  if(free)return <StepCard title={say('Free mode','自由模式')}><p>{say('Everything can be changed here. Nothing is asked and nothing is graded.','这里什么都可以改，没有题目，也不计分。')}</p>{view.free()}</StepCard>;
  if(easy)return <StepCard title={say('An easier example first','先看一个简单的例子')}>{view.remedy()}</StepCard>;
  const locked=rec.finished.includes(def.id);
  return <StepCard title={loc(def.title)}>
   {path.skipped.length>0&&(def.kind==='practice'||def.kind==='posttest')&&<Feedback tone="note" title={say('You already know the basics, so we skipped ahead','基础部分你已经会了，直接进入练习')}><div><button className="u-button" onClick={()=>enter(showSkipped(path))}>{say('Show me everything','想看完整过程')}</button></div></Feedback>}
   {def.kind!=='recap'&&text}{tips.text&&<CoachMark onDone={tips.done}>{tips.text}</CoachMark>}
   {def.kind==='explain'&&guessed()}{view.view(def)}
   {def.kind==='intro'&&<Goals items={unit.goals.map(loc)}/>}
   {def.kind==='predict'&&def.questions!.map(q=><PredictQuestion key={q.id} prompt={loc(q.prompt)} choices={choices(q)} value={rec.guesses[q.id]??null} locked={locked} onPick={v=>update(r=>({...r,guesses:{...r.guesses,[q.id]:v}}))}/>)}
   {def.kind==='practice'&&<>{passed&&!checked&&!pick&&<Feedback tone="correct" title={say('You finished this step','这一步已经做完了')}><div><button className="u-button" onClick={again}>{say('Practise again','再练一次')}</button></div></Feedback>}<PracticeLadder ladder={checked?{...rec.ladder,level,moved:null,done:false}:{...rec.ladder,level}} levels={levels.slice(0,def.questions!.length)}>{question}</PracticeLadder></>}
   {def.kind==='posttest'&&<>{def.questions!.length>1&&<p className="u-muted">{say(`Question ${post+1} of ${def.questions!.length}`,`第 ${post+1} 题，共 ${def.questions!.length} 题`)}</p>}{question}</>}
   {def.kind==='recap'&&recap()}
  </StepCard>;
 };
 const setLanguage=useLanguageStore(s=>s.setLanguage),setPrefs=usePreferences(p=>p.update),content=contentById(unit.id)!;
 const redo=()=>{update(r=>({...r,touched:r.touched.filter(x=>x!==def.id),finished:r.finished.filter(x=>x!==def.id),guesses:Object.fromEntries(Object.entries(r.guesses).filter(([k])=>!def.questions?.some(q=>q.id===k))),ladder:def.kind==='practice'?startLadder():r.ladder}));setLevel(def.kind==='practice'?0:level);enter(path);};
 const restart=()=>{const r=blank(unit.steps[0].id);setRec(r);setLevel(0);setFree(false);enter(toPath(unit.steps,r));};
 const menu:MenuItem[]=[
  ...(free?[]:[{id:'free',label:say('Free mode','自由模式'),detail:say('Every control, no questions','所有功能都能用，没有题目'),onPick:()=>setFree(true)}]),...(view.menu??[]),
  {id:'progress',label:say('My progress in this unit','我在本单元的进度'),detail:say('Answers, time, save or clear','答题、用时、导出或清除'),onPick:()=>go(`/me/unit/${unit.id}`)},
  {id:'redo',label:say('Redo this step','重做这一步'),onPick:redo},{id:'restart',label:say('Start this unit again','重新学这个单元'),detail:say('Your review schedule stays as it is','复习安排不受影响'),onPick:restart},
  ...(tips.available?[{id:'tips',label:say('Show the tips again','重新显示小提示'),onPick:()=>setPrefs({tips:true,tipsSeen:[]})}]:[]),
  {id:'language',label:lang==='zh-CN'?'English':'中文',detail:say('Change the language of the whole site','切换整个网站的语言'),onPick:()=>setLanguage(lang==='zh-CN'?'en':'zh-CN')},
  ...(module.original?[{id:'original',label:say('Original lab page','原来的实验页'),detail:STATIC?say('The page this unit had before','这个单元以前的页面'):say('The page this unit had before, with account course and AI requests','这个单元以前的页面，含账号课程和 AI 功能'),href:module.original}]:[]),
  {id:'report',label:say('Report a mistake','报告内容错误'),onPick:()=>{setExtra({title:say('Report a mistake','报告内容错误'),node:<Suspense fallback={null}><Report unit={unit.id} step={def.id}/></Suspense>});setSheet('extra');}},
 ];
 useKeys({off:!!sheet||asking,right:!asked&&!free&&def.kind!=='recap'&&!action.disabled&&!['lab','code'].includes(def.kind)?action.onPress:undefined,left:!free&&path.index>0&&!['lab','code'].includes(def.kind)?()=>enter(back(path)):undefined,hint:asked?.hints?()=>{setHintOpen(!hintOpen);setHint(Math.max(1,hint));}:undefined,redo:free?undefined:redo});
 const place=stepName(step.kind,say);
 useEffect(()=>{document.title=`${loc(unit.title)} · ${place} · VibeLearning`;return()=>{document.title='VibeLearning';};},[lang,place]); // eslint-disable-line react-hooks/exhaustive-deps
 return <UnitShell title={loc(unit.title)} path={path} onJump={id=>{setFree(false);enter(jump(path,id));}} onLeave={()=>go(`/catalog/${subjectById(content.subject)!.id}`)} onBack={free?()=>setFree(false):path.index?()=>enter(back(path)):undefined} wide={free||easy||['visualize','explore','lab','code'].includes(def.kind)||module.wide?.includes(def.id)} sheet={sheet} onSheet={setSheet} extra={extra} action={action} menu={menu}
  hint={asked?.hints?{open:hintOpen,onToggle:()=>{setHintOpen(!hintOpen);setHint(Math.max(1,hint));}}:undefined}
  about={<><ReviewStatus c={content} long/><p>{say('The text in this new version was written by AI and has not been checked by a person yet. Numbers come from the calculation behind each picture.','新版页面的文字由 AI 编写，尚未经过人工审核。数字来自图背后的计算。')}</p><p>{loc(unit.limits)}</p><p className="u-keys">{say('On a keyboard: ← → change the step, Space plays, H shows a hint, R starts this step again.','用键盘时：← → 换步，空格播放，H 看提示，R 重做这一步。')}</p><p>{say('What you do here is saved in this browser. Finishing a unit shows that you worked through it; it is not a certificate.','你的学习记录保存在这个浏览器里。学完只表示你走完了这些步骤，不是证书。')}</p></>}
  tutor={{open:asking,onToggle:()=>setAsking(!asking),panel:<AiTutorPanel turns={turns} suggestions={(free?[]:def.aiContext.suggestions).map(s=>({id:s.state?STATE_ID:s.faq!,text:loc(s.text)}))} onPick={(id,t)=>say2(t,answerDirect(id,context,unit.faq,explain))} onAsk={askTutor}
   note={STATIC?say('Answers come from this lesson. Your questions stay on this device. The full version can also ask an AI.','回答来自本课内容，你的问题不会离开这台设备。完整版可以向 AI 提问。'):say('Answers come from this lesson. Your questions stay on this device. Asking an AI is not switched on.','回答来自本课内容，你的问题不会离开这台设备。向 AI 提问的功能还没有开启。')}/>}}>{card()}</UnitShell>;
}

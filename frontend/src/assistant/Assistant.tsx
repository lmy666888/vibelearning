import {STATIC} from '../deployment';
import {legacyContext} from '../learningContext/context';
import {ProcessReview} from '../learningContext/ProcessReview';
import {track,scopeFor,meaningfulInteraction,lengthBucket,latencyBucket} from '../analytics';
import {ContentReviewNotice} from '../intelligence/ContentReviewNotice';
import {MockGatewayAccess} from './MockGatewayAccess';
import {ExternalPreviewAccess} from './ExternalPreviewAccess';
import {useEffect,useRef,useState} from 'react';
import {useLocale,t} from '../i18n/index';
import {knowledgeTopics,type KnowledgeTopicId} from '../intelligence/knowledge';
import type {LabId} from '../platform/contracts';
import {withTutorDeadline} from '../platform/tutor';
import {buildSnapshot,createExplanationProvider,type Answer,type Snapshot} from './core';
import './assistant.css';
import {LearningLoop} from '../learningLoop/LearningLoop';
export interface AssistantProps {labId:LabId;topicId:KnowledgeTopicId|null;readParameters:()=>unknown;contextVersion?:string}
export function Assistant({labId,topicId,readParameters,contextVersion}:AssistantProps){
 const language=useLocale(),zh=language==='zh-CN',button=useRef<HTMLButtonElement>(null),input=useRef<HTMLTextAreaElement>(null),active=useRef<AbortController|null>(null),serial=useRef(0);
 const [minimized,setMinimized]=useState(false),[open,setOpen]=useState(false),[question,setQuestion]=useState(''),[pending,setPending]=useState(false),[answer,setAnswer]=useState<Answer|null>(null),[captured,setCaptured]=useState<Snapshot|null>(null),[error,setError]=useState(false);
 const topic=knowledgeTopics.find(topic=>topic.id===topicId&&topic.subject===labId&&topic.available)??null;
 function close(){cancel();setOpen(false);setMinimized(false);setAnswer(null);setCaptured(null);setQuestion('');button.current?.focus();}
 function cancel(){serial.current++;active.current?.abort();active.current=null;setPending(false);}
 useEffect(()=>{cancel();setAnswer(null);setCaptured(null);setError(false);return()=>{serial.current++;active.current?.abort();};},[labId,topicId]);
 useEffect(()=>{cancel();setError(false);if(!captured||!answer){setAnswer(null);setCaptured(null);return;}const controller=new AbortController(),id=++serial.current;active.current=controller;const snapshot=buildSnapshot(labId,captured.request.context.topicId,language,captured.request.question,captured.parameters);void createExplanationProvider(snapshot).respond(snapshot.request,controller.signal).then(result=>{if(serial.current===id){setCaptured(snapshot);setAnswer(result);active.current=null;}}).catch(()=>{if(serial.current===id&&!controller.signal.aborted){setError(true);active.current=null;}});return()=>controller.abort();},[language]);
 useEffect(()=>{if(open){input.current?.focus();const scope=topic&&scopeFor(topic.id);if(scope)track('concept_opened',scope);}},[open]);
 async function submit(e:React.FormEvent){e.preventDefault();if(active.current||!topic)return;const controller=new AbortController(),id=++serial.current;active.current=controller;setPending(true);setError(false);setAnswer(null);const started=performance.now(),scope=scopeFor(topic.id);meaningfulInteraction();if(scope)track('tutor_prompt_submitted',{...scope,lengthBucket:lengthBucket(question.length)});
 try{const snapshot=buildSnapshot(labId,topic.id,language,question,readParameters());setCaptured(snapshot);const provider=createExplanationProvider(snapshot);const result=await withTutorDeadline(signal=>provider.respond(snapshot.request,signal),3000,controller.signal);if(serial.current===id&&!controller.signal.aborted){setAnswer(result);if(scope)track('tutor_response_received',{...scope,result:result.kind==='reviewed'?'supported':result.kind==='clarification'?'clarification':'unsupported',latencyBucket:latencyBucket(performance.now()-started),provider:'local_deterministic'});}}
 catch{if(serial.current===id&&!controller.signal.aborted){setError(true);if(scope)track('tutor_response_received',{...scope,result:'failure',latencyBucket:latencyBucket(performance.now()-started),provider:'local_deterministic'});}}
 finally{if(serial.current===id){active.current=null;setPending(false);}}
 }

 const say=(en:string,cn:string)=>zh?cn:en;
 return <section data-phase={!topic||error||answer?.kind==='unsupported'||answer?.kind==='clarification'?'Unavailable':pending?'Explaining':answer?'ResourcesAvailable':question.trim()?'Asking':'Exploring'} className="universal-assistant" onKeyDown={e=>{if(e.key==='Escape'&&open){e.preventDefault();close();}}} aria-label={say('Learning Assistant','学习助手')}>
 <button ref={button} aria-expanded={open&&!minimized} onClick={()=>{if(minimized){setMinimized(false);return;}if(open){cancel();setAnswer(null);setCaptured(null);setQuestion('');}setOpen(!open);}}>{say('Learning Assistant','学习助手')}</button>
 {open&&<div hidden={minimized}><h2>{say('Learning Assistant','学习助手')}</h2><p>{say('Local reviewed knowledge · no live AI, search, or automatic question storage. Reading is not evidence of mastery.','本地知识讲解 · 无实时 AI、搜索或问题自动保存。阅读不构成掌握证据。')}</p>
 <p>{say('Current topic','当前主题')}: {topic?t(topic.titleKey):say('No reviewed topic mapping for this experiment.','本实验暂无已审核主题映射。')}</p>
 {topic&&<form onSubmit={submit}><label>{say('Supported concept','支持的概念')}<select aria-label={say('Supported concept','支持的概念')} value={topic.conceptIds[0]} disabled>{topic.conceptIds.map(id=><option key={id} value={id}>{t(topic.titleKey)}</option>)}</select></label><button type="button" disabled={pending} onClick={()=>setQuestion((zh?{'function-translations':'函数水平平移','secant-derivative':'割线与导数','signed-area':'有向面积与积分','charge-direction':'负电荷电场力方向','saved-successor':'链表反转保存后继'}:{'function-translations':'horizontal shift','secant-derivative':'secant derivative','signed-area':'signed area','charge-direction':'negative charge electric force','saved-successor':'saved successor next pointer'} as const)[topic.conceptIds[0]])}>{say('Use selected concept','使用所选概念')}</button><label>{say('Your learning question','你的学习问题')}<textarea ref={input} maxLength={2000} rows={3} value={question} onChange={e=>setQuestion(e.target.value)} required disabled={pending}/></label><p>{question.length}/2000</p><button type="submit" disabled={pending||!question.trim()}>{say('Ask locally','本地提问')}</button><button type="button" disabled={!pending} onClick={cancel}>{say('Cancel request','取消请求')}</button></form>}
 {!STATIC&&topic&&<ExternalPreviewAccess key={`${topicId}:${language}:${question}`} capture={()=>buildSnapshot(labId,topic.id,language,question,readParameters())}/>}
 {!STATIC&&topic&&<MockGatewayAccess key={`mock:${topicId}:${language}:${question}:${contextVersion??''}`} capture={()=>buildSnapshot(labId,topic.id,language,question,readParameters())}/>}
 {pending&&<p role="status">{say('Looking up reviewed knowledge…','正在匹配本地知识…')}</p>}{error&&<p role="alert">{say('Could not process this request. Check the question or try again.','本次处理失败，请检查问题或重试。')}</p>}
 {answer&&captured&&<article data-testid="assistant-answer"><h3>{answer.label}</h3><p>{say('Submitted snapshot; later parameter edits do not change this answer.','基于提交时快照；后续参数修改不会改变本次回答。')}</p><p>{captured.request.question}</p><p>{answer.text}</p>{answer.review&&<ContentReviewNotice review={answer.review}/>}
 {answer.conceptId&&<p>{say('Matched concept','匹配概念')}: <code>{answer.conceptId}</code> · <code>{answer.explanationId}</code></p>}
 <ProcessReview/><details><summary>{say('Shared learning context','共享学习上下文')}</summary><pre>{JSON.stringify(legacyContext(captured),null,2)}</pre></details>
 <details><summary>{say('Approved context snapshot','白名单上下文快照')}</summary><pre data-testid="assistant-context">{JSON.stringify(captured,null,2)}</pre></details>
 {answer.kind==='reviewed'&&<LearningLoop key={answer.conceptId} answer={answer} snapshot={captured} onPractice={()=>setMinimized(true)}/>}
 </article>}
 <button onClick={close}>{say('Close assistant','关闭助手')}</button>
 </div>}
 </section>;
}

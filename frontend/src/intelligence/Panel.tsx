import {ContentReviewNotice} from './ContentReviewNotice';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useStore} from 'zustand';
import {t,useLocale} from '../i18n/index';
import type {Lesson} from '../learning/progress';
import type {Stage} from '../math/curriculum';
import {knowledgeForLesson} from './knowledge';
import {evidence} from './evidence';
import {analyzeEvidence,type Diagnosis} from './diagnosis';
import {CuratedResourceProvider,canonicalURL,type Recommendation,type LearningResourceProvider} from './resources';
import {VideoArea} from './VideoArea';
import {ReassessmentArea} from './ReassessmentArea';
import './intelligence.css';
const provider=new CuratedResourceProvider();
export function LearningIntelligencePanel({lesson,onReturn,educationStage,resourceProvider=provider}:{lesson:Lesson;resourceProvider?:LearningResourceProvider;onReturn:()=>void;educationStage?:Stage|'unspecified'}){
 const resourceHeading=useRef<HTMLHeadingElement>(null);
 const language=useLocale(),state=useStore(evidence.store),topic=knowledgeForLesson(lesson),[analysis,setAnalysis]=useState<Diagnosis|null>(null),[snapshot,setSnapshot]=useState(''),[recommendations,setRecommendations]=useState<readonly Recommendation[]>([]),[loading,setLoading]=useState(false),[failed,setFailed]=useState(false),[confirm,setConfirm]=useState(false);
 const signature=state.events.map(e=>e.id).join(',');useEffect(()=>evidence.load(),[]);
 useEffect(()=>{setAnalysis(null);setRecommendations([]);setSnapshot('');},[state.epoch,lesson]);
 const relevant=useMemo(()=>state.events.filter(e=>e.lessonId===lesson),[state.events,lesson]);
 useEffect(()=>{if(!analysis||analysis.state==='insufficient'){setRecommendations([]);return;}let current=true;setLoading(true);setFailed(false);resourceProvider.recommend({topicId:topic.id,conceptIds:analysis.hypotheses.map(h=>h.conceptId),misconceptionIds:analysis.hypotheses.map(h=>h.misconceptionId),language,educationStage}).then(rows=>{if(current)setRecommendations(rows);}).catch(()=>{if(current){setFailed(true);setRecommendations([]);}}).finally(()=>{if(current)setLoading(false);});return()=>{current=false;};},[analysis,language,educationStage,topic.id,resourceProvider]);
 function analyze(){setAnalysis(analyzeEvidence(state.events,lesson));setSnapshot(signature);}
 return <aside className="learning-intelligence" aria-label={t('intelligence:title')}><h2>{t('intelligence:title')}</h2><p>{t('intelligence:local_rules')}</p><p>{t('intelligence:data_note')}</p><p>{t(topic.titleKey)} · {t('intelligence:evidence_count',{count:relevant.length})}</p>
 <div className="intelligence-actions"><button disabled={state.blocked} onClick={analyze}>{t('intelligence:analyze')}</button><button onClick={()=>setConfirm(true)}>{t('intelligence:reset_evidence')}</button><button onClick={onReturn}>{t('intelligence:return')}</button></div>
 {confirm&&<div role="group" aria-label={t('intelligence:reset_evidence')}><p>{t('intelligence:reset_note')}</p><button onClick={()=>{evidence.reset();setConfirm(false);}}>{t('intelligence:confirm_reset')}</button><button onClick={()=>setConfirm(false)}>{t('intelligence:cancel')}</button></div>}
 {(state.blocked||state.saveError)&&<p role="alert">{t(state.blocked?'intelligence:storage_blocked':'intelligence:save_error')}</p>}
 {analysis&&snapshot!==signature&&<p role="status">{t('intelligence:stale')}</p>}
 {!analysis&&<p>{t('intelligence:not_analyzed')}</p>}{analysis?.state==='insufficient'&&<p role="status">{t('intelligence:insufficient')}</p>}
 {analysis?.hypotheses.map(h=><section key={h.misconceptionId} className="hypothesis"><h3>{t(`intelligence:misconception_${h.misconceptionId}`)}</h3><p>{t(h.rule.explanationKey)}</p><p><strong>{t('intelligence:uncertainty')}</strong> {t(`intelligence:confidence_${h.status}`)}</p><p>{t('intelligence:corrective_objective')}: {t(h.rule.objectiveKey)}</p><h4>{t('intelligence:supporting_evidence')}</h4><ul>{h.supportingEvidenceIds.map(id=>{const e=state.events.find(e=>e.id===id);if(!e)return <li key={id}>{t('intelligence:evidence_expired')}</li>;const isMath=e.lessonId.startsWith('math'),content=(key:string)=>t(isMath?`math:${e.lessonId}_${key}`:`common:journey_${e.lessonId}_${key}`),prefix=e.source==='prediction'?'prediction':'check';return <li key={id}><time dateTime={new Date(e.recordedAt).toISOString()}>{new Date(e.recordedAt).toLocaleString(language)}</time> · {t(`intelligence:source_${e.source}`)} · {t(`intelligence:outcome_${e.outcome}`)}<p>{content(prefix)}</p><p>{t('intelligence:selected_option')}: {content(`${prefix}_${e.outcome==='incorrect'?'wrong':'correct'}`)}</p><code>{e.checkpointId}</code></li>;})}</ul></section>)}
 {analysis?.state==='hypotheses'&&<section aria-label={t('intelligence:recommendations')}><h3 ref={resourceHeading} tabIndex={-1}>{t('intelligence:recommendations')}</h3><p>{t('intelligence:ranking_note')}</p>{loading&&<p role="status">{t('intelligence:loading_resources')}</p>}{failed&&<p role="alert">{t('intelligence:resource_error')}</p>}{!loading&&!failed&&!recommendations.length&&<p role="status">{t('intelligence:no_resources')}</p>}
 {recommendations.map(({resource:r,reasons,crossLanguage})=><article className="resource-card" key={r.id} data-testid={`resource-${r.id}`}><h4>{r.title}</h4><ContentReviewNotice review={r.review}/><p>{r.creator} · {r.provider==='youtube'?'YouTube':'Bilibili'} · {t(`intelligence:language_${r.language}`)}</p><p>{r.educationStages.map(stage=>t(`math:stage_${stage}`)).join(' · ')} · {t(topic.titleKey)}</p><p>{t(r.reasonKey)}</p><p>{t('intelligence:reason')}: {reasons.map(reason=>t(`intelligence:reason_${reason}`)).join(' · ')}</p>{crossLanguage&&<p>{t('intelligence:cross_language')}</p>}<p>{t('intelligence:metadata_note',{date:r.verifiedAt})}</p><p>{t(r.embedding==='youtube_official'?'intelligence:embed_available':'intelligence:external_only')}</p><a href={canonicalURL(r)} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{t('intelligence:open_original')}</a><VideoArea resource={r}/></article>)}
 </section>}
 <ReassessmentArea lesson={lesson} misconceptionId={analysis?.hypotheses[0]?.misconceptionId} onReturn={onReturn} resourcesAvailable={recommendations.length>0} onResources={()=>{resourceHeading.current?.scrollIntoView({block:'center'});resourceHeading.current?.focus();}}/>
 </aside>;
}

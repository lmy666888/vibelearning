import {track,scopeFor} from '../analytics';
import {ContentReviewNotice} from '../intelligence/ContentReviewNotice';
import {projectLearningSession} from '../platform/adapters/learningSession';
import {useEffect,useRef} from 'react';
import {t} from '../i18n/index';
import type {Answer,Snapshot} from '../assistant/core';
import {VideoArea} from '../intelligence/VideoArea';
import {ReassessmentArea} from '../intelligence/ReassessmentArea';
import {useLearningLoop} from './useLearningLoop';
/** Presentation of the existing loop; coordination is feature-local in useLearningLoop. */
export function LearningLoop({answer,snapshot,onPractice}:{answer:Answer;snapshot:Snapshot;onPractice:()=>void}){
 const {locale,phase,send,humanOnly,setHumanOnly,crossLanguage,setCrossLanguage,showAssessment,setAssessment,
  practiceAt,setSessionId,practiceUnavailable,events,rule,rows,session,feedback,
  eligible,observed,practice,assess}=useLearningLoop(answer,snapshot,onPractice);
 const say=(en:string,zh:string)=>locale==='zh-CN'?zh:en;
 const scope=scopeFor(snapshot.request.context.topicId);
 useEffect(()=>{if(scope)for(const row of rows)track('resource_recommended',{...scope,resourceId:row.resource.id});},[answer,locale,humanOnly]);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus();},[phase]);
 if(!rule||!answer.conceptId)return null;
 const {progress:domainProgress,snapshot:portableSession}=projectLearningSession(rule.lesson,events,session,rows.map(row=>row.resource.id));
 return <section aria-label={say('Learning loop','学习闭环')} data-testid="learning-loop" data-phase={phase} data-domain-subject={domainProgress.subjectId} data-progress-state={domainProgress.state} data-session-schema={portableSession?.schemaVersion}>
 {practiceUnavailable&&<p role="status">{say('This page has no existing lesson activity. Use local demo mode for guided practice; the current experiment has been preserved.','当前页面没有课程活动。请在本地演示模式使用引导练习；当前实验已保留。')}</p>}
 <h3 ref={heading} tabIndex={-1}>{say('Your next learning action','下一步学习行动')}</h3><p role="status">{say('Stage','阶段')}: <span>{say(({ResourcesAvailable:'Recommended resources',WatchingOrNavigating:'Resource opened',ReadyToPractice:'Ready to practice',Practicing:'Practicing',Reassessing:'Reassessing',Completed:'Assessment workflow completed',NeedsReview:'Review needed'} as Partial<Record<typeof phase,string>>)[phase]??phase,({ResourcesAvailable:'推荐资源',WatchingOrNavigating:'资源已打开',ReadyToPractice:'准备练习',Practicing:'练习中',Reassessing:'再评估中',Completed:'评估流程已完成',NeedsReview:'需要复习'} as Partial<Record<typeof phase,string>>)[phase]??'学习中')}</span></p>
 <p>{say('Explore → Ask → Understand → Watch (optional) → Practice → Reassess → Next step','探索 → 提问 → 理解 → 观看（可选）→ 练习 → 再评估 → 下一步')}</p>
 {phase==='WatchingOrNavigating'?<><p>{say('Opening or loading a resource does not confirm watching or understanding. Completion is unknown. Your experiment remains mounted.','打开或加载资源不代表已观看或理解。完成情况未知；实验仍保留在当前页面。')}</p><button onClick={()=>send('return')}>{say('Return to Lab · Continue Practicing','返回实验 · 继续练习')}</button></>:null}
 {['ResourcesAvailable','NeedsReview','WatchingOrNavigating'].includes(phase)&&<><h4>{say('Curated educational resources','精选学习资源')}</h4>
 <label><input type="checkbox" checked={crossLanguage} onChange={e=>setCrossLanguage(e.target.checked)}/>{say('Include other languages (explicit opt-in)','包含其他语言资源（主动选择）')}</label>
 <label><input type="checkbox" checked={humanOnly} onChange={e=>setHumanOnly(e.target.checked)}/>{say('Only human-reviewed resources','仅显示完成人工教学审核的资源')}</label>
 {answer.resourcesFailed&&<p role="alert">{say('Resource lookup failed; explanation and practice remain available.','资源读取失败，讲解和练习仍可使用。')}</p>}
 {!rows.length&&<p>{say('No suitable reviewed resource is available. Continue with the local explanation and practice.','暂无符合筛选条件的已审核资源，可继续本地讲解和练习。')}</p>}
 {rows.map(row=><article key={row.canonicalId} data-testid={`loop-resource-${row.resource.id}`}><h4>{row.resource.title}</h4><ContentReviewNotice review={row.resource.review}/><p>{row.resource.creator} · {row.resource.language}</p><p>{t(row.resource.reasonKey)}</p><p>{say('Ranking: exact concept and objective/topic, strict language unless opted in; no popularity score. Difficulty metadata is unavailable.','排序依据：精确概念和目标主题，默认严格语言匹配；无热度评分。目录未提供难度信息。')}</p><p>{say('Source metadata checked; instructional human review:','来源元数据已核验；教学人工审核：')} {row.resource.humanReview==='reviewed'?say('reviewed','已审核'):say('pending','待完成')}</p>{row.crossLanguage&&<p>{t('intelligence:cross_language')}</p>}<p>{t('intelligence:metadata_note',{date:row.resource.verifiedAt})}</p><VideoArea resource={row.resource} onNavigate={()=>send('navigate')}/></article>)}
 <button onClick={practice}>{say('Go to existing lesson','前往现有课程')}</button></>}
 {['ReadyToPractice','Practicing','Completed','NeedsReview'].includes(phase)&&<><p>{say('Use the existing lesson prediction and experiment controls. The loop does not grade your activity.','使用现有课程预测题和实验控件；闭环协调器不对活动另行评分。')}</p><button onClick={practice}>{say('Continue Practicing','继续练习')}</button>{practiceAt!==null&&<p>{observed?say('A new lesson interaction was recorded by the existing engine.','现有引擎已记录新的课程交互。'):say('No new lesson evidence yet. Return to the lesson and submit or record an observation.','尚无新的课程证据，请回到课程作答或记录观察。')}</p>}<button disabled={!observed} onClick={assess}>{say('Continue to reassessment','继续再评估')}</button></>}
 <p>{say('Reassessment uses existing items and requires genuine prior learning evidence. Asking a question does not diagnose a misconception.','再评估沿用现有题目，并需要真实的先前学习证据；提问不会自动诊断误解。')}</p>
 <button onClick={()=>{if(showAssessment){setAssessment(false);send('return');}else assess();}}>{say('Open existing reassessment','打开现有再评估')}</button>
 {showAssessment&&<>{!eligible&&!session&&<p>{say('Complete a lesson prediction or comprehension check first. No prior error evidence is available; no assessment has been invented.','请先完成现有课程预测或理解题。当前没有先前错误证据，不会生成虚构评估。')}</p>}<ReassessmentArea onSessionChange={setSessionId} lesson={rule.lesson} misconceptionId={rule.id} onReturn={()=>{setAssessment(false);send('return');}} resourcesAvailable={rows.length>0} onResources={()=>{setAssessment(false);send('resources');heading.current?.focus();}}/></>}
 {showAssessment&&feedback&&session?.attempts.length!==0&&<aside aria-label={say('Evidence-based next step','基于证据的下一步')}><h4>{say('Next step from existing assessment evidence','根据现有评估证据推荐下一步')}</h4><p>{t(`intelligence:ra_signal_${feedback.signal}`)}</p><p>{t(`intelligence:ra_next_${feedback.next}`)}</p><p>{say('This is short-term local evidence, not a mastery certification or a video effect claim.','这只是本地短期证据，不是掌握认证，也不证明视频造成了改善。')}</p></aside>}
 </section>;
}

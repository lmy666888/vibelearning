import {useCourseMode,useCourseSnapshot} from '../../learning/courses/bridge';
import {numericItem,L} from '../../learning/courses/contracts';
import {ProPracticePanel} from '../../teaching/PracticePanel';
import {ExpandedMath} from './ExpandedMath';
import {extensionTopics} from '../../platform/extensionCurriculum';
import {VisualModuleAccess} from '../../visualModules/Access';
import {DerivativePath} from '../../demo/DerivativePath';
import {track,scopeFor,meaningfulInteraction} from '../../analytics';
import {AssistantAccess} from '../../assistant/Access';
import {useEffect,useMemo,useState,useRef} from 'react';
import {useStore} from 'zustand';
import {t,useLocale} from '../../i18n/index';
import {LearningJourney} from '../../learning/Journey';
import {ContextTutor} from '../../learningContext/ContextTutor';
import {baseContext} from '../../learningContext/context';
import {activityRecords} from '../../learning/activityRecords';
import {SessionReview} from '../../learning/SessionReview';
import {ExerciseDiscovery} from '../../exercises/ExerciseDiscovery';
import {NumericPractice} from './NumericPractice';
import {journey} from '../../learning/progress';
import {topics,topic,stages,recommendedTopics,type TopicId,type Stage} from '../curriculum';
import {createMathWorkspace,lessonSetup,lessonEvidence,animatedProbe,type MathState} from '../state';
import {families,functionParameters,type FunctionModel} from '../core/functions';
import {methods} from '../core/calculus';
import {display,limitDisplay} from '../core/analysis';
import {initialViewport,pan,zoom} from '../core/viewport';
import {CartesianGraph} from '../visualization/CartesianGraph';
import {computeMath} from '../models';
import {useAnimationFrames} from '../visualization/animation';
import '../../workspace/workspace.css';
import './math.css';
import {NumberControl} from '../visualization/ParameterControl';
function LegacyMathLab(){
 const accountMode=useCourseMode();const locale=useLocale();const [workspace]=useState(()=>createMathWorkspace()),{state:s,loaded,blocked,error}=useStore(workspace.store),[playing,setPlaying]=useState(false),[confirm,setConfirm]=useState(false);
 useEffect(()=>{workspace.load();activityRecords.load();const read=()=>{const id=new URLSearchParams(location.search).get('topic');if(topics.some(t=>t.id===id)){setPlaying(false);workspace.update({topic:id as TopicId});}};read();window.addEventListener('popstate',read);return()=>window.removeEventListener('popstate',read);},[workspace]);
 const change=(patch:Partial<MathState>)=>workspace.update(patch),modelChange=(patch:Partial<FunctionModel>)=>change({model:{...s.model,...patch}});
 useAnimationFrames(playing,elapsed=>change({probe:animatedProbe(elapsed)}));
 const output=useMemo(()=>computeMath(s),[s]),{scene,analysis:results,convergence:conv}=output,current=topic(s.topic),lesson=current.lessonIds[0];
 function selectTopic(id:TopicId){setPlaying(false);journey.store.setState(old=>({epoch:old.epoch+1}));change({topic:id});const url=new URL(location.href);url.searchParams.set('topic',id);if(url.searchParams.has('course'))url.searchParams.set('course',id);history.pushState(null,'',url.pathname+url.search);window.dispatchEvent(new PopStateEvent('popstate'));}
 function setup(practice=false){setPlaying(false);change(lessonSetup(s.topic,practice));}
 function record(practice=false){const state=workspace.store.getState().state;return state.topic===s.topic&&lessonEvidence(state,practice);}
 const dirtyControl=useRef(false),analyticsScope=scopeFor(s.topic);
 function commitControl(){if(dirtyControl.current){dirtyControl.current=false;interact('parameter_commit');}}
 useEffect(()=>{if(loaded&&analyticsScope)track('concept_opened',analyticsScope);},[s.topic,loaded]);
 function interact(action:'parameter_commit'|'graph_gesture'){meaningfulInteraction();if(analyticsScope){track('experiment_started',analyticsScope);track('experiment_interacted',{...analyticsScope,action});}}
 const n=(key:string)=>t(`math:${key}`),limitText=(value:ReturnType<typeof limitDisplay>)=>t(`math:${value.key}`,{value:value.value});
 const inline=useStore(journey.store,j=>j.progress.mode==='guided'&&[3,4].includes(j.progress.lessons[lesson].step));
 const signature=JSON.stringify(s),revision=useRef({signature:'',n:0});if(revision.current.signature!==signature)revision.current={signature,n:revision.current.n+1};
 const context=baseContext(s.topic,locale,{...s.model,a:s.a,h:s.h,lower:s.lower,upper:s.upper,subdivisions:s.subdivisions,probe:s.probe},revision.current.n);
 useCourseSnapshot({version:1,running:results.slopes.numerical===null||Math.abs(results.slopes.numerical)>1e9,context,explorationKey:JSON.stringify({model:s.model,a:s.a,h:s.h,probe:s.probe}),checkpoint:{model:s.model,a:s.a,h:s.h,probe:s.probe},restoreCheckpoint:cp=>workspace.update({model:cp.model as FunctionModel,a:cp.a as number,h:cp.h as number,probe:cp.probe as number}),prediction:numericItem('math-derivatives:prediction:v1',L('Predict the displayed secant slope.','预测当前割线斜率。'),results.slopes.numerical!==null&&Math.abs(results.slopes.numerical)<=1e9?results.slopes.numerical:0),practice:numericItem('math-derivatives:practice:v1',L('For f(x)=x², a=1, h=0.01, calculate the secant slope.','f(x)=x²，a=1，h=0.01，计算割线斜率。'),2.01)},loaded&&s.topic==='math-derivatives');
 const nextHref=`/?demo=local&lab=math&topic=${topics[(topics.findIndex(t=>t.id===s.topic)+1)%topics.length].id}`;
 const activityView=( <div className="math-layout"><section id="math-controls" onChangeCapture={()=>{dirtyControl.current=true;}} onBlur={commitControl} onPointerUp={commitControl} className="math-controls" aria-label={n('controls')}><h2>{n('controls')}</h2><label>{n('family')}<select aria-label={n('family')} value={s.model.family} onChange={e=>modelChange({family:e.target.value as FunctionModel['family']})}>{families.map(f=><option key={f} value={f}>{n(`family_${f}`)}</option>)}</select></label>
 {functionParameters.map(rule=><NumberControl key={rule.key} label={n(rule.key)} value={s.model[rule.key]} min={rule.min} max={rule.max} step={rule.step} onChange={value=>modelChange({[rule.key]:value})}/>)}
 <p>{n('transform_help')}</p><NumberControl label={n('probe')} value={s.probe} min={-20} max={20} step={.05} onChange={probe=>change({probe})}/>
 <button onClick={()=>setPlaying(!playing)} aria-pressed={playing}>{n(playing?'pause_animation':'animate')}</button>
 {s.topic==='math-derivatives'&&<><NumberControl label={n('point_a')} value={s.a} min={-20} max={20} step={.1} onChange={a=>change({a})}/><NumberControl label={n('interval_h')} value={s.h} min={-2} max={2} step={.01} onChange={h=>change({h})}/><label><input type="checkbox" checked={s.showDerivative} onChange={e=>change({showDerivative:e.target.checked})}/>{n('show_derivative')}</label></>}
 {s.topic==='math-integrals'&&<><NumberControl label={n('lower')} value={s.lower} min={-20} max={20} step={.1} onChange={lower=>change({lower})}/><NumberControl label={n('upper')} value={s.upper} min={-20} max={20} step={.1} onChange={upper=>change({upper})}/><NumberControl label={n('subdivisions')} value={s.subdivisions} min={1} max={256} step={1} onChange={subdivisions=>change({subdivisions})}/><label>{n('method')}<select aria-label={n('method')} value={s.method} onChange={e=>change({method:e.target.value as MathState['method']})}>{methods.map(method=><option key={method} value={method}>{n(`method_${method}`)}</option>)}</select></label></>}
 <button onClick={()=>setConfirm(true)}>{n('reset_workspace')}</button>{confirm&&<div role="group" aria-label={n('reset_workspace')}><p>{n('reset_note')}</p><button onClick={()=>{setPlaying(false);workspace.reset();if(accountMode)workspace.update({topic:'math-derivatives'});setConfirm(false);}}>{n('confirm_reset')}</button><button onClick={()=>setConfirm(false)}>{n('cancel')}</button></div>}
 </section><section id="math-visual" onPointerUp={e=>{if((e.target as Element).closest('svg,.math-buttons'))interact('graph_gesture');}} onKeyUp={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))interact('graph_gesture');}} className="math-visual" aria-label={n('visualization')}><h2>{t(current.titleKey)}</h2><code className="math-formula">{results.formula}</code>
 {error&&<p role="alert">{n(error)}</p>}{blocked&&<p role="note">{n('storage_readonly')}</p>}
 <div className="math-buttons"><button onClick={()=>change({viewport:zoom(s.viewport,.8)})}>{n('zoom_in')}</button><button onClick={()=>change({viewport:zoom(s.viewport,1.25)})}>{n('zoom_out')}</button><button onClick={()=>change({viewport:pan(s.viewport,-.2,0)})}>{n('pan_left')}</button><button onClick={()=>change({viewport:pan(s.viewport,.2,0)})}>{n('pan_right')}</button><button onClick={()=>change({viewport:{...initialViewport}})}>{n('reset_view')}</button></div>
 <CartesianGraph scene={scene} viewport={s.viewport} label={n('graph')} help={n('graph_help')} readoutLabel={n('coordinate_readout')} onViewport={viewport=>change({viewport})} onInspect={x=>change(s.topic==='math-derivatives'?{a:Math.max(-20,Math.min(20,x)),probe:Math.max(-20,Math.min(20,x))}:{probe:Math.max(-20,Math.min(20,x))})} onMovePoint={s.topic==='math-derivatives'?x=>change({a:Math.max(-20,Math.min(20,x)),probe:Math.max(-20,Math.min(20,x))}):undefined}/>
 <p>{n('legend')}</p><dl className="math-results"><div><dt>{n('inspected_point')}</dt><dd data-testid="math-point">({display(s.probe)}, {display(results.point)}) {results.point===null?n('undefined'):''}</dd></div><div><dt>{n('y_intercept')}</dt><dd>{display(results.intercept)} {results.intercept===null?n('undefined'):''}</dd></div><div><dt>{n('roots')}</dt><dd data-testid="math-roots">{results.roots.notIsolated?n('nonisolated_roots'):results.roots.values.map(display).join(', ')||n('no_roots')}{results.roots.truncated&&` · ${n('truncated')}`}</dd></div></dl>
 <p>{n(`domain_${s.model.family}`)}</p><p>{n('undefined_note')}</p>
 {s.topic==='math-derivatives'&&<section aria-label={n('derivative_analysis')}><h3>{n('derivative_analysis')}</h3><dl className="math-results"><div><dt>{n('difference_quotient')}</dt><dd data-testid="math-secant">{display(results.slopes.numerical)}</dd></div><div><dt>{n('analytic_derivative')}</dt><dd data-testid="math-derivative">{display(results.slopes.analytical)}</dd></div><div><dt>{n('one_sided_slopes')}</dt><dd>{display(results.slopes.left)} / {display(results.slopes.right)}</dd></div><div><dt>{n('left_limit')}</dt><dd>{limitText(limitDisplay(results.limits.left))}</dd></div><div><dt>{n('right_limit')}</dt><dd>{limitText(limitDisplay(results.limits.right))}</dd></div><div><dt>{n('two_sided_limit')}</dt><dd data-testid="math-limit">{limitText(limitDisplay(results.limits.twoSided))}</dd></div></dl>{results.slopes.analytical===null&&<p role="status">{n('no_derivative')}</p>}{results.slopes.numerical===null&&Math.abs(s.h)>=1e-7&&<p role="status">{n('undefined_secant')}</p>}{Math.abs(s.h)<1e-7&&<p role="status">{n('small_h')}</p>}<p data-testid="math-snapshot-explanation">{locale==='zh-CN'?`当前 a=${s.a}、h=${s.h}：割线斜率 ${display(results.slopes.numerical)}，解析切线斜率 ${display(results.slopes.analytical)}。比较改变 h 前后的差异；未定义值不视为可微证明。`:`At a=${s.a}, h=${s.h}: secant slope ${display(results.slopes.numerical)}, analytical tangent slope ${display(results.slopes.analytical)}. Compare after changing h; undefined values do not establish differentiability.`}</p><p>{n('derivative_help')}</p></section>}
 {results.integral&&<section aria-label={n('integral_analysis')}><h3>{n('integral_analysis')}</h3>{!results.integral.valid?<p role="alert">{n(results.integral.reason)}</p>:<><dl className="math-results"><div><dt>{n('signed_estimate')}</dt><dd data-testid="math-integral">{display(results.integral.signed)}</dd></div><div><dt>{n('geometric_estimate')}</dt><dd>{display(results.integral.geometric)}</dd></div><div><dt>{n('analytic_reference')}</dt><dd>{display(results.integral.reference)}</dd></div><div><dt>{n('absolute_error')}</dt><dd>{display(results.integral.error)}</dd></div></dl><p>{n('integral_help')}</p><h4>{n('convergence')}</h4>{conv&&<CartesianGraph scene={conv.scene} viewport={conv.viewport} label={n('convergence_graph')} help={n('convergence_help')} readoutLabel=""/>}<table><thead><tr><th>n</th><th>{n('signed_estimate')}</th><th>{n('absolute_error')}</th></tr></thead><tbody>{results.convergence.map(row=><tr key={row.n}><th>{row.n}</th><td>{display(row.value)}</td><td>{display(row.error)}</td></tr>)}</tbody></table></>}</section>}
 <aside className="math-guidance"><h3>{n('offline_guide')}</h3><p>{n(s.topic==='math-functions'?'transform_help':s.topic==='math-derivatives'?'derivative_help':'integral_help')}</p><p>{n('offline_note')}</p></aside>
 </section></div>);
 if(!loaded)return <p role="status">{n('loading')}</p>;
 return <div className="math-lab"><header><h1>{n('lab')}</h1><p>{n('intro')}</p></header>
 <VisualModuleAccess kind="unit-circle"/>{s.topic==='math-derivatives'&&<DerivativePath/>}
 <section className="math-topics" aria-label={n('topics')}><label>{n('education_stage')}<select aria-label={n('education_stage')} value={s.stage} onChange={e=>change({stage:e.target.value as Stage|'unspecified'})}><option value="unspecified">{n('stage_unspecified')}</option>{stages.map(stage=><option key={stage} value={stage}>{n(`stage_${stage}`)}</option>)}</select></label><p>{n('stage_note')}</p>
 <nav aria-label={n('topics')}>{topics.map(item=><button key={item.id} aria-pressed={s.topic===item.id} onClick={()=>selectTopic(item.id)}>{t(item.titleKey)}</button>)}</nav><p>{n('stage_suggestions')}: {recommendedTopics(s.stage).map(item=>t(item.titleKey)).join(' · ')||n('no_stage_match')}</p><p>{t(current.descriptionKey)}</p><p>{n('prerequisites')}: {current.prerequisites.map(id=>t(topic(id).titleKey)).join(' · ')||n('none')}</p></section>
 <AssistantAccess contextVersion={JSON.stringify({...s.model,a:s.a,h:s.h,lower:s.lower,upper:s.upper,subdivisions:s.subdivisions,probe:s.probe})} labId="math" topicId={s.topic} readParameters={()=>{const current=workspace.store.getState().state;return {...current.model,a:current.a,h:current.h,lower:current.lower,upper:current.upper,subdivisions:current.subdivisions,probe:current.probe};}}/>
 {!accountMode&&<div id="math-lesson"><LearningJourney key={lesson} lesson={lesson} analysisContext={context} educationStage={s.stage} setup={()=>setup()} observe={record} practice={()=>{}} onPracticeSetup={()=>setup(true)} nextHref={nextHref} activitySlot={activityView} practiceSlot={<><NumericPractice key={lesson} topic={s.topic} context={context} onCorrect={()=>journey.update(lesson,{check:true})}/><ExerciseDiscovery context={context}/></>} reviewSlot={<SessionReview context={context} objective={t(`math:${lesson}_objective`)} nextHref={nextHref}/>} tutorSlot={<><ProPracticePanel context={context}/><ContextTutor context={context}/></>} onReset={()=>activityRecords.reset(context.activityId)} onProcess={(kind,outcome,value)=>activityRecords.append(context,kind,outcome,value??null,`${lesson}-${kind}-v1`)}/></div>}
 {accountMode?activityView:inline?null:activityView}</div>;
}

/** Additive topic routing keeps the historical workspace/lesson owner unchanged. */
export function MathLab(){
 const locale=useLocale(),[id,setId]=useState(()=>new URLSearchParams(location.search).get('topic'));
 useEffect(()=>{const read=()=>setId(new URLSearchParams(location.search).get('topic'));window.addEventListener('popstate',read);return()=>window.removeEventListener('popstate',read);},[]);
 const expanded=extensionTopics.some(t=>t.subject==='math'&&t.id===id);
 return <><nav className="model-workspace model-actions" aria-label={locale==='zh-CN'?'数学课程扩展':'Math curriculum extensions'}><a href="/?demo=local&lab=math&topic=math-derivatives">{locale==='zh-CN'?'函数、导数、积分':'Functions, derivatives & integrals'}</a>{extensionTopics.filter(t=>t.subject==='math').map(t=><a key={t.id} href={`/?demo=local&lab=math&topic=${t.id}`} aria-current={id===t.id?'page':undefined}>{t.name[locale]}</a>)}</nav>{expanded?<ExpandedMath key={id} topic={id!}/>:<LegacyMathLab/>}</>;
}

import {PythonCode} from '../../unit/units/code/PythonCode';
import {useCallback,useMemo,useState,type ReactNode} from 'react';
import {useSay} from '../../pages/ui';
import {contentById,contentName,taxonomy} from '../../catalog/taxonomy';
import {searchContent} from '../../catalog/discovery';
import copyData from '../../../../shared/catalog-copy.json';
import {now as solveCircuit,voltmeter,type Part} from '../../lab/experiments/circuit/definition';
import {AiTutorPanel,AppNav,CoachMark,ControlPanel,ExploreStage,Feedback,Goals,HintLadder,LabWorkbench,NextUp,PracticeLadder,PredictQuestion,Readout,Recap,Segmented,StepCard,UnitShell,type LabRow,type MenuItem,type SheetId,type StageSize,type Tab,type TutorTurn} from '../../unit/ui';
import {advance,answered,back,current,jump,showSkipped,startPath,templates,type PathState} from '../../unit/path';
import {answerDirect,localTutor,overlapMatcher,STATE_ID,type AiContext} from '../../unit/tutor';
import {climb,startLadder} from '../../unit/ladder';
import {formatValue} from '../../unit/format';
import {placeLabels,type Box} from '../../unit/labels';
import type {Localized} from '../../platform/domain/contracts';
import {build,explainMoment,facts,heapUnit as unit,START} from '../../unit/units/minHeapData';
import {HeapInput,HeapPicture,HeapPlayer,NumberRow}  from '../../unit/units/minHeapWidgets';
import {chance,FactoryControls,FactoryReadout,RingingParts,START as FACTORY} from '../../unit/units/bayesWidgets';

export const VIEWS=['unit','intro','predict','visualize','explore','explain','practice','hint','right','wrong','code','posttest','recap','remedy','fast','lab','sliders','ask','steps','menu','about','coach','home','catalog','subject','review','me','progress'] as const;
export type View=typeof VIEWS[number];
export const SITE:readonly View[]=['home','catalog','subject','review','me','progress'];
const go=(v:View)=>{const p=new URLSearchParams(location.search);p.set('view',v);location.search=p.toString();};
/** Starting values for the baseline matcher; U1.2 sets them on the evaluation questions. */
const LIMITS={sure:.42,margin:.06,maybe:.16};

const at=(id:string):PathState=>{let s=startPath(unit.steps);while(current(s).id!==id)s=advance(s);return s;};
const SHOWS:Partial<Record<View,string>>={unit:'intro',hint:'practice',right:'practice',wrong:'practice',fast:'predict',ask:'visualize',steps:'practice',menu:'visualize',about:'visualize',coach:'visualize'};
function opening(view:View):PathState{
 if(view==='remedy'){let s=at('practice');s=answered(s,false,'visualize');return answered(s,false,'visualize');}
 if(view==='fast')return advance(at('predict'),{allCorrect:true,familiarity:85});
 return at(SHOWS[view]??view);
}
/** The sample unit with real state, so the preview can be walked through like a learner would. */
export function UnitDemo({view}:{view:View}){
 const {say,loc,lang}=useSay(),[path,setPath]=useState(()=>opening(view)),[sheet,setSheet]=useState<SheetId|null>(view==='menu'||view==='about'||view==='steps'?view:null),[coach,setCoach]=useState(view==='coach');
 const [trace,setTrace]=useState(()=>build(START)),[frame,setFrame]=useState(view==='visualize'||view==='ask'?22:0),[touched,setTouched]=useState<string[]>([]),step=current(path),def=unit.steps.find(s=>s.id===(step.remedyFor?'visualize':step.id))!;
 const [easy]=useState(()=>build([3,1,2])),[easyFrame,setEasyFrame]=useState(0);
 const [guesses,setGuesses]=useState<Record<string,string>>({}),[ladder,setLadder]=useState(()=>startLadder(['hint','right','wrong'].includes(view)?1:0)),[level,setLevel]=useState(ladder.level);
 const q=step.kind==='practice'?def.questions![level]:step.kind==='posttest'?def.questions![0]:null;
 const [pick,setPick]=useState<string|null>(()=>view==='right'?q!.answer:view==='wrong'?q!.choices.find(c=>c.id!==q!.answer)!.id:null),[checked,setChecked]=useState(view==='right'||view==='wrong'),[hint,setHint]=useState(view==='hint'?2:0),[hintOpen,setHintOpen]=useState(view==='hint');
 const [asking,setAsking]=useState(view==='ask'),[turns,setTurns]=useState<TutorTurn[]>([]);
 const context=useMemo<AiContext>(()=>({unitId:unit.id,stepId:def.id,kind:def.kind,locale:lang,facts:Object.fromEntries(Object.entries(facts(trace,frame)).filter(([k])=>def.aiContext.facts.includes(k)))}),[def,lang,trace,frame]);
 const explain=useCallback(()=>def.kind==='visualize'?explainMoment(trace.steps[frame],lang):null,[def,trace,frame,lang]);
 const add=(question:string,reply:TutorTurn['reply'])=>setTurns(t=>[...t,{id:t.length,question,reply}]);
 const tutor=useMemo(()=>localTutor(overlapMatcher,LIMITS,explain),[explain]);
 const enter=(p:PathState)=>{setPath(p);setChecked(false);setPick(null);setHint(0);setHintOpen(false);if(current(p).kind==='explore')setTrace(build([9,4,7]));else if(current(p).kind==='visualize'&&!current(p).remedyFor){setTrace(build(START));setFrame(0);}};
 const touch=(id:string)=>setTouched(t=>t.includes(id)?t:[...t,id]),cont=say('Continue','继续'),ok=!!q&&pick===q.answer;
 const check=()=>{setChecked(true);if(step.kind==='practice')setLadder(climb(ladder,ok,def.questions!.length));};
 const after=()=>{
  if(step.kind==='posttest'){if(ok)enter(advance(path));else{setChecked(false);setPick(null);}return;}
  if(ok&&ladder.done){enter(advance(path));return;}
  const p=answered(path,ok,def.gate?.remedy),moved=ladder.level!==level;setChecked(false);setPick(null);setLevel(ladder.level);if(moved){setHint(0);setHintOpen(false);}
  if(current(p).id!==step.id)enter(p);else setPath(p);if(!ok){setHint(Math.max(1,hint));setHintOpen(true);}
 };
 const missing=def.questions&&step.kind==='predict'&&def.questions.some(x=>!guesses[x.id]);
 const action=step.kind==='intro'?{label:say('Start','开始'),onPress:()=>enter(advance(path))}
  :step.kind==='predict'?{label:cont,disabled:missing,reason:say('Pick one answer for each question. It is not graded.','每题选一个，猜错也没关系，不计分。'),onPress:()=>enter(advance(path,{allCorrect:def.questions!.every(x=>guesses[x.id]===x.answer),familiarity:0}))}
  :q?(checked?{label:ok?cont:say('Try again','再试一次'),onPress:after}:{label:say('Check','检查'),onPress:check,disabled:!pick,reason:say('Choose an answer first.','先选一个答案。')})
  :step.kind==='visualize'&&!step.remedyFor?{label:cont,disabled:!touched.includes('visualize')&&frame===0,reason:say('Play a few moments first.','先播放几个动作看看。'),onPress:()=>enter(advance(path))}
  :step.kind==='explore'?{label:cont,disabled:!touched.includes('explore'),reason:say('Try your own numbers first.','先换几个数试试。'),onPress:()=>enter(advance(path))}
  :step.kind==='recap'?{label:say('Next unit','下一个单元'),onPress:()=>go('home')}:{label:cont,onPress:()=>enter(advance(path))};
 const text=def.body?.map((b,i)=><p key={i}>{loc(b)}</p>),ladderNames=[say('Warm-up','热身'),say('Core','核心')];
 const question=q&&<><PredictQuestion prompt={loc(q.prompt)} choices={q.choices.map(c=>({id:c.id,label:loc(c.label)}))} value={pick} onPick={setPick} locked={checked} result={checked?(ok?'correct':'wrong'):null}/>
  {checked&&(ok?<Feedback tone="correct" title={say('Correct','答对了')}><p>{loc(q.correct)}</p></Feedback>:pick&&<Feedback tone="wrong" title={say('Not quite','还差一点')}><p>{loc(q.wrong[pick].why)}</p><p>{loc(q.wrong[pick].next)}</p></Feedback>)}
  {hintOpen&&q.hints&&<HintLadder hints={q.hints.map(loc)} solution={loc(q.solution!)} shown={Math.max(1,hint)} onMore={()=>setHint(Math.max(1,hint)+1)}/>}</>;
 const guess=guesses['fully-sorted'],bodies:Record<string,()=>ReactNode>={
  intro:()=><>{text}<HeapPicture s={build(START).steps.at(-1)!}/><Goals items={unit.goals.map(loc)}/></>,
  predict:()=><><NumberRow values={START}/>{def.questions?.map(x=><PredictQuestion key={x.id} prompt={loc(x.prompt)} choices={x.choices.map(c=>({id:c.id,label:loc(c.label)}))} value={guesses[x.id]??null} onPick={v=>setGuesses(g=>({...g,[x.id]:v}))}/>)}</>,
  visualize:()=><>{text}{coach&&<CoachMark onDone={()=>setCoach(false)}>{say('Press play, or step through with the arrows. Not clear? Tap “Ask” below.','点“播放”，或用两边的箭头一步一步看。看不懂？点下面的“问一问”。')}</CoachMark>}<HeapPlayer trace={trace} frame={Math.min(frame,trace.steps.length-1)} onFrame={v=>{setFrame(v);touch('visualize');}}/></>,
  explore:()=><>{text}<HeapInput trace={trace} onTrace={t=>{setTrace(t);touch('explore');}}/></>,
  explain:()=><>{guess&&<p>{guess==='no'?say('You guessed that only the top is certain, and that is right.','你猜的是“只能确定最上面的数最小”，猜对了。'):say('You guessed that the whole list would be in order. It is not, and that is fine.','你猜的是“全部排好了”，其实没有，这也没关系。')}</p>}{text}<HeapPicture s={build(START).steps.at(-1)!} row/></>,
  practice:()=><><PracticeLadder ladder={checked?{...ladder,level,moved:null,done:false}:{...ladder,level}} levels={ladderNames}>{question}</PracticeLadder></>,
  code:()=><>{text}<PythonCode id="min-heap"/></>,posttest:()=>question,
  recap:()=><><Recap learned={def.body!.map(loc)} review={{when:say('Tomorrow.','明天。'),why:say('You needed one hint, so it comes back soon.','有一题你看过提示，所以会早一点再练。')}} resources={unit.resources?.map(r=>({title:loc(r.title),href:r.href,kind:say('Reading','阅读')}))}/><NextUp title={loc(contentName(contentById('heap-sort')!))} reason={say('It uses the heap you just learned.','会用到你刚学的堆。')} href="?view=home" onFree={()=>go('visualize')}/></>,
 };
 const menu:MenuItem[]=[{id:'free',label:say('Free mode','自由模式'),detail:say('Every control, no questions','所有功能都能用，没有题目'),onPick:()=>enter(jump(at('explore'),'explore'))},{id:'twin',label:say('See it inside a 3D computer','在 3D 计算机里看'),detail:say('Opens the 3D computer model','打开 3D 计算机模型')},{id:'progress',label:say('My progress in this unit','我在本单元的进度'),detail:say('Answers, time, save or clear','答题、用时、导出或清除'),onPick:()=>go('progress')},{id:'reset',label:say('Start this unit again','重新学这个单元'),onPick:()=>enter(startPath(unit.steps))},{id:'report',label:say('Report a mistake','报告内容错误')}];
 return <UnitShell title={loc(unit.title)} path={path} onJump={id=>enter(jump(path,id))} onLeave={()=>go('home')} onBack={path.index?()=>enter(back(path)):undefined} wide={['visualize','explore'].includes(def.kind)} sheet={sheet} onSheet={setSheet} action={action} menu={menu}
  hint={q?.hints?{open:hintOpen,onToggle:()=>{setHintOpen(!hintOpen);setHint(Math.max(1,hint));}}:undefined}
  about={<><p>{say('Written by AI and not yet checked by a person.','讲解由 AI 编写，尚未人工审核。')}</p><p>{loc(unit.limits)}</p><p>{say('What you do here is saved only in this browser.','你的学习记录只保存在这个浏览器里。')}</p></>}
  tutor={{open:asking,onToggle:()=>setAsking(!asking),panel:<AiTutorPanel turns={turns} suggestions={def.aiContext.suggestions.map(s=>({id:s.state?STATE_ID:s.faq!,text:loc(s.text)}))} onPick={(id,t)=>add(t,answerDirect(id,context,unit.faq,explain))} onAsk={t=>void tutor.ask({question:t,context,faq:unit.faq}).then(r=>add(t,r))} note={say('Answers come from this lesson. Your questions stay on this device. The full version can also ask an AI.','回答来自本课内容，你的问题不会离开这台设备。完整版可以向 AI 提问。')}/>}}>
  {step.remedyFor?<StepCard title={say('An easier example first','先看一个简单的例子')}><p>{say('Only three numbers this time. Watch which one moves up, then try the question again.','这次只有三个数。看看哪个数换到上面，再回去做那道题。')}</p><HeapPlayer trace={easy} frame={easyFrame} onFrame={setEasyFrame}/></StepCard>
  :<StepCard title={loc(def.title)}>{path.skipped.length>0&&step.kind==='practice'&&<Feedback tone="note" title={say('You already know the basics, so we skipped ahead','基础部分你已经会了，直接进入练习')}><div><button className="u-button" onClick={()=>enter(showSkipped(path))}>{say('Show me everything','想看完整过程')}</button></div></Feedback>}{bodies[def.id]()}</StepCard>}
 </UnitShell>;
}

const R=[1000,2000,3000] as const;
/** Voltage divider solved by the existing circuit engine. */
function divider(r1:number,r2:number){
 const parts:Part[]=[{id:'b',type:'battery',edge:'0-6',value:9},{id:'r1',type:'resistor',edge:'0-1',value:r1},{id:'r2',type:'resistor',edge:'1-7',value:r2},{id:'w',type:'wire',edge:'6-7',value:0}],s=solveCircuit({parts,vc:{}})!;
 return {volts:voltmeter({parts,red:1,black:7},s.v)!,amps:Math.abs(s.i.r1)};
}
function Circuit({r1,r2,width,height}:{r1:number;r2:number}&StageSize){
 const {say}=useSay(),x0=Math.max(70,width*.2),x1=width-Math.max(90,width*.26),y0=30,y1=height-30,mid=(y0+y1)/2,res=(k:number):Box=>({x:x1-11,y:k-26,w:22,h:52}),a=(y0+mid)/2+2,b=(y1+mid)/2-2;
 const {placed}=placeLabels([{id:'bat',text:'9 V',x:x0,y:mid,gap:24,sides:['left']},{id:'r1',text:`R₁ ${formatValue(r1/1000)} kΩ`,x:x1,y:a,gap:18,sides:['right','left']},{id:'r2',text:`R₂ ${formatValue(r2/1000)} kΩ`,x:x1,y:b,gap:18,sides:['right','left']},{id:'out',text:say('measured here','测这里'),x:x1,y:b,gap:22,sides:['left']}],{x:4,y:4,w:width-8,h:height-8},[res(a),res(b)]);
 return <svg width={width} height={height} aria-hidden="true" stroke="var(--text)" strokeWidth="2" fill="none"><path d={`M${x0} ${mid-8}V${y0}H${x1}V${a-26}M${x1} ${a+26}V${b-26}M${x1} ${b+26}V${y1}H${x0}V${mid+8}`}/><path d={`M${x0-18} ${mid-8}h36M${x0-9} ${mid+8}h18`} strokeWidth="3"/>
  {[a,b].map(k=><rect key={k} {...{x:x1-11,y:k-26,width:22,height:52,rx:4}} fill={k===b?'var(--accent-soft)':'var(--surface-2)'} stroke={k===b?'var(--accent)':'var(--text)'}/>)}
  {placed.map(l=><text key={l.id} x={l.x} y={l.y} fontSize={l.size} textAnchor="middle" dominantBaseline="central" fill="var(--text)" stroke="none">{l.text}</text>)}</svg>;
}
function DividerLab(){
 const {say}=useSay(),[past,setPast]=useState<[number,number][]>([]),[future,setFuture]=useState<[number,number][]>([]),[[r1,r2],setR]=useState<[number,number]>([1000,1000]),[rows,setRows]=useState<LabRow[]>([]),[text,setText]=useState('');
 const out=divider(r1,r2),k=(r:number)=>`${r/1000} kΩ`,change=(v:[number,number])=>{setPast([...past,[r1,r2]]);setFuture([]);setR(v);},done=rows.some(r=>r.cells[2]==='6 V');
 return <LabWorkbench goal={say('Get 6 V out of a 9 V battery, using only two resistors.','只用两个电阻，从 9 V 电池得到 6 V。')} done={done}
  bench={<ExploreStage label={say('Voltage divider.','分压电路。')} summary={say(`R₁ is ${k(r1)}, R₂ is ${k(r2)}; the meter across R₂ reads ${formatValue(out.volts,{unit:'V'})}.`,`R₁ 是 ${k(r1)}，R₂ 是 ${k(r2)}；R₂ 两端的读数是 ${formatValue(out.volts,{unit:'V'})}。`)} minHeight={210} maxHeight={320}>{s=><Circuit r1={r1} r2={r2} {...s}/>}</ExploreStage>}
  controls={<ControlPanel><Segmented label={say('Upper resistor R₁','上面的电阻 R₁')} options={R.map(r=>({id:String(r),label:k(r)}))} value={String(r1)} onPick={v=>change([+v,r2])}/><Segmented label={say('Lower resistor R₂','下面的电阻 R₂')} options={R.map(r=>({id:String(r),label:k(r)}))} value={String(r2)} onPick={v=>change([r1,+v])}/></ControlPanel>}
  readings={<Readout items={[{id:'v',label:say('Voltage across R₂','R₂ 两端的电压'),value:out.volts,format:{unit:'V'}},{id:'i',label:say('Current','电流'),value:out.amps*1000,format:{unit:'mA'}}]}/>}
  onRecord={()=>setRows([...rows,{id:String(rows.length),cells:[k(r1),k(r2),formatValue(out.volts,{unit:'V'})]}])} columns={['R₁','R₂',say('Voltage','电压')]} rows={rows} conclusion={text} onConclusion={setText}
  history={{canUndo:past.length>0,canRedo:future.length>0,undo:()=>{setFuture([[r1,r2],...future]);setR(past[past.length-1]);setPast(past.slice(0,-1));},redo:()=>{setPast([...past,[r1,r2]]);setR(future[0]);setFuture(future.slice(1));}}}/>;
}
/** One step from another path: an experiment, or an exploration with sliders. */
export function OtherStep({view}:{view:View}){
 const {say}=useSay(),lab=view==='lab',[sheet,setSheet]=useState<SheetId|null>(null),[f,setF]=useState(FACTORY),[moved,setMoved]=useState(false),[ask,setAsk]=useState(false);
 const [path]=useState(()=>{let s=startPath(templates[lab?'experiment':'derivation'].steps.map(k=>({id:k,kind:k})));while(current(s).kind!==(lab?'lab':'explore'))s=advance(s);return s;});
 return <UnitShell title={lab?say('Ohm’s law and voltage dividers','欧姆定律与分压电路'):say('Bayes’ rule','贝叶斯更新')} path={path} onJump={()=>{}} onLeave={()=>go('home')} onBack={()=>{}} wide sheet={sheet} onSheet={setSheet} menu={[]} about={<p>{say('The numbers are chosen to keep the counting simple.','数字是为了方便计算而设定的。')}</p>} tutor={{open:ask,onToggle:()=>setAsk(!ask),panel:<p>{say('See the page “Ask”.','请看“问一问”那一页。')}</p>}}
  action={{label:say('Continue','继续'),onPress:()=>go('recap'),disabled:!lab&&!moved,reason:say('Move a slider first.','先动一动滑块。')}}>
  {lab?<StepCard title={say('Build a voltage divider','搭一个分压电路')}><DividerLab/></StepCard>
  :<StepCard title={say('Make the alarm worth trusting','让警报变得可信')}><p>{say('Move the sliders until a ringing alarm means “bad” more than half of the time.','拖动滑块，让“警报响了”时，次品的可能性超过一半。')}</p><div className="u-split"><div><RingingParts f={f}/></div><div><FactoryReadout f={f}/><FactoryControls f={f} onChange={v=>{setF(v);setMoved(true);}} all/></div></div>{moved&&chance(f).posterior>.5&&<Feedback tone="correct" title={say('Now it is worth trusting','现在可以相信它了')}><p>{say('More than half of the ringing parts are bad.','会响的零件里，超过一半是次品。')}</p></Feedback>}</StepCard>}
 </UnitShell>;
}

const items=taxonomy.content.filter(c=>c.availability==='available'),copy=copyData as unknown as {subjects:Record<string,Localized|undefined>;topics:Record<string,Localized|undefined>};
export function SiteDemo({view}:{view:View}){
 const {say,loc}=useSay(),[query,setQuery]=useState(''),[kind,setKind]=useState<'all'|'lab'>('all'),found=useMemo(()=>query.trim()?searchContent(items,query).slice(0,12):null,[query]);
 const pool=kind==='lab'?items.filter(c=>c.player==='lab'):items,units=(n:number)=>say(`${n} unit${n===1?'':'s'}`,`${n} 个单元`),card=(title:string,detail:string,to:View,meta?:string)=><li key={title}><button onClick={()=>go(to)}><b>{title}</b><span>{detail}</span>{meta&&<small>{meta}</small>}</button></li>;
 const tab:Tab=view==='progress'?'me':view==='subject'?'catalog':view as Tab;
 const pages:Record<string,ReactNode>={
  home:<><h1>{say('Learn by trying things out','动手试一试，就学会了')}</h1><section className="u-domain"><h3>{say('Start with these two','先学这两个')}</h3><ul className="u-subjects">{card(loc(unit.title),loc(unit.oneLiner),'unit',say('15 min · with code','15 分钟 · 可写代码'))}{card(say('Ohm’s law and voltage dividers','欧姆定律与分压电路'),say('Build a circuit and measure it.','自己搭电路，自己测量。'),'lab',say('15 min · with an experiment','15 分钟 · 有实验'))}</ul></section></>,
  catalog:<><h1>{say('Catalog','目录')}</h1><input className="u-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label={say('Search','搜索内容')} placeholder={say('Search, e.g. probability','搜索，例如“概率”')}/><Segmented label={say('Show','显示')} options={[{id:'all',label:say('Everything','全部')},{id:'lab',label:say('With an experiment','有实验的')}]} value={kind} onPick={setKind}/>
   {found?<ul className="u-subjects" role="status">{found.length?found.map(c=>card(loc(contentName(c)),loc(taxonomy.subjects.find(s=>s.id===c.subject)!.name),'unit')):<li>{say('Nothing found. Try a shorter word.','没有找到，换个短一点的词试试。')}</li>}</ul>
   :taxonomy.domains.map(d=>{const subjects=taxonomy.subjects.filter(s=>s.domain===d.id&&pool.some(c=>c.subject===s.id));return subjects.length>0&&<section className="u-domain" key={d.id}><h3>{loc(d.name)}</h3><ul className="u-subjects">{subjects.map(s=>card(loc(s.name),copy.subjects[s.id]?loc(copy.subjects[s.id]!):'','subject',units(pool.filter(c=>c.subject===s.id).length)))}</ul></section>;})}</>,
  subject:<><h1>{say('Computer science','计算机')}</h1><p>{loc(copy.subjects.cs!)}</p>{Object.entries(copy.topics).map(([k,v])=>{const topic=taxonomy.topics.find(t=>`${t.subject}/${t.id}`===k)!,own=items.filter(c=>`${c.subject}/${c.topic}`===k);return <section className="u-domain" key={k}><h3>{loc(topic.name)}</h3><p className="u-muted">{loc(v!)}</p><ul className="u-subjects">{own.map(c=>c.id===unit.id?card(loc(unit.title),loc(unit.oneLiner),'unit',say('15 min · Medium · with code · not started','15 分钟 · 进阶 · 可写代码 · 未开始')):card(loc(contentName(c)),'','unit'))}</ul></section>;})}</>,
  review:<><h1>{say('Review','复习')}</h1><p>{say('2 short questions, about 2 minutes.','2 道小题，大约 2 分钟。')}</p><ul className="u-subjects">{card(loc(unit.title),say('1 day since you practised','1 天没练了'),'posttest')}{card(say('Voltage divider','分压电路'),say('Your last answer missed; one more try helps','上次没答对，再练一次更容易记住'),'posttest')}</ul></>,
  me:<><h1>{say('Me','我的')}</h1><ul className="u-subjects">{card(loc(unit.title),say('Step 6 of 9','学到第 6 步，共 9 步'),'progress')}{card(say('Learning time','学习时长'),say('6 minutes today','今天 6 分钟'),'me')}{card(say('My data','我的数据'),say('Save a copy or delete it','导出或删除'),'me')}{card(say('Settings','设置'),say('Language, theme, motion, tips','语言、主题、动效、小提示'),'me')}{card(say('About this content','关于这些内容'),say('How it is checked, and its limits','怎样检查，有哪些局限'),'me')}</ul></>,
  progress:<><h1>{say('Me: Min heap','我的：最小堆')}</h1><Readout items={[{id:'s',label:say('Steps finished','完成步骤'),value:'6 / 9'},{id:'a',label:say('Answered correctly','答对'),value:say('2 of 3','3 题中 2 题')},{id:'t',label:say('Time spent','用时'),value:say('6 min','6 分钟')}]}/>
   <section className="u-domain"><h3>{say('Your answers','你的作答')}</h3><table className="u-table"><thead><tr><th scope="col">{say('Question','题目')}</th><th scope="col">{say('Result','结果')}</th></tr></thead><tbody><tr><td>{say('Which number moves up?','哪个数换到上面？')}</td><td>{say('Correct','答对')}</td></tr><tr><td>{say('Where does it start?','从哪里开始？')}</td><td>{say('Correct, with a hint','看提示后答对')}</td></tr></tbody></table></section><section className="u-domain"><h3>{say('Worth another look','值得再看看')}</h3><ul className="u-subjects">{card(say('Watch the numbers find their places','看数字找到自己的位置'),say('You asked for a hint about this','这里你看过提示'),'visualize')}</ul></section><div className="u-row"><button className="u-button">{say('Save a copy','导出记录')}</button><button className="u-button">{say('Clear this unit','清除本单元记录')}</button></div></>,
 };
 return <div className="u-site app-frame"><main className="u-page"><div className="u-column">{pages[view]}</div></main><AppNav current={tab} onGo={t=>go(t as View)}/></div>;
}

import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ComponentType,type ReactNode} from 'react';
import {BenchShell,type BenchProps} from '../../lab/bench/shell';
import type {AnyExperiment} from '../../lab/engine/types';
import type {Localized} from '../../platform/domain/contracts';
import {useSay} from '../../pages/ui';
import type {Scalar,Step} from '../contract';
import {formatValue} from '../format';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {Panels,Readout} from '../ui';
import {Checks,Expectation,Notes,Problem,Table,UndoRedo} from '../units/labParts';
import {experimentUnit,type ExperimentText} from './experiment';
import '../lessons/lessons.css';
import './labs.css';

/** What an experiment still needs to become a unit. Its engine, bench, table and checks are used as they are. */
export interface LabSpec extends ExperimentText {
 goal:Localized;/** Choices of the first guess, as the experiment names them. */values:Record<string,string|number>;/** The first guess belongs to this state only, if the experiment has several tasks. */guessFits?:(state:unknown)=>boolean;/** Plainer words for a check. */words?:Record<string,{label:Localized;detail?:Localized}>;
 Intro:ComponentType;Look:ComponentType;Why:ComponentType;
}
interface Now {facts:Record<string,Scalar>;text:Localized}
interface Place {guess?:string|number;spec:Pick<LabSpec,'goal'|'words'|'guessFits'>;onNow:(n:Now)=>void;touch:()=>void}
const PlaceContext=createContext<Place|null>(null);

/** Goal, bench, controls and records: the frame that the unit page gives to every bench. */
function Shell({def,api,apparatus,bench,instruments,notebook,steps,extraActions}:BenchProps<unknown,unknown>){
 const {say,loc}=useSay(),{guess,spec,onNow,touch}=useContext(PlaceContext)!,{dispatch,state,checks}=api,done=checks.every(c=>c.passed),fresh=!api.run.actions.length&&(spec.guessFits?.(state)??true),{rows,columns,caption}=notebook.table,count=rows.length;
 // The guess from the start of the unit counts as the prediction of this experiment.
 useEffect(()=>{if(fresh&&guess!==undefined)dispatch({type:'predict',value:guess});},[fresh,guess,dispatch]);
 const tried=count>0||checks.some(c=>c.passed&&c.id!=='hypothesis');useEffect(()=>{if(tried)touch();},[tried,touch]);
 const last=api.run.cursor?api.run.actions[api.run.cursor-1]:null;
 useEffect(()=>onNow(sayNow(def as AnyExperiment,state,last,checks.find(c=>!c.passed&&c.id!=='hypothesis')?.detail)),[onNow,def,state,last,checks]);
 const ask=<div className="u-stack"><p>{loc(notebook.hypothesisPrompt)}</p>{notebook.hypothesisControl}</div>;
 return <div className="u-lab u-bench" data-experiment={def.id}><p className="u-goal" data-done={done||undefined}><b>{done?say('Done','已完成'):say('Your goal','目标')}</b> {loc(spec.goal)}</p>
  {!notebook.hypothesisDone&&<section className="u-bench-guess"><h3>{say('Guess first','先猜一猜')}</h3>{ask}</section>}
  <div className="u-split"><div className="u-bench-view u-lesson lp">{bench}</div><div><section className="u-controls" aria-label={say('Controls','调节')}>{apparatus}</section><Problem api={api}/><section className="u-stack" aria-label={say('Readings','读数')}>{instruments}</section><UndoRedo api={api}>{extraActions}</UndoRedo></div></div>
  <Panels label={say('Records','记录')} panels={[{id:'checks',name:say('Progress','进展'),node:<Checks api={api} words={spec.words}/>},
   {id:'data',name:say('Data','数据'),node:<>{count?<Table caption={count>30?say(`${caption}: the last 30 of ${count}`,`${caption}：共 ${count} 条，显示最后 30 条`):caption} columns={columns} rows={rows.slice(-30)}/>:<p className="u-muted">{say('Nothing recorded yet.','还没有记录。')}</p>}{notebook.chart}{notebook.results.length>0&&<Readout items={notebook.results.map((r,i)=>({id:String(i),...r}))}/>}</>},
   {id:'notes',name:say('Notes','笔记'),node:<>{notebook.hypothesisDone&&<details className="u-more"><summary>{say('My guess','我的猜测')}</summary>{ask}</details>}<Expectation api={api} label={say('What do you expect, and why?','你的预想是什么？为什么？')}/><Notes def={def} api={api} steps={steps} table={{columns,rows}} results={notebook.results}/>
    {def.safetyRules.length>0&&<details className="u-more"><summary>{say('Safety in a real laboratory','在真实实验室里的安全')}</summary><ul className="u-log">{def.safetyRules.map((r,i)=><li key={i}>{loc(r)}</li>)}</ul></details>}</>}]}/></div>;
}
/** The state of the bench in words: the last thing done, what the instruments show, what is still to do. */
export function sayNow(def:AnyExperiment,state:unknown,last:unknown,todo?:Localized):Now{
 const seen=def.observe(state),shown=def.instruments.flatMap(i=>{const v=seen[i.observable];return typeof v==='number'?[[i.name,formatValue(v,{unit:i.unit,digits:4})] as const]:[];}),facts=Object.fromEntries(Object.entries(seen).filter((e):e is [string,Scalar]=>e[1]!==null).map(([k,v])=>[k,typeof v==='number'?formatValue(v,{digits:4}):v])),did=last?def.describe(last):null;
 return {facts,text:{en:[did?`Last step: ${did.en}.`:'Nothing has been done yet.',shown.length?`${shown.map(([n,v])=>`${n.en}: ${v}`).join('; ')}.`:'',todo?`Still to do: ${todo.en}`:'All goals are reached.'].filter(Boolean).join(' '),
  'zh-CN':[did?`上一步：${did['zh-CN']}。`:'还没有做任何操作。',shown.length?`${shown.map(([n,v])=>`${n['zh-CN']}：${v}`).join('；')}。`:'',todo?`还差：${todo['zh-CN']}`:'所有目标都达到了。'].join('')}};
}
/** Anything used inside opens “Continue”, and what the picture says is what the tutor reads out. */
export function Used({onUse,box,children}:{onUse:()=>void;box?:React.RefObject<HTMLDivElement|null>;children:ReactNode}){
 return <div className="u-used u-lesson lp" ref={box} onClick={e=>{if((e.target as Element).closest('button,input,select,svg[data-editable]'))onUse();}} onChange={onUse}>{children}</div>;
}
export const spoken=(root:HTMLElement|null):string|null=>{const t=[...root?.querySelectorAll('[data-say]')??[]].map(e=>(e.textContent??'').trim()).filter(Boolean);return t.length?t.join(' '):null;};

export function labModule(def:AnyExperiment,Bench:ComponentType,spec:LabSpec):UnitModule{
 const unit=experimentUnit(spec),{Intro,Look,Why}=spec,q=spec.guess.q.id;
 function useView({touch,guesses}:UnitPlace):UnitView{
  const {say}=useSay(),box=useRef<HTMLDivElement>(null),[state,setState]=useState<Now>(()=>sayNow(def,def.init(1),null)),guess=spec.values[guesses[q]],onNow=useCallback((n:Now)=>setState(n),[]);
  const place=useMemo(()=>({guess,spec,onNow,touch}),[guess,onNow,touch]),lab=<PlaceContext.Provider value={place}><BenchShell.Provider value={Shell as never}><Bench/></BenchShell.Provider></PlaceContext.Provider>;
  const look=<Used onUse={touch} box={box}><Look/></Used>;
  return {view:(s:Step)=>{switch(s.kind){case 'intro':return <div className="u-lesson lp"><Intro/></div>;case 'explore':return look;case 'explain':return <Used onUse={touch} box={box}><Why/></Used>;case 'lab':return lab;default:return null;}},
   facts:state.facts,explain:(s,lang)=>s.kind==='lab'?state.text[lang]:['explore','explain'].includes(s.kind)?spoken(box.current):null,
   remedy:()=><><p>{say('Take your time with this picture. Change one thing, then look at what follows. Afterwards the question comes back.','慢慢看这张图：每次只改一样，再看有什么变化。看完会回到原来的题。')}</p>{look}</>,
   free:()=><>{lab}{look}<div className="u-lesson lp"><Why/></div></>,
   reasons:{explore:{en:'Change something first.','zh-CN':'先动手改一样东西。'},lab:{en:'Take one reading first.','zh-CN':'先做一次测量。'}}};
 }
 return {unit,useView,next:spec.next,wide:['explore','explain','lab']};
}

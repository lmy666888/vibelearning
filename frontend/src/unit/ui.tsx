import {useEffect,useId,useRef,useState,type KeyboardEvent,type ReactNode} from 'react';
import {useSay} from '../pages/ui';
import {formatValue,shuffled,type FormatOptions} from './format';
import type {Ladder} from './ladder';
import {rich} from './rich';
import type {StepKind} from './contract';
import type {PathState} from './path';
import type {TutorReply} from './tutor';
import './unit.css';

/** What a drawing is told about the space it has. It lays itself out again for each width instead of shrinking. */
export interface StageSize {width:number;height:number;compact:boolean}
type Say=(en:string,zh:string)=>string;
const PATHS={back:'M15 5l-7 7 7 7',more:'M6 12h.01M12 12h.01M18 12h.01',info:'M12 11v6M12 7.5h.01M12 21a9 9 0 100-18 9 9 0 000 18z',hint:'M9.5 18h5M10 21h4M12 3a6 6 0 00-3.7 10.7c.8.7 1.2 1.4 1.2 2.3h5c0-.9.4-1.6 1.2-2.3A6 6 0 0012 3z',close:'M6 6l12 12M18 6L6 18',minus:'M6 12h12',plus:'M6 12h12M12 6v12',next:'M9 5l7 7-7 7',ask:'M5 5h14v10H10l-5 4z',play:'M8 5l11 7-11 7z',pause:'M8 5v14M16 5v14',list:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01'};
export function Icon({name}:{name:keyof typeof PATHS}){return <svg className="u-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={name==='more'?3:2} strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]}/></svg>;}

export const stepName=(kind:StepKind,say:Say)=>({intro:say('First look','先了解一下'),predict:say('Take a guess','先猜猜看'),visualize:say('Watch it run','看它怎么运行'),explore:say('Try it','动手试试'),explain:say('Why it works','为什么会这样'),practice:say('Practice','练一练'),code:say('Write the code','写代码'),lab:say('Experiment','做实验'),posttest:say('Check yourself','再考考自己'),recap:say('What you learned','小结')})[kind];

/** One sheet at a time: the unit menu, or notes about the content. The page behind it is inert. */
export function Sheet({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const {say}=useSay(),id=useId(),ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const before=document.activeElement as HTMLElement|null;ref.current?.focus({preventScroll:true});return()=>before?.focus?.({preventScroll:true});},[]);
 return <div className="u-sheet" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} ref={ref} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose();}}}>
  <header><h2 id={id}>{title}</h2><button className="u-iconbtn" onClick={onClose} aria-label={say('Close','关闭')}><Icon name="close"/></button></header>{children}</div>;
}
export interface MenuItem {id:string;label:string;detail?:string;onPick?:()=>void;href?:string}
/** Every step with its state. Steps already seen, or passed over by the fast track, can be opened again. */
export function StepList({path,onJump}:{path:PathState;onJump:(id:string)=>void}){
 const {say}=useSay();
 return <ol className="u-steps" aria-label={say('Steps','步骤')}>{path.steps.map((s,i)=>{const now=i===path.index,seen=path.visited.includes(s.id),over=path.skipped.includes(s.id);
  return <li key={s.id}><button aria-current={now?'step':undefined} disabled={!seen&&!over} onClick={()=>onJump(s.id)}><i data-done={seen&&!now||undefined}>{seen&&!now?'✓':i+1}</i><span>{s.remedyFor?say('An easier example','换个简单的例子'):stepName(s.kind,say)}{over&&<small>{say('Skipped, open any time','已跳过，随时可以看')}</small>}</span></button></li>;})}</ol>;
}
export type SheetId='menu'|'about'|'steps'|'extra';
/**
 * The frame of every unit: title and progress on top, one step in the middle, one action bar below. On a wide screen the steps
 * stand on the left and the tutor docks on the right; on a phone both are sheets. Nothing floats, so nothing covers the content.
 */
export function UnitShell({title,path,onJump,onLeave,onBack,menu,about,sheet,onSheet,extra,action,hint,tutor,wide=false,children}:{
 title:string;path:PathState;onJump:(id:string)=>void;onLeave:()=>void;onBack?:()=>void;menu:MenuItem[];about:ReactNode;
 sheet:SheetId|null;onSheet:(s:SheetId|null)=>void;/** Shown while `sheet` is "extra". */extra?:{title:string;node:ReactNode};
 action:{label:string;onPress:()=>void;disabled?:boolean;/** Says what is missing while the button is disabled. */reason?:string};
 hint?:{open:boolean;onToggle:()=>void};tutor:{open:boolean;onToggle:()=>void;panel:ReactNode};wide?:boolean;children:ReactNode;
}){
 const {say}=useSay(),n=path.index+1,all=path.steps.length,step=path.steps[path.index],root=useRef<HTMLDivElement>(null),main=useRef<HTMLElement>(null),why=useId(),[docked,setDocked]=useState(false);
 useEffect(()=>{if(main.current)main.current.scrollTop=0;},[step.id]);
 useEffect(()=>{const el=root.current;if(!el)return;const read=()=>setDocked(el.clientWidth>=1000);read();const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 const where=step.remedyFor?say('An easier example','换个简单的例子'):stepName(step.kind,say),over=!!sheet||tutor.open&&!docked;
 return <div className="u-shell app-frame" data-step={step.kind} ref={root}>
  <header className="u-top" inert={over}>
   <button className="u-iconbtn" onClick={onLeave} aria-label={say('Leave this unit','离开本单元')}><Icon name="close"/></button>
   <div className="u-title"><h1>{title}</h1><p>{say(`Step ${n} of ${all}`,`第 ${n} 步，共 ${all} 步`)}<span>{say(`: ${where}`,`：${where}`)}</span></p></div>
   {!docked&&<button className="u-iconbtn" onClick={()=>onSheet('steps')} aria-label={say('All steps','全部步骤')}><Icon name="list"/></button>}
   <button className="u-iconbtn" onClick={()=>onSheet('about')} aria-label={say('About this content','关于这些内容')}><Icon name="info"/></button>
   <button className="u-iconbtn" onClick={()=>onSheet('menu')} aria-label={say('More','更多')}><Icon name="more"/></button>
   <div className="u-progress" role="progressbar" aria-label={say('Progress','进度')} aria-valuemin={1} aria-valuemax={all} aria-valuenow={n} aria-valuetext={`${n} / ${all}`}><i style={{width:`${n/all*100}%`}}/></div>
  </header>
  <div className="u-body">
   {docked&&<nav className="u-side" inert={!!sheet} aria-label={say('Steps of this unit','本单元的步骤')}><StepList path={path} onJump={onJump}/></nav>}
   <main className="u-main" id="demo-main" ref={main} tabIndex={-1} inert={over} data-wide={wide||undefined}><div className="u-column">{children}</div></main>
   {docked&&tutor.open&&<aside className="u-dock" inert={!!sheet} aria-label={say('Ask about this page','问一问')}><header><h2>{say('Ask about this page','问一问')}</h2><button className="u-iconbtn" onClick={tutor.onToggle} aria-label={say('Close','关闭')}><Icon name="close"/></button></header>{tutor.panel}</aside>}
  </div>
  <footer className="u-actions" inert={over}><div>
   {action.disabled&&action.reason&&<p id={why}>{action.reason}</p>}
   <button className="u-tool" onClick={onBack} disabled={!onBack}><Icon name="back"/>{say('Back','上一步')}</button>
   {hint&&<button className="u-tool" aria-expanded={hint.open} onClick={hint.onToggle}><Icon name="hint"/>{say('Hint','提示')}</button>}
   <button className="u-tool" aria-expanded={tutor.open} onClick={tutor.onToggle}><Icon name="ask"/>{say('Ask','问一问')}</button>
   <button className="u-button u-primary" disabled={action.disabled} aria-describedby={action.disabled&&action.reason?why:undefined} onClick={action.onPress}>{action.label}</button>
  </div></footer>
  {sheet&&<div className="u-scrim" onClick={e=>{if(e.target===e.currentTarget)onSheet(null);}}>{sheet==='menu'
   ?<Sheet title={say('This unit','本单元')} onClose={()=>onSheet(null)}><ul className="u-menu">{menu.map(m=>{const text=<><b>{m.label}</b>{m.detail&&<span>{m.detail}</span>}</>;return <li key={m.id}>{m.href?<a href={m.href}>{text}</a>:<button onClick={()=>{onSheet(null);m.onPick?.();}}>{text}</button>}</li>;})}</ul></Sheet>
   :sheet==='steps'?<Sheet title={say('Steps','步骤')} onClose={()=>onSheet(null)}><StepList path={path} onJump={id=>{onSheet(null);onJump(id);}}/></Sheet>
   :sheet==='extra'&&extra?<Sheet title={extra.title} onClose={()=>onSheet(null)}><div className="u-prose">{extra.node}</div></Sheet>
   :<Sheet title={say('About this content','关于这些内容')} onClose={()=>onSheet(null)}><div className="u-prose">{about}</div></Sheet>}</div>}
  {!sheet&&tutor.open&&!docked&&<div className="u-scrim" onClick={e=>{if(e.target===e.currentTarget)tutor.onToggle();}}><Sheet title={say('Ask about this page','问一问')} onClose={tutor.onToggle}>{tutor.panel}</Sheet></div>}
 </div>;
}

export interface TutorTurn {id:number;question:string;reply:TutorReply}
/** Questions about the current page. Every answer says where it comes from, and an unsure match asks back instead of guessing. */
export function AiTutorPanel({suggestions,turns,onPick,onAsk,note}:{suggestions:{id:string;text:string}[];turns:TutorTurn[];onPick:(id:string,text:string)=>void;onAsk:(text:string)=>void;note:string}){
 const {say}=useSay(),[text,setText]=useState(''),id=useId(),from={lesson:say('From this lesson','来自本课讲解'),state:say('Worked out from this page','根据当前页面状态计算'),ai:say('Written by AI','AI 生成')};
 const options=(items:{id:string;text:string}[])=><ul className="u-ask-options">{items.map(s=><li key={s.id}><button className="u-button" onClick={()=>onPick(s.id,s.text)}>{rich(s.text)}</button></li>)}</ul>;
 return <div className="u-tutor"><div className="u-turns" role="log">{turns.map(t=><div key={t.id}><p className="u-asked">{t.question}</p>{t.reply.kind==='answer'?<div className="u-reply"><p>{rich(t.reply.text)}</p><small>{from[t.reply.source]}</small></div>
   :t.reply.kind==='candidates'?<div className="u-reply"><p>{say('Did you mean one of these?','你是不是想问：')}</p>{options(t.reply.items.map(i=>({id:i.id,text:i.question})))}</div>
   :<div className="u-reply"><p>{say('This lesson has no answer to that yet. Try one of the questions below, or use other words.','本课还没有这个问题的答案。可以换个说法，或点下面的问题。')}</p></div>}</div>)}</div>
  <section><h3>{say('Questions for this step','这一步常见的问题')}</h3>{options(suggestions)}</section>
  <form onSubmit={e=>{e.preventDefault();if(text.trim()){onAsk(text.trim());setText('');}}}><label htmlFor={id}>{say('Your question','你的问题')}</label><div><input id={id} className="u-field" value={text} maxLength={300} onChange={e=>setText(e.target.value)} autoComplete="off"/><button className="u-button" type="submit">{say('Ask','提问')}</button></div></form><p className="u-muted">{note}</p></div>;
}
/** Several views of the same thing: next to each other when there is room, one at a time with tabs when there is not. */
export function Panels({label,panels}:{label:string;panels:{id:string;name:string;node:ReactNode}[]}){
 const ref=useRef<HTMLDivElement>(null),[width,setWidth]=useState(0),[tab,setTab]=useState(panels[0].id),id=useId();
 useEffect(()=>{const el=ref.current;if(!el)return;const read=()=>setWidth(el.clientWidth);read();const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 const split=width>=640,shown=split?panels:panels.filter(p=>p.id===tab);
 const move=(e:KeyboardEvent)=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const n=(panels.findIndex(p=>p.id===tab)+d+panels.length)%panels.length;setTab(panels[n].id);ref.current?.querySelectorAll<HTMLElement>('[role=tab]')[n]?.focus();};
 return <div className="u-panels" ref={ref} data-split={split||undefined}>{width>0&&!split&&<div role="tablist" aria-label={label} onKeyDown={move}>{panels.map(p=><button key={p.id} role="tab" id={`${id}-${p.id}`} aria-selected={p.id===tab} aria-controls={`${id}-panel`} tabIndex={p.id===tab?0:-1} onClick={()=>setTab(p.id)}>{p.name}</button>)}</div>}
  {width>0&&<div className="u-panes">{shown.map(p=><section key={p.id} {...(split?{'aria-label':p.name}:{role:'tabpanel',id:`${id}-panel`,'aria-labelledby':`${id}-${p.id}`,tabIndex:0})}>{split&&<h3>{p.name}</h3>}{p.node}</section>)}</div>}</div>;
}
/** Play, step, speed and timeline for anything that runs in steps. Playing is off until asked for. */
export function Timeline({frame,frames,onFrame,caption,pace=900,count}:{frame:number;frames:number;onFrame:(f:number)=>void;caption:string;/** Milliseconds per moment at normal speed. */pace?:number;/** Shown instead of “3 / 48”, for example a time. */count?:string}){
 const {say}=useSay(),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState<'0.5'|'1'|'2'>('1'),last=frames-1,on=playing&&frame<last;
 useEffect(()=>{if(!on)return;const t=setTimeout(()=>onFrame(frame+1),pace/+speed);return()=>clearTimeout(t);},[on,frame,speed,pace,onFrame]);
 return <section className="u-timeline" aria-label={say('Playback','播放')}><p aria-live={on?'off':'polite'}>{caption}</p>
  <div className="u-row"><button className="u-iconbtn" disabled={!frame} onClick={()=>{setPlaying(false);onFrame(frame-1);}} aria-label={say('Previous moment','上一个动作')}><Icon name="back"/></button><button className="u-button" data-play onClick={()=>{if(frame>=last)onFrame(0);setPlaying(!on);}}><Icon name={on?'pause':'play'}/>{on?say('Pause','暂停'):say('Play','播放')}</button><button className="u-iconbtn" disabled={frame>=last} onClick={()=>{setPlaying(false);onFrame(frame+1);}} aria-label={say('Next moment','下一个动作')}><Icon name="next"/></button>
   <button className="u-button" onClick={()=>setSpeed(speed==='1'?'2':speed==='2'?'0.5':'1')} aria-label={say(`Speed: ${speed} times`,`速度：${speed} 倍`)}>{speed}×</button><span className="u-count">{count??`${frame+1} / ${frames}`}</span></div>
  <input aria-label={say('Timeline','时间轴')} aria-valuetext={say(`Moment ${frame+1} of ${frames}`,`第 ${frame+1} 个动作，共 ${frames} 个`)} type="range" min={0} max={last} value={frame} onChange={e=>{setPlaying(false);onFrame(Number(e.target.value));}}/></section>;
}

export function StepCard({title,children}:{title:string;children:ReactNode}){return <section className="u-card"><h2>{title}</h2>{children}</section>;}
export function Goals({items}:{items:string[]}){const {say}=useSay();return <section className="u-goals"><h3>{say('After this you can','学完之后你能')}</h3><ul>{items.slice(0,3).map(g=><li key={g}>{g}</li>)}</ul></section>;}

/** One question, one choice. `result` appears only after checking; a prediction never gets one. */
export function PredictQuestion({prompt,choices:given,value,onPick,result,locked=false}:{prompt:string;choices:{id:string;label:string}[];value:string|null;onPick:(id:string)=>void;result?:'correct'|'wrong'|null;locked?:boolean}){
 const id=useId(),group=useRef<HTMLDivElement>(null),choices=shuffled(given);
 const move=(d:number)=>{const i=choices.findIndex(c=>c.id===value),n=(i+d+choices.length)%choices.length;onPick(choices[n].id);group.current?.querySelectorAll<HTMLElement>('[role=radio]')[n]?.focus();};
 return <div className="u-question"><p id={id} className="u-prompt">{rich(prompt)}</p><div role="radiogroup" aria-labelledby={id} ref={group} onKeyDown={e=>{if(locked)return;if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();move(1);}else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();move(-1);}}}>
  {choices.map((c,i)=>{const on=c.id===value;return <button key={c.id} role="radio" aria-checked={on} tabIndex={on||!value&&i===0?0:-1} disabled={locked&&!on} data-result={on&&result?result:undefined} onClick={()=>{if(!locked)onPick(c.id);}}><i aria-hidden="true">{on&&result?(result==='correct'?'✓':'✗'):''}</i><span>{rich(c.label)}</span></button>;})}
 </div></div>;
}
export function Feedback({tone,title,children}:{tone:'correct'|'wrong'|'note';title:string;children?:ReactNode}){return <section className="u-feedback" data-tone={tone} role="status"><h3><span aria-hidden="true">{tone==='correct'?'✓':tone==='wrong'?'✗':'→'}</span> {title}</h3>{children}</section>;}

/** Holds every drawing. It hands over the real width, so a drawing arranges itself for the screen instead of shrinking. */
export function ExploreStage({label,summary,ratio=.55,minHeight=180,maxHeight=360,legend,children}:{label:string;/** The same information in words. */summary:string;ratio?:number;minHeight?:number;maxHeight?:number;legend?:{id:string;text:string;color?:string}[];children:(size:StageSize)=>ReactNode}){
 const ref=useRef<HTMLDivElement>(null),[width,setWidth]=useState(0),id=useId();
 useEffect(()=>{const el=ref.current;if(!el)return;const read=()=>setWidth(Math.floor(el.clientWidth));read();const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 const height=Math.round(Math.min(maxHeight,Math.max(minHeight,width*ratio)));
 return <figure className="u-stage" aria-labelledby={id}><div ref={ref} style={{height}}>{width>0&&children({width,height,compact:width<480})}</div>
  {legend&&legend.length>0&&<ul className="u-legend">{legend.map(l=><li key={l.id}><i style={{background:l.color}} aria-hidden="true"/>{l.text}</li>)}</ul>}
  <figcaption id={id}><b>{label}</b> {summary}</figcaption></figure>;
}

/** A named value with its unit. Coarse by dragging, exact by the buttons; both are large enough for a thumb. */
export function Slider({label,value,min,max,step,format,onChange}:{label:string;value:number;min:number;max:number;step:number;format?:FormatOptions;onChange:(v:number)=>void}){
 const {say}=useSay(),id=useId(),set=(v:number)=>onChange(Number(Math.min(max,Math.max(min,Math.round(v/step)*step)).toFixed(10))),text=formatValue(value,format);
 return <div className="u-slider"><label htmlFor={id}>{label}</label><output htmlFor={id}>{text}</output>
  <button className="u-iconbtn" onClick={()=>set(value-step)} disabled={value<=min} aria-label={say(`Less: ${label}`,`减小：${label}`)}><Icon name="minus"/></button>
  <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={e=>set(Number(e.target.value))}/>
  <button className="u-iconbtn" onClick={()=>set(value+step)} disabled={value>=max} aria-label={say(`More: ${label}`,`增大：${label}`)}><Icon name="plus"/></button></div>;
}
export function Segmented<T extends string>({label,options,value,onPick}:{label:string;options:{id:T;label:string}[];value:T;onPick:(v:T)=>void}){return <div className="u-segmented" role="group" aria-label={label}><span>{label}</span><div>{options.map(o=><button key={o.id} aria-pressed={o.id===value} onClick={()=>onPick(o.id)}>{o.label}</button>)}</div></div>;}
export function ControlPanel({children}:{children:ReactNode}){const {say}=useSay();return <section className="u-controls" aria-label={say('Controls','调节')}>{children}</section>;}
export function Readout({items}:{items:{id:string;label:string;value:number|string;format?:FormatOptions;main?:boolean}[]}){return <dl className="u-readout">{items.map(i=><div key={i.id} data-main={i.main||undefined}><dt>{i.label}</dt><dd>{typeof i.value==='number'?formatValue(i.value,i.format):i.value}</dd></div>)}</dl>;}

/** One hint at a time; the whole solution only after the last one. */
export function HintLadder({hints,solution,shown,onMore}:{hints:string[];solution:string;/** 1 = the first hint; hints.length+1 = the solution. */shown:number;onMore:()=>void}){
 const {say}=useSay(),full=shown>hints.length;
 return <section className="u-hints" aria-label={say('Hints','提示')} aria-live="polite">{hints.slice(0,shown).map((h,i)=><p key={i}><b>{say(`Hint ${i+1} of ${hints.length}`,`提示 ${i+1} / ${hints.length}`)}</b> {rich(h)}</p>)}{full&&<p className="u-solution"><b>{say('Full solution','完整解答')}</b> {rich(solution)}</p>}
  {!full&&<button className="u-button" onClick={onMore}>{shown<hints.length?say('Another hint','再给一点提示'):say('Show the full solution','看完整解答')}</button>}</section>;
}
export function PracticeLadder({ladder,levels,children}:{ladder:Ladder;levels:string[];children:ReactNode}){
 const {say}=useSay();
 return <section className="u-ladder"><ol aria-label={say('Levels','难度')}>{levels.map((l,i)=><li key={l} aria-current={i===ladder.level&&!ladder.done?'step':undefined} data-done={ladder.done||i<ladder.level||undefined}><i aria-hidden="true">{ladder.done||i<ladder.level?'✓':i+1}</i>{l}</li>)}</ol>
  {ladder.moved&&<p role="status">{ladder.moved==='up'?say('Right. The next one is a little harder.','答对了，下一题难一点。'):say('Let’s take an easier one first. The hint is open.','先做一道简单些的，提示已经打开。')}</p>}{children}</section>;
}

export interface LabRow {id:string;cells:string[]}
/** Goal, bench, readings, records and conclusion: the same five parts for every experiment. */
export function LabWorkbench({goal,done,bench,controls,readings,onRecord,columns,rows,conclusion,onConclusion,history}:{
 goal:string;done:boolean;bench:ReactNode;controls:ReactNode;readings:ReactNode;onRecord:()=>void;columns:string[];rows:LabRow[];conclusion:string;onConclusion:(v:string)=>void;history?:{undo:()=>void;redo:()=>void;canUndo:boolean;canRedo:boolean};
}){
 const {say}=useSay(),id=useId();
 return <div className="u-lab"><p className="u-goal" data-done={done||undefined}><b>{done?say('Done','已完成'):say('Your goal','目标')}</b> {goal}</p>
  <div className="u-split"><div>{bench}</div><div>{controls}{readings}
   <div className="u-row"><button className="u-button" onClick={onRecord}>{say('Record this reading','记录这次读数')}</button>{history&&<><button className="u-button" disabled={!history.canUndo} onClick={history.undo}>{say('Undo','撤销')}</button><button className="u-button" disabled={!history.canRedo} onClick={history.redo}>{say('Redo','重做')}</button></>}</div></div></div>
  <section><h3>{say('Your records','你的记录')}</h3>{rows.length?<table className="u-table"><thead><tr>{columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id}>{r.cells.map((c,i)=><td key={i}>{c}</td>)}</tr>)}</tbody></table>:<p className="u-muted">{say('Nothing yet. Set something up, then record it.','还没有记录。先调好装置，再记下读数。')}</p>}</section>
  <section><h3><label htmlFor={id}>{say('What did you find?','你发现了什么？')}</label></h3><textarea id={id} rows={3} maxLength={4000} value={conclusion} onChange={e=>onConclusion(e.target.value)} placeholder={say('One or two sentences. Only kept in this browser.','写一两句话，只保存在本浏览器。')}/></section></div>;
}

export function Recap({learned,review,again,resources,more}:{learned:string[];review:{when:string;why:string};/** Steps worth another look, with the reason. */again?:{id:string;title:string;why:string;onOpen:()=>void}[];resources?:{title:string;href:string;kind:string}[];more?:ReactNode}){
 const {say}=useSay();
 return <div className="u-summary"><ul className="u-learned">{learned.map(l=><li key={l}>{rich(l)}</li>)}</ul>
  <section className="u-review"><h3>{say('Added to your review','已加入复习')}</h3><p><b>{review.when}</b> {review.why}</p></section>
  {again&&again.length>0&&<section><h3>{say('Worth another look','值得再看看')}</h3><ul className="u-again">{again.map(a=><li key={a.id}><button onClick={a.onOpen}><b>{a.title}</b><span>{a.why}</span></button></li>)}</ul></section>}
  {(resources&&resources.length>0||more)&&<details className="u-more"><summary>{say('More on this','延伸资源')}</summary>{resources&&<ul>{resources.map(r=><li key={r.href}><a href={r.href} {...(/^https:/.test(r.href)?{target:'_blank',rel:'noopener noreferrer'}:{})}>{r.title}<small>{r.kind}</small></a></li>)}</ul>}{more}</details>}</div>;
}
export function NextUp({label,title,reason,href,onFree}:{label?:string;title:string;reason:string;href:string;onFree?:()=>void}){const {say}=useSay();return <section className="u-next"><a href={href}><span><small>{label??say('Next unit','下一个单元')}</small><b>{title}</b><span>{reason}</span></span><Icon name="next"/></a>{onFree&&<button className="u-button" onClick={onFree}>{say('Keep playing in free mode','想再玩一会儿：自由模式')}</button>}</section>;}
/** A short note inside the page during the first two units. It takes its own space, so it never hides what it explains. */
export function CoachMark({children,onDone}:{children:ReactNode;onDone:()=>void}){const {say}=useSay();return <aside className="u-coach" aria-label={say('Tip','小提示')}><p>{children}</p><button className="u-button" onClick={onDone}>{say('Got it','知道了')}</button></aside>;}

export {AppNav,type Tab} from './nav';

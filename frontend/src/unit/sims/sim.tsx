import {useCallback,useMemo,useRef,useState,type ComponentType,type ReactNode} from 'react';
import type {Localized} from '../../platform/domain/contracts';
import {useSay} from '../../pages/ui';
import type {Scalar,Step} from '../contract';
import {formatValue,type FormatOptions} from '../format';
import {experimentUnit,type ExperimentText} from '../labs/experiment';
import {spoken,Used} from '../labs/fromLab';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {ControlPanel,ExploreStage,LabWorkbench,Panels,Readout,Segmented,Slider,Timeline,type StageSize} from '../ui';
import {useSaved} from '../units/state';

/** One setting. `more` puts it behind “More settings”. */
export type Knob<P>={id:string;name:Localized;more?:boolean}&(
 {min:number;max:number;step:number;unit?:string;get:(p:P)=>number;put:(p:P,v:number)=>P;options?:undefined}|
 {options:readonly (readonly [string,Localized])[];pick:(p:P)=>string;choose:(p:P,v:string)=>P});
export interface Reading {id:string;label:Localized;value:number|string|Localized;format?:FormatOptions;main?:boolean}
export interface SceneProps<P> {p:P;t:number;/** Ways to look at it that the learner has switched on. */show:ReadonlySet<string>;kept:P|null;zoom:number;/** The picture belongs to the experiment, so its target is drawn. */lab:boolean;/** Set where parts can be moved by hand. */change?:(p:P)=>void}
/** A phenomenon that runs in time: picture, playback, settings, examples, comparison and an experiment with a goal. */
export interface SimSpec<P> extends ExperimentText {
 start:P;/** Checks what was stored; null if it cannot be used. */read:(v:unknown)=>P|null;/** Why a setting is not possible. */problem:(p:P)=>Localized|null;
 examples:readonly {id:string;name:Localized;p:P}[];knobs:readonly Knob<P>[];/** Shown at first in the explore step; the rest is behind “More settings”. */
 picture:{label:Localized;ratio?:number;minHeight?:number;maxHeight?:number;legend:(show:ReadonlySet<string>,lab:boolean)=>{id:string;text:Localized;color:string}[]};
 Scene:ComponentType<SceneProps<P>&StageSize>;shows:readonly {id:string;name:Localized;off?:boolean}[];
 /** Length of the playback and how to write a moment of it. */span:(p:P)=>number;frames?:number|((p:P)=>number);pace?:number|((p:P)=>number);when:(t:number,p:P)=>Localized;whole?:boolean;/** A moment worth jumping to. */jump?:(p:P)=>{t:number;name:Localized}|null;
 say:(p:P,t:number)=>Localized;readings:(p:P,t:number)=>Reading[];/** What “Compare” lists. */facts:(p:P)=>Reading[];
 /** Extra controls, such as the editor of the field regions. */Editor?:ComponentType<{p:P;change:(p:P)=>void}>;Graph?:ComponentType<{p:P;t:number;change:(p:P)=>void}>;/** The picture starts at its end, with everything in place; “Play” shows how it came about. */settled?:boolean;/** Points in the picture can be picked. */direct?:boolean;Why:ComponentType;/** A steady picture for the first page. */first:number;/** The list of videos only accepts a complete set of numbers. */videoFacts?:UnitModule['videoFacts'];
 trial:{start:P;knobs:readonly string[];goal:Localized;columns:readonly Localized[];row:(p:P)=>(string|Localized)[];done:(rows:readonly P[])=>boolean;say:(p:P)=>Localized};
}
const isText=(v:unknown):v is Localized=>!!v&&typeof v==='object'&&'en' in v;

function Knobs<P>({list,p,change}:{list:readonly Knob<P>[];p:P;change:(p:P)=>void}){
 const {loc}=useSay();
 return <ControlPanel>{list.map(k=>k.options?<Segmented key={k.id} label={loc(k.name)} options={k.options.map(([id,n])=>({id,label:loc(n)}))} value={k.pick(p)} onPick={v=>change(k.choose(p,v))}/>:<Slider key={k.id} label={loc(k.name)} value={Number(k.get(p).toPrecision(10))} min={k.min} max={k.max} step={k.step} format={{unit:k.unit,digits:4}} onChange={v=>change(k.put(p,v))}/>)}</ControlPanel>;
}
function usePlay<P>(spec:SimSpec<P>,p:P,onUse?:()=>void){
 const n=typeof spec.frames==='function'?Math.max(1,spec.frames(p)):spec.frames??120,rest=spec.settled?Infinity:0,[at,setFrame]=useState(rest),/** The end stays the end when a setting makes the playback longer. */frame=Math.min(n,at),span=spec.span(p),t=spec.whole?Math.round(span*frame/n):span*frame/n,go=useCallback((f:number)=>{setFrame(spec.settled&&f>=n?Infinity:f);onUse?.();},[onUse,spec,n]);
 return {t,frame,n,go,seek:(at:number)=>go(Math.min(n,Math.ceil(at/span*n-1e-9))),rewind:()=>setFrame(rest)};
}
function Picture<P>({spec,text,...scene}:{spec:SimSpec<P>;/** The same in words. */text?:Localized}&SceneProps<P>){
 const {loc}=useSay(),{picture,Scene}=spec;
 return <ExploreStage label={loc(picture.label)} summary={loc(text??spec.say(scene.p,scene.t))} ratio={picture.ratio??.62} minHeight={picture.minHeight??260} maxHeight={picture.maxHeight??380} legend={picture.legend(scene.show,scene.lab).map(l=>({...l,text:loc(l.text)}))}>{size=><Scene {...scene} {...size}/>}</ExploreStage>;
}
function Watch<P>({spec,play,...scene}:{spec:SimSpec<P>;play:ReturnType<typeof usePlay<P>>}&Omit<SceneProps<P>,'t'>){
 const {loc}=useSay(),jump=spec.jump?.(scene.p);
 return <><Picture spec={spec} {...scene} t={play.t} text={spec.when(play.t,scene.p)}/><Timeline frame={play.frame} frames={play.n+1} onFrame={play.go} pace={typeof spec.pace==='function'?spec.pace(scene.p):spec.pace??60} caption={loc(spec.say(scene.p,play.t))} count={loc(spec.when(play.t,scene.p))}/>{jump&&<div className="u-row"><button className="u-button" onClick={()=>play.seek(jump.t)}>{loc(jump.name)}</button></div>}</>;
}
function useReadings(){const {loc}=useSay();return (list:Reading[])=>list.map(r=>({...r,label:loc(r.label),value:isText(r.value)?loc(r.value):r.value}));}
const written=(r:Reading,loc:(x:Localized)=>string)=>typeof r.value==='number'?formatValue(r.value,r.format):isText(r.value)?loc(r.value):r.value;

/** Every phenomenon that was made, so that tests can go through all of its settings. */
export const made=new Map<string,SimSpec<never>>();
export function simModule<P extends object>(spec:SimSpec<P>):UnitModule{
 made.set(spec.id,spec as unknown as SimSpec<never>);
 const unit=experimentUnit(spec),Why=spec.Why,isP=(v:unknown):v is P=>{const p=spec.read(v);return !!p&&!spec.problem(p);},same=(a:P,b:P)=>JSON.stringify(a)===JSON.stringify(b),shown=new Set(spec.shows.filter(s=>!s.off).map(s=>s.id));
 interface Trial {setup:P;rows:P[];note:string}
 const isTrial=(v:unknown):v is Trial=>!!v&&typeof v==='object'&&isP((v as Trial).setup)&&typeof (v as Trial).note==='string'&&Array.isArray((v as Trial).rows)&&(v as Trial).rows.length<=20&&(v as Trial).rows.every(isP);
 function useView({step,touch}:UnitPlace):UnitView{
  const {say,loc,lang}=useSay(),words=useReadings(),box=useRef<HTMLDivElement>(null),set=useSaved<P>(spec.id,spec.start,isP),trial=useSaved<Trial>(`${spec.id}:lab`,{setup:spec.trial.start,rows:[],note:''},isTrial);
  const [show,setShow]=useState<ReadonlySet<string>>(shown),[zoom,setZoom]=useState<'1'|'2'|'4'>('1'),[kept,setKept]=useState<P|null>(null),[wrong,setWrong]=useState<Localized|null>(null),[wrongLab,setWrongLab]=useState<Localized|null>(null);
  const p=set.value,l=trial.value,play=usePlay(spec,p,touch),shot=usePlay(spec,l.setup),inLab=step?.kind==='lab';
  const change=(x:P)=>{const bad=spec.problem(x);setWrong(bad);if(bad)return;set.set(x);touch();},changeLab=(x:P)=>{const bad=spec.problem(x);setWrongLab(bad);if(!bad)trial.set({...l,setup:x});};
  const alert=(m:Localized|null)=>m&&<p role="alert">{loc(m)}</p>,front=spec.knobs.filter(k=>!k.more),behind=spec.knobs.filter(k=>k.more);
  const table=useMemo(()=>kept&&!same(kept,p)?spec.facts(kept).map((a,i)=>[a,spec.facts(p)[i]] as const):null,[kept,p]);
  const bench=<div className="u-split"><div><Watch spec={spec} play={play} p={p} show={show} kept={kept} zoom={+zoom} lab={false} change={spec.Editor||spec.direct?change:undefined}/>{spec.Graph&&<div className="u-lesson lp"><spec.Graph p={p} t={play.t} change={change}/></div>}</div>
   <div><div className="u-row" role="group" aria-label={say('Examples','例子')}>{spec.examples.map(e=><button key={e.id} className="u-button" aria-pressed={same(p,e.p)} onClick={()=>{change(e.p);play.rewind();}}>{loc(e.name)}</button>)}</div>
    <Knobs list={front} p={p} change={change}/>{alert(wrong)}<Readout items={words(spec.readings(p,play.t))}/>{spec.Editor&&<spec.Editor p={p} change={change}/>}
    <div className="u-row"><button className="u-button" disabled={!set.canUndo} onClick={set.undo}>{say('Undo','撤销')}</button><button className="u-button" disabled={!set.canRedo} onClick={set.redo}>{say('Redo','重做')}</button><button className="u-button" onClick={()=>{change(spec.start);play.rewind();}}>{say('Back to the start','恢复最初的设置')}</button></div>
    {behind.length>0&&<details className="u-more"><summary>{say('More settings','更多设置')}</summary><Knobs list={behind} p={p} change={change}/></details>}
    <Panels label={say('More tools','更多工具')} panels={[{id:'view',name:say('What to show','显示什么'),node:<><fieldset className="u-checks"><legend>{say('Show','显示')}</legend>{spec.shows.map(s=><label key={s.id}><input type="checkbox" checked={show.has(s.id)} onChange={()=>{const n=new Set(show);if(!n.delete(s.id))n.add(s.id);setShow(n);}}/><span>{loc(s.name)}</span></label>)}</fieldset><Segmented label={say('Zoom','放大')} options={[{id:'1',label:say('Everything','全部')},{id:'2',label:'2×'},{id:'4',label:'4×'}]} value={zoom} onPick={setZoom}/></>},
     {id:'compare',name:say('Compare','对比'),node:<><div className="u-row"><button className="u-button" onClick={()=>setKept(p)}>{say('Keep this one','保留这一次')}</button>{kept&&<button className="u-button" onClick={()=>setKept(null)}>{say('Clear','清除')}</button>}</div>{table?<table className="u-table"><thead><tr><th scope="col">{say('What','项目')}</th><th scope="col">{say('Kept','保留的')}</th><th scope="col">{say('Now','现在')}</th></tr></thead><tbody>{table.map(([a,b])=>{const x=written(a,loc),y=written(b,loc);return <tr key={a.id} data-changed={x!==y||undefined}><td>{loc(a.label)}</td><td>{x}</td><td>{y}</td></tr>;})}</tbody></table>:<p>{kept?say('Now change something and see both together.','现在改一样东西，就能同时看到两次。'):say('Keep one, change something, and see both together.','先保留一次，再改一样东西，就能同时看到两次。')}</p>}</>}]}/></div></div>;
  const lab=<LabWorkbench goal={loc(spec.trial.goal)} done={spec.trial.done(l.rows)} bench={<Watch spec={spec} play={shot} p={l.setup} show={shown} kept={null} zoom={1} lab change={spec.Editor||spec.direct?changeLab:undefined}/>}
   controls={<><Knobs list={spec.knobs.filter(k=>spec.trial.knobs.includes(k.id))} p={l.setup} change={changeLab}/>{alert(wrongLab)}{spec.Editor&&<spec.Editor p={l.setup} change={changeLab}/>}</>} readings={<><Readout items={words(spec.readings(l.setup,shot.t))}/><p data-say aria-live="polite">{loc(spec.trial.say(l.setup))}</p></>}
   onRecord={()=>{trial.set({...l,rows:[...l.rows,l.setup].slice(-20)});touch();}} columns={spec.trial.columns.map(loc)} rows={l.rows.map((r,i)=>({id:String(i),cells:spec.trial.row(r).map(c=>isText(c)?loc(c):c)}))} conclusion={l.note} onConclusion={note=>trial.set({...l,note})} history={trial}/>;
  const first=<Picture spec={spec} p={spec.start} t={spec.whole?Math.round(spec.first*spec.span(spec.start)):spec.first*spec.span(spec.start)} show={shown} kept={null} zoom={1} lab={false}/>,why=<Used onUse={touch} box={box}><Why/></Used>;
  const now=inLab?l.setup:p,at=inLab?shot.t:play.t,facts=Object.fromEntries(spec.readings(now,at).map((r):[string,Scalar]=>[r.id,written(r,loc)]));
  return {view:(s:Step)=>{switch(s.kind){case 'intro':return first;case 'explore':return bench;case 'explain':return why;case 'lab':return lab;default:return null;}},facts,
   explain:s=>{const list=spec.readings(now,at).map(r=>`${loc(r.label)}${lang==='zh-CN'?'：':': '}${written(r,loc)}`).join(lang==='zh-CN'?'；':'; ');return s.kind==='explore'?`${loc(spec.say(p,play.t))} ${list}${lang==='zh-CN'?'。':'.'}`:s.kind==='lab'?`${loc(spec.trial.say(l.setup))} ${list}${lang==='zh-CN'?'。':'.'}`:s.kind==='explain'?spoken(box.current):null;},
   remedy:()=><><p>{say('Take your time with this one. Play it once, then change only the first setting and play it again.','慢慢看：先播放一遍，再只改第一个设置，重新播放。')}</p><Watch spec={spec} play={play} p={p} show={show} kept={null} zoom={1} lab={false}/><Knobs list={front.slice(0,1)} p={p} change={change}/></>,
   free:():ReactNode=><>{bench}{why}{lab}</>,
   reasons:{explore:{en:'Press “Play” or change something first.','zh-CN':'先点“播放”，或者改一样东西。'},lab:{en:'Record a reading first.','zh-CN':'先记录一次读数。'}}};
 }
 return {unit,useView,next:spec.next,videoFacts:spec.videoFacts,wide:['explore','explain','lab'],original:`/?demo=local&lab=${unit.subject}&course=${spec.id}&topic=${spec.id}${spec.id==='harmonic-motion'?'&module=harmonic-motion':''}&open=lab`};
}
/** Remembers the last results of a costly calculation, by the settings object itself. */
export function once<P extends object,R>(f:(p:P)=>R):(p:P)=>R{const seen=new WeakMap<P,{r:R}>();return p=>{let v=seen.get(p);if(!v){v={r:f(p)};seen.set(p,v);}return v.r;};}
/** Reads a flat object of numbers within their limits. */
export const numbers=<P extends object>(like:P,limits:Partial<Record<keyof P,readonly [number,number]>>)=>(v:unknown):P|null=>{
 if(!v||typeof v!=='object')return null;const o=v as Record<string,unknown>,out:Record<string,number>={};
 for(const k of Object.keys(like)){const x=o[k],[lo,hi]=limits[k as keyof P]??[-Infinity,Infinity];if(typeof x!=='number'||!Number.isFinite(x)||x<lo-1e-9||x>hi+1e-9)return null;out[k]=x;}return out as P;
};
export interface Box {x0:number;x1:number;y0:number;y1:number}
export const around=(pts:readonly {x:number;y:number}[],pad=0):Box=>pts.reduce((b,p)=>({x0:Math.min(b.x0,p.x-pad),x1:Math.max(b.x1,p.x+pad),y0:Math.min(b.y0,p.y-pad),y1:Math.max(b.y1,p.y+pad)}),{x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity});
/** Places a piece of the world into a picture. Zoomed in, it follows `focus`. */
export function camera(b:Box,{width,height}:{width:number;height:number},zoom:number,focus:{x:number;y:number},pad=30){
 const k=Math.min((width-2*pad)/Math.max(1e-9,b.x1-b.x0),(height-2*pad)/Math.max(1e-9,b.y1-b.y0))*zoom,cx=zoom>1?focus.x:(b.x0+b.x1)/2,cy=zoom>1?focus.y:(b.y0+b.y1)/2;
 return {k,X:(x:number)=>width/2+(x-cx)*k,Y:(y:number)=>height/2-(y-cy)*k,back:(px:number,py:number)=>({x:(px-width/2)/k+cx,y:(height/2-py)/k+cy})};
}
const NICE=[1,2,5].flatMap(a=>[-4,-3,-2,-1,0,1,2,3,4].map(e=>a*10**e)).sort((a,b)=>a-b);
export function ScaleBar({k,width,height,unit}:{k:number;width:number;height:number;unit:string}){const n=NICE.filter(x=>x*k<=width*.28).at(-1)??NICE[0],w=n*k;return <g><rect x={6} y={height-28} width={w+84} height={24} fill="var(--surface)" opacity={.85}/><path d={`M12 ${height-20}v8M12 ${height-16}h${w}m0 -4v8`} stroke="var(--text)" strokeWidth={1.5} fill="none"/><text x={20+w} y={height-15} fontSize={13} dominantBaseline="central" fill="var(--text)">{Number(n.toPrecision(2))} {unit}</text></g>;}

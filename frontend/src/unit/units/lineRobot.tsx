import {useCallback,useEffect,useId,useMemo,useState} from 'react';
import {CHOICES,fine,LIMITS,lineRobot,MAX,SPEEDS,T,type Gains,type RobotRow} from '../../lab/experiments/lineRobot/definition';
import {useRun} from '../../lab/bench/useRun';
import {useSay} from '../../pages/ui';
import type {Step} from '../contract';
import {formatValue} from '../format';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {ControlPanel,ExploreStage,Feedback,Panels,Readout,Segmented,Slider,Timeline} from '../ui';
import {L} from './make';
import {Checks,Expectation,Notes,Problem,Table,UndoRedo} from './labParts';
import {robotUnit} from './robotData';
import {calm,crossings,ride} from './robotModel';

const LAST=T*10,END=LAST,set=(r:Gains)=>`P ${r.kp} · D ${r.kd} · I ${r.ki}`;
/** Seen from above: the painted line, the way of the robot, and the robot itself. Sideways is drawn larger. */
function Track({row,before,at=END}:{row:RobotRow|null;before?:RobotRow;at?:number}){
 const {say}=useSay(),p=row?.track,y=p?.[Math.min(at,p.length-1)]??8,sec=Math.min(at,LAST)/10;
 return <ExploreStage label={say('Seen from above.','从上往下看。')} summary={row?say(`After ${sec.toFixed(1)} s the robot is ${formatValue(Math.abs(y),{unit:'cm'})} from the line.`,`${sec.toFixed(1)} 秒时，机器人离线 ${formatValue(Math.abs(y),{unit:'cm'})}。`):say('The robot waits 8 cm beside the line.','机器人在线旁边 8 厘米处等着。')} ratio={.52} minHeight={230} maxHeight={340} legend={[{id:'l',text:say('Painted line','地上的线'),color:'var(--text-muted)'},{id:'p',text:say('Way of the robot','走过的路'),color:'var(--accent)'},...(before?[{id:'b',text:say(`Before: ${set(before)}`,`上一次：${set(before)}`),color:'var(--warning)'}]:[])]}>{({width,height})=>{
  const left=20,right=26,X=(i:number)=>left+i/LAST*(width-left-right),top=Math.max(12,...[...(p??[]),...(before?.track??[])].map(Math.abs)),k=(height-46)/2/top,mid=(height-20)/2,Y=(v:number)=>mid-v*k,way=(t:number[],n:number)=>t.slice(0,n+1).map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''),x=X(row?Math.min(at,LAST):0),py=Y(y),q=p?.[Math.min(at+3,p.length-1)]??y,turn=Math.atan2(Y(q)-py,X(3)-X(0))*180/Math.PI;
  return <svg width={width} height={height} aria-hidden="true"><path d={`M8 ${mid}H${width-8}`} stroke="var(--border-strong)" strokeWidth={8}/>{before&&<path d={way(before.track,LAST)} fill="none" stroke="var(--warning)" strokeWidth={2} strokeDasharray="6 5"/>}{p&&<path d={way(p,at)} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinejoin="round"/>}
   <g transform={`translate(${x} ${py}) rotate(${Math.max(-60,Math.min(60,turn))})`}><rect x={-13} y={-13} width={7} height={5} fill="var(--text)"/><rect x={-13} y={8} width={7} height={5} fill="var(--text)"/><rect x={-15} y={-9} width={26} height={18} rx={5} fill="var(--subject-physics)" stroke="var(--surface)" strokeWidth={1.5}/><circle cx={6} cy={0} r={3} fill="var(--surface)"/></g>
   {[0,5,10,15].map(t=><text key={t} x={Math.max(16,Math.min(width-20,X(t*10)))} y={height-9} textAnchor="middle" fontSize={12.5} fill="var(--text-muted)">{say(`${t} s`,`${t} 秒`)}</text>)}</svg>;}}</ExploreStage>;
}
function Tuner({g,onChange,only}:{g:Gains;onChange:(id:keyof Gains,v:number)=>void;only?:readonly (keyof Gains)[]}){
 const {say}=useSay(),name={kp:say('P: distance','P：看距离'),kd:say('D: how fast it changes','D：看变化快慢'),ki:say('I: what adds up','I：看累积')};
 return <ControlPanel>{(only??['kp','kd','ki'] as const).map(id=><Slider key={id} label={name[id]} value={g[id]} min={0} max={MAX[id]} step={.5} onChange={v=>onChange(id,v)}/>)}</ControlPanel>;
}
const RULES:Record<'p'|'pd'|'pdi',Gains>={p:{kp:10,kd:0,ki:0},pd:{kp:10,kd:6,ki:0},pdi:{kp:15,kd:8,ki:8}};
function Rules({pick,onPick}:{pick:keyof typeof RULES;onPick:(v:keyof typeof RULES)=>void}){
 const {say}=useSay(),r=useMemo(()=>ride(RULES[pick]),[pick]),words={p:say('It hurries to the line, goes past, and turns back too late. The swings grow.','它急着冲向线，冲过头，又转回来太晚，越晃越厉害。'),pd:say(`D brakes. The robot is calm now, but it stays ${r.rest} mm beside the line because one wheel pulls.`,`D 在刹车，机器人走稳了。但有个轮子在拉它，所以它一直偏在线旁边 ${r.rest} 毫米。`),pdi:say('I adds up the small gap until it is corrected. The robot is on the line.','I 把小偏差累积起来，直到改正为止。机器人回到了线上。')};
 return <div className="u-split"><div><Track row={r}/></div><div><Segmented label={say('Rules in use','使用的规则')} options={[{id:'p',label:'P'},{id:'pd',label:'P + D'},{id:'pdi',label:'P + D + I'}]} value={pick} onPick={onPick}/><p aria-live="polite">{words[pick]}</p><p className="u-muted">{set(RULES[pick])}</p></div></div>;
}
const CHECKS={hypothesis:{label:L('You made a guess first','先做了猜测'),detail:L('Say what you expect before the first run (in “Notes”).','第一次行驶之前，先在“笔记”里说说你的预想。')},pull:{label:L('You found the pull of the worn wheel','找出了轮子的偏转')},slow:{label:L(`${SPEEDS[0]} m/s: calm within ${LIMITS.time} s, at most ${LIMITS.over} cm too far, less than ${LIMITS.rest} mm left over`,`${SPEEDS[0]} m/s：${LIMITS.time} 秒内走稳，冲过头不超过 ${LIMITS.over} cm，剩余偏差小于 ${LIMITS.rest} mm`),detail:L('D against the swinging, I against the gap.','用 D 抑制晃动，用 I 消除偏差。')},both:{label:L('The same settings work at both speeds','同一组参数在两种速度下都行')}};
type Guess=typeof CHOICES[number];
interface Last {p:number;d:number;i:number;speed:string;after:string;over:string;left:string}
function Lab({guess,onLast,onRun}:{guess?:string;onLast:(l:Last)=>void;onRun:()=>void}){
 const {say,lang}=useSay(),api=useRun(lineRobot,'line-robot:main'),s=api.state,{dispatch}=api,last=s.rows.at(-1)??null,before=s.rows.at(-2),[at,setAt]=useState(END),[text,setText]=useState(s.claim===null?'':String(s.claim)),id=useId(),done=api.checks.every(c=>c.passed),{kp,kd,ki}=s.gains;
 // The guess from the start of the unit counts as the prediction of this experiment.
 useEffect(()=>{if(s.prediction===null&&!s.rows.length&&CHOICES.includes(guess as Guess))dispatch({type:'predict',value:guess as Guess});},[guess,s.prediction,s.rows.length,dispatch]);
 const time=(r:RobotRow)=>r.time===null?say('never','一直没有'):say(`${r.time.toFixed(2)} s`,`${r.time.toFixed(2)} 秒`),after=last?time(last):'—',over=last?`${last.over.toFixed(1)} cm`:'—',left=last?`${last.rest.toFixed(1)} mm`:'—',speed=`${s.v} m/s`;
 useEffect(()=>onLast({p:kp,d:kd,i:ki,speed,after,over,left}),[onLast,kp,kd,ki,speed,after,over,left]);
 const go=()=>{dispatch({type:'run'});setAt(END);onRun();},claim=Number(text.replace('−','-').replace(',','.')),table={columns:['#','P','D','I',say('Speed (m/s)','速度 (m/s)'),say('Calm after','多久走稳'),say('Too far (cm)','冲过头 (cm)'),say('Left over (mm)','剩余偏差 (mm)')],rows:s.rows.map((r,i)=>[i+1,r.kp,r.kd,r.ki,r.v,time(r),r.over.toFixed(1),r.rest.toFixed(1)]).slice(-30)};
 return <div className="u-lab"><p className="u-goal" data-done={done||undefined}><b>{done?say('Done','已完成'):say('Your goal','目标')}</b> {say(`On the line within ${LIMITS.time} s, slowly and fast, with the same settings.`,`同一组参数，慢速和快速都能在 ${LIMITS.time} 秒内回到线上。`)}</p>
  <div className="u-split"><div><Track row={last} before={before} at={at}/>{last&&<Timeline frame={at} frames={END+1} onFrame={setAt} pace={50} caption={fine(last)?say('This run meets the goal at this speed.','这次在这个速度下达到了要求。'):say('This run does not meet the goal yet.','这次还没有达到要求。')} count={say(`${(at/10).toFixed(1)} s`,`${(at/10).toFixed(1)} 秒`)}/>}</div>
   <div><Tuner g={s.gains} onChange={(g,value)=>dispatch({type:'gain',id:g,value})}/><Segmented label={say('Speed','速度')} options={SPEEDS.map(v=>({id:String(v),label:`${v} m/s`}))} value={String(s.v)} onPick={v=>dispatch({type:'speed',value:Number(v)})}/>
    <button className="u-button" data-main="true" onClick={go}>{say(`Drive for ${T} s`,`行驶 ${T} 秒`)}</button><Problem api={api}/>
    <Readout items={[{id:'t',label:say('Calm after','多久走稳'),value:after,main:true},{id:'o',label:say('Went too far by','冲过头'),value:over},{id:'r',label:say('Left over','剩余偏差'),value:left}]}/>
    {last&&<form className="u-stack" onSubmit={e=>{e.preventDefault();if(text.trim()&&Number.isFinite(claim))dispatch({type:'pull',value:claim});}}><label className="u-field-label" htmlFor={id}>{say('Pull of the worn wheel (rad/s, with its sign)','磨损轮子的偏转（rad/s，带正负号）')}</label><div className="u-pair"><input id={id} className="u-field" inputMode="text" autoComplete="off" value={text} onChange={e=>setText(e.target.value)}/><button className="u-button">{say('Check it','检查')}</button></div></form>}
    <UndoRedo api={api}/></div></div>
  <Panels label={say('Records','记录')} panels={[{id:'checks',name:say('Progress','进展'),node:<Checks api={api} words={CHECKS}/>},{id:'runs',name:say('All runs','每次行驶'),node:s.rows.length?<Table caption={say('The last 30 runs','最近 30 次')} {...table}/>:<p className="u-muted">{say('No run yet.','还没有行驶。')}</p>},{id:'notes',name:say('Notes','笔记'),node:<>{!guess&&<Segmented label={say('P is doubled. What happens?','P 加倍会怎样？')} options={[{id:'calmer',label:say('Calmer','更稳')},{id:'same',label:say('The same','没变化')},{id:'swings',label:say('It swings','更晃')}]} value={(s.prediction??'') as Guess} onPick={value=>dispatch({type:'predict',value})}/>}
   <Expectation api={api} label={say('What do you expect, and why?','你的预想是什么？为什么？')}/><Notes def={lineRobot} api={api} steps={api.run.actions.slice(0,api.run.cursor).map(a=>lineRobot.describe(a))} table={table} results={[{label:say('Runs','行驶次数'),value:String(s.rows.length)},{label:say('Pull (mine)','偏转（我的）'),value:s.claim===null?'—':`${s.claim} rad/s`}]}/><details className="u-more"><summary>{say('Safety with a real robot','用真机器人时的安全')}</summary><p>{lineRobot.safetyRules.map(r=>r[lang]).join(' ')}</p></details></>}]}/></div>;
}
function useView({touch,guesses}:UnitPlace):UnitView{
 const {say}=useSay(),[g,setG]=useState<Gains>({kp:4,kd:0,ki:0}),[at,setAt]=useState(END),[rule,setRule]=useState<keyof typeof RULES>('p'),[easy,setEasy]=useState(4),[last,setLast]=useState<Last>({p:4,d:0,i:0,speed:'0.3 m/s',after:'—',over:'—',left:'—'}),r=useMemo(()=>ride(g),[g]),n=crossings(r),steady=calm(r);
 const frame=useCallback((f:number)=>{setAt(f);touch();},[touch]),change=(id:keyof Gains,v:number)=>{setG({...g,[id]:v});setAt(END);touch();},lab=<Lab guess={guesses['double-p']} onLast={setLast} onRun={touch}/>;
 const state=steady?say(`Calm. It stays ${r.rest.toFixed(0)} mm beside the line.`,`走稳了。它停在线旁边 ${r.rest.toFixed(0)} 毫米处。`):say(`It crosses the line ${n} times.`,`它穿过线 ${n} 次。`);
 const bench=(only?:readonly (keyof Gains)[])=><div className="u-split"><div><Track row={r} at={at}/><Timeline frame={at} frames={END+1} onFrame={frame} pace={50} caption={state} count={say(`${(at/10).toFixed(1)} s`,`${(at/10).toFixed(1)} 秒`)}/></div><div><Tuner g={g} onChange={change} only={only}/>{steady&&g.kp>=8&&<Feedback tone="correct" title={say('No more swinging','不晃了')}><p>{say('But it does not quite reach the line. You will see why in the next step.','不过它还没有完全回到线上，下一步就知道为什么。')}</p></Feedback>}</div></div>;
 const view=(s:Step)=>{switch(s.id){case 'intro':return <Track row={ride({kp:4,kd:0,ki:0})}/>;case 'explore':return bench(['kp','kd']);case 'explain':return <Rules pick={rule} onPick={setRule}/>;case 'lab':return lab;default:return null;}};
 const inLab=last.after!=='—';
 return {view,facts:{p:inLab?last.p:g.kp,d:inLab?last.d:g.kd,i:inLab?last.i:g.ki,crossings:n,left:inLab?last.left:`${r.rest.toFixed(0)} mm`,speed:last.speed,'settled-after':last.after,over:last.over,rules:rule==='p'?'P':rule==='pd'?'P + D':'P + D + I'},
  explain:s=>s.kind==='explore'?state:s.kind==='lab'?(inLab?say(`With P ${last.p}, D ${last.d}, I ${last.i} at ${last.speed}: calm after ${last.after}, went too far by ${last.over}, ${last.left} left over.`,`P ${last.p}、D ${last.d}、I ${last.i}，速度 ${last.speed}：走稳用时 ${last.after}，冲过头 ${last.over}，剩余偏差 ${last.left}。`):say('The robot has not driven yet.','机器人还没有出发。')):null,
  remedy:()=><><p>{say('Only P this time, and D is off. Move the slider slowly and watch the way.','这次只有 P，没有 D。慢慢移动滑块，看路线怎么变。')}</p><Track row={ride({kp:easy,kd:0,ki:0})}/><Tuner g={{kp:easy,kd:0,ki:0}} onChange={(_,v)=>setEasy(v)} only={['kp']}/></>,
  free:()=><>{bench()}<Rules pick={rule} onPick={setRule}/>{lab}</>,
  reasons:{explore:{en:'Move a slider or press “Play” first.','zh-CN':'先动一动滑块，或者点“播放”。'},lab:{en:'Let the robot drive once first.','zh-CN':'先让机器人行驶一次。'}}};
}
export const module:UnitModule={unit:robotUnit,useView,next:{id:'pp-astar',why:{en:'Following a line is one half. The other half is finding the way.','zh-CN':'沿着线走只是一半，另一半是自己找路。'}},wide:['explore','explain','lab']};

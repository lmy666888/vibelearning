import {lazy,Suspense,useCallback,useMemo,useRef,useState,type ReactNode} from 'react';
import {compareExperiments} from '../../simulations/physics/uniform-electric-field/comparison';
import {useSay} from '../../pages/ui';
import type {Step} from '../contract';
import {formatValue} from '../format';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {ControlPanel,ExploreStage,Feedback,LabWorkbench,Panels,Readout,Segmented,Slider,Timeline,type LabRow,type StageSize} from '../ui';
import {fieldUnit} from './fieldData';
import {at,frameOf,heightAt,hits,LIMITS,PRESETS,same,START,TARGET,validSetup,type Frame,type Setup} from './fieldModel';
import type {SceneActions} from './FieldScene3D';
import {useSaved} from './state';

const Scene=lazy(()=>import('./FieldScene3D'));
const v=(x:number,unit='')=>formatValue(x,{unit}),NICE=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000];
type Show={field:boolean;force:boolean;motion:boolean;trail:boolean};const ALL:Show={field:true,force:true,motion:true,trail:true};
const TIPS='0 0L-9 -5L-9 5z';
function Arrow({x,y,dx,dy,length,color,width}:{x:number;y:number;dx:number;dy:number;length:number;color:string;width:number}){
 const d=Math.hypot(dx,dy);if(!d)return null;const ux=dx/d,uy=dy/d,ex=x+ux*length,ey=y+uy*length;
 return <g><line x1={x} y1={y} x2={ex-ux*7} y2={ey-uy*7} stroke={color} strokeWidth={width}/><path d={`M${TIPS}`} transform={`translate(${ex} ${ey}) rotate(${Math.atan2(uy,ux)*180/Math.PI})`} fill={color}/></g>;
}
function Flat({frame,show,width,height,sign=true}:{frame:Frame;show:Show;/** Hidden while the learner is guessing. */sign?:boolean}&StageSize){
 const {say}=useSay(),pad=44,{box,setup:s,now}=frame,k=Math.min((width-2*pad)/(box.x1-box.x0),(height-2*pad)/(box.y1-box.y0)),cx=(box.x0+box.x1)/2,cy=(box.y0+box.y1)/2,X=(x:number)=>width/2+(x-cx)*k,Y=(y:number)=>height/2-(y-cy)*k;
 const line=(p:{x:number;y:number}[])=>p.map((q,i)=>`${i?'L':'M'}${X(q.x).toFixed(1)} ${Y(q.y).toFixed(1)}`).join(''),cols=Math.max(3,Math.round(width/90)),rows=Math.max(2,Math.round(height/90)),bar=NICE.filter(n=>n*k<=width*.3).at(-1)??NICE[0],px=X(now.x),py=Y(now.y);
 return <svg width={width} height={height} aria-hidden="true">
  {show.field&&Array.from({length:cols*rows},(_,i)=>{const x=(i%cols+.5)*width/cols,y=(Math.floor(i/cols)+.5)*height/rows,d=Math.hypot(s.ex,s.ey)||1;return <Arrow key={i} x={x-s.ex/d*15} y={y+s.ey/d*15} dx={s.ex} dy={-s.ey} length={30} color="var(--border-strong)" width={1.5}/>;})}
  {frame.kept.length>1&&<path d={line(frame.kept)} fill="none" stroke="var(--text-muted)" strokeWidth={2} strokeDasharray="6 5"/>}
  {frame.target&&<g><line x1={X(frame.target.x)} x2={X(frame.target.x)} y1={6} y2={height-30} stroke="var(--border-strong)" strokeWidth={2}/><line x1={X(frame.target.x)} x2={X(frame.target.x)} y1={Y(frame.target.y)-Math.max(8,frame.target.near*k)} y2={Y(frame.target.y)+Math.max(8,frame.target.near*k)} stroke="var(--success)" strokeWidth={9} strokeLinecap="round"/></g>}
  {show.trail&&frame.done.length>1&&<path d={line(frame.done)} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/>}
  <circle cx={X(0)} cy={Y(0)} r={4} fill="var(--text-muted)"/>
  {show.motion&&<Arrow x={px} y={py} dx={now.vx} dy={-now.vy} length={46} color="var(--subject-math)" width={3}/>}{show.force&&<Arrow x={px} y={py} dx={now.fx} dy={-now.fy} length={42} color="var(--warning)" width={3}/>}
  <circle cx={px} cy={py} r={12} fill="var(--surface)" stroke="var(--text)" strokeWidth={2}/>{sign&&<path d={s.q>0?`M${px-5} ${py}H${px+5}M${px} ${py-5}V${py+5}`:s.q<0?`M${px-5} ${py}H${px+5}`:''} stroke="var(--text)" strokeWidth={2.5}/>}
  <g><rect x={6} y={height-28} width={bar*k+76} height={24} fill="var(--surface)"/><path d={`M12 ${height-20}v8M12 ${height-16}H${12+bar*k}M${12+bar*k} ${height-20}v8`} stroke="var(--text)" strokeWidth={1.5}/><text x={20+bar*k} y={height-15} fontSize={13} dominantBaseline="central" fill="var(--text)">{say(`${bar} m`,`${bar} 米`)}</text></g></svg>;
}
const usePicture=()=>{const {say}=useSay();return (f:Frame)=>{const s=f.setup,q=s.q>0?say('positive','正'):s.q<0?say('negative','负'):say('no','零');return say(`Charge: ${q}. After ${v(+f.now.x.toFixed(2))} m to the side it is ${v(+f.now.y.toFixed(2))} m high.`,`电荷：${q}。横向走了 ${v(+f.now.x.toFixed(2))} 米，高度 ${v(+f.now.y.toFixed(2))} 米。`);};};
function Picture({frame,show=ALL,label,plain=false}:{frame:Frame;show?:Show;label?:string;/** Only the start: field, particle, no force. */plain?:boolean}){
 const {say}=useSay(),words=usePicture(),[view,setView]=useState<'flat'|'space'>('flat'),[failed,setFailed]=useState(false),[touch,setTouch]=useState(false),actions=useRef<SceneActions|null>(null),is3=view==='space'&&!failed;
 const fail=useCallback(()=>setFailed(true),[]),shown=plain?{...ALL,force:false,trail:false}:show,title=label??say('The particle in the field.','电场里的粒子。'),turns=(d:number)=>()=>actions.current?.turn(d);
 const legend=[...(shown.field?[{id:'e',text:say('Field','电场'),color:'var(--border-strong)'}]:[]),...(shown.force?[{id:'f',text:say('Force','受力'),color:'var(--warning)'}]:[]),...(shown.motion?[{id:'v',text:say('Moving this way','运动方向'),color:'var(--subject-math)'}]:[]),...(shown.trail?[{id:'t',text:say('Path so far','走过的路'),color:'var(--accent)'}]:[]),...(frame.target?[{id:'g',text:say('Target','目标'),color:'var(--success)'}]:[]),...(frame.kept.length?[{id:'k',text:say('Kept path (dashed)','保留的路线（虚线）'),color:'var(--text-muted)'}]:[])];
 return <div data-view3d={is3||undefined}><ExploreStage label={title} summary={plain?say('It starts by moving to the right.','它一开始向右运动。'):words(frame)} ratio={.62} minHeight={260} maxHeight={380} legend={legend}>{s=>is3?<Suspense fallback={<Flat frame={frame} show={shown} sign={!plain} {...s}/>}><Scene frame={frame} show={shown} width={s.width} height={s.height} label={`${title} ${words(frame)}`} actions={actions} onFail={fail}/></Suspense>:<Flat frame={frame} show={shown} sign={!plain} {...s}/>}</ExploreStage>
  {!plain&&<><div className="u-row u-below"><button className="u-button" aria-pressed={is3} disabled={failed} onClick={()=>{setView(is3?'flat':'space');setTouch(false);}}>{is3?say('Back to the flat view','回到平面图'):say('See it in 3D','看 3D 场景')}</button>
   {is3&&<><button className="u-button" onClick={turns(-20)}>{say('Turn left','向左转')}</button><button className="u-button" onClick={turns(20)}>{say('Turn right','向右转')}</button><button className="u-button" onClick={()=>actions.current?.zoom(.8)}>{say('Closer','拉近')}</button><button className="u-button" onClick={()=>actions.current?.zoom(1.25)}>{say('Further','拉远')}</button><button className="u-button" onClick={()=>actions.current?.reset()}>{say('Reset the view','恢复视角')}</button><button className="u-button" aria-pressed={touch} onClick={()=>{actions.current?.touch(!touch);setTouch(!touch);}}>{say('Turn with a finger','用手指转动')}</button></>}</div>
   {failed&&view==='space'&&<p role="status">{say('This device cannot show 3D. The flat view has the same information.','这台设备不能显示 3D，平面图里的信息是一样的。')}</p>}</>}</div>;
}
const FRAMES=60;
function useRun(setup:Setup,span:number){const [frame,setFrame]=useState(0),time=span*frame/FRAMES;return {frame,setFrame,time,now:useMemo(()=>at(setup,time),[setup,time])};}
/** The six settings. `only` keeps a step to what it needs. */
function Settings({s,onChange,only}:{s:Setup;onChange:(s:Setup)=>void;only?:readonly (keyof Setup)[]}){
 const {say}=useSay(),name:Record<keyof Setup,[string,string]>={q:[say('Charge','电荷'),'nC'],m:[say('Mass','质量'),'mg'],ey:[say('Field, up (+) or down (−)','电场：向上（+）向下（−）'),'N/C'],ex:[say('Field, right (+) or left (−)','电场：向右（+）向左（−）'),'N/C'],vx:[say('Start speed to the right','向右的初速度'),'m/s'],vy:[say('Start speed upwards','向上的初速度'),'m/s']};
 return <ControlPanel>{(only??Object.keys(name) as (keyof Setup)[]).map(k=><Slider key={k} label={name[k][0]} value={s[k]} {...LIMITS[k]} format={{unit:name[k][1]}} onChange={x=>onChange({...s,[k]:x})}/>)}</ControlPanel>;
}
const Numbers=({now}:{now:ReturnType<typeof at>})=>{const {say}=useSay();return <Readout items={[{id:'f',label:say('Force','力'),value:now.f,format:{unit:'nN'},main:true},{id:'a',label:say('Speeds up by, each second','加速度'),value:now.a,format:{unit:'m/s²'}},{id:'v',label:say('Speed','速度'),value:now.speed,format:{unit:'m/s'}}]}/>;};
function Compare({kept,s}:{kept:Setup;s:Setup}){
 const {say}=useSay(),phys=(x:Setup)=>({charge:x.q*1e-9,mass:x.m*1e-6,field:{x:x.ex,y:x.ey},initialPosition:{x:0,y:0},initialVelocity:{x:x.vx,y:x.vy}}),names:Record<string,string>={charge:say('Charge (nC)','电荷 (nC)'),mass:say('Mass (mg)','质量 (mg)'),ex:say('Field, right (N/C)','向右的电场 (N/C)'),ey:say('Field, up (N/C)','向上的电场 (N/C)'),vx:say('Speed, right (m/s)','向右初速度 (m/s)'),vy:say('Speed, up (m/s)','向上初速度 (m/s)'),fx:say('Force, right (nN)','向右的力 (nN)'),fy:say('Force, up (nN)','向上的力 (nN)'),ax:say('Acceleration, right (m/s²)','向右加速度 (m/s²)'),ay:say('Acceleration, up (m/s²)','向上加速度 (m/s²)'),'acceleration-magnitude':say('Acceleration, total (m/s²)','总加速度 (m/s²)')};
 return <table className="u-table"><thead><tr><th scope="col">{say('What','项目')}</th><th scope="col">{say('Kept','保留的')}</th><th scope="col">{say('Now','现在')}</th><th scope="col">{say('Change','变化')}</th></tr></thead><tbody>{compareExperiments(phys(kept),phys(s)).map(r=>{const u=r.unit==='N'?1e9:1;return <tr key={r.id} data-changed={!!r.delta||undefined}><td>{names[r.id]}</td><td>{v(r.baseline*u)}</td><td>{v(r.current*u)}</td><td>{r.delta?`${r.delta>0?'+':''}${v(r.delta*u)}${r.percent===null?'':` (${formatValue(r.percent/100,{percent:true})})`}`:'—'}</td></tr>;})}</tbody></table>;
}
interface LabState {setup:Setup;rows:{s:Setup;y:number|null}[];note:string}
const validLab=(x:unknown):x is LabState=>!!x&&typeof x==='object'&&validSetup((x as LabState).setup)&&typeof (x as LabState).note==='string'&&Array.isArray((x as LabState).rows)&&(x as LabState).rows.every(r=>validSetup(r?.s)&&(r.y===null||typeof r.y==='number'));
const EVEN={q:2,m:1,ex:0,ey:100,vx:5,vy:0};

function useView({step,touch}:UnitPlace):UnitView{
 const {say}=useSay(),set=useSaved<Setup>('uniform-electric-field',START,validSetup),lab=useSaved<LabState>('uniform-electric-field:lab',{setup:START,rows:[],note:''},validLab);
 const [span,setSpan]=useState<'4'|'12'|'60'>('4'),[zoom,setZoom]=useState<'1'|'2'|'4'>('1'),[show,setShow]=useState(ALL),[kept,setKept]=useState<Setup|null>(null),s=set.value,run=useRun(s,+span),{setFrame}=run;
 const change=(x:Setup)=>{set.set(x);touch();},play=useCallback((f:number)=>{setFrame(f);touch();},[touch,setFrame]);
 const l=lab.value,h=heightAt(l.setup,TARGET.x),wall=h?.time??4,shot=useRun(l.setup,Math.min(60,wall)),setShot=shot.setFrame,playShot=useCallback((f:number)=>setShot(f),[setShot]),arrive=h?v(h.y,'m'):say('it never gets there','到不了'),done=l.rows.some(r=>hits(r.s));
 const down=s.vy===0&&s.vx>0&&at(s,1).y<0,seconds=(t:number,all:number)=>say(`${t.toFixed(1)} of ${v(all)} s`,`${t.toFixed(1)} / ${v(all)} 秒`);
 const frame=useMemo(()=>frameOf(s,run.time,+span,{kept,zoom:+zoom}),[s,run.time,span,kept,zoom]),shotFrame=useMemo(()=>frameOf(l.setup,shot.time,Math.min(60,wall),{target:TARGET}),[l.setup,shot.time,wall]);
 const toward=(n:{fx:number;fy:number})=>n.fy>0?say('upwards','向上'):n.fy<0?say('downwards','向下'):n.fx>0?say('to the right','向右'):n.fx<0?say('to the left','向左'):say('nowhere','没有方向');
 const caption=run.now.f?say(`The force is ${v(run.now.f)} nN and points ${toward(run.now)}. The speed is ${v(run.now.speed)} m/s.`,`力是 ${v(run.now.f)} nN，方向${toward(run.now)}。速度是 ${v(run.now.speed)} 米/秒。`):say('There is no force, so the particle goes straight on.','没有受力，粒子一直往前走。');
 const player=<Timeline frame={run.frame} frames={FRAMES+1} onFrame={play} pace={+span===4?66:+span===12?100:166} caption={caption} count={seconds(run.time,+span)}/>;
 const presets=<div className="u-row" role="group" aria-label={say('Examples','例子')}>{([['positive',say('Positive','正电荷')],['negative',say('Negative','负电荷')],['strong',say('Stronger field','更强的电场')],['none',say('No field','没有电场')]] as const).map(([k,n])=><button key={k} className="u-button" aria-pressed={same(s,PRESETS[k])} onClick={()=>change(PRESETS[k])}>{n}</button>)}</div>;
 const extras=<Panels label={say('More tools','更多工具')} panels={[
  {id:'view',name:say('What to show','显示什么'),node:<><fieldset className="u-checks"><legend>{say('Show','显示')}</legend>{([['field',say('Field arrows','电场箭头')],['force',say('Force arrow','受力箭头')],['motion',say('Direction arrow','运动箭头')],['trail',say('Path so far','走过的路')]] as const).map(([k,n])=><label key={k}><input type="checkbox" checked={show[k]} onChange={()=>setShow({...show,[k]:!show[k]})}/><span>{n}</span></label>)}</fieldset><Segmented label={say('How long to watch','观察多久')} options={[{id:'4',label:say('4 s','4 秒')},{id:'12',label:say('12 s','12 秒')},{id:'60',label:say('60 s','60 秒')}]} value={span} onPick={x=>{setSpan(x);setFrame(0);}}/><Segmented label={say('Zoom','放大')} options={[{id:'1',label:say('Whole path','完整路线')},{id:'2',label:'2×'},{id:'4',label:'4×'}]} value={zoom} onPick={setZoom}/></>},
  {id:'compare',name:say('Compare','对比'),node:<><div className="u-row"><button className="u-button" onClick={()=>setKept(s)}>{say('Keep this path','保留这条路线')}</button>{kept&&<button className="u-button" onClick={()=>setKept(null)}>{say('Clear','清除')}</button>}</div>{kept?<Compare kept={kept} s={s}/>:<p>{say('Keep a path, change something, and see both together.','先保留一条路线，再改一样东西，就能同时看到两条。')}</p>}</>}]}/>;
 const history=<div className="u-row"><button className="u-button" disabled={!set.canUndo} onClick={set.undo}>{say('Undo','撤销')}</button><button className="u-button" disabled={!set.canRedo} onClick={set.redo}>{say('Redo','重做')}</button><button className="u-button" onClick={()=>{change(START);setFrame(0);}}>{say('Back to the start','恢复最初的设置')}</button></div>;
 const bench=(only?:readonly (keyof Setup)[],lead?:ReactNode)=><div className="u-split"><div><Picture frame={frame} show={show}/>{player}</div><div>{presets}<Settings s={s} onChange={change} only={only}/><Numbers now={run.now}/>{lead}{history}{extras}</div></div>;
 const rows:LabRow[]=l.rows.map((r,i)=>({id:String(i),cells:[v(r.s.q),v(r.s.m),v(r.s.ey),v(r.s.vx),r.y===null?'—':v(r.y),hits(r.s)?say('hit ✓','打中 ✓'):say('missed','没中')]}));
 const labBench=<LabWorkbench goal={say('Hit the green target, then record the reading.','打中绿色的目标，再记录读数。')} done={done} bench={<><Picture frame={shotFrame}/><Timeline frame={shot.frame} frames={FRAMES+1} onFrame={playShot} pace={50} caption={h?(hits(l.setup)?say(`It arrives ${arrive} up: a hit.`,`到达时高 ${arrive}：打中了。`):say(`It arrives ${arrive} up. The target is at 4 m.`,`到达时高 ${arrive}，目标在 4 m。`)):say('It never reaches the wall. Give it a speed to the right.','它到不了墙边。给它一点向右的速度。')} count={seconds(shot.time,Math.min(60,wall))}/></>}
  controls={<><Settings s={l.setup} onChange={x=>lab.set({...l,setup:x})} only={['q','m','ey','vx']}/><Panels label={say('More settings','更多设置')} panels={[{id:'more',name:say('Other directions','其他方向'),node:<Settings s={l.setup} onChange={x=>lab.set({...l,setup:x})} only={['ex','vy']}/>}]}/></>}
  readings={<Readout items={[{id:'y',label:say('Height at the wall','到达墙边时的高度'),value:arrive,main:true},{id:'f',label:say('Force','力'),value:at(l.setup,0).f,format:{unit:'nN'}}]}/>}
  onRecord={()=>{lab.set({...l,rows:[...l.rows,{s:l.setup,y:h?.y??null}].slice(-12)});touch();}} columns={[say('Charge','电荷'),say('Mass','质量'),say('Field','电场'),say('Speed','速度'),say('Height','高度'),say('Result','结果')]} rows={rows} conclusion={l.note} onConclusion={note=>lab.set({...l,note})} history={lab}/>;
 const view=(x:Step)=>{switch(x.id){
  case 'intro':return <Picture frame={frameOf(START,4,4)}/>;
  case 'predict':return <Picture frame={frameOf(START,0,4)} plain/>;
  case 'explore':return <>{bench(['q','ey','m'])}{down&&<Feedback tone="correct" title={say('It bends downwards','它往下弯了')}><p>{s.q<0?say('A negative charge is one way. The other way is to turn the field round and keep the charge positive.','用负电荷是一种办法。另一种是电荷保持为正，把电场反过来。'):say('Turning the field round is one way. The other way is a negative charge in a field that points up.','把电场反过来是一种办法。另一种是电场仍然向上，换成负电荷。')}</p></Feedback>}</>;
  case 'explain':return <EqualTimes/>;
  case 'lab':return labBench;
  default:return null;}};
 const n=step?.kind==='lab'?at(l.setup,0):run.now,x=step?.kind==='lab'?l.setup:s;
 return {view,facts:{charge:v(x.q,'nC'),mass:v(x.m,'mg'),field:v(Math.hypot(x.ex,x.ey),'N/C'),force:v(n.f,'nN'),acceleration:v(n.a,'m/s²'),speed:v(n.speed,'m/s'),time:v(run.time,'s'),arrives:arrive},
  explain:(y,lang)=>y.kind==='explore'?caption:y.kind==='lab'?(lang==='zh-CN'?`力是 ${v(n.f,'nN')}，粒子到达墙边时的高度：${arrive}。${hits(l.setup)?'打中了，别忘了记录。':h?h.y<TARGET.y?'还差一点高度，要推得更多。':'太高了，要推得少一些。':''}`:`The force is ${v(n.f,'nN')}. Height at the wall: ${arrive}. ${hits(l.setup)?'That is a hit. Do not forget to record it.':h?h.y<TARGET.y?'It needs more push.':'It needs less push.':''}`):null,
  remedy:()=><><p>{say('Look at one thing only: which way does the yellow arrow point? Switch between the two charges.','只看一样东西：黄色箭头指向哪边？在两种电荷之间切换看看。')}</p><Remedy/></>,
  free:()=><>{bench()}<EqualTimes/>{labBench}</>,
  reasons:{explore:{en:'Press “Play” or change something first.','zh-CN':'先点“播放”，或者改一样东西。'},lab:{en:'Record a reading first.','zh-CN':'先记录一次读数。'}}};
}
/** Equal steps to the right, growing steps upwards. */
function EqualTimes(){
 const {say}=useSay(),[neg,setNeg]=useState<'plus'|'minus'>('plus'),s={...EVEN,q:neg==='plus'?2:-2};
 return <div className="u-split"><div><ExploreStage label={say('One dot every second.','每过一秒画一个点。')} summary={say('To the right the steps are equal. Upwards or downwards they grow. Heights are drawn larger to make this visible.','向右每一步一样长，向上或向下的步子越来越大。为了看清楚，高度画得比较夸张。')} ratio={.6} minHeight={240} maxHeight={340} legend={[{id:'x',text:say('Step to the right','向右的一步'),color:'var(--subject-math)'},{id:'y',text:say('Step up or down','向上或向下的一步'),color:'var(--warning)'}]}>{({width,height})=>{const p=Array.from({length:7},(_,t)=>at(s,t)),k=(height-60)/3.6,up=neg==='plus',X=(x:number)=>24+x*(width-50)/30,Y=(y:number)=>up?height-28-y*k:28-y*k;
  return <svg width={width} height={height} aria-hidden="true">{p.slice(1).map((q,i)=>{const a=p[i];return <g key={i}><line x1={X(a.x)} x2={X(q.x)} y1={Y(a.y)} y2={Y(a.y)} stroke="var(--subject-math)" strokeWidth={3}/><line x1={X(q.x)} x2={X(q.x)} y1={Y(a.y)} y2={Y(q.y)} stroke="var(--warning)" strokeWidth={3}/></g>;})}{p.map((q,i)=><circle key={i} cx={X(q.x)} cy={Y(q.y)} r={6} fill="var(--accent)"/>)}</svg>;}}</ExploreStage></div>
  <div><Segmented label={say('Charge','电荷')} options={[{id:'plus',label:say('Positive','正')},{id:'minus',label:say('Negative','负')}]} value={neg} onPick={setNeg}/><table className="u-table"><thead><tr><th scope="col">{say('Quantity','物理量')}</th><th scope="col">{say('How to get it','怎么算')}</th></tr></thead><tbody><tr><td>{say('Force','力')}</td><td>{v(s.q)} nC × 100 N/C = {v(s.q*100)} nN</td></tr><tr><td>{say('Acceleration','加速度')}</td><td>{v(s.q*100)} nN ÷ 1 mg = {v(at(s,0).ay)} m/s²</td></tr><tr><td>{say('Height after 6 s','6 秒后的高度')}</td><td>½ × {s.q<0?`(${v(at(s,0).ay)})`:v(at(s,0).ay)} × 6² = {v(at(s,6).y)} m</td></tr></tbody></table></div></div>;
}
function Remedy(){const {say}=useSay(),[sign,setSign]=useState<'plus'|'minus'>('plus');return <><Segmented label={say('Charge','电荷')} options={[{id:'plus',label:say('Positive','正')},{id:'minus',label:say('Negative','负')}]} value={sign} onPick={setSign}/><Picture frame={frameOf(sign==='plus'?PRESETS.positive:PRESETS.negative,4,4)}/></>;}
export const module:UnitModule={unit:fieldUnit,useView,next:{id:'lorentz-force-2d',why:{en:'A magnetic field also steers charges, but only when they move.','zh-CN':'磁场也能让电荷转弯，不过只对运动的电荷有用。'}},wide:['explore','explain','lab'],original:'/?demo=local&lab=physics&course=uniform-electric-field&topic=uniform-electric-field&open=lab'};

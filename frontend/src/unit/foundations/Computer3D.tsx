import {lazy,Suspense,useCallback,useRef,useState} from 'react';
import {useSay} from '../../pages/ui';
import type {CameraActions} from '../../visualization/cameraInteraction';
import {ExploreStage} from '../ui';
import {boxesOf,partText,type Kind} from './parts';

/** Which parts work at this moment, and between which ones something moves. */
export interface Look {kind:Kind;active:readonly string[];flows:readonly (readonly [string,string])[];/** Said above the picture. */note?:[string,string]}
export interface Scene3DActions extends CameraActions {turn:(degrees:number)=>void}
const Scene=lazy(()=>import('./ComputerScene3D'));
/** The computer in 3D, opened on request and downloaded only then. Everything it shows can also be read and picked in the list below it. */
export function Computer3D({look}:{look:Look}){
 const {say,lang}=useSay(),zh=lang==='zh-CN',[open,setOpen]=useState(false),[failed,setFailed]=useState(false),[touch,setTouch]=useState(false),[apart,setApart]=useState(true),[alone,setAlone]=useState(false),[picked,setPicked]=useState<string|null>(null),actions=useRef<Scene3DActions|null>(null),box=useRef<HTMLDivElement>(null),fail=useCallback(()=>setFailed(true),[]);
 const name=(id:string)=>partText(look.kind,id)[zh?1:0],used=look.active.map(name),toggle=<button className="u-button" aria-expanded={open} onClick={()=>{setOpen(!open);setTouch(false);}}>{open?say('Hide the 3D computer','收起 3D 计算机'):say('Look inside a 3D computer','看 3D 计算机内部')}</button>;
 if(!open)return <div>{toggle}</div>;
 const words=used.length?say(`At work now: ${used.join(', ')}.`,`现在在工作的是：${used.join('、')}。`):say('Nothing inside the computer moves at this moment.','这一刻，计算机里没有东西在移动。'),full=()=>{const p=document.fullscreenElement?document.exitFullscreen?.():box.current?.requestFullscreen?.();p?.catch(()=>{});};
 return <div className="f-3d" ref={box}><div>{toggle}</div>
  {!failed&&<ExploreStage label={say('The computer from inside.','计算机内部。')} summary={words} ratio={.7} minHeight={260} maxHeight={420}>{s=><Suspense fallback={<p className="u-muted">{say('Loading…','正在加载…')}</p>}><Scene look={look} picked={picked} alone={alone} apart={apart} names={id=>name(id)} width={s.width} height={s.height} label={words} actions={actions} onPick={setPicked} onFail={fail}/></Suspense>}</ExploreStage>}
  {failed?<p role="status">{say('This device cannot show 3D. The list below has the same information.','这台设备不能显示 3D，下面的列表里信息是一样的。')}</p>:<div className="u-row">
   <button className="u-button" onClick={()=>actions.current?.turn(-20)}>{say('Turn left','向左转')}</button><button className="u-button" onClick={()=>actions.current?.turn(20)}>{say('Turn right','向右转')}</button><button className="u-button" onClick={()=>actions.current?.zoom(.8)}>{say('Closer','拉近')}</button><button className="u-button" onClick={()=>actions.current?.zoom(1.25)}>{say('Further','拉远')}</button><button className="u-button" onClick={()=>actions.current?.reset()}>{say('Reset the view','恢复视角')}</button>
   <button className="u-button" aria-pressed={apart} onClick={()=>setApart(!apart)}>{say('Take it apart','拆开看')}</button><button className="u-button" aria-pressed={alone} disabled={!picked} onClick={()=>setAlone(!alone)}>{say('Only the chosen part','只看选中的部件')}</button><button className="u-button" aria-pressed={touch} onClick={()=>{actions.current?.touch(!touch);setTouch(!touch);}}>{say('Turn with a finger','用手指转动')}</button><button className="u-button" onClick={full}>{say('Full screen','全屏')}</button></div>}
  {picked&&<p role="status"><b>{name(picked)}</b> {partText(look.kind,picked)[zh?3:2]}</p>}
  <details className="u-more"><summary>{say('All parts','全部部件')}</summary><div className="u-row">{boxesOf(look.kind).map(b=><button key={b.id} className="u-button" aria-pressed={picked===b.id} data-main={look.active.includes(b.id)||undefined} onClick={()=>setPicked(b.id)}>{name(b.id)}</button>)}</div></details>
  <p className="u-muted">{say(look.kind==='inside'?'A simplified drawing. Lines show who hands something to whom, not real wires.':'A simplified computer, not a certain model. Programs and the operating system are not parts: they are stored in memory and run by the processor.',look.kind==='inside'?'这是简化图。连线表示谁把东西交给谁，不是真实的线路。':'这是简化的计算机，不是某个具体型号。程序和操作系统不是部件：它们存在内存里，由处理器执行。')}</p></div>;
}

import {useCallback,useState} from 'react';
import {useSay} from '../../pages/ui';
import type {Step} from '../contract';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {Panels} from '../ui';
import {build,explainMoment,facts,heapUnit,NEW,START} from './minHeapData';
import {HeapInput,HeapPicture,HeapPlayer,NumberRow} from './minHeapWidgets';
import {PythonCode} from './code/PythonCode';

const done=build(START).steps.at(-1)!,EASY=[3,1,2];
function useView({step,touch}:UnitPlace):UnitView{
 const {say}=useSay(),[trace,setTrace]=useState(()=>build(START)),[own,setOwn]=useState(()=>build(START)),[frame,setFrame]=useState(0),[easy]=useState(()=>build(EASY)),[easyFrame,setEasyFrame]=useState(0),[freeFrame,setFreeFrame]=useState(0);
 const move=useCallback((f:number)=>{setFrame(f);touch();},[touch]),change=(t:typeof own)=>{setOwn(t);setFreeFrame(0);touch();};
 const at=Math.min(frame,trace.steps.length-1),input=<HeapInput trace={own} onTrace={change}/>,exploring=!step||step.kind==='explore';
 const view=(s:Step)=>{switch(s.id){
  case 'intro':return <HeapPicture s={done}/>;
  case 'predict':return <NumberRow values={START}/>;
  case 'visualize':return <HeapPlayer trace={trace} frame={at} onFrame={move}/>;
  case 'explore':return <>{input}<div><button className="u-button" onClick={()=>{setTrace(own);setFrame(0);setFreeFrame(0);setOpen(!open);}}>{open?say('Hide the animation','收起动画'):say('Watch my numbers','播放我的这组数')}</button></div>{open&&<HeapPlayer trace={own} frame={Math.min(freeFrame,own.steps.length-1)} onFrame={setFreeFrame}/>}</>;
  case 'explain':return <HeapPicture s={done} row/>;
  case 'code':return <PythonCode id="min-heap" onRan={touch}/>;
  case 'posttest':return <NumberRow values={NEW}/>;
  default:return null;}};
 const [open,setOpen]=useState(false);
 return {view,facts:exploring?facts(own,Math.min(freeFrame,own.steps.length-1)):facts(trace,at),
  explain:(s,lang)=>s.kind==='visualize'?explainMoment(trace.steps[at],lang):s.kind==='explore'?explainMoment(own.steps[Math.min(freeFrame,own.steps.length-1)],lang):null,
  remedy:()=><><p>{say('Only three numbers this time. Watch which one moves up, then try the question again.','这次只有三个数。看看哪个数换到上面，再回去做那道题。')}</p><HeapPlayer trace={easy} frame={easyFrame} onFrame={setEasyFrame}/></>,
  free:()=><>{input}<HeapPlayer trace={own} frame={Math.min(freeFrame,own.steps.length-1)} onFrame={setFreeFrame}/><Panels label={say('Your code','你的代码')} panels={[{id:'code',name:say('Write it in Python','用 Python 写出来'),node:<PythonCode id="min-heap"/>}]}/></>,
  reasons:{visualize:{en:'Press “Play” or an arrow first.','zh-CN':'先点“播放”或箭头看一看。'},explore:{en:'Try your own numbers first.','zh-CN':'先换一组自己的数试试。'}},
  menu:[{id:'twin',label:say('See it inside a 3D computer','在 3D 计算机里看'),detail:say('Opens the 3D computer model','打开 3D 计算机模型'),href:'/?demo=local&lab=cs&activity=computer-twin'}]};
}
export const module:UnitModule={unit:heapUnit,useView,next:{id:'heap-sort',why:{en:'It uses the heap you just learned to sort a list.','zh-CN':'用你刚学的堆来排序。'}},original:'/?demo=local&lab=cs&course=min-heap&topic=min-heap&open=lab'};

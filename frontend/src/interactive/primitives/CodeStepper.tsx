import {arr,bool,checkShape,int,obj,str} from './schema';
import {Figure,Invalid,sayer,useValid,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

export interface CodeStep {/** 1-based line about to run. */line:number;note:string;vars:{name:string;value:string;changed:boolean}[];output?:string}
export interface CodeStepperSpec {language:string;lines:string[];steps:CodeStep[];current:number}
const schema=obj({language:str(30),lines:arr(str(160),80,1),steps:arr(obj({line:int(1,80),note:str(300),vars:arr(obj({name:str(40),value:str(120),changed:bool}),30),output:str(2000)},['line','note','vars']),2000,1),current:int(0,1999)});
export const checkCodeStepper=(s:CodeStepperSpec)=>checkShape('code-stepper',schema,s,v=>[...(v.current<v.steps.length?[]:['$.current: no such step']),...v.steps.flatMap((x,i)=>x.line<=v.lines.length?[]:[`$.steps[${i}].line: no such line`])]);
export function summarizeCode(s:CodeStepperSpec,lang:Lang){const say=sayer(lang),x=s.steps[s.current],vars=x.vars.map(v=>`${v.name} = ${v.value}`).join(say(', ','，'));
 return say(`Step ${s.current+1} of ${s.steps.length}, line ${x.line}: ${x.note}${vars?` Variables: ${vars}.`:''}`,`第 ${s.current+1} 步，共 ${s.steps.length} 步，第 ${x.line} 行：${x.note}${vars?` 变量：${vars}。`:''}`);}
export function CodeStepper({spec:raw,lang,label,onStep}:PrimitiveProps<CodeStepperSpec>&{/** Shows step buttons. Leave out when the Lesson Player drives the frames. */onStep?:(i:number)=>void}){
 const {spec,error}=useValid(checkCodeStepper,raw),say=sayer(lang);if(!spec)return <Invalid error={error}/>;
 const at=spec.steps[spec.current],last=spec.steps.length-1;
 return <Figure label={label} summary={summarizeCode(spec,lang)} className="ip-code">
  <div className="ip-code-grid"><ol className="ip-code-lines ip-scroll" tabIndex={0} aria-label={say(`${spec.language} source`,`${spec.language} 源代码`)}>{spec.lines.map((l,i)=><li key={i} aria-current={i+1===at.line?'step':undefined}><code>{l||' '}</code></li>)}</ol>
   <div className="ip-code-state"><table><caption>{say('Variables','变量')}</caption><thead><tr><th scope="col">{say('Name','名称')}</th><th scope="col">{say('Value','值')}</th></tr></thead><tbody>{at.vars.length?at.vars.map(v=><tr key={v.name} data-changed={v.changed}><th scope="row">{v.name}</th><td>{v.value}{v.changed&&<small>{say(' changed',' 已改变')}</small>}</td></tr>):<tr><td colSpan={2}>{say('none yet','暂无')}</td></tr>}</tbody></table>
    {at.output!==undefined&&<><p className="ip-code-label">{say('Output','输出')}</p><pre tabIndex={0}>{at.output||' '}</pre></>}</div></div>
  {onStep&&<div className="ip-buttons" role="group" aria-label={say('Steps','步骤')}><button onClick={()=>onStep(0)} disabled={spec.current===0}>{say('Start','回到开头')}</button><button onClick={()=>onStep(spec.current-1)} disabled={spec.current===0}>{say('‹ Back','‹ 上一步')}</button><button onClick={()=>onStep(spec.current+1)} disabled={spec.current===last}>{say('Next ›','下一步 ›')}</button></div>}
 </Figure>;
}

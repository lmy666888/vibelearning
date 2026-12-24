import type {ContentEntry,Taxonomy} from '../catalog/taxonomy';
import {TODO} from './checks';

export type FactoryKind='lesson'|'experiment';
export const ENGINES={
 linalg:{from:'linalg',names:'determinant',model:'determinant([[k,1],[1,3]])',about:'determinant of [[k, 1], [1, 3]]'},
 ode:{from:'ode',names:'solveFixed',model:"solveFixed('rk4',(_t,y)=>[-k*y[0]],0,[1],.05,20).y.at(-1)![0]",about:"y(1) for y' = -k y, y(0) = 1"},
 probability:{from:'probability',names:'binomialPmf',model:'binomialPmf(1,k,.5)',about:'chance of exactly one head in k tosses'},
 des:{from:'des',names:'exactWait',model:"exactWait(k,1.25,{kind:'exponential',mean:1})!",about:'mean wait in an M/M/k queue'},
} as const;
export type EngineName=keyof typeof ENGINES;
export interface Request {kind:FactoryKind;subject:string;topic:string;id:string;stage?:string;engine?:string;title?:string;titleZh?:string}
export interface NewFile {path:string;content:string;/** Shared by a topic, so an existing one is kept. */keep?:boolean}
export class FactoryError extends Error {}
const fail=(m:string):never=>{throw new FactoryError(m);};

export const camel=(id:string)=>id.replace(/-([a-z0-9])/g,(_,c:string)=>c.toUpperCase());
const pascal=(id:string)=>camel(id).replace(/^./,c=>c.toUpperCase());
const q=(s:string)=>`'${s.replace(/[\\']/g,'\\$&')}'`;

/** The files and the catalog entry for a new draft. A draft is `coming-soon` and has no route until it is published. */
export function scaffold(r:Request,t:Taxonomy):{files:NewFile[];taxonomy:Taxonomy}{
 if(!/^[a-z][a-z0-9-]{1,78}$/.test(r.id??''))fail('--id must be lower-case letters, digits and hyphens, starting with a letter');
 if(!t.subjects.some(s=>s.id===r.subject))fail(`--subject must be one of: ${t.subjects.map(s=>s.id).join(', ')}`);
 const topic=t.topics.find(x=>x.subject===r.subject&&x.id===r.topic)??fail(`--topic must be one of: ${t.topics.filter(x=>x.subject===r.subject).map(x=>x.id).join(', ')}`);
 if(t.content.some(c=>c.id===r.id))fail(`"${r.id}" is already in the catalog`);
 const stage=(r.stage??topic.stages[0]) as ContentEntry['stage'];if(!topic.stages.includes(stage))fail(`--stage must be one of: ${topic.stages.join(', ')}`);
 const engine=(r.engine??'linalg') as EngineName;if(!Object.hasOwn(ENGINES,engine))fail(`--engine must be one of: ${Object.keys(ENGINES).join(', ')}`);
 const en=r.title??r.id.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()),zh=r.titleZh??en,v={...r,en,zh,stage,engine,domain:t.subjects.find(s=>s.id===r.subject)!.domain};
 const entry:ContentEntry={id:r.id,subject:r.subject,topic:r.topic,stage,kind:r.kind==='lesson'?'interactive':'experiment',name:{en,'zh-CN':zh},availability:'coming-soon',origin:'curated',verified:false,contentReview:'pending'};
 return {files:[...(r.kind==='lesson'?lessonFiles(v):experimentFiles(v)),{path:`docs/curriculum/${r.subject}/${r.topic}.md`,content:designDoc(v,topic.name['zh-CN'],topic.prerequisites??[]),keep:true}],taxonomy:{...t,content:[...t.content,entry]}};
}
/** The catalog after a draft goes live. Review status stays `pending`: only a person changes that. */
export function publishEntry(id:string,t:Taxonomy):Taxonomy{
 const c=t.content.find(x=>x.id===id)??fail(`"${id}" is not in the catalog`);if(c.availability!=='coming-soon'||c.activityId)fail(`"${id}" is not a draft`);
 const {plannedMilestone:_,...rest}=c,next:ContentEntry={...rest,availability:'available',player:c.kind==='experiment'?'lab':'lesson'};
 return {...t,content:t.content.map(x=>x.id===id?next:x),topics:t.topics.map(x=>x.subject===c.subject&&x.id===c.topic?{...x,availability:'available'}:x)};
}
/** Adds one line at the end of the loader table called `table`. */
export function addLoader(source:string,table:string,line:string):string{
 const at=source.indexOf(`${table}:Record`),end=at<0?-1:source.indexOf('\n};',at);if(end<0)fail(`cannot find ${table}`);return `${source.slice(0,end)}\n ${line}${source.slice(end)}`;
}
export const lessonLoader=(id:string)=>`${q(id)}:()=>import('./${camel(id)}').then(m=>m.lesson),`;
export const labLoader=(id:string)=>`${q(id)}:()=>import('./experiments/${camel(id)}/${pascal(id)}Bench'),`;
export function addExperiment(source:string,id:string):string{
 const name=camel(id),mark='import {physicsDefinitions}';if(!source.includes(mark)||!source.includes(',...physicsDefinitions]'))fail('cannot find the experiment registry');
 return source.replace(mark,`import {${name}} from '../experiments/${name}/definition';\n${mark}`).replace(',...physicsDefinitions]',`,${name},...physicsDefinitions]`);
}

interface Values extends Request {en:string;zh:string;stage:ContentEntry['stage'];engine:EngineName;domain:string}
const todo=(en:string,zh:string)=>`L(${q(`${TODO}: ${en}`)},${q(`${TODO}：${zh}`)})`;
const feedback=`fb(${todo('what is wrong','哪里不对')},${todo('why','为什么')},${todo('what to try next','接下来试什么')})`;

function lessonFiles(v:Values):NewFile[]{const e=ENGINES[v.engine],name=camel(v.id);
 return [{path:`frontend/src/interactive/lessons/${name}.tsx`,content:`import {${e.names}} from '../../engines/${e.from}';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,Question,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice,fb} from './common';

// ${TODO}: replace this sample (${e.about}) with the model of the lesson.
// Everything the learner sees, and every answer, must come from it.
export const model=(k:number)=>Math.round(${e.model}*1000)/1000;
const KS=[2,3,4,5,6],values=KS.map(model);

function Stage({lang}:StageProps){
 const zh=lang==='zh-CN',low=Math.min(0,...values),high=Math.max(...values);
 return <><Visual><Plot2D lang={lang} label={zh?'模型结果':'Model result'} spec={{x:{label:'k',min:1,max:7},y:{label:zh?'结果':'Result',min:low,max:high*1.1},series:[{id:'model',label:zh?'模型':'Model',kind:'points',points:KS.map((k,i)=>[k,values[i]])}]}}/></Visual>
  <Controls label={zh?'说明':'Notes'}><p className="lp-detail">${TODO}</p></Controls></>;
}

const choices=[...new Set([model(2),model(3),model(4)])].map((n,i)=>choice(\`c\${i}\`,String(n),String(n)));
const idOf=(n:number)=>choices.find(c=>c.label.en===String(n))?.id??'none';
function wrong(answer:string):Question['wrong']{
 // ${TODO}: write feedback for each wrong choice: what, why, what to try next.
 return Object.fromEntries(choices.filter(c=>c.id!==answer).map(c=>[c.id,${feedback}]));
}

export const lesson:LessonDef={
 id:${q(v.id)},
 title:L(${q(v.en)},${q(v.zh)}),
 lead:${todo('one sentence on what the learner will see','一句话说明会看到什么')},
 steps:[
  {id:'predict',kind:'predict',title:L('Predict','先预测'),
   body:${todo('the situation, without giving the answer away','描述情境，不透露答案')},
   question:{prompt:${todo('the question, for k = 2','问题（k = 2）')},choices,answer:ensureChoice(idOf(model(2)),choices),
    correct:${todo('why this is right','为什么正确')},hint:${todo('a hint','提示')},wrong:wrong(idOf(model(2)))}},
  {id:'explore',kind:'explore',title:L('Explore','动手探索'),Stage,body:${todo('what to change and what to watch','改变什么、观察什么')}},
  {id:'explain',kind:'explain',title:L('Explain','解释'),Stage,body:${todo('the idea, its formula, units and limits','概念、公式、单位和适用范围')}},
  {id:'practice',kind:'practice',title:L('Variation','变式'),
   body:${todo('what changed compared with the first question','与第一题相比改变了什么')},
   question:{prompt:${todo('the question, for k = 3','问题（k = 3）')},choices,answer:ensureChoice(idOf(model(3)),choices),
    correct:${todo('why this is right','为什么正确')},hint:${todo('a hint','提示')},wrong:wrong(idOf(model(3)))}},
  {id:'summary',kind:'summary',title:L('Summary','小结'),Stage,body:${todo('two or three takeaways','两三条要点')}},
 ],
};
`},{path:`frontend/src/interactive/lessons/${name}.test.ts`,content:`import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lesson,model} from './${name}';

describe(${q(v.id)},()=>{
 it('has a complete structure in both languages',()=>{expect(lessonProblems(lesson)).toEqual([]);});
 // ${TODO}: compare with values from a textbook or a hand calculation, and name the source.
 it('model gives finite values',()=>{for(const k of [2,3,4])expect(Number.isFinite(model(k))).toBe(true);});
});
`},e2eFile(v)];}

function experimentFiles(v:Values):NewFile[]{const e=ENGINES[v.engine],name=camel(v.id),P=pascal(v.id),dir=`frontend/src/lab/experiments/${name}`;
 return [{path:`${dir}/definition.ts`,content:`import {${e.names}} from '../../../engines/${e.from}';
import {err,ok,type ExperimentDefinition} from '../../engine/types';
import type {Localized} from '../../../platform/domain/contracts';

const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
// ${TODO}: replace this sample (${e.about}) with the model of the experiment.
export const model=(k:number)=>Math.round(${e.model}*1000)/1000;
export const SETTINGS=[2,3,4,5,6] as const;

export interface ${P}State {setting:number;prediction:number|null;/** The prediction was made before the first measurement. */predictedFirst:boolean;log:{setting:number;value:number}[]}
export type ${P}Action={type:'set';setting:number}|{type:'predict';value:number}|{type:'measure'};

export const ${name}:ExperimentDefinition<${P}State,${P}Action>={
 id:${q(v.id)},domain:${q(v.domain)},stage:${q(v.stage)},title:L(${q(v.en)},${q(v.zh)}),
 objectives:[${todo('what the learner will be able to do','学完能做什么')}],
 safetyRules:[],
 apparatus:[{id:'model',name:${todo('apparatus','器材')}}],
 instruments:[{id:'reading',name:${todo('instrument','仪表')},observable:'reading',unit:'',digits:3}],
 init:()=>({setting:SETTINGS[0],prediction:null,predictedFirst:false,log:[]}),
 step:s=>s,
 apply(s,a){
  switch(a.type){
   case 'set':return (SETTINGS as readonly number[]).includes(a.setting)?ok({...s,setting:a.setting}):err({code:'bad_setting',message:L('That setting is not available.','没有这个设定值。'),why:${todo('why','为什么')},fix:L('Choose one of the listed values.','请选择列出的数值。')});
   case 'predict':return Number.isFinite(a.value)?ok({...s,prediction:a.value,predictedFirst:!s.log.length}):err({code:'bad_prediction',message:L('Enter a number.','请输入一个数。'),why:L('A prediction has to be a number so it can be compared with the measurement.','预测必须是数字，才能与测量值比较。'),fix:L('A rough estimate is fine.','粗略估计即可。')});
   case 'measure':return ok({...s,log:[...s.log.filter(p=>p.setting!==s.setting),{setting:s.setting,value:model(s.setting)}]});
  }
 },
 observe:s=>({reading:s.log.find(p=>p.setting===s.setting)?.value??null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>s.predictedFirst?{passed:true,detail:L(\`Predicted \${s.prediction}.\`,\`预测值：\${s.prediction}。\`)}:{passed:false,detail:L('No prediction was made before the first measurement.','第一次测量之前没有做预测。')}},
  {id:'measure',label:L('Measured three settings','测量了三个设定值'),check:s=>({passed:s.log.length>=3,detail:L(\`\${s.log.length} of 3 measured.\`,\`已测量 \${s.log.length} / 3。\`)})},
 ],
 describe(a){return a.type==='set'?L(\`Set k to \${a.setting}\`,\`把 k 设为 \${a.setting}\`):a.type==='predict'?L(\`Predicted \${a.value}\`,\`预测 \${a.value}\`):L('Took a measurement','进行一次测量');},
};
`},{path:`${dir}/${P}Bench.tsx`,content:`import {useState} from 'react';
import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {Plot2D} from '../../../interactive/primitives/Plot2D';
import {SETTINGS,${name}} from './definition';

export default function ${P}Bench(){
 const {say,lang}=useSay(),api=useRun(${name},${q(`${v.id}:main`)}),s=api.state,[guess,setGuess]=useState(''),reading=${name}.observe(s).reading;
 const rows=[...s.log].sort((a,b)=>a.setting-b.setting),values=rows.map(p=>p.value);
 return <LabBench def={${name}} api={api} steps={api.run.actions.slice(0,api.run.cursor).map(${name}.describe)}
  lead={{en:'${TODO}: what is simulated and how','zh-CN':'${TODO}：模拟了什么、如何计算'}}
  apparatus={<label className="lab-field"><span>k</span><select value={s.setting} onChange={e=>api.dispatch({type:'set',setting:Number(e.target.value)})}>{SETTINGS.map(k=><option key={k}>{k}</option>)}</select></label>}
  bench={<div className="lab-row"><button onClick={()=>api.dispatch({type:'measure'})}>{say('Measure','测量')}</button></div>}
  instruments={<p><strong>{reading??'—'}</strong></p>}
  notebook={{
   hypothesisPrompt:{en:'${TODO}: the question to predict','zh-CN':'${TODO}：要预测的问题'},hypothesisDone:s.prediction!==null,
   hypothesisControl:<div className="lab-row"><label className="lab-row">{say('Prediction','预测')}<input type="number" step="any" value={guess} onChange={e=>setGuess(e.target.value)} style={{width:'7em'}}/></label><button disabled={guess===''} onClick={()=>api.dispatch({type:'predict',value:Number(guess)})}>{say('Record prediction','记录预测')}</button></div>,
   table:{caption:say('Measurements','测量结果'),columns:['k',say('Reading','读数')],rows:rows.map(p=>[p.setting,p.value])},
   chart:rows.length>0&&<Plot2D lang={lang} label={say('Measurements','测量结果')} spec={{x:{label:'k',min:1,max:7},y:{label:say('Reading','读数'),min:Math.min(0,...values),max:Math.max(.001,...values)*1.1},series:[{id:'log',label:say('Measured','测量值'),kind:'points',points:rows.map(p=>[p.setting,p.value])}]}}/>,
   results:[],
  }}/>;
}
`},{path:`${dir}/${name}.test.ts`,content:`import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../../contentFactory/checks';
import {act,evaluateChecks,startRun} from '../../engine/core';
import {SETTINGS,${name},model,type ${P}Action} from './definition';

describe(${q(v.id)},()=>{
 it('has a complete, repeatable definition in both languages',()=>{expect(experimentProblems(${name})).toEqual([]);});
 it('a full run passes every check',()=>{
  let run=startRun(${name},1);const actions:${P}Action[]=[{type:'predict',value:1},...SETTINGS.slice(0,3).flatMap(k=>[{type:'set',setting:k} as const,{type:'measure'} as const])];
  for(const a of actions){const r=act(${name},run,a);expect(r.error).toBeNull();run=r.run;}
  expect(evaluateChecks(${name},run.state).every(c=>c.passed)).toBe(true);
 });
 // ${TODO}: compare with values from a textbook or a hand calculation, and name the source.
 it('model gives finite values',()=>{for(const k of SETTINGS)expect(Number.isFinite(model(k))).toBe(true);});
});
`},e2eFile(v)];}

const e2eFile=(v:Values):NewFile=>({path:`frontend/e2e/content/${v.id}.spec.ts`,content:`import {smoke${v.kind==='lesson'?'Lesson':'Experiment'}} from '../support/contentSmoke';

// Skipped until the content is published. Add the lesson's own key interaction as a further test.
smoke${v.kind==='lesson'?'Lesson':'Experiment'}(${q(v.id)});
`});

const STAGE:Record<string,string>={primary:'小学',middle:'初中',high:'高中',undergrad:'本科',advanced:'进阶'};
const designDoc=(v:Values,topic:string,prerequisites:readonly string[])=>`# 主题：${topic}（${v.subject} / ${STAGE[v.stage]??v.stage} / 前置主题：${prerequisites.join('、')||'无'}）

> \`${v.subject}/${v.topic}\` 的设计文档。先写完这份文档，再写课程。

## 学习目标

${TODO}：3–6 条，用可检验的行为动词

## 概念图

${TODO}

## 常见误解

| 误解 | 用哪个预测题暴露 | 用哪个交互纠正 |
|---|---|---|
| ${TODO} | | |

## 课程列表

| ID | 类型 | 引擎和原语 | 步骤流程 | 校验方式 | 时长（估计） |
|---|---|---|---|---|---|
| \`${v.id}\` | ${v.kind==='lesson'?'课程':'实验'} | \`src/engines/${ENGINES[v.engine].from}.ts\` | ${TODO} | ${TODO} | 5–15 分钟 |

## 实验

${TODO}：器材、可操作项、仪表、目标检查、错误情景、安全规则；没有实验时写明原因

## 正确性来源

${TODO}：引擎测试和参考教材；只引用和对照，不复制

## 不做什么

${TODO}
`;

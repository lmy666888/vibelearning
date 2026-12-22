import {describe,expect,it} from 'vitest';
import raw from '../../../shared/catalog-taxonomy.json';
import {validateTaxonomy,type Taxonomy} from '../catalog/taxonomy';
import {lesson as stackHeap} from '../interactive/lessons/stackHeap';
import {titration} from '../lab/experiments/titration/definition';
import {addedSize,firstLoadModules,type ChunkInfo} from './budget';
import {TODO,experimentProblems,lessonProblems,localizedProblems,undocumentedEngines} from './checks';
import {answerProblems,loaderFiles} from './source';
import {ENGINES,FactoryError,addExperiment,addLoader,labLoader,lessonLoader,publishEntry,scaffold} from './templates';

// A topic of its own, so these tests do not depend on which real topics are published.
const real=raw as unknown as Taxonomy,t:Taxonomy={...real,topics:[...real.topics,{id:'factory-topic',subject:'cs',name:{en:'Factory topic','zh-CN':'测试主题'},stages:['undergrad'],availability:'coming-soon'}]};
const q=(answer:string)=>`import {run} from '../engines/interp';\nimport {helper} from './common';\nimport type {T} from '../engines/gc';\n${answer.includes('::')?answer.split('::')[0]:''}\nexport const lesson={steps:[{question:{answer:${answer.split('::').at(-1)},wrong:{}}}]};`;

describe('text checks',()=>{
 it('finds missing and untranslated text but allows code, numbers and names',()=>{
  expect(localizedProblems({a:{en:'Heap',"zh-CN":'Heap'},b:{en:'5','zh-CN':'5'},c:{en:'`let x in y`','zh-CN':'`let x in y`'}})).toEqual([]);
  expect(localizedProblems({a:{en:'A real sentence','zh-CN':'A real sentence'}})).toEqual(['$.a: the Chinese text is the English text']);
  expect(localizedProblems({a:{en:'A real sentence','zh-CN':'Another real sentence'}})).toEqual(['$.a: the zh-CN text has no Chinese in it']);
  expect(localizedProblems({a:[{en:'Only English'}]})).toEqual(['$.a.0: missing zh-CN text']);
  expect(localizedProblems({a:{en:' ','zh-CN':'有'}})).toEqual(['$.a: missing en text']);
 });
});
describe('lesson and experiment checks',()=>{
 it('accept existing content',()=>{expect(lessonProblems(stackHeap)).toEqual([]);expect(experimentProblems(titration)).toEqual([]);});
 it('report a lesson without prediction, variation or feedback',()=>{
  const none=lessonProblems({...stackHeap,steps:stackHeap.steps.filter(s=>!s.question)});
  expect(none).toEqual(expect.arrayContaining(['no prediction question','no practice variation with a question','the first step must be a prediction']));
  const first=stackHeap.steps[0],broken=lessonProblems({...stackHeap,steps:[{...first,question:{...first.question!,answer:'zzz',wrong:{}}},...stackHeap.steps.slice(1)]});
  expect(broken.filter(m=>m.startsWith('predict-escape'))).toHaveLength(4);
 });
 it('reports an experiment that is not repeatable or passes at once',()=>{
  let n=0;expect(experimentProblems({...titration,init:()=>({...titration.init(1),noise:n++}) as never})).toContain('the same seed gives a different start state');
  expect(experimentProblems({...titration,checks:[{...titration.checks[0],check:()=>({passed:true,detail:titration.title})}]})).toContain(`check "${titration.checks[0].id}" passes before anything was done`);
 });
 it('wants a heading, not just a mention, for each engine',()=>{expect(undocumentedEngines(['src/engines/a.ts','src/engines/b.ts'],'## A (`src/engines/a.ts`)\nsee `src/engines/b.ts`')).toEqual(['src/engines/b.ts']);});
});
describe('computed answers',()=>{
 const problems=(a:string,o={})=>answerProblems(q(a),o);
 it('accepts answers that reach an engine, directly or through the file',()=>{
  for(const a of ['ensureChoice(`d${run("1").n}`,cs)','const r=run("1");const {n}=r::ensureChoice(n>2?"a":"b",cs)','function f(){return run("1")}::ensureChoice(f(),cs)','const g=()=>run("1");const v=[1].map(g)::v[0]'])expect(problems(a),a).toEqual([]);
 });
 it('rejects typed-in answers, however they are wrapped',()=>{
  for(const a of ['"a"','ensureChoice("a",cs)','const x="a"::ensureChoice(x,cs)','ensureChoice(helper("a"),cs)','const cs=[run("1")]::ensureChoice("a",cs)','const o={run:"a"}::ensureChoice(o.run,cs)'])expect(problems(a),a).toEqual([expect.stringMatching(/^line \d+: the answer is not computed by an engine$/)]);
 });
 it('accepts a lookup in a declared table for the humanities only',()=>{
  const a='const LINKS=[{from:"x",need:"y"},{from:"z",need:"w"}];const need=LINKS.find(l=>l.from==="x").need::ensureChoice(need,cs)';
  expect(problems(a)).toHaveLength(1);expect(problems(a,{allowData:true})).toEqual([]);expect(problems('ensureChoice("y",cs)',{allowData:true})).toHaveLength(1);
 });
 it('reports a file without inline questions and one that does not parse',()=>{expect(answerProblems('export const a=1;')[0]).toMatch(/no question answer/);expect(answerProblems('const =')[0]).toMatch(/does not parse/);});
});
describe('scaffolding',()=>{
 const req={subject:'cs',topic:'factory-topic',id:'factory-sample'} as const;
 it('makes a valid draft of either kind with every engine',()=>{
  for(const kind of ['lesson','experiment'] as const)for(const engine of Object.keys(ENGINES)){
   const made=scaffold({...req,kind,engine},t);expect(()=>validateTaxonomy(made.taxonomy)).not.toThrow();
   expect(made.taxonomy.content.at(-1)).toMatchObject({id:'factory-sample',availability:'coming-soon',verified:false,contentReview:'pending'});expect(made.taxonomy.content.at(-1)).not.toHaveProperty('player');
   expect(made.files.map(f=>f.path)).toContain('frontend/e2e/content/factory-sample.spec.ts');expect(made.files[0].content).toContain(TODO);
   if(kind==='lesson')expect(answerProblems(made.files[0].content)).toEqual([]);
  }
 });
 it('refuses bad requests with a useful list',()=>{
  const bad=(o:object)=>()=>scaffold({...req,kind:'lesson',...o},t);
  expect(bad({subject:'alchemy'})).toThrow(/must be one of: .*cs/);expect(bad({topic:'nope'})).toThrow(/factory-topic/);expect(bad({id:'Bad Id'})).toThrow(FactoryError);
  expect(bad({id:'pl-stack-heap'})).toThrow(/already/);expect(bad({stage:'primary'})).toThrow(/--stage/);expect(bad({engine:'magic'})).toThrow(/linalg/);
 });
 it('escapes titles',()=>{expect(scaffold({...req,kind:'lesson',title:"Euler's \\ method",titleZh:'欧拉法'},t).files[0].content).toContain("L('Euler\\'s \\\\ method','欧拉法')");});
 it('publishing changes only that entry and its topic, and never marks it reviewed',()=>{
  const draft=scaffold({...req,kind:'lesson'},t).taxonomy,live=publishEntry('factory-sample',draft);
  expect(live.content.slice(0,-1)).toEqual(t.content);expect(live.content.at(-1)).toMatchObject({availability:'available',player:'lesson',contentReview:'pending',verified:false});
  expect(live.topics.filter((x,i)=>x.availability!==t.topics[i].availability).map(x=>x.id)).toEqual(['factory-topic']);expect(()=>publishEntry('pl-stack-heap',t)).toThrow(/not a draft/);
 });
 it('adds loader lines the validator can read back',()=>{
  const a=addLoader("export const lessonLoaders:Record<string,X>={\n 'a':()=>import('./a').then(m=>m.lesson),\n};\nrest",'lessonLoaders',lessonLoader('factory-sample'));
  expect(loaderFiles(a)).toEqual({a:'./a','factory-sample':'./factorySample'});expect(a).toMatch(/\n};\nrest$/);
  expect(loaderFiles(labLoader('factory-sample'))).toEqual({'factory-sample':'./experiments/factorySample/FactorySampleBench'});
  expect(addExperiment("import {physicsDefinitions} from './p';\nx([a,...physicsDefinitions]);",'factory-sample')).toBe("import {factorySample} from '../experiments/factorySample/definition';\nimport {physicsDefinitions} from './p';\nx([a,factorySample,...physicsDefinitions]);");
  expect(()=>addLoader('nothing','lessonLoaders','x')).toThrow(FactoryError);
 });
});
describe('chunk budget',()=>{
 const c=(file:string,size:number,imports:string[]=[],isEntry=false):ChunkInfo=>({file,size,imports,isEntry,modules:[`/x/src/${file}.tsx`]});
 const all=[c('main',100,['react'],true),c('react',50),c('host',20,['shared','react']),c('shared',30),c('lesson',4,['shared','engine','react']),c('engine',7)];
 it('counts only what a lesson adds to the first load and its host',()=>{expect(addedSize(all,'src/lesson.tsx','src/host.tsx')).toEqual({bytes:11,files:['lesson','engine']});expect(()=>addedSize(all,'src/none.tsx','src/host.tsx')).toThrow(/no chunk/);});
 it('lists what loads at startup',()=>{expect(firstLoadModules(all)).toEqual(['/x/src/main.tsx','/x/src/react.tsx']);});
});

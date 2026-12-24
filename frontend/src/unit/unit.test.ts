import {describe,expect,it} from 'vitest';
import {taxonomy} from '../catalog/taxonomy';
import {build,explainMoment,faq,heapUnit,START} from '../developer/components/heapUnit';
import copy from '../../../shared/catalog-copy.json';
import {unitProblems,type Unit} from './contract';
import {advance,answered,back,current,jump,pathFor,restore,rules,showSkipped,startPath,templates,type PathId} from './path';
import {answerDirect,layered,localTutor,mockTutor,overlapMatcher,STATE_ID,type AiContext} from './tutor';
import {generateUnit,mockGenerator} from './generate';
import {climb,startLadder} from './ladder';
import {formatValue} from './format';
import {overlaps,placeLabels,textWidth} from './labels';

const items=taxonomy.content.filter(c=>c.availability==='available');
const known=(o:Record<string,string>,ids:Set<string>)=>Object.keys(o).filter(k=>!ids.has(k));
describe('paths',()=>{
 it('gives each of the 263 entries a path, and names only things that exist',async()=>{
  expect(items).toHaveLength(263);for(const c of items)expect(templates[pathFor(c)],c.id).toBeDefined();
  expect(new Set(items.map(pathFor)).size).toBe(Object.keys(templates).length);
  const {assign}=await import('./path');expect(known(assign.content,new Set(taxonomy.content.map(c=>c.id)))).toEqual([]);expect(known(assign.topics,new Set(taxonomy.topics.map(t=>`${t.subject}/${t.id}`)))).toEqual([]);expect(known(assign.subjects,new Set(taxonomy.subjects.map(s=>s.id)))).toEqual([]);
 });
 it('starts with a first look, guesses before teaching, and ends with a recap',()=>{for(const [id,t] of Object.entries(templates)){expect(t.steps.slice(0,2),id).toEqual(['intro','predict']);expect(t.steps.at(-1),id).toBe('recap');expect(t.optional.every(k=>t.steps.includes(k))).toBe(true);}});
 const start=(p:PathId='algorithm')=>startPath(templates[p].steps.map(k=>({id:k,kind:k}))),at=(id:string)=>{let s=start();while(current(s).id!==id)s=advance(s);return s;};
 it('skips ahead only when everything was right and the idea is familiar, and keeps the way back open',()=>{
  const p=at('predict'),min=rules.fastTrack.familiarity;
  for(const o of [{},{allCorrect:true},{allCorrect:true,familiarity:min-1},{allCorrect:false,familiarity:100},{allCorrect:true,familiarity:null}])expect(current(advance(p,o)).id).toBe('visualize');
  const f=advance(p,{allCorrect:true,familiarity:min});expect(current(f).id).toBe('practice');expect(f.skipped).toEqual(['visualize','explore','explain']);
  const shown=showSkipped(f);expect(current(shown).id).toBe('visualize');expect(shown.skipped).toEqual(['explore','explain']);expect(current(jump(f,'explain')).id).toBe('explain');expect(jump(f,'code')).toBe(f);
  let e=start('experiment');e=advance(advance(e),{allCorrect:true,familiarity:100});expect(current(e).kind).toBe('posttest');
 });
 it('adds one easier look after two misses in a row, then returns to the same step',()=>{
  let s=answered(at('practice'),false,'visualize');expect(current(s).id).toBe('practice');s=answered(s,true);s=answered(s,false,'visualize');expect(current(s).id).toBe('practice');
  s=answered(s,false,'visualize');expect(current(s)).toMatchObject({id:'practice-again',kind:'visualize',remedyFor:'practice',label:'S6'});expect(s.steps.map(x=>x.label)).toEqual(s.steps.map((_,i)=>`S${i+1}`));
  s=advance(s);expect(current(s).id).toBe('practice');const n=s.steps.length;for(let i=0;i<5;i++)s=answered(s,false,'visualize');expect(s.steps).toHaveLength(n);expect(current(s).id).toBe('practice');
 });
 it('never goes past either end',()=>{const s=start();expect(back(s)).toBe(s);const e=at('recap');expect(advance(e)).toBe(e);expect(current(back(e)).id).toBe('posttest');});
 it('carries old progress over',()=>{
  const seven=(n:number)=>Array.from({length:n},(_,i)=>`stage-${i+1}`);
  expect(restore(start(),[])).toEqual(start());expect(current(restore(start(),seven(2))).id).toBe('predict');expect(current(restore(start(),seven(3))).id).toBe('visualize');expect(current(restore(start(),seven(5))).id).toBe('code');expect(current(restore(start(),seven(7))).id).toBe('recap');
  expect(current(restore(start('concept-visual'),['predict','explore'])).id).toBe('explain');expect(current(restore(start('experiment'),['predict','notebook'])).id).toBe('posttest');expect(restore(start(),seven(5)).visited).toContain('practice');expect(restore(start(),['unknown'])).toEqual(start());
 });
});
describe('unit contract',()=>{
 it('accepts the sample unit',()=>expect(unitProblems(heapUnit)).toEqual([]));
 const broken=(f:(u:Unit)=>void)=>{const u=structuredClone(heapUnit);f(u);return unitProblems(u).join('\n');};
 it.each<[string,(u:Unit)=>void,RegExp]>([
  ['an unknown field',u=>{(u as unknown as Record<string,unknown>).html='<b>';},/html: unknown field/],['a missing translation',u=>{u.title={en:'x'} as Unit['title'];},/zh-CN: missing/],['a missing step',u=>{u.steps.splice(4,1);},/does not follow/],['steps in another order',u=>{u.steps.reverse();},/does not follow/],
  ['an answer that is no choice',u=>{u.steps[5].questions![0].answer='zz';},/not a choice/],['a wrong choice without feedback',u=>{u.steps[5].questions![0].wrong={};},/no feedback/],['a suggestion without an answer',u=>{u.faq=[];},/has no answer/],['an FAQ for no step',u=>{u.faq[0].step='nowhere';},/unknown step/],['an empty step',u=>{u.steps[2].widgets=[];},/needs a widget/],['a generated unit marked as reviewed too early',u=>{u.origin='generated';u.verified=false;u.contentReview='reviewed';},/before it is verified/],
 ])('rejects %s',(_,f,e)=>expect(broken(f)).toMatch(e));
 it('may leave out an optional step',()=>expect(broken(u=>{u.steps=u.steps.filter(s=>s.kind!=='code');u.faq=u.faq.filter(f=>f.step!=='code');})).toBe(''));
 it('explains each moment of the heap in both languages without raw values',()=>{for(const s of build(START).steps)for(const l of ['en','zh-CN'] as const)expect(explainMoment(s,l)).not.toMatch(/undefined|NaN|null/);});
});
describe('tutor',()=>{
 const context:AiContext={unitId:'min-heap',stepId:'explore',kind:'explore',locale:'zh-CN',facts:{count:7,swaps:4}},limits={sure:.42,margin:.06,maybe:.16},local=localTutor(overlapMatcher,limits,()=>'9 换到下面。');
 it('answers known questions from the lesson and fills in values from the page',async()=>{expect(await local.ask({question:'我的列表交换了几次',context,faq})).toEqual({kind:'answer',source:'lesson',faqId:'how-many-swaps',text:'现在这 7 个数，一共交换了 4 次。'});});
 it('explains the page from its state',async()=>{expect(await local.ask({question:'这一步发生了什么',context,faq})).toEqual({kind:'answer',source:'state',text:'9 换到下面。'});});
 it('does not make up an answer',async()=>{for(const question of ['今天天气怎么样','','asdf'])expect((await local.ask({question,context,faq})).kind,question).not.toBe('answer');});
 it('never leaves a placeholder open',()=>{const r=answerDirect('how-many-swaps',{...context,facts:{}},faq);expect(r.kind==='answer'&&r.text).not.toMatch(/[{}]/);expect(answerDirect('nope',context,faq).kind).toBe('unknown');expect(answerDirect(STATE_ID,context,faq).kind).toBe('unknown');});
 it('asks a remote model only when the lesson has no answer',async()=>{const t=layered(local,mockTutor);expect(await t.ask({question:'什么是最小堆？',context,faq})).toMatchObject({source:'lesson'});expect(await t.ask({question:'今天天气怎么样',context,faq})).toMatchObject({source:'ai'});});
});
describe('helpers',()=>{
 it('climbs and steps down the ladder',()=>{let l=climb(startLadder(),true,3);expect(l).toMatchObject({level:1,moved:'up'});l=climb(l,false,3);expect(l).toMatchObject({level:1,misses:1});expect(climb(l,false,3)).toMatchObject({level:0,moved:'down'});expect(climb(startLadder(2),true,3).done).toBe(true);expect(climb(climb(startLadder(),false,3),false,3)).toMatchObject({level:0,moved:null});});
 it.each([[.16000000000000003,{},'0.16'],[1/3,{},'0.333'],[-4.5,{unit:'V'},'−4.5 V'],[.0917,{percent:true},'9.17%'],[12345,{},'12,300'],[6.02e23,{},'6.02 × 10²³'],[2.5e-5,{unit:'m'},'2.5 × 10⁻⁵ m'],[0,{unit:'A'},'0 A'],[NaN,{},'—']])('shows %s as people write it',(v,o,t)=>expect(formatValue(v,o)).toBe(t));
 it('keeps labels apart and inside, and moves the rest to the legend',()=>{
  const bounds={x:0,y:0,w:160,h:80},labels=Array.from({length:12},(_,i)=>({id:`${i}`,text:'先验概率',x:20+i*9,y:40})),{placed,legend}=placeLabels(labels,bounds);
  expect(placed.length+legend.length).toBe(12);expect(legend.length).toBeGreaterThan(0);placed.forEach((p,i)=>{expect(p.size).toBeGreaterThanOrEqual(12);expect(p.box.x>=0&&p.box.y>=0&&p.box.x+p.box.w<=160&&p.box.y+p.box.h<=80).toBe(true);placed.slice(i+1).forEach(q=>expect(overlaps(p.box,q.box,0)).toBe(false));});expect(textWidth('概率',14)).toBe(28);
 });
 it('describes every subject that has content in plain words',()=>{for(const id of new Set(items.map(c=>c.subject)))expect((copy.subjects as Record<string,unknown>)[id],id).toBeDefined();});
});
describe('generated units (M7.2)',()=>{
 it.each(Object.keys(templates) as PathId[])('the stand-in follows the %s path and is accepted as not reviewed',async path=>{const r=await generateUnit(mockGenerator,{topic:'x',subject:'cs',path,level:'intro'});expect(r).toMatchObject({unit:{path,origin:'generated',verified:false,contentReview:'pending'}});});
 it('does not believe a unit that calls itself reviewed, and rejects a broken one',async()=>{
  const ask={topic:'x',subject:'cs',path:'algorithm',level:'core'} as const,vain={id:'vain',generate:async()=>({...heapUnit,verified:true,contentReview:'reviewed'})};expect(await generateUnit(vain,ask)).toMatchObject({unit:{verified:false,contentReview:'pending',origin:'generated'}});
  expect(await generateUnit({id:'bad',generate:async()=>({title:'<script>'})},ask)).toHaveProperty('problems');expect(await generateUnit(vain,{...ask,path:'systems'})).toHaveProperty('problems');
 });
});

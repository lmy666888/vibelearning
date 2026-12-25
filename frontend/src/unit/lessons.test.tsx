// @vitest-environment jsdom
import {cleanup,fireEvent,render} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {afterEach,describe,expect,it} from 'vitest';
import {lessonLoaders} from '../interactive/lessons';
import {LESSON_PROGRESS_KEY} from '../interactive/player/progress';
import {useLanguageStore} from '../stores/languageStore';
import {describe as inWords} from './lessons/fromLesson';
import {OLD_ORDER,openRecord,saveUnit,statuses} from './player/progress';
import type {UnitModule} from './player/types';
import {unitLoaders} from './units';

class NoResize{observe(){}unobserve(){}disconnect(){}}
globalThis.ResizeObserver??=NoResize as unknown as typeof ResizeObserver;
/** Units made from a lesson of the older player. The processor was written anew as a pilot. */
const ids=Object.keys(unitLoaders).filter(id=>id in lessonLoaders&&id!=='dl-datapath'),modules:[string,UnitModule][]=[];for(const id of ids)modules.push([id,await unitLoaders[id]()]);
afterEach(()=>{cleanup();localStorage.clear();useLanguageStore.getState().setLanguage('en');});
const store=(id:string,step:number,done=false)=>{const v=JSON.stringify({v:1,lessons:{[id]:{step,done,answers:{}}}});localStorage.setItem(LESSON_PROGRESS_KEY,v);return v;};

describe('units made from lessons',()=>{
 it('cover the first three batches',()=>{expect(ids.length).toBeGreaterThanOrEqual(38);});
 it.each(ids)('%s: the noted old order is the order the older lesson had',async id=>{
  const usual=['predict','explore','explain','practice'],kinds=(await lessonLoaders[id]()).steps.map(s=>s.kind).slice(0,4);expect(OLD_ORDER[id]??usual).toEqual(kinds);
 });
 it('an older lesson with another order opens where something is still missing',()=>{
  const at=(id:string,step:number)=>{localStorage.clear();store(id,step);return openRecord(modules.find(m=>m[0]===id)![1].unit,'anonymous').at;};
  // Practice came before the explanation here, so that one is still to be read.
  expect(at('net-routing',3)).toBe('explain');expect(at('net-routing',4)).toBe('posttest');
  // Here the explanation came first, and the picture is still missing.
  expect(at('net-dns',2)).toBe('visualize');expect(at('net-dns',3)).toBe('practice');
  // Mechanics explains before it lets people try. Whoever has not read the explanation starts there.
  for(const id of ['am-hoop','am-least-action','am-phase-space','la-order','la-svd','de-tipping','de-predator-prey','no-valley']){expect(at(id,2),id).toBe('explain');expect(at(id,3),id).toBe('practice');}
  // The same place, but here the explanation was read first and the picture is still missing.
  expect(at('sm-microstates',2)).toBe('visualize');
 });
 it.each(modules)('%s carries the old place over and leaves the old record alone',(id,{unit})=>{
  // The old lesson had predict, explore, explain, practice, summary. The new page opens at the matching step.
  for(const [step,at] of [[1,'visualize'],[2,unit.path==='algorithm'?'explore':'explain'],[3,'practice'],[4,'posttest']] as const){localStorage.clear();const raw=store(id,step),r=openRecord(unit,'anonymous');
   expect([at,'explain',...(OLD_ORDER[id]?['visualize']:[])],`${id} step ${step}`).toContain(r.at);expect(r.done).toBe(false);expect(r.visited).toContain('intro');expect(statuses('anonymous')(id)).toBe('started');saveUnit('anonymous',id,r);expect(localStorage.getItem(LESSON_PROGRESS_KEY)).toBe(raw);}
  localStorage.clear();store(id,4,true);expect(openRecord(unit,'anonymous').done).toBe(true);expect(statuses('anonymous')(id)).toBe('done');
  localStorage.clear();store(id,0);expect(openRecord(unit,'anonymous').at).toBe('intro');
 });
 it.each(modules)('%s draws every step in both languages and can say what is on screen',(_,{unit,useView})=>{
  for(const lang of ['en','zh-CN'] as const){useLanguageStore.getState().setLanguage(lang);
   for(const step of unit.steps)for(const question of step.questions?.map(q=>q.id)??[null]){
    let used=0;const Shown=()=>{const v=useView({step,touch:()=>{used++;},guesses:{},question});return <div>{v.view(step)}</div>;};
    const {container,unmount}=render(<MemoryRouter><Shown/></MemoryRouter>),stage=container.querySelector<HTMLElement>('.u-lesson');
    expect(container.querySelector('.ip-invalid'),step.id).toBeNull();expect(container.textContent).not.toContain('`');
    if(['visualize','explore'].includes(step.kind)){expect(inWords(stage,lang),`${step.id} ${lang}`).toBeTruthy();const b=container.querySelector('button:not(:disabled)'),slide=container.querySelector<HTMLInputElement>('input[type=range]');expect(b??slide).not.toBeNull();if(b)fireEvent.click(b);else fireEvent.change(slide!,{target:{value:slide!.max}});expect(used).toBeGreaterThan(0);}
    unmount();}}
 });
 it.each(modules)('%s has texts in both languages, no two answers alike and a reply to every wrong choice',(_,{unit})=>{
  for(const q of unit.steps.flatMap(s=>s.questions??[])){for(const l of ['en','zh-CN'] as const)expect(new Set(q.choices.map(c=>c.label[l])).size,q.id).toBe(q.choices.length);expect(q.choices.map(c=>c.id)).toContain(q.answer);for(const c of q.choices)if(c.id!==q.answer)expect(q.wrong[c.id]?.why.en,q.id).toBeTruthy();}
 });
});

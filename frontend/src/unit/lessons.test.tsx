// @vitest-environment jsdom
import {cleanup,fireEvent,render} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {afterEach,describe,expect,it} from 'vitest';
import {lessonLoaders} from '../interactive/lessons';
import {LESSON_PROGRESS_KEY} from '../interactive/player/progress';
import {useLanguageStore} from '../stores/languageStore';
import {describe as inWords} from './lessons/fromLesson';
import {openRecord,saveUnit,statuses} from './player/progress';
import type {UnitModule} from './player/types';
import {unitLoaders} from './units';

class NoResize{observe(){}unobserve(){}disconnect(){}}
globalThis.ResizeObserver??=NoResize as unknown as typeof ResizeObserver;
/** Units made from a lesson of the older player. The processor was written anew as a pilot. */
const ids=Object.keys(unitLoaders).filter(id=>id in lessonLoaders&&id!=='dl-datapath'),modules:[string,UnitModule][]=[];for(const id of ids)modules.push([id,await unitLoaders[id]()]);
afterEach(()=>{cleanup();localStorage.clear();useLanguageStore.getState().setLanguage('en');});
const store=(id:string,step:number,done=false)=>{const v=JSON.stringify({v:1,lessons:{[id]:{step,done,answers:{}}}});localStorage.setItem(LESSON_PROGRESS_KEY,v);return v;};

describe('units made from lessons',()=>{
 it('are all twelve of the first batch',()=>{expect(ids.length).toBeGreaterThanOrEqual(12);});
 it.each(modules)('%s carries the old place over and leaves the old record alone',(id,{unit})=>{
  // The old lesson had predict, explore, explain, practice, summary. The new page opens at the matching step.
  for(const [step,at] of [[1,'visualize'],[2,unit.path==='algorithm'?'explore':'explain'],[3,'practice'],[4,'posttest']] as const){localStorage.clear();const raw=store(id,step),r=openRecord(unit,'anonymous');
   expect([at,'explain'],`${id} step ${step}`).toContain(r.at);expect(r.done).toBe(false);expect(r.visited).toContain('intro');expect(statuses('anonymous')(id)).toBe('started');saveUnit('anonymous',id,r);expect(localStorage.getItem(LESSON_PROGRESS_KEY)).toBe(raw);}
  localStorage.clear();store(id,4,true);expect(openRecord(unit,'anonymous').done).toBe(true);expect(statuses('anonymous')(id)).toBe('done');
  localStorage.clear();store(id,0);expect(openRecord(unit,'anonymous').at).toBe('intro');
 });
 it.each(modules)('%s draws every step in both languages and can say what is on screen',(_,{unit,useView})=>{
  for(const lang of ['en','zh-CN'] as const){useLanguageStore.getState().setLanguage(lang);
   for(const step of unit.steps)for(const question of step.questions?.map(q=>q.id)??[null]){
    let used=0;const Shown=()=>{const v=useView({step,touch:()=>{used++;},guesses:{},question});return <div>{v.view(step)}</div>;};
    const {container,unmount}=render(<MemoryRouter><Shown/></MemoryRouter>),stage=container.querySelector<HTMLElement>('.u-lesson');
    expect(container.querySelector('.ip-invalid'),step.id).toBeNull();expect(container.textContent).not.toContain('`');
    if(['visualize','explore'].includes(step.kind)){expect(inWords(stage,lang),`${step.id} ${lang}`).toBeTruthy();const b=container.querySelector('button:not(:disabled)');expect(b).not.toBeNull();fireEvent.click(b!);expect(used).toBeGreaterThan(0);}
    unmount();}}
 });
 it.each(modules)('%s has texts in both languages, no two answers alike and a reply to every wrong choice',(_,{unit})=>{
  for(const q of unit.steps.flatMap(s=>s.questions??[])){for(const l of ['en','zh-CN'] as const)expect(new Set(q.choices.map(c=>c.label[l])).size,q.id).toBe(q.choices.length);expect(q.choices.map(c=>c.id)).toContain(q.answer);for(const c of q.choices)if(c.id!==q.answer)expect(q.wrong[c.id]?.why.en,q.id).toBeTruthy();}
 });
});

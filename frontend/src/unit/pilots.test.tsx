// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {taxonomy,contentById,contentHref} from '../catalog/taxonomy';
import {COURSE_PROGRESS_KEY as ORIGINAL_COURSE} from '../learning/courses/progress';
import {LAB_RUNS_KEY as ORIGINAL_RUNS} from '../lab/bench/useRun';
import {useLanguageStore} from '../stores/languageStore';
import evalText from '../../scripts/tutor/eval.txt?raw';
import extraText from '../../scripts/tutor/extra.txt?raw';
import seenText from '../../scripts/tutor/seen.txt?raw';
import copy from '../../../shared/catalog-copy.json';
import {unitProblems,type Unit} from './contract';
import {shuffled} from './format';
import {loadMatcher} from './match';
import {AppNav} from './nav';
import {pathFor,templates} from './path';
import {COURSE_PROGRESS_KEY,LAB_RUNS_KEY,openRecord,saveUnit,statuses,loadUnits} from './player/progress';
import {DomainList,plain} from './site/cards';
import {tabOf} from './site/SiteHeader';
import {localTutor} from './tutor';
import {unitLoaders} from './units';
import {FIRST_UNITS,unitCards,unitIds} from './units/ids';

const units:Unit[]=[];for(const id of unitIds)units.push((await unitLoaders[id]()).unit);
afterEach(()=>{cleanup();localStorage.clear();});
describe('pilot units',()=>{
 it.each(units.map(u=>[u.id,u] as const))('%s is complete and follows its path',(id,u)=>{
  expect(unitProblems(u)).toEqual([]);const c=contentById(id)!;expect([u.subject,u.topic,u.path]).toEqual([c.subject,c.topic,pathFor(c)]);
  const optional=templates[u.path].optional;expect(templates[u.path].steps.filter(k=>!optional.includes(k)&&!u.steps.some(s=>s.kind===k))).toEqual([]);
  const card=unitCards[id]!;expect(card.line).toEqual(u.oneLiner);expect([card.level,card.minutes]).toEqual([u.level,u.minutes]);expect(contentHref(c)).toBe(`/${c.kind}/${id}`);
 });
 it.each(units.map(u=>[u.id,u] as const))('%s can be asked about at every step',(_,u)=>{
  expect(u.contentReview).toBe('pending');expect(u.faq.length).toBeGreaterThanOrEqual(8);expect(u.faq.length).toBeLessThanOrEqual(15);
  for(const f of u.faq)for(const l of ['en','zh-CN'] as const){expect(f.variants[l].length,f.id).toBeGreaterThanOrEqual(3);expect(f.variants[l].length,f.id).toBeLessThanOrEqual(5);}
  for(const s of u.steps)expect(s.aiContext.suggestions.length,s.id).toBeGreaterThanOrEqual(2);
 });
 it('does not always put the right answer first',()=>{
  const first=units.flatMap(u=>u.steps.flatMap(s=>s.questions??[])).filter(q=>q.choices.length>2).map(q=>shuffled(q.choices.map(c=>({id:c.id,label:c.label['zh-CN']})))[0].id===q.answer);
  expect(first.filter(Boolean).length/first.length).toBeLessThan(.5);expect(shuffled([{id:'a',label:'80'},{id:'b',label:'180'},{id:'c',label:'260'}]).map(c=>c.id)).toEqual(['a','b','c']);
 });
});
describe('earlier progress',()=>{
 const unit=(id:string)=>units.find(u=>u.id===id)!;
 it('is read from where the original pages keep it',()=>{expect(COURSE_PROGRESS_KEY).toBe(ORIGINAL_COURSE);expect(LAB_RUNS_KEY).toBe(ORIGINAL_RUNS);});
 it.each([[2,'predict'],[3,'visualize'],[5,'code'],[6,'code']])('puts someone who was at stage %i of seven at “%s”',(stage,at)=>{
  const saved=JSON.stringify({version:1,courses:{'min-heap':{stage,completed:false,receipts:[]}}});localStorage.setItem(COURSE_PROGRESS_KEY,saved);
  const u=unit('min-heap'),r=openRecord(u,'anonymous');expect(r.at).toBe(at);expect(r.done).toBe(false);expect(statuses('anonymous')('min-heap')).toBe('started');expect(localStorage.getItem(COURSE_PROGRESS_KEY)).toBe(saved);
 });
 it('keeps a finished course finished, and never writes to the old record',()=>{
  const saved=JSON.stringify({version:1,courses:{'dl-datapath':{stage:6,completed:true}}});localStorage.setItem(COURSE_PROGRESS_KEY,saved);const u=unit('dl-datapath'),r=openRecord(u,'anonymous');expect(r.done).toBe(true);expect(statuses('anonymous')('dl-datapath')).toBe('done');
  saveUnit('anonymous','dl-datapath',r);expect(localStorage.getItem(COURSE_PROGRESS_KEY)).toBe(saved);saveUnit('anonymous','dl-datapath',null);expect(loadUnits('anonymous')).toEqual({});
 });
 it('reopens an experiment that was started at its measurements',()=>{localStorage.setItem(LAB_RUNS_KEY,JSON.stringify({'line-robot:main':{actions:[{type:'x'}]}}));expect(openRecord(unit('line-robot'),'anonymous').visited).toContain('explain');});
 it('keeps accounts apart',()=>{const u=unit('min-heap');saveUnit('a',u.id,{...openRecord(u,'a'),done:true});expect(statuses('a')(u.id)).toBe('done');expect(statuses('b')(u.id)).toBe('new');});
});
describe('site',()=>{
 it('shows a new subject without any change to the catalog or the navigation',()=>{
  render(<MemoryRouter><AppNav current="home"/><DomainList subjects={[...taxonomy.subjects,{id:'geology-new',domain:'science',name:{en:'Brand new subject','zh-CN':'全新的科目'}}]}/></MemoryRouter>);
  expect(screen.getByRole('link',{name:/Brand new subject|全新的科目/}).getAttribute('href')).toBe('/catalog/geology-new');for(const s of taxonomy.subjects)expect(document.querySelector(`[data-subject="${s.id}"]`),s.id).not.toBeNull();
  const nav=screen.getByRole('navigation').textContent!;for(const s of taxonomy.subjects)for(const n of Object.values(s.name))expect(nav).not.toContain(n);
 });
 it('says in plain words what every topic with content is about',()=>{for(const t of taxonomy.topics)for(const l of ['en','zh-CN'] as const)expect(plain.topics[`${t.subject}/${t.id}`]?.[l],t.id).toBeTruthy();expect(Object.keys(copy.topics)).toHaveLength(taxonomy.topics.length);});
 it('knows which tab a page belongs to',()=>{expect(['/','/catalog/cs','/experiment/line-robot','/review','/me/unit/min-heap','/settings','/nope'].map(p=>tabOf(p))).toEqual(['home','catalog','catalog','review','me','me',undefined]);});
 it('starts newcomers with one step-by-step unit and one experiment that cover every kind of step',()=>{const kinds=new Set(FIRST_UNITS.flatMap(id=>units.find(u=>u.id===id)!.steps.map(s=>s.kind)));expect(kinds).toEqual(new Set(units.flatMap(u=>u.steps.map(s=>s.kind))));});
});
describe('matching typed questions',()=>{
 type Row={id:string;en:string[];'zh-CN':string[]};
 const read=(t:string):Row[]=>t.split('\n').filter(l=>l&&!l.startsWith('#')).map(l=>{const [a,b]=l.split('||'),[id,...en]=a.split('|').map(s=>s.trim());return {id,en,'zh-CN':b.split('|').map(s=>s.trim())};}),held=read(evalText);
 it('is tested with questions it was not trained on',()=>{
  const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,''),known=new Set([...read(extraText),...read(seenText)].filter(r=>r.id!=='none').flatMap(r=>[...r.en,...r['zh-CN']]).map(norm));for(const u of units)for(const f of u.faq)for(const l of ['en','zh-CN'] as const)[f.question[l],...f.variants[l]].forEach(q=>known.add(norm(q)));
  // The training script leaves out any sentence that is also in the test.
  const shared=held.flatMap(r=>[...r.en,...r['zh-CN']]).filter(q=>known.has(norm(q)));expect(shared.length,shared.join(' / ')).toBeLessThanOrEqual(12);
 });
 it.each(['en','zh-CN'] as const)('meets the limits set beforehand in %s',async lang=>{
  let n=0,good=0,wrong=0,off=0,refused=0;
  for(const u of units){const m=await loadMatcher(u.id),t=localTutor(m.matcher,m.limits,()=>'x'),context={unitId:u.id,stepId:'',kind:'explore' as const,locale:lang,facts:{}};
   for(const r of held){const id=r.id.split('/')[1];if(r.id==='none'){for(const question of r[lang]){off++;if((await t.ask({question,context,faq:u.faq})).kind!=='answer')refused++;}continue;}if(!r.id.startsWith('*/')&&!r.id.startsWith(u.id+'/'))continue;
    for(const question of r[lang]){const a=await t.ask({question,context,faq:u.faq}),got=a.kind==='answer'?a.faqId??'what-happened':a.kind==='candidates'?a.items[0].id:'';n++;if(got===id)good++;else if(a.kind==='answer')wrong++;}}}
  expect(good/n).toBeGreaterThanOrEqual(.85);expect(wrong/n).toBeLessThanOrEqual(.05);expect(refused/off).toBeGreaterThanOrEqual(.9);
 // Asks every question in every unit, so the work grows with the catalogue; a CI machine needs over 5 s.
 },30_000);
});

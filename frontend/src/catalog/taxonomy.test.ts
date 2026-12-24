import {describe,expect,it} from 'vitest';
import raw from '../../../shared/catalog-taxonomy.json';
import pro from '../../../shared/pro-curriculum.json';
import {taxonomy,validateTaxonomy,filterContent,contentHref,reviewOf,topicKey,TaxonomyError,type Taxonomy} from './taxonomy';
import {course,courseHref} from '../learning/courses/catalog';
import {hasUnit} from '../unit/units/ids';

const clone=()=>structuredClone(raw) as unknown as Taxonomy;
/** Everything planned so far is built, so the coming-soon rules are tested on a synthetic entry. */
const withPlanned=()=>{const t=clone(),base=t.content.find(c=>c.player==='lab')!,{player:_,...rest}=base;t.content.push({...rest,id:'planned-example',availability:'coming-soon',contentReview:'pending'});return t;};
describe('catalog taxonomy',()=>{
 it('maps all 47 activity placements and 50 academic courses without renaming',()=>{
  const placed=Object.keys(pro.activityPlacement);
  expect(placed).toHaveLength(47);
  for(const id of placed){const c=taxonomy.content.find(x=>x.activityId===id)!;expect(c.id).toBe(id);expect(contentHref(c)).toBe(hasUnit(id)?`/${c.kind}/${id}`:courseHref(course(id)!));}
  expect(new Set(taxonomy.topics.filter(t=>t.academicCourseId).map(t=>t.academicCourseId))).toEqual(new Set(pro.academicCourses.map(c=>c.id)));
 });
 it('labels unbuilt content as coming-soon, never verified',()=>{
  for(const c of taxonomy.content.filter(c=>c.availability==='coming-soon')){expect(c.verified).toBe(false);expect(contentHref(c)).toBeNull();}
 });
 it('has available content in every domain except those whose content ships in a named later milestone',()=>{
  // humanities timeline ships in M6.3 (docs/prompts M6 §4.2); remove from this list then.
  const pendingDomains:string[]=[];
  for(const d of taxonomy.domains){const ok=taxonomy.content.some(c=>c.availability==='available'&&taxonomy.subjects.find(s=>s.id===c.subject)!.domain===d.id);expect(ok||pendingDomains.includes(d.id)).toBe(true);}
 });
 it('defaults the review status to pending, takes reviews from the checklists and never lets unbuilt content claim a review',()=>{
  // Only what the owner has ticked in a checklist of docs/curriculum/review may be called reviewed.
  const lists=Object.values(import.meta.glob('../../../docs/curriculum/review/*.md',{query:'?raw',import:'default',eager:true}) as Record<string,string>),ticked=lists.flatMap(t=>[...t.matchAll(/^- \[x\] 通过\s*`([a-z0-9-]+)`/gm)].map(m=>m[1]));
  expect(ticked.length).toBeGreaterThan(0);expect(taxonomy.content.filter(c=>reviewOf(c)==='reviewed').map(c=>c.id).sort()).toEqual([...ticked].sort());
  const a=clone();delete a.content[0].contentReview;expect(reviewOf(validateTaxonomy(a).content[0])).toBe('pending');
  const b=clone();(b.content[0] as {contentReview:string}).contentReview='approved';expect(()=>validateTaxonomy(b)).toThrow(/^content:/);
  const c=withPlanned();c.content.at(-1)!.contentReview='reviewed';expect(()=>validateTaxonomy(c)).toThrow(/coming_soon_shape/);
 });
 it('rejects missing, circular, repeated and redundant prerequisites',()=>{
  const edit=(key:string,prerequisites:string[])=>{const t=clone();t.topics.find(x=>topicKey(x)===key)!.prerequisites=prerequisites;return ()=>validateTaxonomy(t);};
  expect(edit('math/statistics',['math/nope'])).toThrow(/prerequisite_missing/);
  expect(edit('math/single-variable-calculus',['math/statistics'])).toThrow(/prerequisite_cycle/);
  expect(edit('math/statistics',['math/probability','math/probability'])).toThrow(/prerequisite_duplicate/);
  expect(edit('math/statistics',['math/probability','math/single-variable-calculus'])).toThrow(/prerequisite_redundant/);
 });
 it('reserves generated-origin fields',()=>{expect(taxonomy.content.every(c=>c.origin==='curated')).toBe(true);});
 it('rejects broken references and dishonest availability',()=>{
  const a=clone();a.content[0].topic='missing';expect(()=>validateTaxonomy(a)).toThrow(TaxonomyError);
  const b=withPlanned();const cs=b.content.find(c=>c.availability==='coming-soon')!;cs.verified=true;expect(()=>validateTaxonomy(b)).toThrow(/coming_soon_shape/);
  const c=clone();c.content.push({...c.content[0],id:'dup-alias'});expect(()=>validateTaxonomy(c)).toThrow(/activity_duplicate/);
  const d=withPlanned();d.content.find(x=>x.availability==='coming-soon'&&!x.player)!.availability='available';expect(()=>validateTaxonomy(d)).toThrow(/available_without_activity/);
 });
 it('filters by domain, stage, subject and kind',()=>{
  expect(filterContent({domain:'engineering',subject:'cs'}).every(c=>c.subject==='cs')).toBe(true);
  expect(filterContent({kind:'experiment',includeComingSoon:false}).map(c=>c.id)).toContain('kepler-orbital-mechanics');
   const list=filterContent({}),firstPlanned=list.findIndex(c=>c.availability==='coming-soon');if(firstPlanned>=0)expect(firstPlanned).toBeGreaterThan(list.map(c=>c.availability).lastIndexOf('available'));
  expect(()=>validateTaxonomy(withPlanned())).not.toThrow();
  expect(filterContent({subject:'cs',includeComingSoon:false}).map(c=>c.id)).toEqual(expect.arrayContaining(['pl-evaluation-strategy','pl-dynamic-dispatch']));
 });
});

import {describe,expect,it} from 'vitest';
import raw from '../../../shared/catalog-taxonomy.json';
import pro from '../../../shared/pro-curriculum.json';
import {taxonomy,validateTaxonomy,filterContent,contentHref,TaxonomyError,type Taxonomy} from './taxonomy';
import {course,courseHref} from '../learning/courses/catalog';

const clone=()=>structuredClone(raw) as unknown as Taxonomy;
/** Everything planned so far is built, so the coming-soon rules are tested on a synthetic entry. */
const withPlanned=()=>{const t=clone(),base=t.content.find(c=>c.player==='lab')!,{player:_,...rest}=base;t.content.push({...rest,id:'planned-example',availability:'coming-soon'});return t;};
describe('catalog taxonomy',()=>{
 it('maps all 47 activity placements and 50 academic courses without renaming',()=>{
  const placed=Object.keys(pro.activityPlacement);
  expect(placed).toHaveLength(47);
  for(const id of placed){const c=taxonomy.content.find(x=>x.activityId===id)!;expect(c.id).toBe(id);expect(contentHref(c)).toBe(courseHref(course(id)!));}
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
 it('reserves generated-origin fields',()=>{expect(taxonomy.content.every(c=>c.origin==='curated')).toBe(true);});
 it('rejects broken references and dishonest availability',()=>{
  const a=clone();a.content[0].topic='missing';expect(()=>validateTaxonomy(a)).toThrow(TaxonomyError);
  const b=withPlanned();const cs=b.content.find(c=>c.availability==='coming-soon')!;cs.verified=true;expect(()=>validateTaxonomy(b)).toThrow(/coming_soon_shape/);
  const c=clone();c.content.push({...c.content[0],id:'dup-alias'});expect(()=>validateTaxonomy(c)).toThrow(/activity_duplicate/);
  const d=withPlanned();d.content.find(x=>x.availability==='coming-soon'&&!x.player)!.availability='available';expect(()=>validateTaxonomy(d)).toThrow(/available_without_activity/);
 });
 it('filters by domain, stage, subject, kind and bilingual search',()=>{
  expect(filterContent({domain:'engineering',subject:'cs'}).every(c=>c.subject==='cs')).toBe(true);
  expect(filterContent({kind:'experiment',includeComingSoon:false}).map(c=>c.id)).toContain('kepler-orbital-mechanics');
  expect(filterContent({q:'滴定'}).map(c=>c.id)).toEqual(['acid-base-titration']);
  const list=filterContent({}),firstPlanned=list.findIndex(c=>c.availability==='coming-soon');if(firstPlanned>=0)expect(firstPlanned).toBeGreaterThan(list.map(c=>c.availability).lastIndexOf('available'));
  expect(()=>validateTaxonomy(withPlanned())).not.toThrow();
  expect(filterContent({subject:'cs',includeComingSoon:false}).map(c=>c.id)).toEqual(expect.arrayContaining(['pl-evaluation-strategy','pl-dynamic-dispatch']));
 });
});

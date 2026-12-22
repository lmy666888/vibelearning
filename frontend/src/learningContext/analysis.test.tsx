// @vitest-environment jsdom
import {afterEach,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,waitFor,act} from '@testing-library/react';
import {ActivityAnalysisAccess} from './AnalysisAccess';
import {analyzeActivity} from './analysis';
import {baseContext,twinContext} from './context';
import {createTwin} from '../computerTwin/store';
import {activityRecords,createActivityRecords} from '../learning/activityRecords';
import {CuratedResourceProvider,resources,validateResources} from '../intelligence/resources';
import {ContextResources} from './resources';
import {LearningIntelligencePanel} from '../intelligence/Panel';
import {evidence} from '../intelligence/evidence';
import {useLanguageStore} from '../stores/languageStore';

afterEach(()=>{cleanup();localStorage.clear();activityRecords.reset();evidence.reset();act(()=>useLanguageStore.getState().setLanguage('en'));vi.restoreAllMocks();});
const physics=()=>baseContext('uniform-electric-field','en',{charge:-2e-9,mass:1e-6,fieldX:0,fieldY:200});
it.each(['correct','incorrect'] as const)('Physics %s is retained without changing scientific parameters',outcome=>{
 const c=physics(),before=JSON.stringify(c),records=createActivityRecords(()=>({getItem:()=>null,setItem:()=>{}}));records.append(c,'prediction',outcome,outcome==='correct'?'correct':'wrong','physics-charge-direction-v1');const a=analyzeActivity(c,records.store.getState().data.events);
 expect(a.state).toBe(outcome==='correct'?'reinforcement':'review');expect(a.diagnosedMisconception).toBeNull();expect(a.latest?.context.facts).toEqual(c.facts);expect(c.facts.charge as number*(c.facts.fieldY as number)/(c.facts.mass as number)).toBeCloseTo(-.4);expect(a.reviewTopics.join()).toContain('qE/m');expect(JSON.stringify(c)).toBe(before);
});
it.each(['physics','cs'] as const)('%s original lesson offers resources after a correct answer without inventing a mistake',async lesson=>{
 evidence.record(lesson,'prediction','correct');render(<LearningIntelligencePanel lesson={lesson} onReturn={()=>{}}/>);fireEvent.click(screen.getByRole('button',{name:'Analyze My Learning'}));await waitFor(()=>expect(screen.getAllByTestId(/resource-/).length).toBeGreaterThan(0));expect(screen.queryByText(/Possible confusion:/)).toBeNull();expect(evidence.store.getState().events[0].outcome).toBe('correct');
});
it.each([
 ['quick-sort','partition-recursion','mit-quicksort'],['heap-sort','heap-order','mit-heap-sort'],['binary-search','search-invariant','mit-binary-search'],['bst','bst-order','mit-bst'],['hash-table','hash-collisions','mit-hashing'],
] as const)('%s maps the actual reference prediction to its own concept and registered resource',async(id,concept,resource)=>{
 const s=createTwin();s.getState().load(id,id==='binary-search'?[1,3,5]:[8,3,7]);s.getState().seek(1);const c=twinContext(s.getState(),'en'),before=s.getState();activityRecords.append(c,'prediction','incorrect','wrong','next-operation-1');const a=analyzeActivity(c,activityRecords.forActivity(id));
 expect(a.context.conceptId).toBe(concept);expect(a.state).toBe('review');expect((await new ContextResources().retrieve(id,'en',false,c)).map(r=>r.resource.id)).toContain(resource);expect(s.getState()).toBe(before);
});
it('hardware/flow selection adds only a registered hardware candidate and does not alter timeline',async()=>{
 const s=createTwin();s.getState().seek(4);const service=new ContextResources();expect((await service.retrieve('quick-sort','en',false,twinContext(s.getState(),'en'))).some(r=>r.resource.id==='mit-caches')).toBe(false);
 s.getState().select('ram');const before=s.getState(),c=twinContext(before,'en');expect((await service.retrieve('quick-sort','en',false,c)).map(r=>r.resource.id)).toContain('mit-caches');expect(analyzeActivity(c,[]).hardwareIntent.length).toBeGreaterThan(0);expect(s.getState()).toBe(before);
 const index=s.getState().trace.steps.findIndex(step=>step.flows.some(f=>f.connectionId==='l1>l2'));s.getState().seek(index);s.getState().select(null,s.getState().trace.steps[index].flows.find(f=>f.connectionId==='l1>l2')!.id);expect((await service.retrieve('quick-sort','en',false,twinContext(s.getState(),'en'))).map(r=>r.resource.id)).toContain('mit-caches');
});
it('strict locale and explicit cross-language results are separately cached',async()=>{
 const r=new ContextResources(),c=twinContext(createTwin().getState(),'zh-CN');expect(await r.retrieve('quick-sort','zh-CN',false,c)).toEqual([]);expect((await r.retrieve('quick-sort','zh-CN',true,c)).map(row=>[row.resource.id,row.crossLanguage])).toEqual([['mit-quicksort',true]]);expect(await r.retrieve('quick-sort','zh-CN',false,c)).toEqual([]);await expect(r.retrieve('quick-sort','en',false,c)).rejects.toThrow('owner');
});
it('missing SHM resources and missing evidence remain honest; no external call is needed',async()=>{
 const network=vi.spyOn(globalThis,'fetch').mockRejectedValue(Error('No network allowed')),c=baseContext('harmonic-motion','en',{mass:1,spring:4,amplitude:1,time:0,x:1,velocity:0,acceleration:-4,energy:2});expect(analyzeActivity(c,[]).state).toBe('insufficient');expect(await new ContextResources().retrieve(c.activityId,c.locale,false,c)).toEqual([]);expect(network).not.toHaveBeenCalled();
});
it.each([{activityId:'invented',conceptId:'partition-recursion'},{activityId:'quick-sort',conceptId:'invented'},{activityId:'quick-sort',conceptId:'partition-recursion',inspectionTargets:['password']}])('rejects forged activity resource bindings %j',mapping=>{
 expect(()=>validateResources([{...resources.find(r=>r.id==='mit-quicksort')!,activityMappings:[mapping]}] as never)).toThrow();
});
it('pending/rejected/unreviewed metadata cannot become educator approval',async()=>{
 const resource=resources.find(r=>r.id==='mit-quicksort')!,c=twinContext(createTwin().getState(),'en');expect(resource.review.status).toBe('human_review_required');expect(resource.humanReview).toBe('pending');expect(await new CuratedResourceProvider([{...resource,humanReview:'rejected'}]).recommendActivity(c)).toEqual([]);expect(await new CuratedResourceProvider([{...resource,instructionalReview:'unreviewed'}]).recommendActivity(c)).toEqual([]);expect(()=>validateResources([{...resource,humanReview:'reviewed'}])).toThrow();
});
it('panel preserves state and scopes cross-language opt-in to activity, locale and selection',async()=>{
 const s=createTwin(),c=twinContext(s.getState(),'zh-CN'),view=render(<ActivityAnalysisAccess context={c}/>);fireEvent.click(screen.getByRole('button',{name:'打开学习分析与视频'}));fireEvent.click(screen.getByText('相关学习视频'));await waitFor(()=>expect(screen.getByText(/暂无此概念的已核验中文视频/)).toBeTruthy());fireEvent.click(screen.getByRole('checkbox'));await screen.findByTestId('resource-mit-quicksort');expect(screen.getByText(/回答证据不足/)).toBeTruthy();
 view.rerender(<ActivityAnalysisAccess context={twinContext(s.getState(),'en')}/>);await waitFor(()=>expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false));view.rerender(<ActivityAnalysisAccess context={c}/>);await waitFor(()=>expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false));expect(screen.queryByTestId('resource-mit-quicksort')).toBeNull();const before=s.getState();fireEvent.click(screen.getByRole('button',{name:'返回学习活动'}));expect(screen.queryByRole('complementary')).toBeNull();expect(s.getState()).toBe(before);
});
it('earlier answer snapshot is identified rather than presented as current evidence',()=>{
 const s=createTwin(),c=twinContext(s.getState(),'en');activityRecords.append(c,'prediction','correct','correct','next-operation-0');s.getState().seek(3);render(<ActivityAnalysisAccess context={twinContext(s.getState(),'en')}/>);fireEvent.click(screen.getByRole('button',{name:'Open learning analysis & videos'}));expect(screen.getByText(/Earlier snapshot/)).toBeTruthy();expect(screen.getByText(/Latest recorded answer: correct/)).toBeTruthy();
});

it('requires the literal boolean true for cross-language permission at the provider boundary',async()=>{
 const c=twinContext(createTwin().getState(),'zh-CN');expect(await new CuratedResourceProvider().recommendActivity(c,'yes' as never)).toEqual([]);
});
it.each(['id','video','binding'] as const)('excludes a forged %s even when its shape is otherwise valid',async field=>{
 const source=resources.find(r=>r.id==='mit-quicksort')!,s=createTwin();
 const patched=field==='id'?{...source,id:'invented-video'}:field==='video'?{...source,videoId:'abcdefghijk',canonicalUrl:'https://www.youtube.com/watch?v=abcdefghijk',sourceUrls:['https://www.youtube.com/watch?v=abcdefghijk']}: {...source,activityMappings:[{activityId:'heap-sort' as const,conceptId:'heap-order'}]};
 if(field==='binding')s.getState().load('heap-sort',[8,3,7]);
 expect(await new CuratedResourceProvider([patched]).recommendActivity(twinContext(s.getState(),'en'))).toEqual([]);
});

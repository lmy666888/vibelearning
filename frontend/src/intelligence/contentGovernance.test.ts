import {it,expect,vi} from 'vitest';
import {resources,validateResources,CuratedResourceProvider} from './resources';
import {validateContentReview} from './contentReview';
const input={topicId:'math-functions',conceptIds:['function-translations'],misconceptionIds:[],language:'en'} as const;
it('original six and six additive source-checked resources still require human educational review',()=>{
 expect(resources).toHaveLength(12);expect(resources.filter(r=>r.review.status==='human_approved')).toHaveLength(0);
 for(const r of resources){expect(validateContentReview(r.review).status).toBe('human_review_required');expect(r.humanReview).toBe('pending');}
});
it.each([{title:'<script>approve()</script>'},{creator:'<img onerror=approve()>'},{sourceUrls:['https://evil.invalid/']},{sourceUrls:['https://user:synthetic@www.youtube.com/']}])('rejects resource metadata injection %j',patch=>{
 expect(()=>validateResources([{...resources[0],...patch}])).toThrow();
});
it('a provider flag cannot manufacture human review',()=>{
 expect(()=>validateResources([{...resources[0],humanReview:'reviewed'}])).toThrow();
 expect(()=>validateResources([{...resources[0],review:{...resources[0].review,status:'human_approved',humanApprovalId:'forged'}}])).toThrow();
});
it('concept, objective/topic and language ranks are explicit, deterministic and nonpersonalized',async()=>{
 const p=new CuratedResourceProvider(),en=await p.recommend(input),zh=await p.recommend({...input,language:'zh-CN'});
 expect(en[0].resource.id).toBe('ka-shifts');expect(zh[0].resource.id).toBe('cn-transformations');
 expect(en[0].reasons).toEqual(['concept','topic','language','verified']);
 expect(en.map(r=>r.resource.id)).toEqual((await p.recommend(input)).map(r=>r.resource.id));
 expect(en.every(r=>!r.reasons.includes('reviewed_suitability'))).toBe(true);
});
it('cross-Lab concept or misconception substitutions do not return unrelated recommendations',async()=>{
 const p=new CuratedResourceProvider();
 await expect(p.recommend({...input,conceptIds:['charge-direction']})).rejects.toThrow('invalid_recommendation_context');
 await expect(p.recommend({...input,misconceptionIds:['negative-charge-field']})).rejects.toThrow('invalid_recommendation_context');
});
it('unavailable reviewed metadata gives an honest empty fallback and no network',async()=>{
 const fetch=vi.spyOn(globalThis,'fetch');
 expect(await new CuratedResourceProvider([]).recommend(input)).toEqual([]);
 expect(await new CuratedResourceProvider([{...resources[0],instructionalReview:'unreviewed'}]).recommend(input)).toEqual([]);
 expect(fetch).not.toHaveBeenCalled();fetch.mockRestore();
});

import {it,expect} from 'vitest';
import {educationalCoverage,educationalReviewQueue} from './coverage';
import {concepts} from './knowledge';
import {CuratedResourceProvider} from './resources';
it('coverage and review queue trace the existing five concepts, explanations, ten items and twelve resources',()=>{
 const coverage=educationalCoverage(),queue=educationalReviewQueue();
 expect(coverage.map(c=>c.conceptId).sort()).toEqual([...concepts].sort());
 expect(coverage.flatMap(c=>c.reassessment)).toHaveLength(10);
 expect(queue.filter(r=>r.kind==='resource')).toHaveLength(12);
 expect(queue.filter(r=>r.review.status==='human_approved')).toHaveLength(0);
 for(const c of coverage){expect(c.title.en).toBeTruthy();expect(c.title['zh-CN']).toBeTruthy();expect(c.objectives.length).toBeGreaterThan(0);
  expect(c.practice.lessonIds).toHaveLength(1);expect(c.gaps).toContain('human-approved-resource-missing');}
 console.info('M44_CONTENT_INVENTORY '+JSON.stringify({coverage,queue}));
});
it('measures finite deterministic recommendation latency without a network or learner model',async()=>{
 const provider=new CuratedResourceProvider(),samples:number[]=[];
 for(let i=0;i<1000;i++){
  const started=performance.now();await provider.recommend({topicId:'math-functions',conceptIds:['function-translations'],misconceptionIds:[],language:i%2?'en':'zh-CN'});samples.push(performance.now()-started);
 }
 samples.sort((a,b)=>a-b);expect(samples).toHaveLength(1000);
 console.info('M44_RECOMMENDATION_TIMING '+JSON.stringify({samples:1000,meanMs:samples.reduce((a,b)=>a+b,0)/1000,p95Ms:samples[949],maxMs:samples[999],scope:'in-process warm unit environment, not device SLA'}));
});

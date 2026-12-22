import {describe,it,expect} from 'vitest';
import {instruction} from './instruction';
import {courses} from '../learning/courses/catalog';
import {advancedIds} from '../machineLearning/advanced/definitions';
import {wheelZoomFactor} from '../visualization/cameraInteraction';
import {CuratedResourceProvider} from '../intelligence/resources';
import {advancedContext} from '../machineLearning/advanced/context';
import {initialAdvanced} from '../machineLearning/advanced/state';
// Independent calculations deliberately do not call the lesson model or copy its solution string.
const references:Record<string,()=>number>={
 'math-vectors':()=>3,'math-surfaces':()=>2*2*1,'math-bayes':()=>.5*.6/(.5*.6+.5*.2),'math-constrained-optimization':()=>3-(3+1-2)/2,
 'uniform-electric-field':()=>-3e-9*200/2e-6,'harmonic-motion':()=>16*.5**2/2,'double-slit-interference':()=>600e-9/.0003*1000,
 'virtual-memory':()=>5*256+770%256,'system-call':()=>0,'garbage-collection':()=>2-1,'hash-table':()=>{const taken=new Set([0,16]);let x=16;while(taken.has(x))x=(x+1)%17;return x;},
 'ml-gradient-descent':()=>3-.1*2*3,'ml-neural-network':()=>.25-1,'ml-cnn':()=>Math.floor((3+2-2)/2)+1,
 'ml-tokenization':()=>['ab','ab','a'].length,'ml-embeddings':()=>0/3,'ml-attention':()=>[2,6].reduce((a,b)=>a+b)/2,
 'ml-transformers':()=>[2,6].map(x=>(x-4)**2).reduce((a,b)=>a+b)/2,'ml-inference':()=>Math.exp(0)/(Math.exp(0)+Math.exp(0)),
 'ml-rag':()=>new Set(['a','b'].filter(x=>['a','c','d'].includes(x))).size,'ml-evaluation':()=>2/(2+2)
};
describe('M51 curated instructional transfer references',()=>{
 it('preserves all47 IDs, includes all10ML and only manually selected existing lessons',()=>{expect(courses).toHaveLength(47);expect(Object.keys(instruction)).toHaveLength(21);expect([...advancedIds,'ml-gradient-descent','ml-neural-network'].every(id=>instruction[id])).toBe(true);expect(Object.keys(instruction).every(id=>courses.some(c=>c.id===id))).toBe(true);});
 for(const [id,calculate] of Object.entries(references))it(`${id}: independent finite reference`,()=>{const row=instruction[id];expect(row.practice.expected).toBeCloseTo(calculate(),10);for(const key of ['prerequisite','intuition','derivation','worked','predict','explore','misconception','summary'] as const){expect(row[key][0].length).toBeGreaterThan(10);expect(row[key][1].length).toBeGreaterThan(4);}for(const link of row.links)expect(courses.some(c=>c.id===link)).toBe(true);});
 it('uses strict Chinese readings without silent English fallback',()=>{const c=advancedContext(initialAdvanced('ml-cnn'),'zh-CN');const p=new CuratedResourceProvider();expect(p.recommendReadings(c).map(r=>r.id)).toEqual(['pro-cnn-zh']);expect(p.recommendReadings({...c,locale:'en'}).every(r=>r.language==='en')).toBe(true);});
});
describe('M51 bounded wheel units',()=>{
 it('normalizes pixels/lines/pages and high resolution deltas',()=>{expect(wheelZoomFactor(16,0,100)).toBe(wheelZoomFactor(1,1,100));expect(wheelZoomFactor(100,0,100)).toBe(wheelZoomFactor(1,2,100));expect(wheelZoomFactor(.1,0,100)).toBeGreaterThan(1);expect(wheelZoomFactor(-.1,0,100)).toBeLessThan(1);});
 it('bounds oversized input and refuses invalid values',()=>{expect(wheelZoomFactor(1e9,0,100)).toBe(wheelZoomFactor(240,0,100));expect(wheelZoomFactor(NaN,0,100)).toBe(1);expect(wheelZoomFactor(1,3,100)).toBe(1);});
});

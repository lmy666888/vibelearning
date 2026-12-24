import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../contentFactory/checks';
import {act,evaluateChecks,startRun,type Run} from '../engine/core';
import type {ExperimentDefinition} from '../engine/types';
import {calibration,dyeColorimeter,type DyeAction} from './dyeColorimeter/definition';
import {KINDS,enzymeInhibitor,series} from './enzymeInhibitor/definition';
import {IDS,elasticRun,strainOf,stressOf,tensileTest} from './tensileTest/definition';
import {cheapest,distillationColumn,pure} from './distillationColumn/definition';
import {METALS} from '../../engines/strength';

function bench<S,A>(def:ExperimentDefinition<S,A>,seed:number){let r:Run<S,A>=startRun(def,seed);return {get s(){return r.state;},go(...as:A[]){for(const a of as){const n=act(def,r,a);expect(n.error,JSON.stringify(a)).toBeNull();r=n.run;}},refused(a:A){return act(def,r,a).error?.code;},passed:()=>evaluateChecks(def,r.state).map(c=>c.passed)};}
const SEEDS=Array.from({length:20},(_,i)=>i+1),yes=[true,true,true,true];
const DEFS=[dyeColorimeter,enzymeInhibitor,tensileTest,distillationColumn] as unknown as ExperimentDefinition<unknown,{type:string}>[];
describe('chemistry, biology and engineering experiments',()=>{
 it.each(DEFS.map(d=>[d.id,d] as const))('%s is complete, repeatable and starts with no check passed',(_,d)=>{expect(experimentProblems(d)).toEqual([]);expect(evaluateChecks(d,d.init(3)).some(c=>c.passed)).toBe(false);});

 it('colorimeter: calibration, saturation and dilution lead to the concentration',()=>{for(const seed of SEEDS){const b=bench(dyeColorimeter,seed),at=(kind:'standard'|'sample',x:number,nm=505):DyeAction[]=>[{type:'setup',kind,standard:kind==='standard'?x:20,dilution:kind==='sample'?x:1,nm},{type:'record'}];b.go({type:'predict',value:'less'});
  for(const x of [5,10,20,40,200])b.go(...at('standard',x));b.go(...at('sample',1),...at('sample',5));const A=b.s.rows.at(-1)!.A,slope=calibration(b.s.rows,505)!.slope;expect(b.s.rows.at(-2)!.A).toBeGreaterThan(1.8);
  // Reading the undiluted drink directly would be far too low.
  b.go({type:'claim',uM:Math.round(b.s.rows.at(-2)!.A/slope)});expect(b.passed()[3]).toBe(false);b.go({type:'claim',uM:Math.round(5*A/slope)});expect(b.passed(),`seed ${seed}: ${b.s.uM}`).toEqual(yes);}
  const b=bench(dyeColorimeter,1);expect(b.refused({type:'claim',uM:100})).toBe('too_early');expect(b.refused({type:'setup',kind:'standard',standard:7,dilution:1,nm:505})).toBe('bad_setup');for(const x of [5,10,20,40])b.go({type:'setup',kind:'standard',standard:x,dilution:1,nm:560},{type:'record'});expect(b.passed()[1]).toBe(false);});

 it('enzyme: two lines give the constants and the kind of inhibitor',()=>{const seen=new Set<string>();for(const seed of SEEDS){const b=bench(enzymeInhibitor,seed);b.go({type:'predict',value:'stay'});for(const I of [0,20])for(const S of [.5,1,2,4,8,16,32,.5,1,2,4])b.go({type:'setup',S,I},{type:'record'});
  const [free,with20]=[0,20].map(I=>{const l=series(b.s.rows,I).line!;return {v:1/l.slope,k:l.offset/l.slope};}),dv=with20.v/free.v,dk=with20.k/free.k,kind=dv>.85?'competitive':dk>.75?'noncompetitive':'uncompetitive';
  b.go({type:'vmax',value:Math.round(free.v)},{type:'km',value:Math.round(100*free.k)/100},{type:'kind',value:kind});expect(b.passed(),`seed ${seed}: ${b.s.kind} ${dv} ${dk}`).toEqual(yes);seen.add(kind);b.go({type:'kind',value:KINDS.find(k=>k!==kind)!});expect(b.passed()[3]).toBe(false);}
  expect(seen.size).toBe(3);const b=bench(enzymeInhibitor,1);expect(b.refused({type:'vmax',value:100})).toBe('too_early');expect(b.refused({type:'kind',value:'competitive'})).toBe('too_early');expect(b.refused({type:'setup',S:3,I:0})).toBe('bad_setup');});

 it('tensile test: fine steps give stiffness and proof stress, a second bar the metal',()=>{const seen=new Set<string>();for(const seed of SEEDS){const b=bench(tensileTest,seed);b.go({type:'predict',value:'higher'});for(let i=0;i<120&&strainOf(b.s.rows.at(-1)??{bar:1,mm:0,kN:0})<.014;i++)b.go({type:'pull',by:.005});
  const E=elasticRun(b.s.rows)!.GPa,hit=b.s.rows.find(r=>stressOf(r)<=(strainOf(r)-.002)*E*1000)!;b.go({type:'stiffness',GPa:Math.round(E)},{type:'proof',MPa:Math.round(stressOf(hit))});
  const before=stressOf(b.s.rows.at(-1)!);b.go({type:'release'});expect(b.s.rows.at(-1)!.mm).toBeGreaterThan(0);for(let i=0;i<20;i++)b.go({type:'pull',by:.05});expect(stressOf(b.s.rows.at(-1)!)).toBeGreaterThan(before*.99);
  b.go({type:'mount'});while(!b.s.broken)b.go({type:'pull',by:.5});expect(b.refused({type:'pull',by:.5})).toBe('broken');
  const metal=IDS.reduce((a,x)=>Math.abs(METALS[x].E/1000-E)+Math.abs(METALS[x].yield-stressOf(hit))/20<Math.abs(METALS[a].E/1000-E)+Math.abs(METALS[a].yield-stressOf(hit))/20?x:a);b.go({type:'metal',value:metal});seen.add(metal);expect(b.passed(),`seed ${seed}: ${b.s.id} ${E} ${stressOf(hit)}`).toEqual(yes);}
  expect(seen.size).toBeGreaterThanOrEqual(3);const b=bench(tensileTest,1);expect(b.refused({type:'release'})).toBe('nothing_to_release');expect(b.refused({type:'pull',by:7})).toBe('bad_setup');});

 it('column: volatility, purity and cost can all be reached',()=>{for(const seed of SEEDS){const b=bench(distillationColumn,seed);b.go({type:'predict',value:'worse'});for(const x of [.3,.5,.7])b.go({type:'sample',x});const a=b.s.samples.map(p=>p.y*(1-p.x)/(p.x*(1-p.y)));b.go({type:'alpha',value:Math.round(100*a.reduce((s,v)=>s+v,0)/a.length)/100});
  const c=cheapest(b.s.alpha,b.s.xf);b.go({type:'setup',stages:c.stages,feed:1,reflux:c.reflux},{type:'run'});const top=b.s.runs.at(-1)!;expect(pure(top)).toBe(false);
  for(const [n,f] of [[0,0],[0,1],[0,-1],[1,0],[1,1]]){if(b.s.runs.some(pure))break;b.go({type:'setup',stages:c.stages+n,feed:c.feed+f,reflux:c.reflux},{type:'run'});}expect(b.s.runs.at(-1)!.xd).toBeGreaterThan(top.xd);expect(b.passed(),`seed ${seed}: ${JSON.stringify(c)}`).toEqual(yes);
  const d=bench(distillationColumn,seed);d.go({type:'setup',stages:40,feed:20,reflux:8},{type:'run'});expect(d.passed().slice(2)).toEqual([true,false]);}
  const b=bench(distillationColumn,1);expect(b.refused({type:'alpha',value:2})).toBe('too_early');expect(b.refused({type:'setup',stages:5,feed:6,reflux:2})).toBe('bad_setup');});
});

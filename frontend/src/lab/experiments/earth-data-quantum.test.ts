import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../contentFactory/checks';
import {act,evaluateChecks,startRun,type Run} from '../engine/core';
import type {ExperimentDefinition} from '../engine/types';
import {absolute,mainSequence,parsecs,temperature,turnOff} from '../../engines/stars';
import {repeat} from '../../engines/abtest';
import {CRUST} from '../../engines/seismic';
import {createRng} from '../../engines/random';
import {STATIONS,arrival,distance,fit,record,seismicNetwork} from './seismicNetwork/definition';
import {clusterAge,seen} from './clusterAge/definition';
import {DAILY,abLaunch,daysNeeded,result} from './abLaunch/definition';
import {checkoutStaff,enough,estimate,expected} from './checkoutStaff/definition';
import {bits,groverCircuit,type Part} from './groverCircuit/definition';

function bench<S,A>(def:ExperimentDefinition<S,A>,seed:number){let r:Run<S,A>=startRun(def,seed);return {get s(){return r.state;},go(...as:A[]){for(const a of as){const n=act(def,r,a);expect(n.error,JSON.stringify(a)).toBeNull();r=n.run;}},refused(a:A){return act(def,r,a).error?.code;},passed:()=>evaluateChecks(def,r.state).map(c=>c.passed)};}
const SEEDS=Array.from({length:20},(_,i)=>i+1),yes=[true,true,true,true],r1=(v:number)=>Math.round(10*v)/10;
const DEFS=[seismicNetwork,clusterAge,abLaunch,checkoutStaff,groverCircuit] as unknown as ExperimentDefinition<unknown,{type:string}>[];
describe('earth, astronomy, data, operations and quantum experiments',()=>{
 it.each(DEFS.map(d=>[d.id,d] as const))('%s is complete, repeatable and starts with no check passed',(_,d)=>{expect(experimentProblems(d)).toEqual([]);expect(evaluateChecks(d,d.init(3)).some(c=>c.passed)).toBe(false);});

 it('earthquake: first motion and strong motion give the circles, place and start',()=>{for(const seed of SEEDS){const b=bench(seismicNetwork,seed);b.go({type:'predict',value:'ring'});
  STATIONS.forEach((_,i)=>{const t=record(b.s,i),noise=Math.max(...t.filter(p=>p[0]<2.5).map(p=>Math.abs(p[1]))),P=t.find(p=>Math.abs(p[1])>Math.max(.12,1.3*noise))![0],S=t.find(p=>p[0]>P+.5&&Math.abs(p[1])>.55)![0];b.go({type:'station',value:i},{type:'pick',wave:'P',t:r1(P-.1)},{type:'pick',wave:'S',t:r1(S-.1)});expect(Math.abs(arrival(b.s,i,'S')-S+.1),`seed ${seed} ${i}`).toBeLessThan(.5);});
  const f=fit(b.s)!;b.go({type:'east',km:Math.round(f.x)},{type:'north',km:Math.round(f.y)});const starts=b.s.picks.map(p=>p.P!-distance(p)!/CRUST.p),t0=starts.reduce((a,v)=>a+v,0)/4;b.go({type:'start',s:r1(t0)});expect(b.passed(),`seed ${seed}: ${b.s.x} ${b.s.y} ${b.s.t0} / ${f.x} ${f.y} ${t0}`).toEqual(yes);b.go({type:'start',s:b.s.picks[0].P!});expect(b.passed()[3]).toBe(false);b.go({type:'east',km:-b.s.claimX!+40});expect(b.passed()[2]).toBe(false);}
  const b=bench(seismicNetwork,1);expect(b.refused({type:'east',km:3})).toBe('too_early');expect(b.refused({type:'station',value:7})).toBe('bad_setup');expect(b.refused({type:'pick',wave:'P',t:99})).toBe('bad_setup');});

 it('star cluster: the band gives the distance, its blue end the age',()=>{for(const seed of SEEDS){const b=bench(clusterAge,seed);b.go({type:'predict',value:'blue'},{type:'expose',minutes:60});const stars=seen(b.s),
   // For a colour the model gives a mass, hence a brightness; the median difference ignores the pairs.
   mass=(bv:number)=>(temperature(bv)/5772)**(1/.475),band=[...stars].filter(q=>q.bv>.3&&q.bv<.85).map(q=>q.m-absolute(mainSequence(mass(q.bv)).L)).sort((a,c)=>a-c),shift=band[Math.floor(band.length/2)],blue=[...stars].sort((a,c)=>a.bv-c.bv).slice(0,3)[1];
  b.go({type:'shift',value:r1(shift)},{type:'distance',pc:Math.round(parsecs(shift))},{type:'years',gyr:Number(mainSequence(mass(blue.bv)).life.toPrecision(2))});expect(b.passed(),`seed ${seed}: ${b.s.pc}/${b.s.claimPc} ${b.s.age}/${b.s.claimAge}`).toEqual(yes);expect(turnOff(b.s.age)).toBeGreaterThan(1);b.go({type:'years',gyr:2*b.s.age},{type:'distance',pc:1.2*b.s.pc});expect(b.passed().slice(2)).toEqual([false,false]);}
  const b=bench(clusterAge,1);expect(b.refused({type:'distance',pc:300})).toBe('too_early');expect(b.refused({type:'expose',minutes:5})).toBe('bad_setup');expect(b.refused({type:'age',value:20})).toBe('bad_setup');});

 it('page test: planned size, fixed end, decision and range from the data',()=>{const seenEffects=new Set<number>();for(const seed of SEEDS){const b=bench(abLaunch,seed);seenEffects.add(b.s.effect);b.go({type:'predict',value:'25'},{type:'plan',visitors:4000});for(let i=0;i<daysNeeded(4000);i++)b.go({type:'day'});const r=result(b.s.days)!,d=r.difference,n=b.s.days.length*DAILY,half=1.96*Math.sqrt(r.p*(1-r.p)/n+r.q*(1-r.q)/n);b.go({type:'decide',value:r.pValue<.05&&d>0?'launch':'keep'},{type:'low',points:r1(100*(d-half))},{type:'high',points:r1(100*(d+half))});expect(b.passed(),`seed ${seed}`).toEqual(yes);
  const early=bench(abLaunch,seed);early.go({type:'plan',visitors:4000},{type:'day'},{type:'decide',value:'keep'});expect(early.passed()).toEqual([false,true,false,false]);expect(early.refused({type:'day'})).toBe('decided');}
  expect(seenEffects.size).toBeGreaterThan(2);const small=bench(abLaunch,2);small.go({type:'plan',visitors:1000},{type:'day'},{type:'day'});expect(small.passed()[1]).toBe(false);expect(small.refused({type:'plan',visitors:4000})).toBe('running');expect(small.refused({type:'low',points:1})).toBe('too_early');});
 it('page test: looking every day for two weeks finds something in 20 % or more of equal pages',()=>{const g=createRng(4);let hits=0;for(let k=0;k<4000;k++){const x=repeat(g,0,1,14);let s=0;for(let i=0;i<14;i++){s+=x[i].x;if(Math.abs(s)/Math.sqrt(i+1)>1.96){hits++;break;}}}expect(hits/4000).toBeGreaterThan(.19);expect(hits/4000).toBeLessThan(.3);});

 it('tills: counts give rates, the formula gives the smallest plan',()=>{for(const seed of SEEDS){const b=bench(checkoutStaff,seed);b.go({type:'predict',value:'ten'});for(let i=0;i<4;i++)b.go({type:'count'});b.go({type:'rate',perHour:Math.round(estimate(b.s,1)!)});b.s.rate.forEach((_,i)=>b.go({type:'tills',period:i,value:enough(estimate(b.s,i)!)}));b.go({type:'trial'});expect(b.passed(),`seed ${seed}: ${b.s.rate} ${b.s.plan}`).toEqual(yes);
  const noon=b.s.plan[1];b.go({type:'tills',period:1,value:noon-1},{type:'trial'});expect(b.passed().slice(2)).toEqual([false,false]);b.go({type:'tills',period:1,value:noon+1},{type:'trial'});expect(b.passed().slice(2)).toEqual([true,false]);}
  expect(expected(36,1)!/expected(20,1)!).toBeCloseTo(9,0);const b=bench(checkoutStaff,1);expect(b.refused({type:'rate',perHour:100})).toBe('too_early');expect(b.refused({type:'tills',period:0,value:0})).toBe('bad_setup');});

 it('search circuit: H and controlled X make the pair, two rounds find the place',()=>{const found=new Set<number>();for(const seed of SEEDS){const b=bench(groverCircuit,seed),add=(...ps:Part[])=>b.go(...ps.map(part=>({type:'add' as const,part})));b.go({type:'predict',value:'78'});add({kind:'gate',gate:'H',on:0},{kind:'cx',from:0,to:1});b.go({type:'run'});const pair=b.s.rows[0].counts;expect(pair[0]+pair[3]).toBe(200);expect(b.passed()).toEqual([true,true,false,false]);
  b.go({type:'clear'});add(...[0,1,2].map((on):Part=>({kind:'gate',gate:'H',on})),{kind:'test'},{kind:'mirror'});b.go({type:'run'});expect(b.s.rows[1].hit).toBeCloseTo(.78125,6);expect(b.passed()[2]).toBe(false);add({kind:'test'},{kind:'mirror'});b.go({type:'run'});const c=b.s.rows[2].counts;b.go({type:'place',value:c.indexOf(Math.max(...c))});expect(b.passed(),`seed ${seed}`).toEqual(yes);found.add(b.s.place);b.go({type:'place',value:(b.s.place+1)%8});expect(b.passed()[3]).toBe(false);}
  expect(found.size).toBeGreaterThan(4);const b=bench(groverCircuit,1);expect(b.refused({type:'place',value:1})).toBe('too_early');expect(b.refused({type:'add',part:{kind:'cx',from:1,to:1}})).toBe('bad_setup');expect(bits(1)).toBe('100');});
});

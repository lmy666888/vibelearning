import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../contentFactory/checks';
import {act,evaluateChecks,startRun,type Run} from '../engine/core';
import type {ExperimentDefinition} from '../engine/types';
import {GROUPS,HEIGHTS,SIZES,lightest,test as load,trussBridge} from './trussBridge/definition';
import {LINE,RHO,change,pipeFlow,viscosity} from './pipeFlow/definition';
import {met,orbitDocking,plan,relation,type DockAction} from './orbitDocking/definition';
import {SPEEDS,lineRobot,pullFrom} from './lineRobot/definition';

function bench<S,A>(def:ExperimentDefinition<S,A>,seed:number){let r:Run<S,A>=startRun(def,seed);return {get s(){return r.state;},go(...as:A[]){for(const a of as){const n=act(def,r,a);expect(n.error,JSON.stringify(a)).toBeNull();r=n.run;}},refused(a:A){return act(def,r,a).error?.code;},passed:()=>evaluateChecks(def,r.state).map(c=>c.passed)};}
const SEEDS=Array.from({length:20},(_,i)=>i+1),yes=[true,true,true,true];
const DEFS=[trussBridge,pipeFlow,orbitDocking,lineRobot] as unknown as ExperimentDefinition<unknown,{type:string}>[];
describe('mechanical, civil, aerospace and robotics experiments',()=>{
 it.each(DEFS.map(d=>[d.id,d] as const))('%s is complete, repeatable and starts with no check passed',(_,d)=>{expect(experimentProblems(d)).toEqual([]);expect(evaluateChecks(d,d.init(3)).some(c=>c.passed)).toBe(false);});

 it('bridge: strengthening the busiest group and trimming the idle ones reaches the target',()=>{for(const seed of SEEDS){const b=bench(trussBridge,seed);b.go({type:'predict',value:'half'});
  // Strategy of a learner: for each height start thin and strengthen whatever is overloaded; if only the sag is too large, thicken the road.
  for(const h of HEIGHTS){b.go({type:'height',value:h});for(const g of GROUPS)b.go({type:'size',group:g,value:0});for(let i=0;i<15;i++){b.go({type:'test'});const r=b.s.rows.at(-1)!,weak=GROUPS.find(g=>r.worst[g].use>1);if(!weak&&r.stiff)break;const g=weak??'road';if(b.s.design.sizes[g]===SIZES.length-1)break;b.go({type:'size',group:g,value:b.s.design.sizes[g]+1});}}
  const [r1,r2]=[b.s.rows[0],b.s.rows.at(-1)!];expect(r1.mid*r1.h).toBeCloseTo(r2.mid*r2.h,6);b.go({type:'force',kN:Math.round(r1.mid*r1.h)/10});expect(b.passed(),`seed ${seed}: ${b.s.P} ${b.s.limit}`).toEqual(yes);b.go({type:'force',kN:Math.round(r2.mid)});expect(b.passed()[3]).toBe(false);
  const heavy=bench(trussBridge,seed);heavy.go({type:'height',value:3},...GROUPS.map(group=>({type:'size' as const,group,value:5})),{type:'test'});expect(heavy.passed()).toEqual([false,true,false,false]);}
  const b=bench(trussBridge,1);expect(b.refused({type:'force',kN:10})).toBe('too_early');expect(b.refused({type:'height',value:9})).toBe('bad_setup');expect(b.refused({type:'size',group:'top',value:6})).toBe('bad_setup');});
 it('bridge: the force in the top follows from the bending moment, and the best design holds',()=>{const d=load(20,25,{way:'pratt',h:3,sizes:{road:2,top:3,web:3}});expect(d.mid).toBeCloseTo((50*9-20*(6+3))/3,6);const best=lightest(20,25)!;expect(best.holds&&best.stiff).toBe(true);for(const g of GROUPS)if(best.sizes[g]>0){const less=load(20,25,{...best,sizes:{...best.sizes,[g]:best.sizes[g]-1}});expect(less.holds&&less.stiff).toBe(false);}});

 it('pipe: laminar readings give the viscosity, small steps the change, scaling the pipeline',()=>{for(const seed of SEEDS){const b=bench(pipeFlow,seed);b.go({type:'predict',value:'16'});for(const Q of [1.5,2,2.5,3])b.go({type:'setup',D:10,Q},{type:'record'});const mu=b.s.rows.reduce((s,r)=>s+viscosity(r),0)/4;b.go({type:'viscosity',mPas:Math.round(100*mu)/100});
  // Go up in steps until pressure ÷ flow has risen by 6 %, then step back a little.
  const k=b.s.rows.reduce((s,r)=>s+r.kPa/r.Q,0)/4;let Q=3;for(;Q<29;Q=Math.round(10*(Q+.3))/10){b.go({type:'setup',D:10,Q},{type:'record'});if(b.s.rows.at(-1)!.kPa/Q>1.06*k)break;}b.go({type:'change',Q:Math.round(10*Q*.97)/10});
  const r=b.s.rows[3];expect(4*RHO*LINE.Q/60000/(Math.PI*LINE.D/1000*mu/1000)).toBeLessThan(2300);b.go({type:'line',kPa:Math.round(100*r.kPa*(LINE.L/2)*(LINE.Q/r.Q)*(r.D/LINE.D)**4)/100});expect(b.passed(),`seed ${seed}: ${b.s.mu} ${change(b.s.mu)} ${Q}`).toEqual(yes);
  // A turbulent reading taken for a laminar one gives a viscosity that is far too high.
  b.go({type:'setup',D:6,Q:30},{type:'record'},{type:'viscosity',mPas:viscosity(b.s.rows.at(-1)!)});expect(b.passed()[1]).toBe(false);b.go({type:'line',kPa:r.kPa*100*(12/r.Q)*(10/40)**2});expect(b.passed()[3]).toBe(false);}
  const b=bench(pipeFlow,1);expect(b.refused({type:'viscosity',mPas:5})).toBe('too_early');expect(b.refused({type:'setup',D:8,Q:3})).toBe('bad_setup');});

 it('orbit: waiting for the right lead and two pushes reach every station',()=>{for(const seed of SEEDS){const b=bench(orbitDocking,seed),p=plan(b.s.up);b.go({type:'predict',value:'forwards'},{type:'lead',deg:Math.round(10*p.lead)/10});const push=(dv:number)=>{let left=Math.round(10*dv);for(const x of [500,100,10,1])while(left>=x){b.go({type:'burn',by:x/10});left-=x;}};
  expect(relation(b.s).ahead).toBeGreaterThan(p.lead);for(const by of [3600,600,60,10] as const)for(;;){const lead=relation(b.s).ahead,turn=orbitDocking.apply(b.s,{type:'wait',by});expect(turn.ok).toBe(true);if(!turn.ok||relation(turn.value).ahead<p.lead-.01||relation(turn.value).ahead>lead)break;b.go({type:'wait',by});}
  push(1000*p.dv1);b.go({type:'apsis'});expect(relation(b.s).h).toBeCloseTo(b.s.up,0);expect(b.passed()[2]).toBe(false);push(1000*p.dv2);expect(b.passed(),`seed ${seed}: ${JSON.stringify(b.s.log.at(-1))}`).toEqual(yes);
  const c=bench(orbitDocking,seed);c.go({type:'burn',by:50});const a0=relation(c.s).ahead;c.go({type:'apsis'},{type:'apsis'});expect(relation(c.s).h).toBeCloseTo(300,0);expect(c.s.log.some(met)).toBe(false);expect(a0).toBeGreaterThan(0);}
  const b=bench(orbitDocking,2),down:DockAction[]=[{type:'burn',by:-50},{type:'apsis'}];expect(b.refused({type:'apsis'})).toBe('circle');expect(b.refused({type:'burn',by:7})).toBe('bad_setup');b.go(...down);expect(b.s.lost).toBe(true);expect(b.refused({type:'wait',by:60})).toBe('lost');});

 it('robot: a calm run without I shows the pull, D and I meet the limits at both speeds',()=>{for(const seed of SEEDS){const b=bench(lineRobot,seed);b.go({type:'predict',value:'swings'},{type:'run'});expect(b.passed()[2]).toBe(false);b.go({type:'gain',id:'kp',value:5},{type:'gain',id:'kd',value:5},{type:'run'});const r=b.s.rows.at(-1)!;b.go({type:'pull',value:Math.round(1000*pullFrom(r))/1000});expect(b.passed().slice(1),`seed ${seed}`).toEqual([true,false,false]);b.go({type:'pull',value:-b.s.claim!});expect(b.passed()[1]).toBe(false);b.go({type:'pull',value:-b.s.claim!});
  b.go({type:'gain',id:'kp',value:20},{type:'gain',id:'kd',value:10},{type:'gain',id:'ki',value:8});for(const value of SPEEDS)b.go({type:'speed',value},{type:'run'});expect(b.passed(),`seed ${seed}: ${b.s.bias} ${b.s.lag}`).toEqual(yes);}
  const b=bench(lineRobot,1);expect(b.refused({type:'pull',value:.1})).toBe('too_early');expect(b.refused({type:'gain',id:'kp',value:99})).toBe('bad_setup');expect(b.refused({type:'speed',value:2})).toBe('bad_setup');});
});

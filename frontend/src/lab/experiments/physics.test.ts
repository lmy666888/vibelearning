import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../contentFactory/checks';
import {act,evaluateChecks,startRun,undo,type Run} from '../engine/core';
import type {ExperimentDefinition} from '../engine/types';
import {TC} from '../../engines/statmech';
import {createRng,uniform} from '../../engines/random';
import {applyGate,measureAlong,rotateY,zeros} from '../../engines/qubits';
import {fitLine} from './parts';
import {K0,charles,gasLaw} from './gasLaw/definition';
import {bracket,isingMagnet} from './isingMagnet/definition';
import {doublePendulum,horizon} from './doublePendulum/definition';
import {brewsterGlass,reflected} from './brewsterGlass/definition';
import {H,LINES,meter,photoelectricLab,stops} from './photoelectric/definition';
import {fire,law,sternGerlach} from './sternGerlach/definition';
import {simulate,simulationTrust} from './simulationTrust/definition';
import {exact,heatRodFit,solve} from './heatRod/definition';
import {HENE,contrast,michelsonLab,raw} from './michelson/definition';

type R<S,A>=Run<S,A>;
/** Applies actions that must all be accepted. */
function bench<S,A>(def:ExperimentDefinition<S,A>,seed:number){let r:R<S,A>=startRun(def,seed);return {get s(){return r.state;},go(...as:A[]){for(const a of as){const n=act(def,r,a);expect(n.error,JSON.stringify(a)).toBeNull();r=n.run;}},refused(a:A){return act(def,r,a).error?.code;},passed:()=>evaluateChecks(def,r.state).map(c=>c.passed),undo(){r=undo(def,r);},get run(){return r;}};}
const SEEDS=Array.from({length:20},(_,i)=>i+1),all=(x:boolean[])=>x.every(Boolean);
const DEFS=[gasLaw,isingMagnet,doublePendulum,brewsterGlass,photoelectricLab,sternGerlach,simulationTrust,heatRodFit,michelsonLab] as unknown as ExperimentDefinition<unknown,{type:string}>[];
describe('physics experiments',()=>{
 it.each(DEFS.map(d=>[d.id,d] as const))('%s is complete, repeatable and starts with no check passed',(_,d)=>{expect(experimentProblems(d)).toEqual([]);expect(evaluateChecks(d,d.init(3)).some(c=>c.passed)).toBe(false);});

 it('gas law: the learner’s own line gives absolute zero',()=>{for(const seed of SEEDS){const b=bench(gasLaw,seed),w={type:'wait',s:60} as const,rec={type:'record'} as const;b.go({type:'predict',value:2},{type:'volume',V:20});expect(b.s.gas).toBeCloseTo((20+K0)*2**.4-K0,8);b.go(rec,w,rec);
  for(const V of [30,40,60])b.go({type:'volume',V},w,rec);expect(b.passed()).toEqual([true,true,true,false]);expect(b.refused({type:'claim',zero:-273})).toBe('too_early');
  for(const t of [0,30,60,90])b.go({type:'bath',t},w,rec);const f=fitLine(charles(b.s.rows)!.map(r=>[r.bath,r.p]));b.go({type:'claim',zero:Math.round(-f.offset/f.slope)});expect(all(b.passed())).toBe(true);}
  const b=bench(gasLaw,1);expect(b.refused({type:'volume',V:5})).toBe('bad_volume');expect(b.refused({type:'bath',t:120})).toBe('bad_bath');b.go({type:'record'},{type:'predict',value:2});expect(b.passed()[0]).toBe(false);});

 it('Ising magnet: the records bracket the exact critical temperature',()=>{for(const seed of [1,2,3,4,5,6]){const b=bench(isingMagnet,seed),go=(T:number)=>b.go({type:'temperature',T},{type:'run',sweeps:200},{type:'record'});b.go({type:'predict',value:2.3});go(3.5);
  b.go({type:'reset',start:'up'},{type:'temperature',T:1.5},{type:'run',sweeps:50},{type:'record'});go(2.1);b.go({type:'reset',start:'up'},{type:'temperature',T:2.5},{type:'run',sweeps:200},{type:'run',sweeps:200});b.go({type:'record'});
  const x=bracket(b.s.rows)!;expect(x[0]).toBeLessThan(TC);expect(x[1]).toBeGreaterThan(TC);expect(x[1]-x[0]).toBeLessThanOrEqual(.4001);expect(b.passed().slice(0,3)).toEqual([true,true,true]);
  b.go({type:'reset',start:'up'},{type:'temperature',T:1.5},{type:'field',h:-.1},{type:'run',sweeps:20});expect(all(b.passed())).toBe(true);}
  const b=bench(isingMagnet,1);b.go({type:'reset',start:'up'},{type:'temperature',T:1.5},{type:'field',h:-1},{type:'run',sweeps:50});expect(b.s.hysteresis).toBe(false);expect(b.refused({type:'run',sweeps:1000})).toBe('bad_run');});

 it('double pendulums: chaos, a short horizon and an honest energy check',()=>{const b=bench(doublePendulum,1),far=()=>{while(b.s.far===null)b.go({type:'advance',seconds:5});};b.go({type:'predict',value:'little'},{type:'advance',seconds:10},{type:'advance',seconds:10});
  b.go({type:'setup',angle:120,k:4,method:'rk4'});far();b.go({type:'setup',angle:120,k:8,method:'rk4'});far();const h=horizon([...b.s.past,{angle:120,k:8,method:'rk4',t:b.s.t,far:b.s.far,max:b.s.max,drift:b.s.drift}])!;expect(h[1].far!).toBeGreaterThan(h[0].far!);expect(h[1].far!/h[0].far!).toBeLessThan(10);
  b.go({type:'setup',angle:120,k:4,method:'euler'},{type:'advance',seconds:5});expect(all(b.passed())).toBe(true);expect(b.refused({type:'advance',seconds:11})).toBe('bad_time');expect(b.refused({type:'setup',angle:200,k:4,method:'rk4'})).toBe('bad_setup');});

 it('glass: tan of the darkest angle identifies every sample',()=>{for(const seed of SEEDS){const b=bench(brewsterGlass,seed);b.go({type:'predict',value:'p'},{type:'pol',pol:'p'});for(let a=50;a<=64;a+=.5)b.go({type:'angle',angle:a},{type:'record'});const low=b.s.rows.reduce((x,r)=>r.R<x.R?r:x);
  b.go({type:'claim',n:Math.round(1000*Math.tan(low.angle*Math.PI/180))/1000},{type:'side',side:'glass'});const c=Math.asin(1/b.s.n)*180/Math.PI;b.go({type:'angle',angle:Math.floor(c)},{type:'record'},{type:'angle',angle:Math.ceil(c)},{type:'record'});expect(b.passed(),`seed ${seed}`).toEqual([true,true,true,true]);}
  expect(reflected(1.5,'air','s',0)).toBeCloseTo(4,10);const b=bench(brewsterGlass,1);expect(b.refused({type:'claim',n:1.5})).toBe('too_early');expect(b.refused({type:'angle',angle:90})).toBe('bad_angle');});

 it('photoelectric effect: the slope of the readings is Planck’s constant',()=>{for(const seed of SEEDS){const b=bench(photoelectricLab,seed);b.go({type:'predict',value:'same'});const measure=(nm:number,power:number)=>{b.go({type:'line',nm},{type:'power',power});let V=0;while(meter(b.s,V)>0)V=Math.round((V-.01)*100)/100;b.go({type:'voltage',V},{type:'record'});};
  for(const nm of LINES.slice(0,3))measure(nm,8);measure(436,4);b.go({type:'line',nm:577},{type:'power',power:10},{type:'voltage',V:0},{type:'record'});const h=fitLine(stops(b.s.rows)).slope;expect(Math.abs(h/H-1)).toBeLessThan(.04);b.go({type:'claim',h:Math.round(100*h)/100});expect(all(b.passed())).toBe(true);}
  const b=bench(photoelectricLab,1);b.go({type:'line',nm:365});expect(b.refused({type:'record'})).toBe('still_flowing');b.go({type:'voltage',V:-2});expect(b.refused({type:'record'})).toBe('too_negative');b.go({type:'line',nm:577});expect(b.refused({type:'record'})).toBe('dark_at_zero');expect(b.refused({type:'claim',h:4.1})).toBe('too_early');});

 it('Stern–Gerlach: counts agree with measuring the quantum state atom by atom',()=>{const g=createRng(9);let up=0,n=0;for(let i=0;i<4000;i++){let s=applyGate(zeros(1),rotateY(uniform(g)<.5?0:Math.PI),0);const a=measureAlong(s,0,0,g);if(a.bit)continue;s=a.state;n++;if(!measureAlong(s,0,Math.PI/3,g).bit)up++;}
  expect(up/n).toBeCloseTo(law(60),1);const [f,c]=fire([0,60],20000,3);expect(f/20000).toBeCloseTo(.5,1);expect(Math.abs(c/f-.75)).toBeLessThan(.02);
  for(const seed of SEEDS){const b=bench(sternGerlach,seed),fireIt={type:'fire'} as const;b.go({type:'predict',value:.5},fireIt);for(const angle of [45,90,120,180])b.go({type:'angle',index:1,angle},fireIt);b.go({type:'angle',index:1,angle:90},{type:'add'},fireIt);expect(all(b.passed())).toBe(true);expect(b.refused({type:'add'})).toBe('chain_full');}});

 it('orbit: only the right method for each task meets the target',()=>{const b=bench(simulationTrust,1),run=(method:'euler'|'leapfrog'|'rk4',per:number,turns:number)=>b.go({type:'setup',method,per,turns},{type:'run'});b.go({type:'predict',value:'rk4'});run('euler',400,1);run('leapfrog',200,1);run('leapfrog',400,1);run('rk4',200,10);run('leapfrog',50,200);expect(all(b.passed())).toBe(true);
  expect(simulate('leapfrog',800,10).run.miss).toBeGreaterThan(.001);expect(simulate('euler',800,10).run.miss).toBeGreaterThan(.1);const best=Math.min(...[10,12].map(p=>simulate('rk4',p,200).run.energy));expect(best).toBeGreaterThan(.02);
  b.go({type:'setup',method:'rk4',per:5000,turns:10});expect(b.refused({type:'run'})).toBe('too_much');});

 it('heat rod: the best fit finds the diffusivity and leaves only noise',()=>{for(const seed of SEEDS){const b=bench(heatRodFit,seed);b.go({type:'predict',value:'explode'},{type:'setup',alpha:100,cells:40,dt:5,scheme:'explicit'},{type:'run'});for(let alpha=50;alpha<=130;alpha+=2)b.go({type:'setup',alpha,cells:40,dt:.5,scheme:'crank-nicolson'},{type:'run'});
  const top=()=>b.s.runs.filter(r=>r.off!==null).reduce((x,r)=>r.off!<x.off!?r:x),rough=top().alpha;for(const alpha of [rough-1,rough+1])b.go({type:'setup',alpha,cells:40,dt:.5,scheme:'crank-nicolson'},{type:'run'});const best=top();b.go({type:'setup',alpha:best.alpha,cells:20,dt:1,scheme:'crank-nicolson'},{type:'run'},{type:'claim',alpha:best.alpha});expect(b.passed(),`seed ${seed}`).toEqual([true,true,true,true]);}
  const e=exact(97),n=solve(97,40,.5,'crank-nicolson')!;expect(Math.max(...e.map((v,i)=>Math.abs(v-n[i])))).toBeLessThan(.2);expect(solve(97,40,20,'explicit')).toBeNull();});

 it('Michelson: calibration is needed for the wavelength, and white light finds equal arms',()=>{for(const seed of SEEDS){const b=bench(michelsonLab,seed);b.go({type:'predict',value:2},{type:'scan',by:40},{type:'source',source:'unknown'},{type:'scan',by:-40});const [a,c]=b.s.scans,naive=raw(c)!,nm=Math.round(naive*HENE/raw(a)!*10)/10;
  expect(Math.abs(naive/b.s.lambda-1)).toBeGreaterThan(.01);expect(b.refused({type:'mark'})).toBe('need_white');b.go({type:'claim',nm},{type:'source',source:'white'});expect(b.refused({type:'mark'})).toBe('no_fringes');
  const target=Math.round((b.s.equal-b.s.x)*100)/100;b.go({type:'move',by:target});expect(contrast(b.s)).toBeGreaterThan(.99);b.go({type:'mark'});expect(all(b.passed())).toBe(true);expect(b.refused({type:'move',by:200})).toBe('end_of_scale');}});

 it('undo restores the exact state',()=>{const b=bench(isingMagnet,2);b.go({type:'run',sweeps:10});const before=b.s;b.go({type:'record'});b.undo();expect(b.s).toEqual(before);});
});

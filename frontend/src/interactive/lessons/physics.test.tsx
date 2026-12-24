import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lessonLoaders} from './index';

/** Answers worked out by hand or taken from standard textbook results, in the order of the questions. */
const ANSWERS:Record<string,string[]>={
 'th-gas-molecules':['spread','1.41'],'th-heat-engines':['500','cold'],'th-entropy':['more','0.83'],
 'sm-microstates':['even','third'],'sm-boltzmann':['50','0.37'],'sm-ising':['sudden','either'],
 'am-least-action':['flight','4'],'am-phase-space':['2.4','turn'],'am-hoop':['0','60'],
 'ed-wave-in-glass':['length','11'],'ed-reflection':['0','53'],'ed-dipole':['axis','16'],
 'mp-photoelectric':['none','same'],'mp-infinite-well':['4','1099'],
 'qm-tunnelling':['some','tiny'],'qm-oscillator':['half','2'],'qm-superposition':['zero','one'],
 'cp-step-size':['16','1e-8'],'cp-long-runs':['out','leapfrog'],'ns-heat-stability':['explode','8'],'ns-wave-grid':['grid','1.2'],
};
describe('physics lessons',()=>{
 for(const [id,want] of Object.entries(ANSWERS))it(id,async()=>{
  const l=await lessonLoaders[id]();expect(lessonProblems(l)).toEqual([]);expect(l.steps.flatMap(s=>s.question?[s.question.answer]:[])).toEqual(want);
  expect(JSON.stringify(l)).not.toMatch(/\*\*|NaN|Infinity|undefined/);
  expect(l.steps.some(s=>s.kind==='explore'&&s.Stage)).toBe(true);
  for(const s of l.steps)if(s.Stage)for(const lang of ['en','zh-CN'] as const){const html=renderToStaticMarkup(createElement(s.Stage,{lang,frame:0,answered:false}));expect(html.length,s.id).toBeGreaterThan(100);expect(html,s.id).not.toMatch(/ip-invalid|NaN|undefined|Infinity/);if(lang==='zh-CN')expect(html).toMatch(/[\u4e00-\u9fff]/);}
 });
});
describe('numbers quoted in the lessons',()=>{
 it('heat, counting and order',async()=>{const h=await import('./thHeatEngines'),m=await import('./smMicrostates'),i=await import('./smIsing'),g=await import('./thGasMolecules');
  expect(h.gains.cold).toBeCloseTo(2/3,10);expect(h.gains.hot).toBeCloseTo(4/7,10);expect(m.small.rows.map(r=>Number(r.ways))).toEqual([28,63,90,100,90,63,28]);expect(m.shrink).toBeCloseTo(1/Math.sqrt(10),1);
  expect(i.cooled.every(x=>Math.abs(x)>.7)).toBe(true);expect(g.speedRatio(2)).toBeCloseTo(Math.SQRT2,10);});
 it('waves: the grid lesson measures an artefact, and the light lesson measures n',async()=>{const w=await import('./nsWaveGrid'),e=await import('./edWaveInGlass');expect(w.ripple(100,.5)).toBeGreaterThan(.05);expect(w.ripple(200,.5)).toBeLessThan(w.ripple(100,.5)/2);expect(w.ripple(200,.5)).toBeGreaterThan(5e-4);expect(w.ripple(100,1)).toBeLessThan(1e-9);
  const m=e.measured(1.5);expect(m.length).toBeCloseTo(1/1.5,1);expect(m.period).toBeCloseTo(1,2);});
 it('quantum: packets stay away from the ends of the line, and the pass rate is close to the single-energy value',async()=>{const q=await import('./qmTunnelling');expect(q.thin).toBeCloseTo(.37,2);
  for(const E of [.2,.6,1,1.6]){const f=q.film(E,.4),d=f.at(-1)!;expect(Math.max(...d.slice(0,8),...d.slice(-8))).toBeLessThan(2e-3);expect(d.reduce((a,b)=>a+b,0)*.08).toBeCloseTo(1,8);}});
 it('mechanics: Euler gains distance, leapfrog keeps the energy bounded',async()=>{const o=await import('./cpLongRuns');expect(o.grown).toBeGreaterThan(1.5);expect(o.longRun.leapfrog).toBeLessThan(o.longRun.rk4/2);const p=await import('./amPhaseSpace');expect(p.ratio(90)).toBeCloseTo(1.18034,5);});
});

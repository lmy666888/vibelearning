import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lessonLoaders} from './index';

/** Answers worked out by hand or taken from standard textbook examples, in the order of the questions. */
const ANSWERS:Record<string,string[]>={
 'compilers-lexer':['ID:iffy','ID'],'compilers-parser':['3','+'],'compilers-ir':['4','t1 = b * c'],
 'opt-fold-dead-code':['2','fold-dead'],'opt-register-allocation':['3','1'],
 'toc-subset-construction':['8','no'],'toc-turing-machine':['XXYY','4'],'toc-halting':['unknown','-1'],
 'net-sliding-window':['4','7'],'net-congestion':['10','equal'],'net-routing':['6','3'],'net-dns':['referral','auth'],
 'dist-two-phase-commit':['blocked','aborted'],'dist-vector-clocks':['concurrent','no'],
 'cons-linearizability':['no','bad'],'cons-quorums':['some','3'],
 'db-bplus-tree':['copy','2'],'db-joins':['less','tie'],'db-isolation':['150','none'],'db-recovery':['70','100'],
 'sec-encryption':['public','4950'],'sec-hash-mac':['half','no'],'syssec-stack-overflow':['over','bounds check'],'syssec-access-control':['yes','3'],
 'alg-max-flow':['2','cut'],'alg-edit-distance':['2','144'],'alg-sat-reduction':['no','sat'],'alg-random-min-cut':['repeat','10'],
 'os-scheduling':['much','fcfs'],'os-tlb':['col','1'],'par-race':['few','1'],'par-amdahl':['10','serial'],'perf-cache':['eight','0'],'perf-pipeline':['10','one'],
};
describe('computer science lessons',()=>{
 for(const [id,want] of Object.entries(ANSWERS))it(id,async()=>{
  const l=await lessonLoaders[id]();expect(lessonProblems(l)).toEqual([]);expect(l.steps.flatMap(s=>s.question?[s.question.answer]:[])).toEqual(want);
  // The player shows plain text, so Markdown emphasis would appear as asterisks.
  expect(JSON.stringify(l)).not.toContain('**');
  expect(l.steps.some(s=>s.kind==='explore'&&s.Stage)).toBe(true);
  for(const s of l.steps)if(s.Stage)for(const lang of ['en','zh-CN'] as const){const html=renderToStaticMarkup(createElement(s.Stage,{lang,frame:0,answered:false}));expect(html.length,s.id).toBeGreaterThan(100);expect(html,s.id).not.toMatch(/ip-invalid|NaN|undefined|Infinity/);if(lang==='zh-CN')expect(html).toMatch(/[\u4e00-\u9fff]/);}
 });
});
describe('numbers quoted in the lessons',()=>{
 it('algorithms: flows, distances and the contraction bound',async()=>{const f=await import('./algMaxFlow'),d=await import('./algEditDistance'),r=await import('./algRandomMinCut'),s=await import('./algSatReduction');
  expect([f.stuck,f.best.total,f.wide.total,f.cutSize]).toEqual([1,2,f.wide.total,f.wide.total]);expect(d.PAIRS.map(([a,b])=>d.dist(a,b))).toEqual([2,3,3]);
  expect(r.rate).toBeGreaterThan(2/30);expect(Math.min(...r.cuts)).toBe(r.best);expect([s.solve(s.FORMULA),s.solve(s.IMPOSSIBLE)].map(x=>[x.set.length===x.target,x.assignment!==null])).toEqual([[true,true],[false,false]]);});
 it('systems: waits, page walks, caches, races, speed-ups and predictors',async()=>{const o=await import('./osScheduling'),t=await import('./osTlb'),c=await import('./perfCache'),p=await import('./perfPipeline'),r=await import('./parRace'),a=await import('./parAmdahl');
  // Convoy: 0 + 11 + 12 against 4 + 0 + 1.
  expect(o.wait('convoy','fcfs')).toBeCloseTo(23/3,10);expect(o.wait('convoy','srtf')).toBeCloseTo(5/3,10);expect(o.wait('mixed','srtf')).toBeCloseTo(6.5,10);
  expect([t.tlb(64,'row').misses,t.tlb(64,'column').misses,t.tlb(128,'column').misses]).toEqual([128,65536/2,128]);expect([c.rate('row'),c.rate('column')]).toEqual([1/8,1]);expect(c.transpose('block')).toBeLessThan(c.transpose('row'));
  expect([p.run('original',true).cycles,p.run('reordered',true).cycles]).toEqual([10,8]);expect([p.wrong('one-bit',10),p.wrong('two-bit',10)]).toEqual([199,100]);
  expect([...r.results('plain').entries()].map(([k,v])=>[k,v.count]).sort()).toEqual([[1,18],[2,2]]);for(const k of ['cas','atomic','lock'] as const)expect([...r.results(k).keys()]).toEqual([2]);
  expect(a.at90).toBeCloseTo(1/(.1+.9/1000),10);});
});

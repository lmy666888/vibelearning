import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lessonLoaders} from './index';

/** Answers worked out by hand or taken from standard textbook results, in the order of the questions. */
const ANSWERS:Record<string,string[]>={
 'sc-ladder':['half','same'],'sc-tip':['tips','wet'],'bm-diagrams':['500','0.8'],'bm-section':['16','7'],'fl-bernoulli':['lower','4'],'fl-pipe':['16','3.4'],'ht-wall':['15','less'],'ht-cover':['more','less'],'cy-turbine':['60','falls'],'cy-steam':['22','70'],
 'tr-forces':['pressed','none'],'tr-spare':['falls','67'],'bd-span':['16','38'],'bd-supports':['column','63'],'bk-column':['4','0.25'],'bk-snap':['jumps','below'],
 'ob-burn':['opposite','41'],'ob-catch':['backwards','slower'],'hm-transfer':['returns','geo'],'hm-window':['44','26'],'wg-lift':['half','25'],'wg-drag':['38','same'],
 'kn-reach':['2','0'],'kn-singular':['4.5','sideways'],'pp-astar':['22','longer'],'pp-rrt':['detour','better'],'tk-line':['swings','offset'],'tk-ahead':['0.8','farther'],
};
describe('mechanical, civil, aerospace and robotics lessons',()=>{
 for(const [id,want] of Object.entries(ANSWERS))it(id,async()=>{
  const l=await lessonLoaders[id]();expect(lessonProblems(l)).toEqual([]);expect(l.steps.flatMap(s=>s.question?[s.question.answer]:[])).toEqual(want);
  expect(JSON.stringify(l)).not.toMatch(/\*\*|NaN|Infinity|undefined/);
  expect(l.steps.some(s=>s.kind==='explore'&&s.Stage)).toBe(true);
  for(const s of l.steps)if(s.Stage)for(const lang of ['en','zh-CN'] as const){const html=renderToStaticMarkup(createElement(s.Stage,{lang,frame:0,answered:false}));expect(html.length,s.id).toBeGreaterThan(100);expect(html,s.id).not.toMatch(/ip-invalid|NaN|undefined|Infinity/);if(lang==='zh-CN')expect(html).toMatch(/[\u4e00-\u9fff]/);}
 });
});

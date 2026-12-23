import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lessonLoaders} from './index';

/** Answers worked out by hand or taken from standard textbook results, in the order of the questions. */
const ANSWERS:Record<string,string[]>={
 'ch-limiting':['o','45'],'ch-balance':['80','5'],'ch-half-life':['25','longer'],'ch-arrhenius':['1.9','56'],'ch-equilibrium':['between','none'],
 'ec-cell':['same','0.46'],'ec-nernst':['1.06','0.059'],'vs-shapes':['105','square-planar'],'vs-polar':['second','second'],'sp-beer':['25','1'],'sp-mixture':['no','peaks'],
 'ge-punnett':['25','67'],'ge-linked':['25','18'],'pg-hardy':['same','50'],'pg-drift':['20','36'],'pn-enrichment':['swing','fleas'],'pn-competition':['start','more'],
 'en-michaelis':['5','9'],'en-inhibitors':['full','noncompetitive'],'ne-spike':['same','none'],'ne-rhythm':['1','faster'],
 'cr-packing':['same','shrink'],'cr-bragg':['smaller','fcc'],'ph-lever':['more','33'],'ph-eutectic':['below','27'],'df-spread':['4','10'],'df-heat':['30','12'],'me-unload':['0.83','higher'],'me-neck':['rises','2'],
 'mb-drying':['50','40'],'mb-recycle':['83','grows'],'re-tank-tube':['4','50'],'re-autocatalysis':['tank','both'],'di-stages':['71','10'],'di-reflux':['never','2'],
};
describe('chemistry, biology, materials and chemical engineering lessons',()=>{
 for(const [id,want] of Object.entries(ANSWERS))it(id,async()=>{
  const l=await lessonLoaders[id]();expect(lessonProblems(l)).toEqual([]);expect(l.steps.flatMap(s=>s.question?[s.question.answer]:[])).toEqual(want);
  expect(JSON.stringify(l)).not.toMatch(/\*\*|NaN|Infinity|undefined/);
  expect(l.steps.some(s=>s.kind==='explore'&&s.Stage)).toBe(true);
  for(const s of l.steps)if(s.Stage)for(const lang of ['en','zh-CN'] as const){const html=renderToStaticMarkup(createElement(s.Stage,{lang,frame:0,answered:false}));expect(html.length,s.id).toBeGreaterThan(100);expect(html,s.id).not.toMatch(/ip-invalid|NaN|undefined|Infinity/);if(lang==='zh-CN')expect(html).toMatch(/[\u4e00-\u9fff]/);}
 });
});

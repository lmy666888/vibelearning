import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lessonLoaders} from './index';

/** Answers worked out by hand or taken from standard textbook results, in the order of the questions. */
const ANSWERS:Record<string,string[]>={
 'la-order':['different','1'],'la-repeated':['67','1.62'],'la-svd':['64','6.7'],
 'st-averages':['skewed','4'],'st-p-values':['64','higher'],'st-intervals':['16','less'],
 'de-tipping':['gone','gone'],'de-phase-plane':['spiral','leave'],'de-predator-prey':['more','hunters'],
 'dm-bridges':['never','1'],'dm-counting':['120','20'],'dm-hats':['same','74'],'dm-colouring':['3','order'],
 'nm-rounding':['zero','6'],'nm-roots':['4','loop'],'nm-interpolation':['worse','ends'],'no-valley':['10','500'],'no-corners':['corner','same'],
 'ss-convolution':['triangle','3'],'ss-harmonics':['stays','3'],'ss-sampling':['100','4000'],'ss-filters':['0.71','0.1'],
 'ct-damping':['medium','4'],'ct-pid':['below','over'],'ct-root-locus':['grows','6'],
 'sd-diode':['10','2'],'sd-mosfet':['same','4'],'sd-inverter':['switch','4'],
 'dl-state-machines':['2','3'],'dl-datapath':['800','write'],
};
describe('mathematics and electronics lessons',()=>{
 for(const [id,want] of Object.entries(ANSWERS))it(id,async()=>{
  const l=await lessonLoaders[id]();expect(lessonProblems(l)).toEqual([]);expect(l.steps.flatMap(s=>s.question?[s.question.answer]:[])).toEqual(want);
  expect(JSON.stringify(l)).not.toMatch(/\*\*|NaN|Infinity|undefined/);
  expect(l.steps.some(s=>s.kind==='explore'&&s.Stage)).toBe(true);
  for(const s of l.steps)if(s.Stage)for(const lang of ['en','zh-CN'] as const){const html=renderToStaticMarkup(createElement(s.Stage,{lang,frame:0,answered:false}));expect(html.length,s.id).toBeGreaterThan(100);expect(html,s.id).not.toMatch(/ip-invalid|NaN|undefined|Infinity/);if(lang==='zh-CN')expect(html).toMatch(/[\u4e00-\u9fff]/);}
 });
});

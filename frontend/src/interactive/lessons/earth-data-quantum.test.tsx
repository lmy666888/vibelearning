import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {lessonProblems} from '../../contentFactory/checks';
import {lessonLoaders} from './index';

/** Answers worked out by hand or taken from standard textbook results, in the order of the questions. */
const ANSWERS:Record<string,string[]>={
 'eb-blanket':['-19','same'],'eb-ice':['frozen','1.34'],'cc-pulse':['40','25'],'cc-bathtub':['rises','falls'],'pl-stripes':['50','100'],'pl-depth':['2','higher'],'sq-locate':['85','3'],'sq-shadow':['none','liquid'],
 'hr-size':['100','0.04'],'hr-life':[String(1/300),'1.8'],'ks-weigh':['4000000','8'],'ks-halo':['50','2'],'rs-lines':['583','3000'],'rs-hubble':['every','14'],
 'rg-outlier':['end','little'],'rg-degree':['three','close'],'cv-folds':['cv','1'],'cv-leak':['95','50'],'by-coin':['near','same'],'by-rank':['B','A'],'ab-power':['4','29'],'ab-curse':['3','1.1'],
 'lp-shadow':['mixing','0'],'lp-whole':['0-5','1'],'qu-busy':['2','0.5'],'qu-pool':['half','fast'],'iv-order':['2','8'],'iv-news':['more','less'],
 'qb-bloch':['0','100'],'qb-watch':['78','98'],'qt-bell':['same','50'],'qt-game':['75','85'],'qa-deutsch':['1','56'],'qa-grover':['95','1'],
};
describe('earth, astronomy, data, operations and quantum lessons',()=>{
 for(const [id,want] of Object.entries(ANSWERS))it(id,async()=>{
  const l=await lessonLoaders[id]();expect(lessonProblems(l)).toEqual([]);expect(l.steps.flatMap(s=>s.question?[s.question.answer]:[])).toEqual(want);
  expect(JSON.stringify(l)).not.toMatch(/\*\*|NaN|Infinity|undefined/);
  expect(l.steps.some(s=>s.kind==='explore'&&s.Stage)).toBe(true);
  for(const s of l.steps)if(s.Stage)for(const lang of ['en','zh-CN'] as const){const html=renderToStaticMarkup(createElement(s.Stage,{lang,frame:0,answered:false}));expect(html.length,s.id).toBeGreaterThan(100);expect(html,s.id).not.toMatch(/ip-invalid|NaN|undefined|Infinity/);if(lang==='zh-CN')expect(html).toMatch(/[\u4e00-\u9fff]/);}
 });
});

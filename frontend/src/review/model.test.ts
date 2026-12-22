import {describe,expect,it} from 'vitest';
import contract from '../../../shared/learning-loop-v3.json';
import {DAY,HOUR,fold,initial,recall,schedule,update,type Evidence,type ReviewItem} from './model';

describe('learner model (TypeScript port)',()=>{
 it('reproduces every shared vector computed by the Python reference model',()=>{
  expect(contract.vectors.length).toBeGreaterThanOrEqual(5);
  for(const v of contract.vectors){
   const states=fold(v.evidence as Evidence[]);
   for(const [c,want] of Object.entries(v.states)){
    expect(states[c].pKnown,v.name).toBeCloseTo(want.pKnown,9);expect(states[c].halfLifeHours,v.name).toBeCloseTo(want.halfLifeHours,6);
    expect([states[c].lastAt,states[c].attempts,states[c].correct]).toEqual([want.lastAt,want.attempts,want.correct]);
   }
   for(const q of v.queries)expect(schedule(states,q.now,q.examAt),v.name).toEqual(q.queue as ReviewItem[]);
  }
 });
 it('never lowers mastery on a correct answer and halves recall per half-life',()=>{
  let s=initial('x'),t=0;for(const gap of [0,HOUR,DAY,5*DAY]){t+=gap;const n=update(s,{concept:'x',at:t,correct:true,hint:false,kind:'answer'});expect(n.pKnown).toBeGreaterThanOrEqual(s.pKnown);s=n;}
  const one=update(initial('y'),{concept:'y',at:0,correct:true,hint:false,kind:'answer'});
  expect(recall(one,24*HOUR)).toBeCloseTo(one.pKnown/2,12);
 });
});

import {it,expect} from 'vitest';
import {aliases,explanations} from './content';
import {validateContentReview} from '../intelligence/contentReview';
import {concepts} from '../intelligence/knowledge';
import {defaultFunction,valueAt} from '../math/core/functions';
import {slopes,integrate} from '../math/core/calculus';
import {calculateForce,calculateAcceleration} from '../simulations/physics/uniform-electric-field/physics';
import {listTrace} from '../cs/algorithms/list';

it('every authored bilingual explanation has scoped automated evidence and no fabricated human approval',()=>{
 expect(explanations.map(e=>e.conceptId).sort()).toEqual([...concepts].sort());
 for(const e of explanations){expect(e.en.trim()).not.toBe('');expect(e['zh-CN'].trim()).not.toBe('');
  expect(validateContentReview(e.review)).toMatchObject({status:'automated_checked',humanApprovalId:null});
  expect(aliases[e.conceptId]).toHaveLength(2);
 }
});
it('translation-example: horizontal and vertical shifts have distinct vertices',()=>{
 expect(valueAt({...defaultFunction,shift:2},2)).toBe(0);
 expect(valueAt({...defaultFunction,offset:2},0)).toBe(2);
 expect(valueAt({...defaultFunction,shift:-2},-2)).toBe(0);
});
it.each([.01,-.01,.5])('derivative-example: finite quotient differs from limit for h=%s',h=>{
 const r=slopes(defaultFunction,1,h);expect(r.analytical).toBe(2);expect(r.numerical).toBeCloseTo(2+h,10);
 expect(r.numerical).not.toBe(r.analytical);
});
it('signed-area-example: cancellation, geometric magnitude, reversed bounds and MVP domain are distinct',()=>{
 const f={...defaultFunction,family:'linear' as const};const a=integrate(f,-1,1,2,'trapezoid');
 expect(a.signed).toBe(0);expect(a.geometric).toBe(1);
 expect(integrate(f,1,0,2,'trapezoid').signed).toBe(-.5);
 expect(integrate({...f,family:'reciprocal'},-1,1,2,'trapezoid').valid).toBe(false);
 const e=explanations.find(e=>e.conceptId==='signed-area')!;
 expect(e.en).toContain('MVP');expect(e['zh-CN']).toContain('不处理反常积分');
});
it.each([-2e-9,2e-9,0])('electric-units: independent SI conversion and force direction for q=%s',q=>{
 const f=calculateForce(q,{x:0,y:200}),a=calculateAcceleration(f,1e-6);
 expect(f.y).toBe(q*200);expect(a.y).toBeCloseTo(q===0?0:q<0?-.4:.4,12);
 expect(calculateAcceleration(calculateForce(q,{x:0,y:400}),1e-6).y).toBeCloseTo(2*a.y,12);
});
it('list-prefix: before the second reversal, A is terminated and C is saved independently',()=>{
 const trace=listTrace({kind:'list',values:[1,2,3]});
 const saved=trace.steps.find(s=>s.state.kind==='linked-list'&&s.state.curr==='n1'&&s.event.operation==='variable_assign'&&s.event.target==='nextNode')!;
 expect(saved).toBeDefined();if(saved.state.kind!=='linked-list')throw Error('unexpected state');
 expect(saved.state.prev).toBe('n0');expect(saved.state.nextNode).toBe('n2');
 expect(saved.state.nodes.find(n=>n.id==='n0')!.next).toBeNull();
 expect(saved.state.nodes.find(n=>n.id==='n1')!.next).toBe('n2');
 expect(trace.result).toEqual([3,2,1]);
 expect(explanations.find(e=>e.conceptId==='saved-successor')!.en).toContain('A→null and B→C');
});
it.each(['unreviewed','automated_checked','human_review_required'])('nonhuman review state %s cannot carry an approval ID',status=>{
 expect(()=>validateContentReview({...explanations[0].review,status,humanApprovalId:'invented-reviewer'})).toThrow();
});
it('human approval and extra authority cannot be self-issued',()=>{
 expect(()=>validateContentReview({...explanations[0].review,status:'human_approved',humanApprovalId:'fake'})).toThrow();
 expect(()=>validateContentReview({...explanations[0].review,masteryAuthority:true})).toThrow();
});

import {it,expect} from 'vitest';
import {educationalReviewPackage} from './reviewPackage';
import {defaultFunction,validateFunction} from '../math/core/functions';
import {slopes} from '../math/core/calculus';
import {classify} from '../assistant/core';
import en from '../i18n/locales/en/math.json';
import zh from '../i18n/locales/zh-CN/math.json';
it('exports the actual five concepts, five bilingual explanations, ten items and six resources without human approval',()=>{
 const pack=educationalReviewPackage();expect(pack.concepts).toHaveLength(5);expect(pack.concepts.reduce((n,c)=>n+c.reassessment.length,0)).toBe(10);expect(pack.concepts.reduce((n,c)=>n+c.resources.length,0)).toBe(6);
 expect(pack.concepts.every(c=>c.explanation.review.status==='automated_checked'&&c.reviewer===null&&c.decision==='pending')).toBe(true);
});
it.each([-2,-1,0,1,2].flatMap(a=>[-1,-.1,.01,.5,1].map(h=>({a,h}))))('finite difference at a=$a h=$h matches independent quadratic algebra',({a,h})=>{
 const result=slopes(defaultFunction,a,h);expect(result.numerical).toBeCloseTo(2*a+h,10);expect(result.analytical).toBe(2*a);
});
it.each(['log','reciprocal','removable'] as const)('does not claim a derivative at an undefined %s point',family=>{
 const p=validateFunction({...defaultFunction,family}),a=family==='removable'?1:0;expect(slopes(p,a,.1).analytical).toBeNull();expect(slopes(p,a,.1).numerical).toBeNull();
});
it('preserves zero/tiny-h guards, cusp distinction and finite output',()=>{
 for(const h of [0,1e-10,-1e-10]){const r=slopes(defaultFunction,1,h);expect(r.numerical).toBeNull();expect(r.analytical).toBe(2);}
 const cusp=slopes({...defaultFunction,family:'absolute'},0,.1);expect(cusp.analytical).toBeNull();expect(cusp.left).toBe(-1);expect(cusp.right).toBe(1);
});
it('aligns both language explanations and original practice without claiming mastery',()=>{
 expect(classify('secant derivative','math-derivatives')).toEqual(classify('割线与导数','math-derivatives'));
 expect(en.mathDerivatives_check_correct).toContain('2.01');expect(zh.mathDerivatives_check_correct).toContain('2.01');expect(en.derivative_help).toContain('floating');expect(zh.derivative_help).toContain('浮点');
 expect(en.mathDerivatives_completion).not.toMatch(/mastered|certified/i);expect(zh.mathDerivatives_completion).not.toContain('已掌握');
});

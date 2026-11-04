import {it,expect} from 'vitest';
import {parseNumeric,exerciseFor,evaluateNumeric} from './practice';
it.each(['','1/0','NaN','Infinity','2+0.01','<script>','1e999','1'.repeat(81),'1000001'])('rejects unsafe or unsupported numeric input %s',s=>expect(parseNumeric(s)).toBeNull());
it.each([['2.01',2.01],['201/100',2.01],['-2',-2],['1/3',1/3],['2e0',2]])('parses bounded numerical forms %s',(s,v)=>expect(parseNumeric(s as string)).toBe(v));
it('uses deterministic formula results, distinguishes finite secant from tangent and supports retry',()=>{const e=exerciseFor('math-derivatives');expect(e.expected).toBeCloseTo(2.01,10);expect(e.humanReview).toBe('pending');expect(evaluateNumeric(e,'2').kind).toBe('incorrect');expect(evaluateNumeric(e,'201/100').kind).toBe('correct');expect(evaluateNumeric(e,'eval(2)').kind).toBe('invalid');expect(exerciseFor('math-integrals').expected).toBeCloseTo(1/3,12);expect(exerciseFor('math-functions').expected).toBe(-2);});

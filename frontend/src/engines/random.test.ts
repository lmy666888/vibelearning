import {describe,expect,it} from 'vitest';
import {createRng,integer,nextUint32,uniform} from './random';
describe('seeded generator',()=>{
 it('matches a separate C implementation of xoshiro128** for state (1, 2, 3, 4)',()=>{
  const g={s:[1,2,3,4] as [number,number,number,number]};
  expect(Array.from({length:10},()=>nextUint32(g))).toEqual([11520,0,5927040,70819200,2031721883,1637235492,1287239034,3734860849,3729100597,4258142804]);
 });
 it('same seed, same sequence; a saved state resumes exactly; other seeds differ',()=>{
  const a=createRng(42),b=createRng(42);for(let i=0;i<100;i++)expect(uniform(a)).toBe(uniform(b));
  const saved=JSON.parse(JSON.stringify(a)) as typeof a;expect(Array.from({length:20},()=>uniform(saved))).toEqual(Array.from({length:20},()=>uniform(a)));
  expect(uniform(createRng(1))).not.toBe(uniform(createRng(2)));expect(()=>createRng(-1)).toThrow();expect(()=>createRng(.5)).toThrow();
 });
 it('integers are uniform (χ², 9 degrees of freedom, below the 99.9% point 27.88)',()=>{
  const g=createRng(7),n=100_000,c=Array(10).fill(0) as number[];for(let i=0;i<n;i++)c[integer(g,10)]++;
  expect(c.reduce((s,x)=>s+(x-n/10)**2/(n/10),0)).toBeLessThan(27.88);expect(()=>integer(g,0)).toThrow();
 });
 it('consecutive uniforms are uncorrelated and have mean 1/2, variance 1/12',()=>{
  const g=createRng(11),n=200_000,x=Array.from({length:n},()=>uniform(g)),m=x.reduce((a,b)=>a+b)/n,v=x.reduce((a,b)=>a+(b-m)**2,0)/n;
  expect(Math.abs(m-.5)).toBeLessThan(4*Math.sqrt(1/12/n));expect(Math.abs(v-1/12)).toBeLessThan(.001);
  let r=0;for(let i=1;i<n;i++)r+=(x[i]-m)*(x[i-1]-m);expect(Math.abs(r/n/v)).toBeLessThan(4/Math.sqrt(n));
 });
});

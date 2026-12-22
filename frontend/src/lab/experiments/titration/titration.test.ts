import {describe,expect,it} from 'vitest';
import {ACIDS,INDICATORS,KW,baseFraction,equivalenceVolumes,jumpAt,pH,residual,suitable} from './chemistry';
import {analysis,indicatorError,titration,type TitrationAction} from './definition';
import {act,evaluateChecks,redo,startRun,undo} from '../../engine/core';

const mix=(acid:keyof typeof ACIDS,vb:number,ca=0.1,va=25,cb=0.1)=>pH({acid:ACIDS[acid],ca,va,cb,vb});

describe('charge-balance solver vs analytic values (25 °C)',()=>{
 it('strong acid: exact quadratic including water',()=>{
  const C=0.1,h=(C+Math.sqrt(C*C+4*KW))/2;expect(mix('hcl',0)).toBeCloseTo(-Math.log10(h),6);
  const dilute=1e-8,hd=(dilute+Math.sqrt(dilute*dilute+4*KW))/2; // the textbook trap: not pH 8
  expect(pH({acid:ACIDS.hcl,ca:dilute,va:25,cb:0.1,vb:0})).toBeCloseTo(-Math.log10(hd),6);
 });
 it('strong acid – strong base: before, at and after equivalence',()=>{
  expect(mix('hcl',10)).toBeCloseTo(-Math.log10(1.5/35),4);
  expect(mix('hcl',25)).toBeCloseTo(7,6);
  expect(mix('hcl',30)).toBeCloseTo(14+Math.log10(0.5/55),4);
 });
 it('weak acid: initial pH from the exact quadratic',()=>{
  const Ka=10**-4.76,C=0.1,h=(-Ka+Math.sqrt(Ka*Ka+4*Ka*C))/2;
  expect(mix('acetic',0)).toBeCloseTo(-Math.log10(h),3);
 });
 it('weak acid: half-equivalence matches Henderson–Hasselbalch (pH = pKa) within 0.01',()=>{
  expect(Math.abs(mix('acetic',12.5)-4.76)).toBeLessThan(0.01);
 });
 it('weak acid: equivalence pH from acetate hydrolysis',()=>{
  const Kb=KW/10**-4.76,C=0.1*25/50,oh=Math.sqrt(Kb*C);
  expect(mix('acetic',25)).toBeCloseTo(14+Math.log10(oh),2);
  expect(mix('acetic',25)).toBeGreaterThan(8.5);
 });
 it('phosphoric acid: two equivalence points in range; second half-equivalence ≈ pKa2',()=>{
  expect(equivalenceVolumes(ACIDS.phosphoric,0.1,25,0.1)).toEqual([25,50,75]);
  expect(Math.abs(mix('phosphoric',37.5)-7.2)).toBeLessThan(0.05);
 });
 it('pH rises monotonically with titrant and the residual is monotonic in [H+]',()=>{
  for(const id of ['hcl','acetic','phosphoric'] as const){let last=-Infinity;for(let v=0;v<=50;v+=0.25){const p=mix(id,v);expect(p).toBeGreaterThan(last);last=p;}}
  const m={acid:ACIDS.phosphoric,ca:0.1,va:25,cb:0.1,vb:30};let prev=-Infinity;
  for(let e=-14;e<=0;e+=0.5){const r=residual(m,10**e);expect(r).toBeGreaterThan(prev);prev=r;}
 });
});

describe('indicators',()=>{
 it('colour fraction follows the indicator equilibrium',()=>{expect(baseFraction(INDICATORS.phenolphthalein,9.3)).toBeCloseTo(0.5,9);});
 it('phenolphthalein suits acetic acid; methyl orange does not and changes far too early',()=>{
  const j=jumpAt(ACIDS.acetic,0.1,25,0.1,25);
  expect(suitable(INDICATORS.phenolphthalein,j)).toBe(true);expect(suitable(INDICATORS['methyl-orange'],j)).toBe(false);
  const e=indicatorError({acid:'acetic',ca:0.1,va:25,cb:0.1,indicator:'methyl-orange'})!;expect(e).toBeLessThan(-20);
  expect(Math.abs(indicatorError({acid:'acetic',ca:0.1,va:25,cb:0.1,indicator:'phenolphthalein'})!)).toBeLessThan(0.05);
 });
 it('strong acid – strong base has a jump wide enough for all three',()=>{
  const j=jumpAt(ACIDS.hcl,0.1,25,0.1,25);for(const i of Object.values(INDICATORS))expect(suitable(i,j)).toBe(true);
 });
});

describe('experiment definition',()=>{
 const play=(actions:TitrationAction[])=>actions.reduce((r,a)=>{const n=act(titration,r,a);if(n.error)throw Error(n.error.code);return n.run;},startRun(titration,1));
 it('a careful run passes every check',()=>{
  const r=play([{type:'predict',volume:25},{type:'indicator',id:'phenolphthalein'},{type:'add',volume:24},{type:'drop',count:20},{type:'swirl'},{type:'endpoint'}]);
  expect(evaluateChecks(titration,r.state).every(c=>c.passed)).toBe(true);
  expect(titration.observe(r.state)).toMatchObject({reading:25,equivalence:25,halfEquivalence:12.5,overshoot:null});
 });
 it('overshoot, parallax and late prediction fail with explanations; undo recovers',()=>{
  let r=play([{type:'indicator',id:'phenolphthalein'},{type:'add',volume:27},{type:'predict',volume:25},{type:'eye',eye:'above'},{type:'endpoint'}]);
  const c=Object.fromEntries(evaluateChecks(titration,r.state).map(x=>[x.id,x]));
  expect(c.hypothesis.passed).toBe(false);expect(c.endpoint.passed).toBe(false);expect(c.endpoint.detail.en).toMatch(/parallax/);
  expect(titration.observe(r.state).overshoot).toBe(2);
  r=undo(titration,undo(titration,undo(titration,r)));expect(r.state.vb).toBe(27);r=undo(titration,r);expect(r.state.vb).toBe(0);
  r=redo(titration,r);expect(r.state.vb).toBe(27);
 });
 it('illegal actions are refused with what / why / fix',()=>{
  const r=play([{type:'add',volume:1}]);
  const late=act(titration,r,{type:'indicator',id:'phenolphthalein'});expect(late.error?.code).toBe('indicator_late');expect(late.error?.fix.en).toBeTruthy();
  expect(act(titration,r,{type:'add',volume:60}).error?.code).toBe('burette_empty');
  expect(act(titration,r,{type:'add',volume:-1}).error?.code).toBe('bad_volume');
  expect(()=>titration.init(1,{acid:'hcl',ca:5})).toThrow();
 });
 it('unknown samples are deterministic per seed and the state round-trips through JSON',()=>{
  const a=titration.init(42,{unknown:true}),b=titration.init(42,{unknown:true}),c=titration.init(43,{unknown:true});
  expect(a.ca).toBe(b.ca);expect(a.ca).not.toBe(c.ca);expect(a.ca).toBeGreaterThanOrEqual(0.08);expect(a.ca).toBeLessThanOrEqual(0.12);
  expect(JSON.parse(JSON.stringify(a))).toEqual(a);
  expect(analysis(a).ve[0]).toBeCloseTo(a.ca*25/0.1,9);
 });
});

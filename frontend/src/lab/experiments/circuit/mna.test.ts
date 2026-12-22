import {describe,expect,it} from 'vitest';
import {solveDC,solveNow,transient,type Netlist} from './mna';

const R=(id:string,a:number,b:number,r:number)=>({id,type:'resistor' as const,a,b,r}),V=(id:string,a:number,b:number,v:number)=>({id,type:'source' as const,a,b,v}),C=(id:string,a:number,b:number,c:number)=>({id,type:'capacitor' as const,a,b,c});
const net=(nodes:number,...elements:Netlist['elements']):Netlist=>({nodes,ground:0,elements});

describe('DC solutions vs analytic values',()=>{
 it('Ohm: 9 V across 1 kΩ drives 9 mA; the source current is the opposite sign',()=>{
  const s=solveDC(net(2,V('E',1,0,9),R('R',1,0,1000)))!;expect(s.i.R).toBeCloseTo(9e-3,9);expect(s.i.E).toBeCloseTo(-9e-3,9);
 });
 it('voltage divider, unloaded and loaded',()=>{
  expect(solveDC(net(3,V('E',1,0,9),R('R1',1,2,1000),R('R2',2,0,2000)))!.v[2]).toBeCloseTo(6,6);
  const rl=2000*2000/4000;expect(solveDC(net(3,V('E',1,0,9),R('R1',1,2,1000),R('R2',2,0,2000),R('RL',2,0,2000)))!.v[2]).toBeCloseTo(9*rl/(1000+rl),6);
 });
 it('two-source mesh matches Kirchhoff by hand (12 V–2 Ω and 6 V–3 Ω feeding 6 Ω → 8 V)',()=>{
  const v=(12/2+6/3)/(1/2+1/3+1/6);const s=solveDC(net(4,V('E1',1,0,12),V('E2',2,0,6),R('R1',1,3,2),R('R2',2,3,3),R('R3',3,0,6)))!;
  expect(s.v[3]).toBeCloseTo(v,8);expect(s.i.R1+s.i.R2-s.i.R3).toBeCloseTo(0,8);
 });
 it('balanced Wheatstone bridge: no current through the detector',()=>{
  const s=solveDC(net(4,V('E',1,0,10),R('a',1,2,100),R('b',2,0,200),R('c',1,3,300),R('d',3,0,600),R('g',2,3,50)))!;expect(Math.abs(s.i.g)).toBeLessThan(1e-9);
 });
 it('power balances: source power equals resistor dissipation (Tellegen)',()=>{
  const n=net(4,V('E',1,0,10),R('a',1,2,120),R('b',2,0,220),R('c',1,3,330),R('d',3,0,470),R('g',2,3,56)),s=solveDC(n)!;
  expect(Math.abs(n.elements.reduce((p,e)=>p+(s.v[e.a]-s.v[e.b])*s.i[e.id],0))).toBeLessThan(1e-9);
 });
 it('contradicting ideal sources have no solution; a floating node does not break the solve',()=>{
  expect(solveDC(net(2,V('a',1,0,9),V('b',1,0,5)))).toBeNull();
  expect(solveDC(net(4,V('E',1,0,9),R('R',1,0,1000),R('island',2,3,100)))!.i.R).toBeCloseTo(9e-3,9);
 });
});
describe('RC transient vs the exact exponential',()=>{
 const rc=net(3,V('E',1,0,9),R('R',1,2,10_000),C('C',2,0,100e-6)); // τ = 1 s
 it('charging follows E(1−e^(−t/τ)) within 0.01 % of E at every sample',()=>{
  const r=transient(rc,{},5)!;for(const s of r.samples){expect(Math.abs(s.v[2]-9*(1-Math.exp(-s.t)))/9).toBeLessThan(1e-4);expect(s.i.C).toBeCloseTo(s.i.R,9);}
  expect(r.samples.at(-1)!.t).toBeCloseTo(5,9);
 });
 it('is second order: halving the step cuts the error about four times',()=>{
  const e=(p:number)=>Math.abs(transient(rc,{},2,10,p)!.samples.at(-1)!.v[2]-9*(1-Math.exp(-2)));expect(e(10)/e(20)).toBeGreaterThan(2.5);
 });
 it('discharge, and splitting a run in two gives the same answer',()=>{
  const d=net(2,R('R',1,0,10_000),C('C',1,0,100e-6));expect(transient(d,{C:9},1)!.vc.C).toBeCloseTo(9/Math.E,3);
  const a=transient(rc,{},1)!;expect(transient(rc,a.vc,1)!.vc.C).toBeCloseTo(transient(rc,{},2)!.vc.C,3);
 });
 it('at the instant of switching the capacitor holds its voltage, later it is an open circuit',()=>{
  expect(solveNow(rc,{})!.i.R).toBeCloseTo(0.9e-3,7);expect(solveNow(rc,{C:9})!.i.R).toBeCloseTo(0,7);expect(solveDC(rc)!.v[2]).toBeCloseTo(9,6);
 });
 it('a very stiff circuit (τ ≪ step) settles without ringing',()=>{
  const r=transient(net(3,V('E',1,0,9),R('R',1,2,100),C('C',2,0,1e-6)),{},5)!;for(const s of r.samples)expect(Math.abs(s.v[2]-9)).toBeLessThan(0.01);
 });
});

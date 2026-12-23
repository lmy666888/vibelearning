import {describe,expect,it} from 'vitest';
import {atoms,balance,isBalanced,molarMass,react} from './stoichiometry';
import {approach,catalyst,concentration,equilibrium,halfLife,no2K,quotient,speedUp} from './kinetics';
import {METALS,cell,deposited,discharge,electrode,exhausted} from './electrochemistry';
import {MOLECULES,angle,arrange,build} from './molecules';
import {absorbance,epsilon,mixture,shown,transmitted,unmix} from './absorption';
import {GENOTYPES,carrierIfHealthy,carriers,drift,fixation,gametes,haldane,hardyWeinberg,nextGeneration,punnett,selfed,share,varietyLeft} from './genetics';
import {WEB,balance as webBalance,compete,outcome,swingsAbove,together,web} from './ecology';
import {massAction,rate,substrateFor,type Inhibition} from './enzymes';
import {axon,peak,spikes,steadyGates,threshold} from './neuron';

describe('stoichiometry',()=>{
 it('reads formulas and molar masses',()=>{expect(atoms('Ca(OH)2')).toEqual({Ca:1,O:2,H:2});expect(atoms('Al2(SO4)3')).toEqual({Al:2,S:3,O:12});expect(molarMass('H2O')).toBeCloseTo(18.015,3);expect(molarMass('CO2')).toBeCloseTo(44.009,3);expect(molarMass('C6H12O6')).toBeCloseTo(180.156,3);for(const bad of ['','h2','Xx','(H2','H)2'])expect(()=>atoms(bad)).toThrow();});
 it('balances textbook equations',()=>{expect(balance(['H2','O2'],['H2O'])).toEqual([2,1,2]);expect(balance(['C3H8','O2'],['CO2','H2O'])).toEqual([1,5,3,4]);expect(balance(['Al','O2'],['Al2O3'])).toEqual([4,3,2]);expect(balance(['Fe2O3','C'],['Fe','CO2'])).toEqual([2,3,4,3]);expect(balance(['N2','H2'],['NH3'])).toEqual([1,3,2]);expect(isBalanced(['H2','O2'],['H2O'],[1,1,1])).toBe(false);expect(()=>balance(['H2'],['O2'])).toThrow();});
 it('conserves mass and finds what runs out',()=>{const water={left:['H2','O2'],right:['H2O'],k:[2,1,2]},r=react(water,[10/molarMass('H2'),40/molarMass('O2')]);expect(r.limiting).toEqual([1]);expect(r.made[0]*molarMass('H2O')+r.left[0]*molarMass('H2')).toBeCloseTo(50,9);expect(r.made[0]*molarMass('H2O')).toBeCloseTo(45.04,1);expect(react(water,[2,1]).limiting).toEqual([0,1]);expect(()=>react({...water,k:[1,1,1]},[1,1])).toThrow('unbalanced');});
});
describe('kinetics',()=>{
 it('half-lives follow from the integrated rate laws',()=>{for(const n of [0,1,2] as const)for(const [k,c] of [[.1,1],[.03,4]])expect(concentration(n,k,c,halfLife(n,k,c))).toBeCloseTo(c/2,12);expect(halfLife(1,.1,1)).toBe(halfLife(1,.1,9));expect(halfLife(2,.1,.5)).toBeCloseTo(2*halfLife(2,.1,1),12);});
 it('temperature and catalyst',()=>{expect(speedUp(50000,298.15,308.15)).toBeCloseTo(1.924,3);expect(catalyst(50000,40000,298.15)).toBeCloseTo(56.5,1);expect(speedUp(0,300,400)).toBe(1);});
 it('equilibrium does not depend on the start, and the rate equations run into it',()=>{const K=no2K(298.15);expect(K).toBeCloseTo(.00597,5);for(const [a,b] of [[.04,0],[0,.08],[.02,.04]]){const e=equilibrium(K,a,b);expect(quotient(e.a,e.b)).toBeCloseTo(K,12);expect(e.a+e.b/2).toBeCloseTo(.04,12);const end=approach(K,10,a,b,60).at(-1)!;expect(end.b).toBeCloseTo(e.b,6);}
  const e=equilibrium(K,.04,0),squeezed=equilibrium(K,2*e.a,2*e.b);expect(squeezed.b).toBeGreaterThan(e.b);expect(squeezed.b).toBeLessThan(2*e.b);expect(no2K(320)).toBeGreaterThan(K);});
});
describe('galvanic cells',()=>{
 it('standard voltages and the balanced electrons',()=>{expect(cell('Cu','Zn')).toMatchObject({minus:'Zn',plus:'Cu',n:2,k:[1,1]});expect(cell('Zn','Cu').voltage).toBeCloseTo(1.10,10);const ag=cell('Cu','Ag');expect(ag.voltage).toBeCloseTo(.46,10);expect(ag.k).toEqual([1,2]);});
 it('Nernst: 59.16 mV per decade and electron, zero at equilibrium',()=>{expect(electrode('Ag',10)-electrode('Ag')).toBeCloseTo(.05916,5);expect(cell('Cu','Cu',.01,1)).toMatchObject({minus:'Cu'});expect(cell('Cu','Cu',.01,1).voltage).toBeCloseTo(.05916,5);const left=exhausted();expect(electrode('Cu',left)-electrode('Zn',2-left)).toBeCloseTo(0,9);expect(discharge(.9)).toBeCloseTo(1.0622,4);});
 it('Faraday: 96485 C deposit half a mole of copper',()=>expect(deposited(63.546,METALS.Cu.n,96485.33212)).toBeCloseTo(31.773,6));
});
describe('molecules',()=>{
 it('equal charges reach the known minima of the Thomson problem',()=>{const plain={single:1,double:1,power:1};for(const [n,e] of [[2,.5],[3,1.732050808],[4,3.674234614],[5,6.474691495],[6,9.985281374]])expect(arrange(n,0,plain).energy).toBeCloseTo(e,8);});
 it('shapes agree with the observed ones',()=>{const shape=Object.fromEntries(Object.entries(MOLECULES).map(([k,m])=>[k,build(m).shape]));expect(shape).toEqual({CO2:'linear',BF3:'trigonal-planar',CH4:'tetrahedral',CCl4:'tetrahedral',CHCl3:'tetrahedral',NH3:'pyramidal',H2O:'bent',PCl5:'bipyramidal',SF4:'seesaw',ClF3:'t-shaped',SF6:'octahedral',XeF4:'square-planar'});});
 it('angles: fitted for ammonia, predicted within 1.5° for water and ClF₃',()=>{expect(build(MOLECULES.CH4).angles[0]).toBeCloseTo(109.4712,3);expect(Math.abs(build(MOLECULES.NH3).angles[0]-107)).toBeLessThan(.5);expect(Math.abs(build(MOLECULES.H2O).angles[0]-104.5)).toBeLessThan(1.5);expect(Math.abs(build(MOLECULES.ClF3).angles[0]-87.5)).toBeLessThan(1.5);expect(angle([1,0,0],[0,2,0])).toBeCloseTo(90,12);});
 it('dipoles cancel exactly when the shape is symmetric',()=>{for(const k of ['CO2','BF3','CH4','CCl4','PCl5','SF6','XeF4'] as const)expect(build(MOLECULES[k]).moment,k).toBeLessThan(1e-6);for(const [k,d] of [['H2O',1.85],['NH3',1.47],['CHCl3',1.04]] as const)expect(build(MOLECULES[k]).moment,k).toBeCloseTo(d,2);});
});
describe('absorption',()=>{
 it('filters multiply, absorbances add',()=>{const A=absorbance(20000,15);expect(A).toBeCloseTo(.3,12);expect(transmitted(2*A)).toBeCloseTo(transmitted(A)**2,12);expect(transmitted(2)).toBeCloseTo(.01,12);});
 it('two wavelengths separate two dyes, two equal ones do not',()=>{const A=(w:number)=>mixture(12,7,w),x=unmix([505,625],[A(505),A(625)])!;expect(x[0]).toBeCloseTo(12,9);expect(x[1]).toBeCloseTo(7,9);expect(unmix([505,505],[A(505),A(505)])).toBeNull();expect(epsilon('blue',625)).toBeGreaterThan(39000);});
 it('stray light sets a ceiling',()=>{expect(shown(.5,.001)).toBeCloseTo(.5,2);expect(shown(10,.001)).toBeCloseTo(3,2);});
});
describe('genetics',()=>{
 it('Punnett squares',()=>{expect(punnett('Aa','Aa').sort()).toEqual(['AA','Aa','Aa','aa']);expect(share('Aa','aa','aa')).toBe(.5);expect(carrierIfHealthy()).toBeCloseTo(2/3,12);});
 it('linkage: 9:3:3:1 without, 3:1 with complete linkage',()=>{const f=selfed(.5);expect([f.both,f.A,f.B,f.neither].map(x=>16*x)).toEqual([9,3,3,1]);expect(selfed(0)).toEqual({both:.75,A:0,B:0,neither:.25});expect(gametes(.18).Ab+gametes(.18).aB).toBeCloseTo(.18,12);expect(haldane(1)).toBeCloseTo(.0099,4);expect(haldane(500)).toBeCloseTo(.5,4);expect(()=>gametes(.6)).toThrow();});
 it('Hardy–Weinberg is reached in one generation and then stays',()=>{const one=nextGeneration({AA:.3,Aa:0,aa:.7}),hw=hardyWeinberg(.3),two=nextGeneration(one);for(const g of GENOTYPES){expect(one[g]).toBeCloseTo(hw[g],12);expect(two[g]).toBeCloseTo(hw[g],12);}expect(carriers(1e-4)).toBeCloseTo(.0198,10);});
 it('drift: a neutral allele is fixed with a chance equal to its share',()=>{for(const [N,k] of [[5,1],[10,4],[20,13]])expect(fixation(N,k)).toBeCloseTo(k/(2*N),6);const runs=Array.from({length:400},(_,s)=>drift(10,.5,20,s+1).at(-1)!),H=runs.reduce((a,p)=>a+2*p*(1-p),0)/400;expect(H/.5).toBeCloseTo(varietyLeft(10,20),1);expect(drift(10,.5,20,7)).toEqual(drift(10,.5,20,7));});
});
describe('ecology',()=>{
 it('the balance point stands still and turns unstable where theory says',()=>{const b=webBalance(WEB),still=web(WEB,b.x,b.y,50).at(-1)!;expect(still.x).toBeCloseTo(b.x,6);const Kc=swingsAbove(WEB);expect(Kc).toBeCloseTo(14/3,9);const swing=(K:number)=>{const r=web({...WEB,K},1.4,1,600,3000).slice(2000).map(p=>p.x);return Math.max(...r)-Math.min(...r);};expect(swing(Kc*.9)).toBeLessThan(.01);expect(swing(Kc*1.1)).toBeGreaterThan(.5);expect(webBalance({...WEB,K:4}).x).toBe(webBalance(WEB).x);});
 it('competition ends as the inequalities predict',()=>{for(const [a,b] of [[.5,.5],[.5,1.5],[1.5,.5]]){const e=compete(a,b,.1,.2,400).at(-1)!,o=outcome(a,b),w=o==='coexist'?together(a,b):{x:+(o==='x'),y:+(o==='y')};expect(e.x).toBeCloseTo(w.x,4);expect(e.y).toBeCloseTo(w.y,4);}expect(outcome(1.5,1.5)).toBe('depends');expect(compete(1.5,1.5,.2,.1,200).at(-1)!.x).toBeCloseTo(1,4);expect(compete(1.5,1.5,.1,.2,200).at(-1)!.x).toBeCloseTo(0,4);});
});
describe('enzymes',()=>{
 const e={vmax:10,km:2};
 it('half speed at Km, 90 % at 9 Km',()=>{expect(rate(e,2)).toBe(5);expect(substrateFor(e,.9)).toBeCloseTo(18,10);expect(rate(e,substrateFor(e,.9))).toBeCloseTo(9,10);});
 it('limits of the three inhibitions',()=>{const r=(k:Inhibition,s:number)=>rate(e,s,k,1)/rate(e,s);expect(r('competitive',1e6)).toBeCloseTo(1,4);expect(r('competitive',1e-6)).toBeCloseTo(.5,4);expect(r('noncompetitive',1e6)).toBeCloseTo(.5,4);expect(r('noncompetitive',1e-6)).toBeCloseTo(.5,4);expect(r('uncompetitive',1e-6)).toBeCloseTo(1,4);expect(r('uncompetitive',1e6)).toBeCloseTo(.5,4);});
 it('the full mass-action model gives the same rate when enzyme is scarce',()=>{for(const S of [5,20,100]){const m=massAction(1,10,10,.01,S);expect(m.rate/(m.vmax*m.substrate/(m.km+m.substrate))).toBeCloseTo(1,3);}});
});
describe('neuron',()=>{
 it('rests at −65 mV with the published gate values',()=>{const g=steadyGates(-65);expect(g.m).toBeCloseTo(.0529,3);expect(g.h).toBeCloseTo(.5961,3);expect(g.n).toBeCloseTo(.3177,3);const r=axon([],50);expect(Math.max(...r.V.map(v=>Math.abs(v+65)))).toBeLessThan(.05);});
 it('all or nothing',()=>{const I=threshold(1),p=(x:number)=>peak(axon([{from:1,to:2,I:x}],20));expect(I).toBeCloseTo(6.92,1);expect(p(.9*I)).toBeLessThan(-40);expect(p(1.5*I)).toBeGreaterThan(35);expect(Math.abs(p(4*I)-p(2*I))).toBeLessThan(2);});
 it('refractory period and firing rate',()=>{const two=(gap:number)=>spikes(axon([{from:1,to:2,I:15},{from:1+gap,to:2+gap,I:15}],50)).length;expect(two(6)).toBe(1);expect(two(20)).toBe(2);const f=(I:number)=>spikes(axon([{from:0,to:200,I}],200)).length;expect(f(10)).toBe(14);expect(f(20)).toBeGreaterThan(f(10));});
 it('halving the step hardly changes the result',()=>{const a=axon([{from:1,to:2,I:15}],20,.02,5),b=axon([{from:1,to:2,I:15}],20,.01,10);expect(Math.max(...a.V.map((v,i)=>Math.abs(v-b.V[i])))).toBeLessThan(.01);});
});

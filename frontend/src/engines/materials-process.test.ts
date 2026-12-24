import {describe,expect,it} from 'vitest';
import {density,identify,lines,packing,volumeChange} from './crystals';
import {PURE,SOLDER,freezing,lastMelt,lever,liquidus,solder,solderLiquidus,solidus,tieLine} from './alloys';
import {coefficient,depthFor,erfc,erfcInverse,expectedDistance,profile,timeFor,typicalDistance,walk} from './diffusion';
import {METALS,engineering,neckingStrain,newYield,peakLoad,permanent,proof,stretch,tensileStrength,trueStress} from './strength';
import {dry,loop,mix,passes} from './flowsheets';
import {autocatalytic,chain,firstOrder,secondOrder,startUp,tankTime,tanksConversion,tanksTime,tubeConversion,tubeTime} from './reactors';
import {boiling,fewestStages,leastReflux,perform,repeated,split,stages,vapour} from './distillation';

describe('crystals',()=>{
 it('packing counted from the positions equals the closed forms',()=>{expect(packing('sc')).toMatchObject({atoms:1,neighbours:6});expect(packing('bcc')).toMatchObject({atoms:2,neighbours:8});expect(packing('fcc')).toMatchObject({atoms:4,neighbours:12});expect(packing('hcp')).toMatchObject({atoms:2,neighbours:12});const p=Math.PI;for(const [s,f] of [['sc',p/6],['bcc',p*Math.sqrt(3)/8],['fcc',p/Math.sqrt(18)],['hcp',p/Math.sqrt(18)]] as const)expect(packing(s).filled).toBeCloseTo(f,12);expect(volumeChange('bcc','fcc')).toBeCloseTo(-.0814,4);});
 it('densities of copper and iron',()=>{expect(density('fcc','Cu',.3615)).toBeCloseTo(8.93,1);expect(density('bcc','Fe',.28665)).toBeCloseTo(7.87,2);});
 it('X-ray lines of copper with Cu Kα, and the missing ones',()=>{const l=lines('fcc',.3615,.15406);expect(l.slice(0,4).map(x=>x.hkl)).toEqual(['111','200','220','311']);[43.3,50.4,74.1,89.9].forEach((a,i)=>expect(l[i].angle).toBeCloseTo(a,0));expect(lines('bcc',.3,.1).map(x=>x.sum).slice(0,5)).toEqual([2,4,6,8,10]);expect(lines('sc',.3,.1).map(x=>x.sum).slice(0,7)).toEqual([1,2,3,4,5,6,8]);for(const s of ['sc','bcc','fcc'] as const)expect(identify(lines(s,.4,.15406).slice(0,s==='fcc'?4:7).map(x=>x.angle))).toBe(s);});
});
describe('alloys',()=>{
 it('ideal lens: ends at the melting points and conserves matter',()=>{expect(liquidus(0)).toBeCloseTo(PURE.Cu.T,6);expect(solidus(1)).toBeCloseTo(PURE.Ni.T,6);for(const T of [1400,1550,1700]){const t=tieLine(T);expect(t.solid).toBeGreaterThan(t.liquid);expect(liquidus(t.liquid)).toBeCloseTo(T,6);const x=(t.solid+t.liquid)/2,f=freezing(x,T);expect(f.solidShare).toBeCloseTo(.5,9);}expect(lever(40,35,50)).toBeCloseTo(1/3,12);expect(()=>lever(20,35,50)).toThrow();});
 it('chemical potentials of both metals agree across the lens',()=>{const T=1550,t=tieLine(T),g=(m:'Cu'|'Ni')=>PURE[m].H*(1/T-1/PURE[m].T)/8.314462618;expect(Math.log(t.solid/t.liquid)).toBeCloseTo(g('Ni'),12);expect(Math.log((1-t.solid)/(1-t.liquid))).toBeCloseTo(g('Cu'),12);});
 it('lead–tin: published points, and tin is conserved everywhere',()=>{expect(solderLiquidus(61.9)).toBe(183);expect(solderLiquidus(0)).toBe(327.5);expect(lastMelt(30)).toBeCloseTo((30-18.3)/(61.9-18.3),12);expect(lastMelt(10)).toBe(0);
  for(let w=0;w<=100;w+=2.5)for(let T=20;T<=340;T+=7){const p=solder(w,T);expect(p.reduce((s,x)=>s+x.share,0)).toBeCloseTo(1,9);expect(p.reduce((s,x)=>s+x.share*x.w,0)).toBeCloseTo(w,9);for(const x of p){expect(x.share).toBeGreaterThanOrEqual(0);expect(x.w).toBeGreaterThanOrEqual(0);expect(x.w).toBeLessThanOrEqual(100);}if(T<SOLDER.eutectic.T)expect(p.some(x=>x.phase==='liquid')).toBe(false);}});
});
describe('diffusion',()=>{
 it('error function against tabulated values',()=>{for(const [x,y] of [[0,1],[.5,.4795001],[1,.1572992],[2,.0046777]])expect(erfc(x)).toBeCloseTo(y,6);expect(erfc(erfcInverse(.3))).toBeCloseTo(.3,9);expect(erfc(-1)).toBeCloseTo(1.8427008,6);});
 it('carburising example: 0.8 % at 0.5 mm takes about 7.1 h',()=>{expect(Math.abs(timeFor(5e-4,.8,1.6e-11,.25,1.2)/3600-7.1)).toBeLessThan(.1);expect(coefficient(1223)).toBeCloseTo(1.1e-11,12);});
 it('solves Fick’s second law and scales with √t',()=>{const D=1e-11,f=(x:number,t:number)=>profile(x,t,D,.2,1.2),x=4e-4,t=2e4,h=1e-5,k=50;expect(((f(x,t+k)-f(x,t-k))/(2*k))/(D*(f(x+h,t)-2*f(x,t)+f(x-h,t))/h**2)).toBeCloseTo(1,2);expect(depthFor(4*t,.6,D,.2,1.2)).toBeCloseTo(2*depthFor(t,.6,D,.2,1.2),12);});
 it('random walk: distance √n',()=>{const [a,b]=walk(4000,[100,400],5).map(typicalDistance);expect(a).toBeCloseTo(expectedDistance(100),0);expect(b/a).toBeCloseTo(2,1);});
});
describe('strength',()=>{
 it('continuous, and the load peaks where Considère says',()=>{for(const m of Object.values(METALS)){const y=m.yield/m.E;expect(trueStress(m,y*(1+1e-9))).toBeCloseTo(m.yield,4);const p=peakLoad(m);expect(Math.abs(p.strain-neckingStrain(m))).toBeLessThan(1e-4);expect(p.stress).toBeCloseTo(tensileStrength(m),4);}});
 it('unloading, second loading and proof stress',()=>{const m=METALS.steel;expect(permanent(m,.001)).toBeCloseTo(0,5);expect(permanent(m,.01)).toBeCloseTo(.01-engineering(m,.01)/m.E,12);expect(newYield(m,.01)).toBeGreaterThan(330);expect(newYield(m,.0005)).toBe(250);const s=proof(m);expect(s).toBeGreaterThan(m.yield);expect(s).toBeLessThan(tensileStrength(m));});
 it('stretch of a bar: F L / (A E)',()=>expect(stretch(METALS.steel,1e4,1000,100)).toBeCloseTo(.5,12));
});
describe('flowsheets',()=>{
 it('drying and mixing',()=>{expect(dry(100,.99,.98).left).toBeCloseTo(50,9);expect(dry(100,.8,.5).left).toBeCloseTo(40,9);expect(mix([[1,.2],[3,.6]]).share).toBeCloseTo(.5,12);});
 it('recycle: closed form, balance, and pass-by-pass start-up agree',()=>{const l={feed:100,inert:1,pass:.2,purge:.05},s=loop(l)!;expect(s.overall).toBeCloseTo(.2/(1-.95*.8),12);expect(s.product+s.lost).toBeCloseTo(100,9);expect(s.inert*l.purge).toBeCloseTo(1,9);const e=passes(l,400).at(-1)!;expect(e.reactor).toBeCloseTo(s.reactor,6);expect(e.inert).toBeCloseTo(s.inert,6);expect(loop({...l,purge:0})).toBeNull();expect(passes({...l,purge:0},50).at(-1)!.inert).toBeCloseTo(50,9);});
});
describe('reactors',()=>{
 it('closed forms for first and second order',()=>{expect(tankTime(firstOrder(2),.9)).toBeCloseTo(4.5,12);expect(tubeTime(firstOrder(2),.9)).toBeCloseTo(Math.log(10)/2,8);expect(tubeTime(secondOrder(1),.9)).toBeCloseTo(9,5);expect(tankTime(secondOrder(1),.9)).toBeCloseTo(90,9);});
 it('tanks in series lie between tank and tube',()=>{expect(tanksTime(1,.9,2)).toBeCloseTo(2*(Math.sqrt(10)-1),12);let last=0;for(const n of [1,2,5,20,200]){const X=tanksConversion(1,2,n);expect(X).toBeGreaterThan(last);expect(X).toBeLessThan(tubeConversion(1,2));last=X;}expect(tanksConversion(1,2,2000)).toBeCloseTo(tubeConversion(1,2),3);expect(1-chain(1,2,4)[4]).toBeCloseTo(tanksConversion(1,2,4),12);});
 it('autocatalytic: the tube integral has a closed form, and the tank wins at first',()=>{const m=.01,X=.5;expect(tubeTime(autocatalytic(1,m),X)).toBeCloseTo(Math.log((m+X)/(m*(1-X)))/(1+m),6);expect(tankTime(autocatalytic(1,m),X)).toBeLessThan(tubeTime(autocatalytic(1,m),X));});
 it('start-up ends in the steady state',()=>expect(startUp(1,2,60).at(-1)!.c).toBeCloseTo(1/3,6));
});
describe('distillation',()=>{
 const c={alpha:2.5,xf:.5,xd:.95,xb:.05,reflux:2};
 it('equilibrium and its inverse; repeated boiling multiplies the ratio by α',()=>{expect(vapour(.5,2.5)).toBeCloseTo(5/7,12);expect(boiling(vapour(.3,2.5),2.5)).toBeCloseTo(.3,12);const r=repeated(.5,2.5,3);expect(r[1]).toBeCloseTo(vapour(.5,2.5),12);expect(r[2]).toBeCloseTo(vapour(r[1],2.5),12);});
 it('Fenske and least reflux are the limits of the staircase',()=>{expect(fewestStages(c)).toBeCloseTo(6.43,2);expect(Math.abs(stages({...c,reflux:1e6})!.count-fewestStages(c))).toBeLessThan(.15);expect(leastReflux(c)).toBeCloseTo(1.1,9);expect(stages({...c,reflux:1.09})).toBeNull();expect(stages({...c,reflux:1.12})!.count).toBeGreaterThan(20);let last=Infinity;for(const reflux of [1.2,1.5,2,4,10]){const n=stages({...c,reflux})!.count;expect(n).toBeLessThan(last);last=n;}});
 it('a feed that is half vapour needs more reflux',()=>expect(leastReflux({...c,q:.5})).toBeGreaterThan(leastReflux(c)));
 it('solving the stage balances agrees with the staircase and closes the overall balance',()=>{const n=Math.ceil(stages(c)!.count),p=perform({alpha:2.5,xf:.5,top:.5,reflux:2,stages:n,feed:stages(c)!.feed});expect(p.xd).toBeGreaterThan(.95);const less=perform({alpha:2.5,xf:.5,top:.5,reflux:2,stages:n-1,feed:stages(c)!.feed});expect(less.xd).toBeLessThan(.95);expect(.5*p.xd+.5*p.xb).toBeCloseTo(.5,9);expect(p.x.at(-1)!).toBeCloseTo(p.xb,6);expect(split(.5,.95,.05)).toBeCloseTo(.5,12);});
});

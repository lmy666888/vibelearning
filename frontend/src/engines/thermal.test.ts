import {describe,expect,it} from 'vitest';
import {R,engineCycle,equalize,gasState,partway,runProcess,transferEntropy,type Gas} from './thermo';
import {createGas,energy,freeArea,heatTo,pressure,resetMeter,speedDensity,speeds,stepGas,temperature} from './gas';
import {TC,createIsing,exactMagnetization,isingEnergy,lnBig,magnetization,measureIsing,multiplicity,populations,splits,sweepIsing} from './statmech';

const mono:Gas={n:1,gamma:5/3},air:Gas={n:2,gamma:1.4};
describe('ideal gas processes and engines',()=>{
 it('work equals the area under the p–V curve; ΔU = Q − W; adiabats keep pV^γ',()=>{
  const from=gasState(air,.02,400);
  for(const [k,to] of [['isothermal',.05],['adiabatic',.05],['isobaric',.05],['adiabatic',.01],['isochoric',300]] as const){
   const l=runProcess(air,from,k,to,2000);let area=0;for(let i=1;i<l.path.length;i++)area+=(l.path[i][0]-l.path[i-1][0])*(l.path[i][1]+l.path[i-1][1])/2;
   expect(Math.abs(area-l.W)).toBeLessThan(1e-5*(Math.abs(l.W)+1));expect(l.dU).toBeCloseTo(l.Q-l.W,8);expect(l.dU).toBeCloseTo(air.n*2.5*R*(l.to.T-l.from.T),8);
   if(k==='adiabatic')expect(l.to.p*l.to.V**1.4/(l.from.p*l.from.V**1.4)).toBeCloseTo(1,12);
  }
  // One mole at 273.15 K and 101325 Pa fills 22.414 L.
  expect(gasState(mono,.022413969,273.15).p).toBeCloseTo(101325,0);
 });
 it('engine efficiencies match the closed formulas, entropy returns, nothing beats Carnot',()=>{
  for(const g of [mono,air])for(const r of [2,5,8]){
   const c=engineCycle(g,'carnot',{Vmin:.001,r,th:600,tc:300});expect(c.efficiency).toBeCloseTo(.5,12);
   const o=engineCycle(g,'otto',{Vmin:.001,r,th:2500,tc:300});expect(o.efficiency).toBeCloseTo(1-r**(1-g.gamma),12);
   const s=engineCycle(g,'stirling',{Vmin:.001,r,th:600,tc:300}),heat=g.n*R/(g.gamma-1)*300,iso=g.n*R*600*Math.log(r);expect(s.efficiency).toBeCloseTo(iso/2/(iso+heat),12);
   for(const x of [c,o,s]){expect(x.legs.reduce((a,l)=>a+l.dS,0)).toBeCloseTo(0,8);expect(x.legs.at(-1)!.to.T).toBeCloseTo(x.legs[0].from.T,8);expect(x.efficiency).toBeLessThanOrEqual(x.carnot+1e-12);}
  }
  expect(()=>engineCycle(air,'otto',{Vmin:.001,r:20,th:600,tc:300})).toThrow('compression_too_hot');
 });
 it('entropy of a heat transfer: zero between equal temperatures, the limit of two huge bodies',()=>{expect(transferEntropy(500,300,300)).toBe(0);expect(transferEntropy(1200,400,300)).toBe(1);const C=1e9;expect(C*Math.log1p(1000/C/300)+C*Math.log1p(-1000/C/400)).toBeCloseTo(transferEntropy(1000,400,300),6);expect(()=>transferEntropy(1,0,300)).toThrow('temperature');});
 it('mixing raises entropy; the maximum is at equal temperature',()=>{const m=equalize(4186,353.15,4186,293.15);expect(m.T).toBeCloseTo(323.15,10);expect(m.total).toBeCloseTo(4186*Math.log(323.15**2/(353.15*293.15)),8);
  const at=(f:number)=>partway(4186,353.15,4186,293.15,f).dS;expect(at(1)).toBeCloseTo(m.total,8);for(const f of [0,.5,.9,1.1,1.5])expect(at(f)).toBeLessThan(at(1));});
});
describe('molecular gas in two dimensions',()=>{
 const base={n:100,w:20,h:20,radius:.15,temperature:2,seed:3};
 it('keeps its energy, stays in the box, and equal speeds relax to the Maxwell distribution',()=>{
  let s=createGas(base);const e=energy(s);expect(temperature(s)).toBeCloseTo(2,12);s=stepGas(s,.01,4000);expect(energy(s)).toBeCloseTo(e,8);expect(s.x.every(x=>x>0&&x<20)).toBe(true);
  // Mean speed √(πT/2) and mean of v⁴ = 8T² for the Maxwell law; v⁴ would be 4T² with equal speeds.
  let m=0,q=0,n=0;for(let i=0;i<200;i++){s=stepGas(s,.01,50);for(const v of speeds(s)){m+=v;q+=v**4;n++;}}expect(m/n).toBeCloseTo(Math.sqrt(Math.PI),1);expect(q/n/32).toBeGreaterThan(.93);expect(q/n/32).toBeLessThan(1.05);
  let a=0;for(let v=.005;v<20;v+=.01)a+=.01*speedDensity(v,2);expect(a).toBeCloseTo(1,4);
 });
 it('pressure agrees with N T / A, corrected for the size of the discs (Henderson)',()=>{
  for(const [w,t] of [[20,2],[10,2],[20,4]] as const){let s=resetMeter(stepGas(createGas({...base,w,temperature:t}),.005,2000));s=stepGas(s,.005,30_000);const eta=100*Math.PI*.15**2/freeArea(s);expect(pressure(s)/(100*t/freeArea(s)*(1+eta*eta/8)/(1-eta)**2)).toBeCloseTo(1,1);}
 });
 it('a slowly moving wall compresses adiabatically: T A stays constant for two degrees of freedom',()=>{
  let s=createGas({...base,radius:.05});s=stepGas(s,.01,2000);const t0=temperature(s);s=stepGas({...s,wall:-.02},.01,50_000);expect(s.w).toBeCloseTo(10,6);expect(temperature(s)/t0/2).toBeGreaterThan(.93);expect(temperature(s)/t0/2).toBeLessThan(1.1);
  expect(temperature(heatTo(s,1))).toBeCloseTo(1,12);});
 it('same seed, same run; impossible set-ups are refused',()=>{expect(stepGas(createGas(base),.01,500)).toEqual(stepGas(stepGas(createGas(base),.01,200),.01,300));expect(()=>createGas({...base,radius:1.2})).toThrow('setup');});
});
describe('statistical mechanics',()=>{
 it('multiplicities: small cases by listing, Vandermonde sum, and the logarithm of large ones',()=>{
  const list=(n:number,q:number):number=>n===1?1:Array.from({length:q+1},(_,k)=>list(n-1,q-k)).reduce((a,b)=>a+b,0);for(let n=1;n<5;n++)for(let q=0;q<7;q++)expect(Number(multiplicity(n,q))).toBe(list(n,q));
  const s=splits(3,3,6);expect(s.total).toBe(multiplicity(6,6));expect(s.total).toBe(462n);expect(s.rows[3].ways).toBe(100n);expect(s.rows.reduce((a,r)=>a+r.p,0)).toBeCloseTo(1,12);
  expect(lnBig(10n**300n)).toBeCloseTo(300*Math.LN10,9);expect(lnBig(12345n)).toBeCloseTo(Math.log(12345),12);});
 it('two-level system: population ratio, Schottky heat capacity, entropy limit ln 2',()=>{const p=populations([{E:0},{E:1}],.5);expect(p.p[1]/p.p[0]).toBeCloseTo(Math.exp(-2),12);expect(p.C).toBeCloseTo(4*Math.exp(2)/(Math.exp(2)+1)**2,12);expect(populations([{E:0},{E:1}],1e6).S).toBeCloseTo(Math.log(2),9);expect(populations([{E:0,g:1},{E:1,g:3}],1e9).p[1]).toBeCloseTo(.75,6);});
 it('Ising 4 × 4: Monte Carlo averages agree with the sum over all 65,536 states',()=>{
  const L=4,s0=createIsing(L,1),exact=(T:number,h:number)=>{let Z=0,e=0,a=0;for(let c=0;c<65536;c++){const st={...s0,spins:Array.from({length:16},(_,i)=>c>>i&1?1:-1)},E=16*isingEnergy(st,h),w=Math.exp(-(E+40)/T);Z+=w;e+=w*E/16;a+=w*Math.abs(magnetization(st));}return {e:e/Z,a:a/Z};};
  for(const [T,h] of [[1.5,0],[2.5,0],[4,.5]] as const){const x=exact(T,h),m=measureIsing(createIsing(L,9),T,40_000,500,h);expect(Math.abs(m.e-x.e)).toBeLessThan(.02);expect(Math.abs(m.abs-x.a)).toBeLessThan(.02);}
 });
 it('Ising 48 × 48: order below the critical point follows Onsager and Yang, disorder above',()=>{expect(TC).toBeCloseTo(2.269185,6);expect(exactMagnetization(2)).toBeCloseTo(.911319,5);
  expect(Math.abs(measureIsing(createIsing(48,2,'up'),2,600,200).abs-exactMagnetization(2))).toBeLessThan(.01);expect(measureIsing(createIsing(48,2),3.5,300,200).abs).toBeLessThan(.08);
  const a=createIsing(16,5);expect(sweepIsing(a,2,0,5)).toEqual(sweepIsing(sweepIsing(a,2,0,2),2,0,3));});
});

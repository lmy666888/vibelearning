import {describe,expect,it} from 'vitest';
import {G,action,bentPath,doubleEnergy,doubleRhs,hoopAcceleration,hoopPotential,hoopRest,implicitMidpoint,orbit,pendulumPeriod,runDouble,type Double} from './mechanics';
import {solveAdaptive} from './ode';
import {brewster,createYee,critical,dipoleField,dipoleFlux,dipolePower,fieldEnergy,fresnel,michelson,stepYee} from './emwaves';
import {coolingRod,createWave,explicitWork,forwardDifference,gridSpeed,heatFactor,rms,stepHeat,stepWave,type HeatScheme} from './pde';

describe('analytical mechanics',()=>{
 it('the action of a bent path exceeds the true one by m a² (nπ)² / 4T',()=>{const T=2,s0=action(bentPath(T,0,0,4000),T);expect(s0).toBeCloseTo(-G*G*T**3/24,4);
  for(const [a,b] of [[.5,0],[-1,0],[0,.7],[.4,-.3]])expect(action(bentPath(T,a,b,4000),T)-s0).toBeCloseTo((a*a+4*b*b)*Math.PI**2/(4*T),4);});
 it('pendulum period: integration, small-angle series and the 90° textbook value 1.18034',()=>{for(const a of [.2,1.2,2.8]){const p=pendulumPeriod(a),r=solveAdaptive((_,[q,w])=>[w,-G*Math.sin(q)],0,[a,0],p,{rtol:1e-11,atol:1e-12,at:[p]});expect(r.y[0][0]).toBeCloseTo(a,7);}
  expect(pendulumPeriod(Math.PI/2)/(2*Math.PI/Math.sqrt(G))).toBeCloseTo(1.18034,5);expect(pendulumPeriod(.1)/pendulumPeriod(1e-6)).toBeCloseTo(1+.01/16,6);});
 it('hoop: acceleration is the slope of the potential; the resting angle moves away above the critical speed',()=>{for(const w of [2,5,9])for(const q of [-2,.3,1.4]){const h=1e-5;expect(hoopAcceleration(q,w,9.81)).toBeCloseTo(-(hoopPotential(q+h,w,9.81)-hoopPotential(q-h,w,9.81))/(2*h),5);}
  expect(hoopRest(3,9.81)).toBe(0);const a=hoopRest(5,9.81);expect(Math.cos(a)).toBeCloseTo(9.81/25,12);expect(hoopAcceleration(a,5,9.81)).toBeCloseTo(0,12);});
 it('double pendulum: equations are Hamilton’s equations of the energy; both small-swing frequencies are right',()=>{
  const y=[.7,-1.1,2,-.6],f=doubleRhs(0,y),h=1e-5,d=(i:number)=>{const a=[...y],b=[...y];a[i]+=h;b[i]-=h;return (doubleEnergy(a)-doubleEnergy(b))/(2*h);};expect(f[0]).toBeCloseTo(d(2),6);expect(f[1]).toBeCloseTo(d(3),6);expect(f[2]).toBeCloseTo(-d(0),5);expect(f[3]).toBeCloseTo(-d(1),5);
  for(const s of [1,-1]){const w=Math.sqrt(G*(2-s*Math.SQRT2)),P=2*Math.PI/w,q=1e-4,r=runDouble('rk4',[q,s*Math.SQRT2*q,0,0],P/2000,2000,2000);expect(r.at(-1)!.y[0]/q).toBeCloseTo(1,6);}
 });
 it('energy: midpoint stays bounded, Euler gains; midpoint is reversible',()=>{const s:Double=[2,2.2,0,0],e=doubleEnergy(s),drift=(m:'euler'|'rk4'|'midpoint',h:number)=>Math.max(...runDouble(m,s,h,Math.round(40/h),10).map(p=>Math.abs(doubleEnergy(p.y)-e)));
  expect(drift('midpoint',.005)).toBeLessThan(.2);expect(drift('rk4',.005)).toBeLessThan(1e-3);expect(drift('euler',.005)).toBeGreaterThan(1);const y=implicitMidpoint(doubleRhs,0,s,.01);implicitMidpoint(doubleRhs,0,y,-.01).forEach((v,i)=>expect(v).toBeCloseTo(s[i],11));});
});
describe('orbits',()=>{it('energy starts at −½; the end returns to the start with errors of the expected order',()=>{expect(orbit('rk4',.5,100,1)[0].E).toBeCloseTo(-.5,14);const miss=(m:'euler'|'rk4'|'leapfrog',n:number)=>{const p=orbit(m,.3,n,1).at(-1)!;return Math.hypot(p.x-1.3,p.y);};
 expect(miss('rk4',400)).toBeLessThan(1e-6);expect(miss('leapfrog',200)/miss('leapfrog',400)).toBeCloseTo(4,0);expect(miss('rk4',100)/miss('rk4',200)).toBeGreaterThan(13);expect(miss('euler',400)).toBeGreaterThan(.1);});});
describe('electromagnetic waves',()=>{
 it('Fresnel: 4 % at normal incidence on glass, nothing at Brewster’s angle, all beyond the critical angle, matching fields',()=>{
  expect(fresnel(1,1.5,0).Rs).toBeCloseTo(.04,12);expect(brewster(1,1.5)*180/Math.PI).toBeCloseTo(56.3099,4);expect(fresnel(1,1.5,brewster(1,1.5)).Rp).toBeLessThan(1e-28);expect(critical(1.5,1)!*180/Math.PI).toBeCloseTo(41.8103,4);expect(critical(1,1.5)).toBeNull();expect(fresnel(1.5,1,.8)).toEqual({refracted:null,Rs:1,Rp:1,Ts:0,Tp:0});
  // Independent form: Rs = sin²(i−t)/sin²(i+t), Rp = tan²(i−t)/tan²(i+t).
  for(const i of [.2,.7,1.3]){const f=fresnel(1,1.7,i),t=f.refracted!;expect(Math.sin(i)).toBeCloseTo(1.7*Math.sin(t),12);expect(f.Rs).toBeCloseTo((Math.sin(i-t)/Math.sin(i+t))**2,12);expect(f.Rp).toBeCloseTo((Math.tan(i-t)/Math.tan(i+t))**2,12);}
 });
 it('Yee solver: pulse speed c/n, reflected energy as Fresnel says, quiet boundaries',()=>{
  const N=1200,g=createYee(Array.from({length:N},(_,i)=>i<600?1:2)),src=(t:number)=>(t-60)/15*Math.exp(-(((t-60)/15)**2));
  // The source sends half each way; the left half leaves through the boundary.
  const a=stepYee(g,800,src,150),E0=fieldEnergy(a);expect(E0).toBeGreaterThan(0);const b=stepYee(a,1200);const back=fieldEnergy(b,0,600),into=fieldEnergy(b,600);expect(back/(back+into)).toBeCloseTo(1/9,2);expect((back+into)/E0).toBeCloseTo(1,2);
  const peak=(e:number[],lo:number,hi:number)=>e.slice(lo,hi).reduce((m,v,i,x)=>Math.abs(v)>Math.abs(x[m])?i:m,0)+lo,c=stepYee(b,200);expect((peak(c.E,600,N)-peak(b.E,600,N))/100).toBeCloseTo(.5,1);
  expect(fieldEnergy(stepYee(b,6000))/E0).toBeLessThan(1e-3);
 });
 it('dipole: power k⁴/3 at every radius, fourth power of the frequency, sin² pattern, static field close by',()=>{for(const k of [1,2])for(const r of [.3,1,10])expect(dipolePower(k,r)/(k**4/3)).toBeCloseTo(1,4);expect(dipoleFlux(2,5,.5)/dipoleFlux(2,5,Math.PI/2)).toBeCloseTo(Math.sin(.5)**2,12);expect(dipoleFlux(1,3,0)).toBeCloseTo(0,14);
  const f=dipoleField(.01,.1,Math.PI/2);expect(f.Etheta[0]*.1**3).toBeCloseTo(1,3);});
 it('Michelson: bright at whole, dark at half wavelengths; contrast fades with the path difference',()=>{expect(michelson(0,.6)).toBe(1);expect(michelson(.3,.6)).toBeCloseTo(0,12);expect(michelson(6,.6)).toBeCloseTo(1,10);const v=michelson(5,.5,5)-michelson(5.25,.5,5);expect(v).toBeCloseTo((Math.exp(-1)+Math.exp(-1.1025))/2,10);});
});
describe('finite differences',()=>{
 it('forward difference: error h f″/2 until rounding takes over; work of the explicit scheme by counting',()=>{for(const h of [1e-2,1e-4])expect((forwardDifference(Math.exp,0,h)-1)/(h/2)).toBeCloseTo(1,1);expect(Math.abs(forwardDifference(Math.exp,0,1e-15)-1)).toBeGreaterThan(.01);let t=0,n=0;while(t<.05-1e-12){t+=.5/400;n+=19;}expect(explicitWork(20,.05)).toBe(n);});
 const N=51,L=1,u0=Array.from({length:N},(_,i)=>Math.sin(Math.PI*i/(N-1)));
 it('heat: every scheme multiplies a sine by its known factor, and approaches the exact cooling',()=>{for(const s of ['explicit','implicit','crank-nicolson'] as HeatScheme[]){const f=heatFactor(.4,Math.PI/50,s);stepHeat(u0,.4,s,10).forEach((v,i)=>expect(v).toBeCloseTo(u0[i]*f**10,12));}
  const rod=Array.from({length:N},(_,i)=>i===0||i===N-1?0:100),t=.05,r=.4,dt=r*(L/(N-1))**2,steps=Math.round(t/dt);for(const s of ['explicit','implicit','crank-nicolson'] as HeatScheme[])expect(rms(stepHeat(rod,r,s,steps),rod.map((_,i)=>coolingRod(i/(N-1),steps*dt,L,1,100)))).toBeLessThan(.3);
  expect(coolingRod(.5,1e-4,1,1,100)).toBeCloseTo(100,8);});
 it('heat: the explicit scheme blows up just above r = ½, the implicit one never',()=>{const bump=u0.map((v,i)=>v+(i%2?1e-6:-1e-6)*(i&&i<N-1?1:0)),big=(u:number[])=>Math.max(...u.map(Math.abs));expect(big(stepHeat(bump,.5,'explicit',2000))).toBeLessThan(1.01);expect(big(stepHeat(bump,.52,'explicit',2000))).toBeGreaterThan(1e6);expect(big(stepHeat(bump,50,'implicit',20))).toBeLessThan(1);});
 it('waves: exact at C = 1, slower on a coarse grid below it, unstable above',()=>{const n=101,sine=Array.from({length:n},(_,i)=>Math.sin(4*Math.PI*i/(n-1))),w=stepWave(createWave(sine,1),50);w.u.forEach((v,i)=>expect(v).toBeCloseTo(sine[i],10));
  expect(gridSpeed(1,8)).toBeCloseTo(1,12);expect(gridSpeed(.5,8)).toBeLessThan(1);expect(gridSpeed(1.1,2)).toBeNull();
  // A standing sine keeps its shape; its phase advances at the grid speed.
  const s=stepWave(createWave(sine,.5),30),ph=Math.acos(s.u[12]/sine[12]);expect(ph).toBeCloseTo(30*.5*2*Math.PI/50*gridSpeed(.5,50)!,8);
  const hat=Array.from({length:n},(_,i)=>i===50?1:0);expect(Math.max(...stepWave(createWave(hat,1.1),200).u.map(Math.abs))).toBeGreaterThan(1e6);});
});

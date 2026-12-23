import {describe,expect,it} from 'vitest';
import {G,crate,footing,highest,ladder} from './statics';
import {bend,bendingStress,iSection,rectangle,type Beam} from './beams';
import {FLUIDS,bernoulli,colebrook,friction,pipeDrop,profile,regime,reynolds,venturi} from './flow';
import {CONDUCTIVITY,covered,criticalRadius,thickness,wall} from './heat';
import {STEAM,bestRatio,brayton,rankine,saturated} from './powercycles';
import {analyse,bridge,count,type Truss} from './trusses';
import {EFFECTIVE,archForce,column,eulerLoad,loadPath,snap} from './buckling';

describe('statics',()=>{
 it('ladder: closed form, and all three balances close',()=>{const l={length:5,angle:60,mass:20,person:80,at:.7},r=ladder(l),t=Math.tan(Math.PI/3);expect(r.wall).toBeCloseTo((20*G/2+80*G*.7)/t,9);expect(r.normal).toBeCloseTo(100*G,9);expect(r.friction).toBeCloseTo(r.wall,12);expect(r.needed).toBeCloseTo(.66/t,12);});
 it('highest place on the ladder',()=>{const l={length:5,angle:60,mass:20,person:80};expect(highest(l,.3)).toBeCloseTo((.3*Math.sqrt(3)*100-10)/80,9);expect(highest(l,1)).toBe(1);expect(highest(l,.1)).toBeNull();expect(highest({...l,length:9},.3)).toBeCloseTo(highest(l,.3)!,12);});
 it('crate slides or tips',()=>{const c={mass:50,width:.6,height:1.5,push:.5,mu:.4};expect(crate(c)).toMatchObject({first:'slides',force:.4*50*G});expect(crate({...c,push:1})).toMatchObject({first:'tips',force:.3*50*G});expect(footing({...c,push:1},.3*50*G)).toBeCloseTo(.3,12);expect(crate({...c,push:0}).tip).toBe(Infinity);expect(()=>crate({...c,push:2})).toThrow();});
});
describe('beams',()=>{
 const EI=2e6,L=4,b=(o:Partial<Beam>):Beam=>({length:L,EI,supports:[{x:0,kind:'pin'},{x:L,kind:'pin'}],loads:[],...o});
 it('textbook deflections and moments',()=>{const P=1e4,q=5e3;
  let r=bend(b({loads:[{x:2,P}]}))!;expect(r.moment.M).toBeCloseTo(P*L/4,5);expect(r.sag.w).toBeCloseTo(P*L**3/48/EI,12);
  r=bend(b({q}))!;expect(r.moment.M).toBeCloseTo(q*L*L/8,5);expect(r.sag.w).toBeCloseTo(5*q*L**4/384/EI,12);
  r=bend(b({supports:[{x:0,kind:'fixed'}],loads:[{x:L,P}]}))!;expect(r.moment).toMatchObject({x:0});expect(r.moment.M).toBeCloseTo(-P*L,5);expect(r.sag.w).toBeCloseTo(P*L**3/3/EI,12);expect(r.reactions[0].R).toBeCloseTo(P,6);
  r=bend(b({supports:[{x:0,kind:'fixed'},{x:L,kind:'fixed'}],q}))!;expect(r.moment.M).toBeCloseTo(-q*L*L/12,5);expect(r.sag.w).toBeCloseTo(q*L**4/384/EI,12);
  r=bend(b({supports:[{x:0,kind:'pin'},{x:2,kind:'pin'},{x:4,kind:'pin'}],q}))!;expect(r.reactions.map(x=>x.R/(q*2))).toEqual([.375,1.25,.375].map(v=>expect.closeTo(v,9)));expect(r.moment.M).toBeCloseTo(-q*4/8,5);
  r=bend(b({supports:[{x:0,kind:'fixed'},{x:L,kind:'pin'}],q}))!;expect(r.reactions[1].R).toBeCloseTo(3/8*q*L,5);});
 it('moment is the running sum of shear, and EI·w″ = −M',()=>{const r=bend(b({q:3e3,loads:[{x:1,P:7e3},{x:3,P:2e3}],supports:[{x:.5,kind:'pin'},{x:3.5,kind:'pin'}]}),800)!,p=r.points.filter(x=>x.x>1.2&&x.x<2.8),h=p[1].x-p[0].x;for(let i=1;i<p.length-1;i+=20){expect((p[i+1].M-p[i-1].M)/(2*h)).toBeCloseTo(p[i].V,3);expect(-EI*(p[i+1].w-2*p[i].w+p[i-1].w)/(h*h)/p[i].M).toBeCloseTo(1,3);}expect(r.reactions.reduce((s,x)=>s+x.R,0)).toBeCloseTo(3e3*L+9e3,5);});
 it('an unsupported beam is refused',()=>{expect(bend(b({supports:[{x:1,kind:'pin'}],q:1}))).toBeNull();expect(()=>bend(b({supports:[]}))).toThrow();});
 it('sections',()=>{expect(rectangle(.05,.2).I/rectangle(.2,.05).I).toBeCloseTo(16,12);expect(iSection(.1,.2,.1-1e-9,.02).I).toBeCloseTo(rectangle(.1,.2).I,9);const i=iSection(.1,.2,.01,.006);expect(i.A).toBeCloseTo(.00308,9);expect(bendingStress(1e4,rectangle(.05,.2))).toBeCloseTo(3e7,3);});
});
describe('flow',()=>{
 it('Bernoulli and the Venturi meter are inverse',()=>{const a=bernoulli(2e5,.01,.1,.05);expect(a.v/(.01/(Math.PI*.0025))).toBeCloseTo(4,9);expect(venturi(2e5-a.p,.1,.05)).toBeCloseTo(.01,12);expect(a.p+998*a.v**2/2).toBeCloseTo(2e5+998*(a.v/4)**2/2,6);});
 it('friction factors: Hagen–Poiseuille, and values read from the Moody chart',()=>{const q=1e-5,D=.02,r=pipeDrop(FLUIDS.oil,q,D,3);expect(r.dp).toBeCloseTo(128*.1*3*q/(Math.PI*D**4),6);expect(colebrook(1e5)).toBeCloseTo(.018,3);expect(colebrook(1e5,.001)).toBeCloseTo(.0222,3);expect(colebrook(1e8,.01)).toBeCloseTo(.0379,3);expect(friction(2300)).toBeCloseTo(64/2300,12);expect(friction(2300.001)).toBeCloseTo(64/2300,6);expect(friction(4000)).toBeCloseTo(friction(3999.999),6);});
 it('regimes, Reynolds number and speed profiles with the right mean',()=>{expect(regime(2000)).toBe('laminar');expect(regime(3000)).toBe('transition');expect(regime(5000)).toBe('turbulent');expect(reynolds(FLUIDS.water,1,.05)).toBeCloseTo(49800,-2);for(const k of ['laminar','turbulent'] as const){let s=0;const n=40000;for(let i=0;i<n;i++){const r=(i+.5)/n;s+=profile(k,3,r,1)*2*r/n;}expect(s).toBeCloseTo(3,3);}});
});
describe('heat',()=>{
 it('layers in series',()=>{const w=wall(20,-5,[{d:.24,k:.7},{d:.1,k:.035}],8,25);expect(w.total).toBeCloseTo(1/8+.24/.7+.1/.035+1/25,12);expect(w.temps).toHaveLength(5);expect(w.temps.at(-1)).toBeCloseTo(-5,12);expect(wall(20,-5,[{d:.24+0,k:.7},{d:thickness(.2,.035,[{d:.24,k:.7}]),k:.035}]).U).toBeCloseTo(.2,12);expect(thickness(5,.035,[{d:.24,k:.7}])).toBe(0);});
 it('a cover can increase the loss until the critical radius',()=>{const k=CONDUCTIVITY.plastic,h=10,c=criticalRadius(k,h),f=(r:number)=>covered(60,20,.001,r,k,h).loss;expect(c).toBeCloseTo(.02,12);expect(f(c)).toBeGreaterThan(f(c*.99));expect(f(c)).toBeGreaterThan(f(c*1.01));expect(f(c)/f(.001)).toBeGreaterThan(3);const p=covered(60,20,.03,.05,.035,10);expect((60-p.surface)/p.cover).toBeCloseTo((p.surface-20)/p.film,9);});
});
describe('power cycles',()=>{
 it('Brayton: closed form, best pressure ratio, and a textbook case with losses',()=>{expect(brayton({ratio:8,t1:300,t3:1300}).efficiency).toBeCloseTo(1-8**(-.4/1.4),12);const o={t1:300,t3:1300};expect(bestRatio(o)).toBeCloseTo((1300/300)**(1.4/.8),4);
  // Çengel & Boles, simple cycle with constant specific heats: 80 % compressor, 85 % turbine, pressure ratio 8.
  const r=brayton({ratio:8,t1:300,t3:1300,compressor:.8,turbine:.85});expect(r.t2).toBeCloseTo(604.3,0);expect(r.t4).toBeCloseTo(805,0);expect(r.wt-r.wc).toBeCloseTo(r.net,12);expect(r.q-AIRcp*(r.t4-300)).toBeCloseTo(r.net,9);});
 it('steam table rows are consistent: evaporation heat = T · entropy change',()=>{for(const [T,,hf,hg,sf,sg] of STEAM)expect((hg-hf)/((T+273.15)*(sg-sf)),`${T} °C`).toBeCloseTo(1,3);for(let i=1;i<STEAM.length;i++){expect(STEAM[i][1]).toBeGreaterThan(STEAM[i-1][1]);expect(STEAM[i][4]).toBeGreaterThan(STEAM[i-1][4]);
   // Clausius–Clapeyron with the ideal-gas volume holds at low pressure.
   if(STEAM[i][0]<=100){const a=STEAM[i-1],b=STEAM[i],T1=a[0]+273.15,T2=b[0]+273.15,L=((a[3]-a[2])+(b[3]-b[2]))/2;expect(Math.log(b[1]/a[1])/(L/.4615*(1/T1-1/T2))).toBeCloseTo(1,1);}}});
 it('Rankine: energy closes, below Carnot, better with a colder condenser',()=>{const r=rankine(260,40);expect(r.q-r.rejected).toBeCloseTo(r.net,9);expect(r.efficiency).toBeLessThan(r.carnot);expect(r.efficiency).toBeGreaterThan(rankine(260,100).efficiency);expect(rankine(260,40,.85).dry).toBeGreaterThan(r.dry);expect(saturated(100).p).toBeCloseTo(101.4,6);expect(saturated(250).p/3976).toBeCloseTo(1,2);expect(()=>rankine(40,60)).toThrow();});
});
const AIRcp=1.005;
describe('trusses',()=>{
 const tri=(o:Partial<Truss>={}):Truss=>({joints:[{x:0,y:0,fix:'xy'},{x:4,y:0,fix:'y'},{x:2,y:1.5}],bars:[{a:0,b:1,EA:1e7},{a:0,b:2,EA:1e7},{a:1,b:2,EA:1e7}],loads:[{at:2,fy:-6000}],...o});
 it('triangle by hand',()=>{const r=analyse(tri())!;expect(r.forces.map(Math.round)).toEqual([4000,-5000,-5000]);expect(r.reactions.map(x=>Math.round(x.fy))).toEqual([3000,3000]);expect(count(tri())).toBe(0);
  // Work of the load equals the stored energy.
  const t=tri(),e=t.bars.reduce((s,b,i)=>s+r.forces[i]**2*[4,2.5,2.5][i]/(2*b.EA),0);expect(-6000*r.moves[2][1]/2).toBeCloseTo(e,9);});
 it('Pratt bridge: method of sections, balances, symmetric forces',()=>{const w=3,h=4,P=1e4,b=bridge(6,w,h,1e8),t:Truss={...b,loads:[1,2,3,4,5].map(at=>({at,fy:-P}))},r=analyse(t)!;expect(count(t)).toBe(0);const f=(a:number,c:number)=>r.forces[t.bars.findIndex(x=>x.a===a&&x.b===c)];
  expect(r.reactions.reduce((s,x)=>s+x.fy,0)).toBeCloseTo(5*P,4);expect(f(0,1)).toBeCloseTo(2.5*P*w/h,4);expect(f(2,3)).toBeCloseTo((2.5*P*2*w-P*w)/h,4);expect(f(8,9)).toBeCloseTo(-(2.5*P*3*w-P*2*w-P*w)/h,4);expect(f(7,2)).toBeCloseTo(1.5*P*5/4,4);
  for(const [i,k] of b.kinds.entries()){if(k==='top'||k==='end')expect(r.forces[i]).toBeLessThan(0);if(k==='diagonal'||k==='road')expect(r.forces[i]).toBeGreaterThan(0);}
  const q=bridge(6,w,h,1e8,'howe'),s=analyse({...q,loads:t.loads})!;expect(q.kinds.every((k,i)=>k!=='diagonal'||s.forces[i]<0)).toBe(true);});
 it('a square without a diagonal is a mechanism; with two diagonals the forces share by stiffness',()=>{const sq=(bars:[number,number,number][],load={at:2,fx:1000}):Truss=>({joints:[{x:0,y:0,fix:'xy'},{x:1,y:0,fix:'xy'},{x:1,y:1},{x:0,y:1}],bars:bars.map(([a,b,EA])=>({a,b,EA})),loads:[load]}),frame:[number,number,number][]=[[0,3,1e9],[1,2,1e9],[2,3,1e9]];expect(analyse(sq(frame))).toBeNull();expect(analyse(sq(frame,{at:2,fx:0}))).toBeNull();
  const one=analyse(sq([...frame,[0,2,1e5]]))!;expect(one.forces[3]).toBeCloseTo(1000*Math.SQRT2,3);const two=analyse(sq([...frame,[0,2,2e5],[1,3,1e5]]))!;expect(two.forces[3]/-two.forces[4]).toBeCloseTo(2,2);expect((two.forces[3]-two.forces[4])/Math.SQRT2).toBeCloseTo(1000,3);});
});
describe('buckling',()=>{
 it('Euler loads agree with a finite-difference column',()=>{const n=200,h=1/n;
  // Largest load for which the matrix −w″ − λw with w = 0 at both ends stays positive.
  const lambda=(4/(h*h))*Math.sin(Math.PI*h/2)**2;expect(eulerLoad(1,1)/lambda).toBeCloseTo(1,3);expect(EFFECTIVE['fixed-pinned']).toBeCloseTo(.6992,4);expect(eulerLoad(1,1,'flagpole')).toBeCloseTo(Math.PI**2/4,12);expect(eulerLoad(1,1,'fixed')/eulerLoad(1,1)).toBeCloseTo(4,12);});
 it('column: short ones are squashed, props multiply the load',()=>{const s=rectangle(.02,.02),c={E:2.1e11,yield:2.5e8,A:s.A,I:s.I};expect(column({...c,L:.1}).mode).toBe('squashes');const a=column({...c,L:2});expect(a.mode).toBe('buckles');expect(column({...c,L:2,parts:2}).buckle/a.buckle).toBeCloseTo(4,12);});
 it('snap-through: the load is the maximum of the curve, and the arch lands below',()=>{const a={b:1,h:.2,EA:1e6},s=snap(a);let top=0;for(let i=0;i<=20000;i++)top=Math.max(top,archForce(a,.2*i/20000));expect(s.load/top).toBeCloseTo(1,7);expect(s.to).toBeLessThan(-.2);expect(archForce(a,s.to)/s.load).toBeCloseTo(1,6);
  // Shallow arch: EA·(h/b)³ · 2/(3√3).
  const f={b:1,h:.01,EA:1e6};expect(snap(f).load/(f.EA*1e-6*2/(3*Math.sqrt(3)))).toBeCloseTo(1,3);
  // The energy put in equals the energy stored in the springs.
  const y1=.13;let w=0;const n=20000;for(let i=0;i<n;i++)w+=archForce(a,.2-(.2-y1)*(i+.5)/n)*(.2-y1)/n;const l0=Math.hypot(1,.2);expect(w/(a.EA*(l0-Math.hypot(1,y1))**2/l0)).toBeCloseTo(1,6);
  const p=loadPath(a,[0,.5,.99,1.01,.5,0].map(k=>k*s.load));expect(p[0]).toBeCloseTo(.2,9);expect(p[2]).toBeGreaterThan(s.at);expect(p[3]).toBeLessThan(-.2);expect(p[5]).toBeCloseTo(-.2,9);});
});

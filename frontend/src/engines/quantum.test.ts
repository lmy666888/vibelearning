import {describe,expect,it} from 'vitest';
import {HBAR,K,boundStates,density,evolve,infiniteWell,maxKinetic,oscillatorQuantum,packet,photocurrent,photonEnergy,transmission} from './quantum';
import {GATES,applyGate,chanceUp,measure,measureAlong,probabilities,rotateX,rotateY,rotateZ,zeros,type Gate} from './qubits';
import {createRng} from './random';

describe('one electron in one dimension',()=>{
 it('infinite well: n² energies, normalized orthogonal states with n − 1 nodes',()=>{const L=1,n=799,dx=L/(n+1),s=boundStates(Array(n).fill(0) as number[],dx,5);s.forEach((l,i)=>{expect(l.E/infiniteWell(i+1,L)).toBeCloseTo(1,4);expect(l.psi.reduce((a,v,j)=>a+(j&&v*l.psi[j-1]<0?1:0),0)).toBe(i);for(let j=0;j<=i;j++)expect(l.psi.reduce((a,v,k)=>a+v*s[j].psi[k],0)*dx).toBeCloseTo(+(i===j),8);});
  expect(infiniteWell(1,1)).toBeCloseTo(.37603,5);});
 it('oscillator: equal spacing ħω, ground state at half of it',()=>{const k=1,n=2400,dx=12/(n+1),V=Array.from({length:n},(_,i)=>k*((i+1)*dx-6)**2/2),w=oscillatorQuantum(k);boundStates(V,dx,6).forEach((l,i)=>expect(l.E/w).toBeCloseTo(i+.5,3));});
 it('tunnelling: formula against a direct integration of the Schrödinger equation',()=>{
  // Integrate backwards from a pure outgoing wave behind the barrier, then split what is in front into in and out.
  const direct=(E:number,V0:number,w:number)=>{const k=Math.sqrt(E/K),n=4000,h=w/n,q=(V0-E)/K;let u=[1,0],v=[0,k];const f=(a:number[],b:number[])=>[b,a.map(x=>q*x)];
   for(let i=0;i<n;i++){const add=(a:number[],b:number[],c:number)=>a.map((x,j)=>x+c*b[j]),[a1,b1]=f(u,v),[a2,b2]=f(add(u,a1,-h/2),add(v,b1,-h/2)),[a3,b3]=f(add(u,a2,-h/2),add(v,b2,-h/2)),[a4,b4]=f(add(u,a3,-h),add(v,b3,-h));u=u.map((x,j)=>x-h/6*(a1[j]+2*a2[j]+2*a3[j]+a4[j]));v=v.map((x,j)=>x-h/6*(b1[j]+2*b2[j]+2*b3[j]+b4[j]));}
   const re=(u[0]+v[1]/k)/2,im=(u[1]-v[0]/k)/2;return 1/(re*re+im*im);};
  for(const [E,V,w] of [[.5,1,1],[.5,1,.3],[2,1,1],[1,-2,.7],[1,1,.8]])expect(transmission(E,V,w)).toBeCloseTo(direct(E,V,w),7);
  expect(transmission(1+K*(Math.PI/.9)**2,1,.9)).toBeCloseTo(1,10);});
 it('time evolution: probability is conserved, free packets move at the group velocity and spread as predicted',()=>{const n=2400,dx=.025,E=.5,s0=1.5,dt=.05,w=evolve(packet(n,dx,15,s0,E),Array(n).fill(0) as number[],dx,dt,800)[1],d=density(w),x=d.reduce((a,p,i)=>a+p*i*dx,0)*dx,t=40,v=2*K*Math.sqrt(E/K)/HBAR;
  expect(d.reduce((a,b)=>a+b,0)*dx).toBeCloseTo(1,9);expect((x-15)/t/v).toBeCloseTo(1,2);const sd=Math.sqrt(d.reduce((a,p,i)=>a+p*(i*dx-x)**2,0)*dx);expect(sd/(s0*Math.sqrt(1+(K*t/HBAR/s0**2)**2))).toBeCloseTo(1,2);});
 it('a wide packet tunnels about as often as the formula says',()=>{const n=2400,dx=.05,V=Array.from({length:n},(_,i)=>i>=1200&&i<1220?1:0),w=evolve(packet(n,dx,38,5,.6),V,dx,.1,1000)[1],past=density(w).slice(1230).reduce((a,b)=>a+b,0)*dx;expect(past/transmission(.6,1,1)).toBeGreaterThan(.8);expect(past/transmission(.6,1,1)).toBeLessThan(1.25);});
 it('photoelectric effect: threshold, linear in frequency, current proportional to the photon rate',()=>{expect(photonEnergy(620)).toBeCloseTo(1.99975,4);expect(maxKinetic(620,2.3)).toBeNull();expect(maxKinetic(400,2.3)).toBeCloseTo(.7996,4);expect(photocurrent(620,100,2.3,5)).toBe(0);expect(photocurrent(400,2,2.3,1)).toBeCloseTo(2*photocurrent(400,1,2.3,1),12);expect(photocurrent(400,1,2.3,-.81)).toBe(0);expect(photocurrent(400,1,2.3,-.79)).toBeGreaterThan(0);});
});
describe('qubits',()=>{
 const near=(a:number[],b:number[])=>a.forEach((x,i)=>expect(x).toBeCloseTo(b[i],12));
 it('gate identities: H² = X² = 1, HZH = X, S² = Z, T² = S; rotations combine',()=>{const start=applyGate(applyGate(zeros(1),rotateY(.7),0),rotateZ(1.1),0),run=(...g:Gate[])=>g.reduce((s,x)=>applyGate(s,x,0),start),same=(a:Gate[],b:Gate[])=>{const x=run(...a),y=run(...b);near(x.re,y.re);near(x.im,y.im);},{H,X,Z,S,T,I}=GATES;
  same([H,H],[I]);same([X,X],[I]);same([H,Z,H],[X]);same([S,S],[Z]);same([T,T],[S]);same([rotateX(.4),rotateX(.5)],[rotateX(.9)]);});
 it('Bell and GHZ states; probabilities always add to 1',()=>{const bell=applyGate(applyGate(zeros(2),GATES.H,0),GATES.X,1,[0]);near(probabilities(bell),[.5,0,0,.5]);let g=applyGate(zeros(10),GATES.H,0);for(let i=1;i<10;i++)g=applyGate(g,GATES.X,i,[i-1]);const p=probabilities(g);expect(p[0]).toBeCloseTo(.5,12);expect(p[1023]).toBeCloseTo(.5,12);
  const rng=createRng(4);for(let i=0;i<50;i++){const a=measure(bell,0,rng);expect(measure(a.state,1,rng).bit).toBe(a.bit);expect(probabilities(a.state).reduce((x,y)=>x+y,0)).toBeCloseTo(1,12);}});
 it('spin measurements: cos²(θ/2), repeatable, and frequencies as predicted',()=>{for(const a of [0,.5,Math.PI/2,2,Math.PI])expect(chanceUp(.3,.3+a)).toBeCloseTo(Math.cos(a/2)**2,12);const rng=createRng(8);let up=0;for(let i=0;i<4000;i++){const m=measureAlong(zeros(1),0,Math.PI/3,rng);if(!m.bit)up++;expect(measureAlong(m.state,0,Math.PI/3,rng).bit).toBe(m.bit);}expect(up/4000).toBeCloseTo(.75,1);});
 it('refuses bad sizes and qubits',()=>{expect(()=>zeros(11)).toThrow('size');expect(()=>applyGate(zeros(2),GATES.X,0,[0])).toThrow('qubit');});
});

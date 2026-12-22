import {it,expect} from 'vitest';
import {unitCircle,harmonic} from './models';
it.each(Array.from({length:25},(_,i)=>i*Math.PI/12))('unit circle at %s obeys identity',angle=>{const p=unitCircle(angle);expect(p.x**2+p.y**2).toBeCloseTo(1,12);});
it('cardinal angles and domain are explicit',()=>{expect(unitCircle(Math.PI/2).x).toBeCloseTo(0,12);expect(unitCircle(Math.PI/2).y).toBeCloseTo(1,12);expect(()=>unitCircle(100)).toThrow();});
it.each(Array.from({length:25},(_,i)=>i/4))('harmonic model at %ss conserves energy and obeys force and independent differential check',time=>{const s=harmonic(1,2,8,time),h=1e-5;expect(s.energy).toBeCloseTo(4,10);expect(s.mass*s.acceleration).toBeCloseTo(-s.spring*s.x,10);if(time>0){const lo=harmonic(1,2,8,time-h),hi=harmonic(1,2,8,time+h);expect((hi.x-lo.x)/(2*h)).toBeCloseTo(s.velocity,7);expect((hi.velocity-lo.velocity)/(2*h)).toBeCloseTo(s.acceleration,7);}});
it('quarter-cycle and invalid parameters',()=>{const s=harmonic(1,1,4,Math.PI/4);expect(s.x).toBeCloseTo(0,10);expect(s.velocity).toBeCloseTo(-2,10);expect(()=>harmonic(1,0,4,0)).toThrow();expect(()=>harmonic(NaN,1,4,0)).toThrow();});

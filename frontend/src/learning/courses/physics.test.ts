import {it,expect} from 'vitest';
import {experiments} from '../../experiments/registry';
import {createRuntime} from '../../experiments/runtime';
import {physicsSnapshot} from './PhysicsSnapshot';
import {validateContext} from '../../learningContext/context';
import {AU,YEAR,G} from '../../experiments/kepler';
import {course,courses} from './catalog';
const vec=(v:unknown)=>v as {x:number;y:number};
it('all six actual engines and the analytic oscillator have stable complete declarations',()=>{for(const id of [...experiments.map(e=>e.id),'harmonic-motion']){const c=course(id)!;expect(c).toBeTruthy();expect(c.objectives.length).toBeGreaterThan(0);expect(c.completionPolicy).toBe('verified-prediction+changed-model+verified-practice');expect(c.assumptions['zh-CN']).toBeTruthy();}expect(new Set(courses.map(c=>c.id)).size).toBe(courses.length);});
it.each(experiments.map(e=>[e.id]))('%s snapshots use actual engine results, independent formulas, normalized units and no model mutation',id=>{
 const r=createRuntime(id),before=r.store.getState(),snap=physicsSnapshot(r.engine,before,'en'),p=before.parameters as Record<string,any>;
 expect(validateContext(snap.context)).toEqual(snap.context);expect(snap.context.activityId).toBe(id);expect(r.store.getState()).toBe(before);let prediction:number,practice:number;
 if(id==='uniform-electric-field'){prediction=p.charge*p.field.y/p.mass;practice=2*prediction;}
 else if(id==='lorentz-force-2d'){prediction=-p.charge*p.initialVelocity.x*p.magneticFieldZ*1e9;practice=Math.hypot(p.charge*(p.field.x+p.initialVelocity.y*p.magneticFieldZ)/p.mass,p.charge*(p.field.y-p.initialVelocity.x*p.magneticFieldZ)/p.mass);}
 else if(id==='multi-zone-em'){const active=p.regions.filter((z:any)=>z.enabled&&p.initialPosition.x>=z.geometry.x&&p.initialPosition.x<z.geometry.x+z.geometry.width&&p.initialPosition.y>=z.geometry.y&&p.initialPosition.y<z.geometry.y+z.geometry.height);prediction=active.length;practice=p.charge/p.mass*active.reduce((sum:number,z:any)=>sum+z.electric_field.y-p.initialVelocity.x*z.magnetic_field.z,0);}
 else if(id==='double-slit-interference'){prediction=1;practice=p.wavelength*p.screenDistance/p.slitSeparation*1000;}
 else if(id==='kepler-orbital-mechanics'){prediction=p.semimajorAxis*(1-p.eccentricity)/AU;practice=2*Math.PI*Math.sqrt(p.semimajorAxis**3/(G*(p.centralMass+p.orbitingMass)))/YEAR;}
 else{prediction=p.massA*p.velocityA.x+p.massB*p.velocityB.x;const vx=((p.massA-p.restitution*p.massB)*p.velocityA.x+(1+p.restitution)*p.massB*p.velocityB.x)/(p.massA+p.massB);practice=p.dimensions===1?vx:vec(before.observables.post_velocityA).x;}
 expect(snap.prediction.expected).toBeCloseTo(prediction,10);expect(snap.practice.expected).toBeCloseTo(practice,10);expect(snap.context.facts).not.toHaveProperty('editorCode');expect(()=>validateContext({...snap.context,facts:{...snap.context.facts,apiKey:'forbidden'}})).toThrow();r.destroy();
});

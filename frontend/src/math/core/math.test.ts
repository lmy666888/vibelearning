import {describe,it,expect} from 'vitest';
import {validateFunction,defaultFunction,valueAt,derivativeAt,limitAt,rootsIn,continuousInterval,families,type Family} from './functions';
import {slopes,integrate,analyticIntegral,methods} from './calculus';
import {cellRegions,sampleCurve,initialViewport,boundViewport,niceTicks,zoom,pan,buildScene} from '../visualization/scene';
import {initialMath,validateMath,createMathWorkspace,lessonSetup,lessonEvidence,MATH_KEY} from '../state';
import {topics,topic,recommendedTopics} from '../curriculum';
import {computeMath,mathModels} from '../models';
import {createJourney,decodeProgress,emptyProgress,PROGRESS_KEY} from '../../learning/progress';
const f=(family:Family,patch={})=>validateFunction({...defaultFunction,family,...patch});
const near=(actual:number|null,expected:number,tol=1e-10)=>{expect(actual).not.toBeNull();expect(Math.abs(actual!-expected)).toBeLessThanOrEqual(tol);};
describe('analytical differentiation and chain rule',()=>{
 it.each<[Family,number,number]>([['constant',2,0],['linear',2,1],['quadratic',2,4],['cubic',2,12],['sin',.4,Math.cos(.4)],['cos',.4,-Math.sin(.4)],['exp',.4,Math.exp(.4)],['log',2,.5],['absolute',-2,-1],['reciprocal',2,-.25],['removable',2,1],['jump',2,0]])('%s derivative at %s',(family,x,expected)=>near(derivativeAt(f(family),x),expected));
 it.each(families)('%s chain rule with negative input scale',family=>{const p=f(family,{amplitude:-2,scale:-.5,shift:1,offset:3}),x=-3,h=1e-5;const a=valueAt(p,x-h),b=valueAt(p,x+h),d=derivativeAt(p,x);if(a!==null&&b!==null&&d!==null)near((b-a)/(2*h),d,2e-8);});
 it('x² difference quotient converges with explicit O(h) error',()=>{const errors=[1,.1,.01,.001].map(h=>Math.abs(slopes(f('quadratic'),1,h).numerical!-2));for(let i=1;i<errors.length;i++)near(errors[i]/errors[i-1],.1,1e-9);});
 it.each([0,1e-12,-1e-12])('withholds unsafe numerical quotient h=%s',h=>expect(slopes(f('quadratic'),1,h).numerical).toBeNull());
 it('absolute cusp has finite function limit but no derivative',()=>{const p=f('absolute');expect(derivativeAt(p,0)).toBeNull();near(slopes(p,0,.01).left,-1);near(slopes(p,0,.01).right,1);expect(limitAt(p,0).twoSided).toEqual({kind:'finite',value:0});});
 it('zero amplitude / zero scale degenerate absolute functions are differentiable',()=>{near(derivativeAt(f('absolute',{amplitude:0}),0),0);near(derivativeAt(f('absolute',{scale:0}),2),0);});
 it('removable hole retains exclusion despite stable simplified evaluation',()=>{const p=f('removable');expect(valueAt(p,1)).toBeNull();expect(derivativeAt(p,1)).toBeNull();expect(limitAt(p,1).twoSided).toEqual({kind:'finite',value:2});near(valueAt(p,1+1e-10),2+1e-10);});
 it('negative-scale jump reverses one-sided values and has no two-sided limit',()=>{const r=limitAt(f('jump',{scale:-2,amplitude:3,offset:1}),0);expect(r.left).toEqual({kind:'finite',value:4});expect(r.right).toEqual({kind:'finite',value:-2});expect(r.twoSided.kind).toBe('does_not_exist');expect(derivativeAt(f('jump'),0)).toBeNull();});
 it('log boundary and reciprocal pole expose side-specific unbounded/domain behavior',()=>{expect(valueAt(f('log'),0)).toBeNull();expect(valueAt(f('log'),-1)).toBeNull();expect(limitAt(f('log'),0).left.kind).toBe('outside_domain');expect(limitAt(f('log'),0).right.kind).toBe('negative_infinity');expect(limitAt(f('reciprocal'),0).left.kind).toBe('negative_infinity');expect(limitAt(f('reciprocal'),0).right.kind).toBe('positive_infinity');});
});
describe('finite bounded allowlist',()=>{
 it.each([NaN,Infinity,-Infinity,undefined,'1',1e100])('rejects non-finite / invalid parameters %s',amplitude=>expect(()=>validateFunction({...defaultFunction,amplitude})).toThrow());
 it.each([{family:'eval'}, {scale:.000001},{shift:11},{amplitude:-11},{scale:6},{offset:11},{extra:'code'}])('rejects bounds / arbitrary model properties %j',patch=>expect(()=>validateFunction({...defaultFunction,...patch})).toThrow());
 it.each(families)('%s extreme approved parameters produce finite or explicit null outputs',family=>{for(const scale of [-5,0,.05,5])for(const amplitude of [-10,0,10])for(const x of [-20,0,20]){const p=f(family,{scale,amplitude,shift:10,offset:-10}),y=valueAt(p,x),d=derivativeAt(p,x);expect(y===null||Number.isFinite(y)).toBe(true);expect(d===null||Number.isFinite(d)).toBe(true);}});
 it('exponential overflow is explicitly undefined',()=>expect(valueAt(f('exp',{scale:5}),1e6)).toBeNull());
 it('zero input scale does not erase an undefined base domain',()=>{expect(valueAt(f('log',{scale:0}),1)).toBeNull();expect(valueAt(f('reciprocal',{scale:0}),1)).toBeNull();near(valueAt(f('exp',{scale:0,amplitude:2,offset:3}),1),5);});
});
describe('roots and intercepts',()=>{
 it.each<[Family,number[]]>([['quadratic',[-2,2]],['absolute',[-4,4]],['linear',[4]],['cubic',[Math.cbrt(4)]],['exp',[Math.log(4)]],['log',[Math.exp(4)]],['reciprocal',[.25]],['removable',[3]]])('%s transformed roots',(family,expected)=>{const p=f(family,{offset:-4}),r=rootsIn(p,-90,90);expect(r.values.length).toBe(expected.length);r.values.forEach((x,i)=>{near(x,expected[i]);near(valueAt(p,x),0,1e-9);});});
 it('periodic roots are bounded and deduplicated',()=>{const r=rootsIn(f('sin',{scale:5}),-90,90);expect(r.values.length).toBeLessThanOrEqual(128);expect(r.truncated).toBe(true);for(const x of r.values)near(valueAt(f('sin',{scale:5}),x),0,1e-12);});
 it('never supplies an excluded removable root',()=>expect(rootsIn(f('removable',{offset:-2}),-2,3).values).toEqual([]));
 it('identifies non-isolated zeros on a partial log domain',()=>expect(rootsIn(f('log',{amplitude:0}),-4,4).notIsolated).toBe(true));
});
describe('quadrature, orientation and geometric area',()=>{
 it.each(methods)('constant exactness / reversed bounds: %s',method=>{const p=f('constant',{amplitude:2,offset:1});near(integrate(p,-2,4,7,method).signed,18);near(integrate(p,4,-2,7,method).signed,-18);near(integrate(p,4,-2,7,method).geometric,18);});
 it.each(['midpoint','trapezoid'] as const)('linear exactness with %s',method=>near(integrate(f('linear',{amplitude:3,offset:-2}),-1,2,9,method).signed,-1.5));
 it.each(methods)('quadratic convergence / signed reversal: %s',method=>{const p=f('quadratic'),a=integrate(p,0,1,8,method),b=integrate(p,0,1,64,method);expect(b.error!).toBeLessThan(a.error!);near(integrate(p,1,0,64,method).signed,-b.signed!);near(integrate(p,1,0,64,method).geometric,b.geometric!);});
 it('midpoint x² error has analytical 1/(12n²) reference',()=>{for(const n of [1,4,16,64,256])near(integrate(f('quadratic'),0,1,n,'midpoint').error,1/(12*n*n),1e-14);});
 it('geometric area differs from absolute signed integral, including a crossing trapezoid',()=>{const r=integrate(f('linear'),-1,1,1,'trapezoid');near(r.signed,0);near(r.geometric,1);});
 it.each<[Family,number,number,number]>([['sin',0,Math.PI,2],['cos',0,Math.PI/2,1],['exp',0,1,Math.E-1],['log',1,Math.E,1],['reciprocal',1,2,Math.LN2],['absolute',-1,1,1],['removable',2,3,3.5],['cubic',0,2,4]])('%s antiderivative reference',(family,a,b,expected)=>near(analyticIntegral(f(family),a,b),expected));
 it('negative chain scale and offset are included in analytical integration',()=>near(analyticIntegral(f('quadratic',{amplitude:2,scale:-2,shift:1,offset:3}),0,2),34/3));
 it.each(['log','reciprocal','removable','jump'] as const)('rejects interval crossing known discontinuity: %s',family=>{const p=f(family);expect(continuousInterval(p,-2,2)).toBe(false);expect(integrate(p,-2,2,5,'midpoint')).toMatchObject({valid:false,signed:null,cells:[]});});
 it('rejects holes even if none of the chosen midpoint samples hits them',()=>expect(integrate(f('reciprocal'),-1,1,2,'midpoint').valid).toBe(false));
 it('zero-width valid interval integrates to zero',()=>near(integrate(f('quadratic'),1,1,8,'left').signed,0));
 it.each([0,257,1.5,NaN,Infinity])('subdivision bound %s',n=>expect(()=>integrate(f('quadratic'),0,1,n,'midpoint')).toThrow());
});
describe('renderer geometry and segmentation',()=>{
 it.each(['reciprocal','removable','jump','log','absolute'] as const)('never connects across %s break',family=>{const p=f(family),cut=family==='removable'?1:0;for(const derivative of [false,true])for(const c of sampleCurve(p,initialViewport,derivative)){expect(c.points.every(p=>Number.isFinite(p.y))).toBe(true);expect(c.points.some(p=>p.x<cut)&&c.points.some(p=>p.x>cut)).toBe(false);}});
 it('main graph workload is bounded, viewport pan/zoom is clamped',()=>{const s=initialMath();s.topic='math-integrals';s.subdivisions=256;const scene=buildScene(s);expect(scene.regions.length).toBe(256);expect(scene.curves.flatMap(c=>c.points).length).toBeLessThan(620);expect(zoom(initialViewport,1e10).spanX).toBe(80);expect(pan(initialViewport,1e8,-1e8)).toMatchObject({cx:50,cy:-50});expect(boundViewport({...initialViewport,spanY:0}).spanY).toBe(.5);expect(niceTicks(-90,90).length).toBeLessThanOrEqual(24);});
 it('curriculum maps only implemented topics to executable model adapters',()=>{for(const t of topics){const s={...initialMath(),topic:t.id};expect(computeMath(s).scene.curves.length).toBeGreaterThan(0);expect(mathModels[t.modelId].id).toBe(t.modelId);expect(t.availability).toBe('implemented');}expect(()=>mathModels['differential-v1'].compute(initialMath())).toThrow();expect(()=>topic('fourier')).toThrow();expect(recommendedTopics('graduate')).toEqual([]);});
});
const memory=()=>{const data=new Map<string,string>();return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};};
describe('workspace / progress compatibility',()=>{
 it('preserves Math context and stage after reload',()=>{const storage=memory(),w=createMathWorkspace(()=>storage);w.load();w.update({stage:'undergraduate',a:2,topic:'math-derivatives',model:f('sin')});const next=createMathWorkspace(()=>storage);next.load();expect(next.store.getState().state).toMatchObject({stage:'undergraduate',a:2,topic:'math-derivatives',model:{family:'sin'}});});
 it.each(['{"version":99}','broken',JSON.stringify({...initialMath(),a:Infinity})])('unknown/damaged workspace is not clobbered: %s',raw=>{const storage=memory();storage.setItem(MATH_KEY,raw);const w=createMathWorkspace(()=>storage);w.load();w.update({a:2});expect(w.store.getState().blocked).toBe(true);expect(storage.getItem(MATH_KEY)).toBe(raw);w.reset();expect(w.store.getState().blocked).toBe(false);});
 it('invalid edits retain the last valid model',()=>{const w=createMathWorkspace(()=>memory());w.update({model:{...defaultFunction,amplitude:NaN}});expect(w.store.getState().state.model).toEqual(defaultFunction);expect(w.store.getState().error).toBe('invalid_number');expect(()=>validateMath({...initialMath(),subdivisions:1.2})).toThrow();});
 it('explicit v1→v2 migration preserves old lessons and drafts and adds only empty Math progress',()=>{const storage=memory(),old={version:1,mode:'guided',lessons:{cs:{step:6,prediction:true,observed:true,practice:true,check:true,completed:true},physics:{...emptyProgress().lessons.physics}}};storage.setItem(PROGRESS_KEY,JSON.stringify(old));storage.setItem('draft','untouched');const j=createJourney(()=>storage);j.load();const p=j.store.getState().progress;expect(p.version).toBe(2);expect(p.lessons.cs).toEqual(old.lessons.cs);expect(p.lessons.physics).toEqual(old.lessons.physics);expect(p.lessons.mathFunctions.completed).toBe(false);expect(JSON.parse(storage.getItem(PROGRESS_KEY)!).version).toBe(2);expect(storage.getItem('draft')).toBe('untouched');});
 it('future versions remain untouched and blocked',()=>{const storage=memory();storage.setItem(PROGRESS_KEY,'{"version":3}');const j=createJourney(()=>storage);j.load();j.update('mathFunctions',{step:1});expect(j.store.getState().blocked).toBe(true);expect(storage.getItem(PROGRESS_KEY)).toBe('{"version":3}');expect(()=>decodeProgress('{"version":3}')).toThrow();});
 it.each(topics)('$id activity requires actual target parameter changes',t=>{const s={...initialMath(),...lessonSetup(t.id)};expect(lessonEvidence(s)).toBe(false);if(t.id==='math-functions')s.probe=2;else if(t.id==='math-derivatives')s.h=.5;else s.subdivisions=4;expect(lessonEvidence(s)).toBe(true);});
});

it('cross-axis trapezoids have independently signed shaded regions',()=>{const r=cellRegions({left:-1,right:1,heightLeft:-1,heightRight:1,kind:'trapezoid'},0);expect(r).toHaveLength(2);expect(r.map(x=>x.negative)).toEqual([true,false]);expect(r[0].points[2]).toEqual({x:0,y:0});});
it('failed v1 migration persistence retains original bytes and usable in-memory progress',()=>{const old=JSON.stringify({version:1,mode:'free',lessons:{cs:emptyProgress().lessons.cs,physics:emptyProgress().lessons.physics}});const j=createJourney(()=>({getItem:()=>old,setItem:()=>{throw Error('quota');}}));j.load();expect(j.store.getState().saveError).toBe(true);expect(j.store.getState().progress.version).toBe(2);expect(j.store.getState().blocked).toBe(false);});

it.each< [Family,number,number] >([['quadratic',2,36],['sin',2,6*Math.cos(3)],['cos',2,-6*Math.sin(3)],['exp',2,6*Math.exp(3)],['log',2,2]])('independent transformed %s analytical chain-rule reference',(family,x,expected)=>near(derivativeAt(f(family,{amplitude:2,scale:3,shift:1,offset:-4}),x),expected,1e-10));
it.each< [Family,number,number] >([['sin',0,Math.PI],['exp',0,1],['log',1,2]])('%s smooth midpoint refinement reduces reference error',(family,a,b)=>{const p=f(family);expect(integrate(p,a,b,128,'midpoint').error!).toBeLessThan(integrate(p,a,b,8,'midpoint').error!);});

it('records bounded deterministic model work without a timing SLA',()=>{const times:number[]=[];for(let i=0;i<120;i++){const state={...initialMath(),topic:topics[i%topics.length].id,probe:(i%40)/10,subdivisions:256};const start=performance.now();const result=computeMath(state);times.push(performance.now()-start);expect(result.scene.regions.length).toBeLessThanOrEqual(512);}console.log('M3_MODEL_OBSERVATION',JSON.stringify({runs:times.length,meanMs:times.reduce((a,b)=>a+b,0)/times.length,maxMs:Math.max(...times),scope:'local pure model+scene+analysis; not browser frame time'}));});

it('zero-amplitude jump is the continuous constant offset, unlike a reciprocal hole',()=>{near(integrate(f('jump',{amplitude:0,offset:2}),-1,1,8,'midpoint').signed,4);expect(integrate(f('reciprocal',{amplitude:0,offset:2}),-1,1,8,'midpoint').valid).toBe(false);});

it('withheld near-zero secants cannot produce journey observation evidence',()=>{const s={...initialMath(),...lessonSetup('math-derivatives'),h:1e-9};expect(lessonEvidence(s)).toBe(false);expect(lessonEvidence(s,true)).toBe(false);expect(lessonEvidence({...s,h:.01},true)).toBe(true);});

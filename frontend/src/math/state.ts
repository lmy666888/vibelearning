import {learningStorage} from '../sync/scope';
import {createStore} from 'zustand/vanilla';
import {validateFunction,defaultFunction,finite,type FunctionModel} from './core/functions';
import {methods,type Method} from './core/calculus';
import {initialViewport,boundViewport,type Viewport} from './core/viewport';
import {topic,stages,type TopicId,type Stage} from './curriculum';
export interface MathState {version:1;topic:TopicId;model:FunctionModel;viewport:Viewport;probe:number;a:number;h:number;lower:number;upper:number;subdivisions:number;method:Method;showDerivative:boolean;stage:Stage|'unspecified'}
export const MATH_KEY='vibelearning.math.workspace.v1';
export const initialMath=():MathState=>({version:1,topic:'math-functions',model:{...defaultFunction},viewport:{...initialViewport},probe:1,a:1,h:1,lower:0,upper:2,subdivisions:8,method:'midpoint',showDerivative:true,stage:'unspecified'});
export function validateMath(value:unknown):MathState{
 if(!value||typeof value!=='object')throw Error('invalid_workspace');const s=value as MathState;
 if(Object.keys(s).sort().join()!==Object.keys(initialMath()).sort().join()||s.version!==1||typeof s.showDerivative!=='boolean'||!['unspecified',...stages].includes(s.stage)||!methods.includes(s.method))throw Error('invalid_workspace');topic(s.topic);
 const model=validateFunction(s.model);for(const k of ['probe','a','lower','upper'] as const)finite(s[k],-20,20);finite(s.h,-2,2);finite(s.subdivisions,1,256);if(!Number.isInteger(s.subdivisions))throw Error('invalid_subdivisions');
 if(!s.viewport||Object.keys(s.viewport).sort().join()!=='cx,cy,spanX,spanY')throw Error('invalid_viewport');for(const v of Object.values(s.viewport))finite(v,-100,100);const viewport=boundViewport(s.viewport);if(Object.keys(viewport).some(k=>viewport[k as keyof Viewport]!==s.viewport[k as keyof Viewport]))throw Error('invalid_viewport');
 return {...s,model,viewport};
}
export function createMathWorkspace(storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>learningStorage()){
 const backing=storage();
 const store=createStore(()=>({state:initialMath(),loaded:false,blocked:false,error:''}));
 return {store,load(){if(store.getState().loaded)return;try{const raw=backing.getItem(MATH_KEY);if(raw!==null){if(raw.length>8192)throw Error();store.setState({state:validateMath(JSON.parse(raw))});}store.setState({loaded:true});}catch{store.setState({loaded:true,blocked:true,error:'storage_blocked'});}},
 update(patch:Partial<MathState>){try{const state=validateMath({...store.getState().state,...patch});let error=store.getState().blocked?'storage_blocked':'';if(!store.getState().blocked)try{backing.setItem(MATH_KEY,JSON.stringify(state));}catch{error='save_error';}store.setState({state,error});}catch(e){store.setState({error:e instanceof Error?e.message:'invalid_number'});}},
 reset(){store.setState({state:initialMath(),blocked:false,error:''});this.update({});}};
}
export function lessonSetup(id:TopicId,practice=false):Partial<MathState>{
 const common={model:{...defaultFunction},viewport:{...initialViewport},probe:1};
 return id==='math-functions'?{...common,topic:id,model:{...defaultFunction,shift:practice?0:2}}:id==='math-derivatives'?{...common,viewport:{cx:1,cy:1.5,spanX:4,spanY:6},topic:id,a:1,h:practice?.1:1,showDerivative:true}:{...common,viewport:{cx:.5,cy:.5,spanX:1.6,spanY:1.6},topic:id,lower:0,upper:1,subdivisions:practice?16:2,method:'midpoint'};
}
export function lessonEvidence(s:MathState,practice=false):boolean{
 const p=s.model;if(p.family!=='quadratic'||p.amplitude!==1||p.scale!==1||p.offset!==0)return false;
 if(s.topic==='math-functions')return p.shift===(practice?-2:2)&&Math.abs(s.probe-p.shift)<1e-10;
 if(p.shift!==0)return false;if(s.topic==='math-derivatives')return practice?s.a===1&&s.h>=1e-7&&s.h<=.01:Math.abs(s.h)>=1e-7&&Math.abs(s.h)<=.5;
 return s.lower===0&&s.upper===1&&s.method==='midpoint'&&s.subdivisions===(practice?64:4);
}
/** Bounded platform-owned inspection animation. */
export function animatedProbe(elapsed:number):number{return -4+(elapsed%8000)/1000;}

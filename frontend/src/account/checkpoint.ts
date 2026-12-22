import {valueAt,type FunctionModel} from '../math/core/functions';
/** Local provisional assessment mirrors safe model semantics; server independently checks it. */
export function checkpointAnswer(id:string,cp:Record<string,unknown>,practice:boolean):number{
 if(id==='ml-attention'){
 const q=cp.q as number[],k=cp.k as number[],v=cp.v as number[],row=cp.row as number;
 const scores=[0,1].map(j=>q[row*2]*k[j*2]/Math.SQRT2+q[row*2+1]*k[j*2+1]/Math.SQRT2);
 if(cp.causal&&row===0)scores[1]=-Infinity;const e=scores.map(x=>Math.exp(x-Math.max(...scores))),weights=e.map(x=>x/(e[0]+e[1]));return practice?weights[0]*v[0]+weights[1]*v[2]:weights[0];
 }
 if(id==='uniform-electric-field'){const p=cp.parameters as {charge:number;mass:number;field:{y:number}};return (practice?2:1)*p.charge*p.field.y/p.mass;}
 if(id==='reverse-linked-list'){const a=cp.values as number[];return a.length?a[practice?0:a.length-1]:0;}
 if(practice)return 2.01;
 const a=cp.a as number,h=cp.h as number,m=cp.model as FunctionModel,l=valueAt(m,a),r=valueAt(m,a+h);if(l===null||r===null||Math.abs(h)<1e-7)throw Error('undefined_secant');return (r-l)/h;
}

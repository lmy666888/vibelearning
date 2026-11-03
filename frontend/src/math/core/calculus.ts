import {finite,valueAt,derivativeAt,continuousInterval,type FunctionModel} from './functions';
export interface SlopeComparison {point:number|null;neighbor:number|null;numerical:number|null;analytical:number|null;left:number|null;right:number|null}
export function slopes(p:FunctionModel,a:number,h:number):SlopeComparison{
 finite(a,-20,20);finite(h,-2,2);const point=valueAt(p,a),neighbor=valueAt(p,a+h),leftValue=valueAt(p,a-Math.abs(h));const delta=Math.abs(h);
 const quotient=(v:number|null,w:number|null,d:number)=>v===null||w===null||Math.abs(d)<1e-7?null:Number.isFinite((w-v)/d)?(w-v)/d:null;
 return {point,neighbor,numerical:quotient(point,neighbor,h),analytical:derivativeAt(p,a),left:quotient(leftValue,point,delta),right:quotient(point,valueAt(p,a+delta),delta)};
}
export const methods=['left','right','midpoint','trapezoid'] as const;
export type Method=typeof methods[number];
export interface Cell {left:number;right:number;heightLeft:number;heightRight:number;kind:'rectangle'|'trapezoid'}
export interface IntegralResult {valid:boolean;reason:'ok'|'undefined_interval'|'nonfinite_result';signed:number|null;geometric:number|null;reference:number|null;error:number|null;cells:Cell[]}
function primitive(f:FunctionModel['family'],u:number):number{switch(f){case 'constant':return u;case 'linear':return u*u/2;case 'quadratic':return u**3/3;case 'cubic':return u**4/4;case 'sin':return -Math.cos(u);case 'cos':return Math.sin(u);case 'exp':return Math.exp(u);case 'log':return u*Math.log(u)-u;case 'absolute':return u*Math.abs(u)/2;case 'reciprocal':return Math.log(Math.abs(u));case 'removable':return u*u/2+u;case 'jump':return Math.abs(u);}}
export function analyticIntegral(p:FunctionModel,a:number,b:number):number|null{
 if(!continuousInterval(p,a,b))return null;if(p.scale===0){const v=valueAt(p,a);return v===null?null:v*(b-a);}
 // Constant offset is evaluated separately; a collapsed transformed interval uses midpoint fallback.
 const ua=p.scale*(a-p.shift),ub=p.scale*(b-p.shift);const result=p.amplitude/p.scale*(primitive(p.family,ub)-primitive(p.family,ua))+p.offset*(b-a);
 return Number.isFinite(result)?result:null;
}
export function integrate(p:FunctionModel,a:number,b:number,n:number,method:Method):IntegralResult{
 finite(a,-20,20);finite(b,-20,20);finite(n,1,256);if(!Number.isInteger(n)||!methods.includes(method))throw Error('invalid_subdivisions');
 const invalid=(reason:IntegralResult['reason']):IntegralResult=>({valid:false,reason,signed:null,geometric:null,reference:null,error:null,cells:[]});
 if(!continuousInterval(p,a,b))return invalid('undefined_interval');
 const lo=Math.min(a,b),hi=Math.max(a,b),dx=(hi-lo)/n,orientation=a<=b?1:-1,cells:Cell[]=[];let sum=0,area=0,compensation=0;
 for(let i=0;i<n;i++){
  const left=lo+i*dx,right=lo+(i+1)*dx;let vl=valueAt(p,method==='left'?left:method==='right'?right:(left+right)/2),vr=vl;
  if(method==='trapezoid'){vl=valueAt(p,left);vr=valueAt(p,right);}if(vl===null||vr===null)return invalid('nonfinite_result');
  const term=dx*(vl+vr)/2-compensation,next=sum+term;compensation=(next-sum)-term;sum=next;
  area+=method==='trapezoid'&&vl*vr<0?dx*(vl*vl+vr*vr)/(2*(Math.abs(vl)+Math.abs(vr))):dx*(Math.abs(vl)+Math.abs(vr))/2;
  cells.push({left,right,heightLeft:vl,heightRight:vr,kind:method==='trapezoid'?'trapezoid':'rectangle'});
 }
 if(!Number.isFinite(sum)||!Number.isFinite(area))return invalid('nonfinite_result');
 const signed=orientation*sum,reference=analyticIntegral(p,a,b);return {valid:true,reason:'ok',signed,geometric:area,reference,error:reference===null?null:Math.abs(signed-reference),cells};
}
export function convergence(p:FunctionModel,a:number,b:number,method:Method){return [4,8,16,32,64,128,256].map(n=>{const r=integrate(p,a,b,n,method);return {n,value:r.signed,error:r.error};});}

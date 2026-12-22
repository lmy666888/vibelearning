/** 2→2 tanh→1 sigmoid, binary cross-entropy. Exactly nine learnable parameters. */
import {bounded} from '../math/multivariable/core';
export const neuronIds=['input-0','input-1','hidden-0','hidden-1','output-0'] as const;
export const weightIds=['w00','w01','w10','w11','b0','b1','v0','v1','bo'] as const;
export type WeightId=typeof weightIds[number];
export type Parameters=Record<WeightId,number>;
export const initialParameters:Parameters={w00:.4,w01:-.3,w10:.2,w11:.5,b0:.1,b1:-.2,v0:.7,v1:-.6,bo:.05};
export function validateParameters(raw:unknown):Parameters{if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).sort().join()!==[...weightIds].sort().join())throw Error('INVALID_NETWORK_SIZE');const p=raw as Parameters;for(const key of weightIds)bounded(p[key],-20,20);return {...p};}
const sigmoid=(z:number)=>z>=0?1/(1+Math.exp(-z)):Math.exp(z)/(1+Math.exp(z));
export function forward(raw:Parameters,x:readonly [number,number],target:number){const p=validateParameters(raw);if(x.length!==2)throw Error('INVALID_NETWORK_SIZE');x.forEach(v=>bounded(v,-2,2));if(target!==0&&target!==1)throw Error('INVALID_TARGET');const z=[p.w00*x[0]+p.w01*x[1]+p.b0,p.w10*x[0]+p.w11*x[1]+p.b1] as const,h=z.map(Math.tanh),logit=p.v0*h[0]+p.v1*h[1]+p.bo,output=sigmoid(logit),loss=Math.max(logit,0)-logit*target+Math.log1p(Math.exp(-Math.abs(logit)));return {z,h,logit,output,loss};}
export function backward(p:Parameters,x:readonly [number,number],target:number){const f=forward(p,x,target),delta=f.output-target,dz=f.h.map((h,i)=>delta*(i?p.v1:p.v0)*(1-h*h));const gradients:Parameters={w00:dz[0]*x[0],w01:dz[0]*x[1],w10:dz[1]*x[0],w11:dz[1]*x[1],b0:dz[0],b1:dz[1],v0:delta*f.h[0],v1:delta*f.h[1],bo:delta};return {...f,delta,dz,gradients};}
export function update(p:Parameters,x:readonly [number,number],target:number,rate:number){bounded(rate,.001,1);const b=backward(p,x,target);return validateParameters(Object.fromEntries(weightIds.map(k=>[k,p[k]-rate*b.gradients[k]])));}
export function validationLoss(p:Parameters){const rows=[[[0,0],0],[[0,1],1],[[1,0],1],[[1,1],0]] as const;return rows.reduce((sum,[x,y])=>sum+forward(p,x,y).loss,0)/rows.length;}

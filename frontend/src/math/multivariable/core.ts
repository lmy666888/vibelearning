/** Closed, deterministic analytic surfaces shared by Math and ML. No expression evaluation. */
export const surfaces=['bowl','saddle','wave','regression'] as const;
export type SurfaceId=typeof surfaces[number];
export type Point=readonly [number,number];
export function bounded(n:unknown,min=-50,max=50):number{if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)throw Error('INVALID_NUMERICAL_INPUT');return n;}
export function surface(id:SurfaceId,x:number,y:number,scale=1){
 if(!surfaces.includes(id))throw Error('UNKNOWN_SURFACE');bounded(x);bounded(y);bounded(scale,.25,4);
 const base=id==='bowl'?{z:x*x+y*y,g:[2*x,2*y]}:id==='saddle'?{z:x*x-y*y,g:[2*x,-2*y]}:id==='wave'?{z:Math.sin(x)*Math.cos(y),g:[Math.cos(x)*Math.cos(y),-Math.sin(x)*Math.sin(y)]}:{z:2/3*(x-1)**2+y*y,g:[4/3*(x-1),2*y]};
 return {value:scale*base.z,gradient:[scale*base.g[0],scale*base.g[1]] as Point,formula:id==='bowl'?'s(x²+y²)':id==='saddle'?'s(x²−y²)':id==='wave'?'s·sin(x)cos(y)':'s[(2/3)(w−1)²+b²]',convex:id==='bowl'||id==='regression',critical:id==='saddle'?'(0,0): saddle':id==='wave'?'(π/2+kπ, mπ): alternating extrema; (kπ, π/2+mπ): saddles; k,m integers':id==='regression'?'(1,0): unique global minimum':'(0,0): unique global minimum'};
}
export function tangentPlane(id:SurfaceId,at:Point,probe:Point,scale=1){const a=surface(id,...at,scale);return a.value+a.gradient[0]*(probe[0]-at[0])+a.gradient[1]*(probe[1]-at[1]);}
export function directionalDerivative(id:SurfaceId,at:Point,direction:Point,scale=1){const length=Math.hypot(...direction);if(!Number.isFinite(length)||length===0)throw Error('ZERO_DIRECTION');const g=surface(id,...at,scale).gradient;return (g[0]*direction[0]+g[1]*direction[1])/length;}
export interface DescentState {point:Point;iteration:number;history:readonly {point:Point;loss:number}[];status:'ready'|'running'|'converged'|'diverging'|'limit'}
export function initialDescent(id:SurfaceId,point:Point,scale=1):DescentState{return {point:[...point],iteration:0,history:[{point:[...point],loss:surface(id,...point,scale).value}],status:'ready'};}
export function descend(id:SurfaceId,state:DescentState,rate:number,scale=1):DescentState{
 bounded(rate,.001,1.2);if(['converged','diverging','limit'].includes(state.status))return state;if(state.iteration>=256)return {...state,status:'limit'};
 const old=surface(id,...state.point,scale),g=old.gradient;if(Math.hypot(...g)<1e-6)return {...state,status:'converged'};
 const point:Point=[state.point[0]-rate*g[0],state.point[1]-rate*g[1]];
 if(point.some(n=>!Number.isFinite(n)||Math.abs(n)>50))return {...state,status:'diverging'};
 const loss=surface(id,...point,scale).value,history=[...state.history,{point,loss}].slice(-257);
 return {point,iteration:state.iteration+1,history,status:Math.hypot(...surface(id,...point,scale).gradient)<1e-6?'converged':loss>old.value+1e-8?'diverging':'running'};
}

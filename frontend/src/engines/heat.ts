/** Steady heat flow through layers: temperatures behave like voltages, layers like resistors in series. SI units. */
export class HeatError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new HeatError(code);};
/** Thermal conductivity, W/(m·K), typical values. */
export const CONDUCTIVITY={brick:.7,concrete:1.7,foam:.035,glass:1,air:.026,wood:.13,copper:400,steel:50,plastic:.2} as const;
export type MaterialId=keyof typeof CONDUCTIVITY;
export type Layer={d:number;k:number};
/** Wall between two rooms. The air films on both sides count as layers with the transfer coefficients hi and ho, W/(m²·K). */
export function wall(ti:number,to:number,layers:readonly Layer[],hi=8,ho=25){need(hi>0&&ho>0&&layers.length<=10&&layers.every(l=>l.d>=0&&l.k>0),'wall');const R=[1/hi,...layers.map(l=>l.d/l.k),1/ho],total=R.reduce((a,b)=>a+b,0),flux=(ti-to)/total,temps=[ti];for(const r of R)temps.push(temps.at(-1)!-flux*r);
 /** `temps`: room, inner surface, every joint, outer surface, outside. `U` in W/(m²·K). */return {R,total,U:1/total,flux,temps};}
/** Insulation thickness (m) needed to reach a U-value, or 0 if the wall already does. */
export function thickness(U:number,k:number,layers:readonly Layer[],hi=8,ho=25){need(U>0&&k>0,'target');return Math.max(0,(1/U-wall(1,0,layers,hi,ho).total)*k);}
/** Heat loss per metre (W/m) of a pipe or wire of radius r with a cover of outer radius r2. */
export function covered(ts:number,to:number,r:number,r2:number,k:number,h:number){need(r>0&&r2>=r&&k>0&&h>0,'cover');const cover=Math.log(r2/r)/(2*Math.PI*k),film=1/(2*Math.PI*r2*h),loss=(ts-to)/(cover+film);return {cover,film,loss,surface:to+loss*film};}
/** Outer radius with the greatest heat loss. */
export const criticalRadius=(k:number,h:number)=>{need(k>0&&h>0,'cover');return k/h;};

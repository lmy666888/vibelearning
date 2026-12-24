/** Sea floor that spreads from a ridge, cools and sinks. Ages in million years. */
export class PlateError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new PlateError(code);};
/** Times at which the Earth's field turned over; today's direction since the first. */
export const TURNS=[.773,.99,1.07,1.775,1.934,2.595,3.032,3.116,3.207,3.33,3.596] as const;
export const normal=(age:number)=>{need(age>=0&&age<=TURNS.at(-1)!,'age');return TURNS.filter(t=>t<=age).length%2===0;};
/** Speed at which both plates part (mm per year = km per million years) if the floor at this distance from the ridge has this age. */
export const parting=(km:number,age:number)=>{need(km>0&&age>0,'stripe');return 2*km/age;};
/** Mantle and cooling: density, expansion, temperature step, diffusivity (m² per million years), water. */
export const MANTLE={rho:3300,alpha:3.1e-5,dT:1300,kappa:1e-6*3.15576e13,water:1030,ridge:2500} as const;
/** Error function, by its series or continued fraction. */
export function erf(x:number):number{const a=Math.abs(x);if(a>6)return Math.sign(x);if(a<2.5){let t=a,s=a;for(let n=1;n<80;n++){t*=-a*a/n;s+=t/(2*n+1);}return Math.sign(x)*2/Math.sqrt(Math.PI)*s;}let f=0;for(let n=60;n>0;n--)f=n/2/(a+f);return Math.sign(x)*(1-Math.exp(-a*a)/Math.sqrt(Math.PI)/(a+f));}
/** Temperature (°C above the sea bed) at a depth in m below it. */
export const heat=(depth:number,age:number)=>{need(depth>=0&&age>0,'cooling');return MANTLE.dT*erf(depth/(2*Math.sqrt(MANTLE.kappa*age)));};
/** Thickness in km of the stiff plate: where 1100 of 1300 degrees are reached. */
export const stiff=(age:number)=>{need(age>=0,'age');let lo=0,hi=5;while(hi-lo>1e-12){const m=(lo+hi)/2;if(erf(m)<1100/1300)lo=m;else hi=m;}return 2*lo*Math.sqrt(MANTLE.kappa*age)/1000;};
/** How far the floor has sunk below the ridge, m: the column shrinks and floats lower. */
export const sinking=(age:number)=>{need(age>=0,'age');const m=MANTLE;return 2*m.rho*m.alpha*m.dT/(m.rho-m.water)*Math.sqrt(m.kappa*age/Math.PI);};
export const depth=(age:number)=>MANTLE.ridge+sinking(age);
/** Mean depth of an ocean whose floor goes from age 0 to the given age. */
export const meanDepth=(oldest:number)=>MANTLE.ridge+sinking(oldest)*2/3;

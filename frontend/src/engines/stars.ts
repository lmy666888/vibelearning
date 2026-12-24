/** Stars in units of the Sun: brightness, size, colour, mass and lifetime. */
export class StarError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new StarError(code);};
export const SUN_T=5772,SUN_LIFE=10;
export const luminosity=(R:number,T:number)=>{need(R>0&&T>0,'star');return R*R*(T/SUN_T)**4;};
export const radius=(L:number,T:number)=>{need(L>0&&T>0,'star');return Math.sqrt(L)*(SUN_T/T)**2;};
/** Colour index B − V and temperature (Ballesteros, 2012: a star as a black body). */
export const temperature=(bv:number)=>{need(bv>-.6&&bv<4,'colour');return 4600*(1/(.92*bv+1.7)+1/(.92*bv+.62));};
export function colour(T:number){need(T>1800&&T<50000,'temperature');let lo=-.55,hi=3.9;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(temperature(m)>T)lo=m;else hi=m;}return (lo+hi)/2;}
/** Main sequence as simple powers of the mass: L = M^3.5, R = M^0.8. */
export const mainSequence=(M:number)=>{need(M>=.1&&M<=60,'mass');const L=M**3.5,R=M**.8,T=SUN_T*(L/R/R)**.25;return {M,L,R,T,life:SUN_LIFE*M/L};};
/** Mass whose life equals the given age, in billion years. */
export const turnOff=(age:number)=>{need(age>0,'age');return (SUN_LIFE/age)**(1/2.5);};
/** Absolute and apparent magnitude; distance in parsec. */
export const absolute=(L:number)=>{need(L>0,'star');return 4.74-2.5*Math.log10(L);};
export const apparent=(L:number,parsec:number)=>{need(parsec>0,'distance');return absolute(L)+5*Math.log10(parsec/10);};
export const parsecs=(shift:number)=>10**(1+shift/5);

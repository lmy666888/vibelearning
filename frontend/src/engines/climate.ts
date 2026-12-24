/** Energy balance of a planet as a whole: what comes in from the Sun goes out as heat. Temperatures in K unless named °C. */
export class ClimateError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new ClimateError(code);};
export const SIGMA=5.670374419e-8,SUN=1361,ALBEDO=.3;
/** Sunlight kept per m² of the whole sphere. */
export const absorbed=(sun=SUN,albedo=ALBEDO)=>{need(sun>0&&albedo>=0&&albedo<1,'sunlight');return sun*(1-albedo)/4;};
/** Surface under n perfect blankets: each lets sunlight through, swallows all heat and radiates half back. */
export const blankets=(n:number,sun=SUN,albedo=ALBEDO)=>{need(n>=0&&n<=200,'layers');return (absorbed(sun,albedo)*(n+1)/SIGMA)**.25;};
/** One blanket that swallows the share e of the heat. */
export const greenhouse=(e:number,sun=SUN,albedo=ALBEDO)=>{need(e>=0&&e<=1,'share');const surface=(absorbed(sun,albedo)/(SIGMA*(1-e/2)))**.25;return {surface,air:surface/2**.25,up:SIGMA*surface**4,back:e*SIGMA*surface**4/2};};
/** Extra heating by CO₂ (W/m²), logarithmic fit of Myhre and others, 1998. */
export const forcing=(ppm:number,before=278)=>{need(ppm>0&&before>0,'ppm');return 5.35*Math.log(ppm/before);};
/** Final warming (K) for a sensitivity given per doubling. */
export const warming=(ppm:number,perDoubling=3,before=278)=>perDoubling*Math.log2(ppm/before);
/** Planet with ice: the colder, the brighter. Outgoing heat is Budyko's line A + B·T (°C). */
export const ICE={A:203.3,B:2.09,cold:-10,warm:10,icy:.6,bare:.3,heat:2.1e8} as const;
export const iceAlbedo=(T:number)=>T<=ICE.cold?ICE.icy:T>=ICE.warm?ICE.bare:ICE.icy+(ICE.bare-ICE.icy)*(T-ICE.cold)/(ICE.warm-ICE.cold);
/** Net gain in W/m² at T °C with the Sun at the given share of today's strength. */
export const gain=(T:number,sun=1)=>SUN*sun/4*(1-iceAlbedo(T))-ICE.A-ICE.B*T;
/** All temperatures at which the planet can rest; it returns to the stable ones after a push. */
export function rests(sun:number):{T:number;stable:boolean}[]{need(sun>0&&sun<=3,'sun');const S=SUN*sun/4,out:{T:number;stable:boolean}[]=[],cold=(S*(1-ICE.icy)-ICE.A)/ICE.B,warm=(S*(1-ICE.bare)-ICE.A)/ICE.B,k=(ICE.icy-ICE.bare)/(ICE.warm-ICE.cold);
 if(cold<=ICE.cold)out.push({T:cold,stable:true});if(Math.abs(S*k-ICE.B)>1e-12){const T=(ICE.A-S*(1-ICE.icy-k*ICE.cold))/(S*k-ICE.B);if(T>ICE.cold&&T<ICE.warm)out.push({T,stable:S*k<ICE.B});}if(warm>=ICE.warm)out.push({T:warm,stable:true});return out;}
/** Strength of the Sun below which the warm planet freezes, and above which the frozen one melts. */
export const TIPS={freeze:4*(ICE.A+ICE.B*ICE.warm)/(SUN*(1-ICE.bare)),melt:4*(ICE.A+ICE.B*ICE.cold)/(SUN*(1-ICE.icy))};
/** Temperature the planet settles at when it starts at T. */
export function settle(T:number,sun:number){const r=rests(sun),g=gain(T,sun);if(Math.abs(g)<1e-9)return T;const c=r.filter(x=>g>0?x.T>T:x.T<T);return g>0?c[0].T:c.at(-1)!.T;}
/** Follows a slow change of the Sun step by step. */
export const follow=(start:number,suns:readonly number[])=>{let T=start;return suns.map(s=>T=settle(T,s));};

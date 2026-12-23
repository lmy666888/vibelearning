/** Tensile test of a metal: elastic up to the yield stress, then power-law hardening of the true stress. Stress in MPa. */
export class StrengthError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new StrengthError(code);};
export interface Metal {/** Young's modulus. */E:number;yield:number;/** Hardening exponent. */n:number}
/** Example values of the right size for each class of metal; no particular grade. */
export const METALS={steel:{E:200000,yield:250,n:.15},aluminium:{E:69000,yield:100,n:.2},copper:{E:120000,yield:70,n:.35},titanium:{E:110000,yield:800,n:.06}} as const satisfies Record<string,Metal>;
export type MetalId=keyof typeof METALS;
/** True stress at a true strain: E e below the yield point, K eⁿ above, joined without a jump. */
export const trueStress=(m:Metal,e:number)=>{need(e>=0,'strain');const y=m.yield/m.E;return e<=y?m.E*e:m.yield*(e/y)**m.n;};
export const engineering=(m:Metal,e:number)=>trueStress(m,Math.log1p(e))/(1+e);
/** The load is largest where the true strain equals n (Considère); then a neck forms. */
export const neckingStrain=(m:Metal)=>{need(m.n>m.yield/m.E,'hardening');return Math.expm1(m.n);};
export const tensileStrength=(m:Metal)=>engineering(m,neckingStrain(m));
/** Largest engineering stress found by searching the curve, without Considère's rule. */
export const peakLoad=(m:Metal,cells=20000)=>{let best={strain:0,stress:0};for(let i=1;i<=cells;i++){const strain=i/cells,stress=engineering(m,strain);if(stress>best.stress)best={strain,stress};}return best;};
/** Strain that stays after pulling to a strain and letting go. Springback follows Young's modulus. */
export const permanent=(m:Metal,e:number)=>Math.max(0,e-engineering(m,e)/m.E);
/** Stress at which the bar yields again after it has been stretched. */
export const newYield=(m:Metal,e:number)=>Math.max(m.yield,trueStress(m,Math.log1p(e)));
/** Stress that leaves 0.2 % permanent strain. */
export const proof=(m:Metal)=>{let lo=m.yield/m.E,hi=.1;for(let i=0;i<60;i++){const e=(lo+hi)/2;if(permanent(m,e)<.002)lo=e;else hi=e;}return engineering(m,(lo+hi)/2);};
/** Stretch in mm of a bar (length in mm, area in mm²) under a force in N, in the elastic range. */
export const stretch=(m:Metal,force:number,length:number,area:number)=>{const s=force/area;need(s<=m.yield,'elastic');return s/m.E*length;};

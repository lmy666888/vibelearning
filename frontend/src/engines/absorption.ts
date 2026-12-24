/** Light absorbed by coloured solutions (Beer–Lambert law). Concentrations in µmol/L, path in cm, ε in L/(mol·cm). */
import {solve} from './linalg';
export class AbsorptionError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new AbsorptionError(code);};
/** Two invented dyes with bell-shaped absorption bands: peak in nm, width in nm, ε at the peak. */
export const DYES={red:{peak:505,width:32,eps:25000},blue:{peak:625,width:36,eps:40000}} as const;
export type Dye=keyof typeof DYES;
/** Each dye also has a weak second band, so the two spectra overlap. */
export function epsilon(d:Dye,nm:number){const {peak,width,eps}=DYES[d],side=d==='red'?590:470;return eps*(Math.exp(-.5*((nm-peak)/width)**2)+.18*Math.exp(-.5*((nm-side)/45)**2));}
export const absorbance=(eps:number,uM:number,cm=1)=>{need(eps>=0&&uM>=0&&cm>=0,'absorbance');return eps*uM*1e-6*cm;};
export const transmitted=(A:number)=>10**-A;
export const mixture=(red:number,blue:number,nm:number,cm=1)=>absorbance(epsilon('red',nm),red,cm)+absorbance(epsilon('blue',nm),blue,cm);
/** Both concentrations from the absorbance at two wavelengths; null when the wavelengths do not distinguish the dyes. */
export function unmix(nm:readonly [number,number],A:readonly [number,number],cm=1):[number,number]|null{const m=nm.map(w=>[epsilon('red',w)*1e-6*cm,epsilon('blue',w)*1e-6*cm]),det=m[0][0]*m[1][1]-m[0][1]*m[1][0];if(Math.abs(det)<1e-3*Math.max(...m.flat())**2)return null;const x=solve(m,A);return x&&[x[0],x[1]];}
/** What an instrument shows when a share of stray light always reaches the detector. */
export const shown=(A:number,stray:number)=>{need(stray>=0&&stray<1,'stray');return -Math.log10((transmitted(A)+stray)/(1+stray));};

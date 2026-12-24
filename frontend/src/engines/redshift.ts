/** Spectral lines, redshift and the expansion of space. */
export class RedshiftError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new RedshiftError(code);};
export const LIGHT=299792.458;
/** Laboratory wavelengths in air, nm. */
export const LINES=[{id:'K',nm:393.37},{id:'H',nm:396.85},{id:'Hδ',nm:410.17},{id:'Hγ',nm:434.05},{id:'Hβ',nm:486.13},{id:'Mg',nm:517.5},{id:'Na',nm:589.3},{id:'Hα',nm:656.28}] as const;
/** Hydrogen lines that end on the second level (Rydberg formula, vacuum). */
export const balmer=(n:number)=>{need(Number.isInteger(n)&&n>2,'level');return 1e7/(109677.58*(1/4-1/n**2));};
export const shifted=(nm:number,z:number)=>{need(z>-1,'redshift');return nm*(1+z);};
export const redshift=(seen:number,sent:number)=>{need(seen>0&&sent>0,'line');return seen/sent-1;};
/** Speed from the shift by the Doppler formula of relativity, km/s. */
export const recession=(z:number)=>{need(z>-1,'redshift');const q=(1+z)**2;return LIGHT*(q-1)/(q+1);};
/** Shift that brings the most known lines to measured ones; ties go to the smaller error. */
export function identify(seen:readonly number[],max=1.5):{z:number;matched:number}{need(seen.length>0,'lines');let best={z:0,matched:0,error:Infinity};for(const s of seen)for(const l of LINES){const z=s/l.nm-1;if(z<-.01||z>max)continue;let matched=0,error=0;for(const x of seen){const d=Math.min(...LINES.map(q=>Math.abs(q.nm*(1+z)-x)));if(d<1.2){matched++;error+=d;}}if(matched>best.matched||matched===best.matched&&error<best.error)best={z,matched,error};}return {z:best.z,matched:best.matched};}
/** Age for a constant speed, billion years; H in km/s per Mpc. */
export const hubbleTime=(H:number)=>{need(H>0,'hubble');return 977.792/H;};
/** Age with matter and dark energy in flat space; without dark energy it is two thirds of the Hubble time. */
export const age=(H:number,matter=.315)=>{need(matter>0&&matter<=1,'matter');const d=1-matter;return d===0?hubbleTime(H)*2/3:hubbleTime(H)*2/(3*Math.sqrt(d))*Math.asinh(Math.sqrt(d/matter));};
/** Galaxies on a line that spreads by the factor f: distance and speed as seen from number k. */
export const seenFrom=(places:readonly number[],k:number,rate:number)=>{need(k>=0&&k<places.length,'galaxy');return places.map(x=>({d:x-places[k],v:rate*(x-places[k])}));};

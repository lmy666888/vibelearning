/** Crystal structures of metals: packing, neighbours, density and X-ray lines. Lengths in nm. */
import {MASS} from './stoichiometry';
export class CrystalError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new CrystalError(code);};
export type Vec3=[number,number,number];
export type Structure='sc'|'bcc'|'fcc'|'hcp';
/** Cell vectors in units of a, and atoms in fractions of the cell. */
const CA=Math.sqrt(8/3),CELLS:Record<Structure,{axes:[Vec3,Vec3,Vec3];basis:Vec3[]}>={sc:{axes:[[1,0,0],[0,1,0],[0,0,1]],basis:[[0,0,0]]},bcc:{axes:[[1,0,0],[0,1,0],[0,0,1]],basis:[[0,0,0],[.5,.5,.5]]},fcc:{axes:[[1,0,0],[0,1,0],[0,0,1]],basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]]},hcp:{axes:[[1,0,0],[-.5,Math.sqrt(3)/2,0],[0,0,CA]],basis:[[0,0,0],[1/3,2/3,.5]]}};
export const cell=(s:Structure)=>CELLS[s];
const place=(s:Structure,f:Vec3):Vec3=>{const {axes}=CELLS[s];return [0,1,2].map(k=>f[0]*axes[0][k]+f[1]*axes[1][k]+f[2]*axes[2][k]) as Vec3;};
/** Atom positions, in units of a, in cells −n … n around the origin. */
export function lattice(s:Structure,n:number):Vec3[]{need(Number.isInteger(n)&&n>=0&&n<=4,'cells');const out:Vec3[]=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let k=-n;k<=n;k++)for(const b of CELLS[s].basis)out.push(place(s,[b[0]+i,b[1]+j,b[2]+k]));return out;}
/** Counted from the positions, not looked up: atoms per cell, touching neighbours, their distance, and the share of space filled by touching balls. */
export function packing(s:Structure){const d=lattice(s,2).map(p=>Math.hypot(...p)).filter(x=>x>1e-9),near=Math.min(...d),neighbours=d.filter(x=>x<near*1.0001).length,[a,b,c]=CELLS[s].axes,volume=Math.abs(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])),atoms=CELLS[s].basis.length;return {atoms,neighbours,near,volume,filled:atoms*Math.PI*near**3/6/volume};}
/** Volume per atom of structure b relative to a, for atoms of the same radius. */
export const volumeChange=(a:Structure,b:Structure)=>packing(a).filled/packing(b).filled-1;
/** g/cm³ from the cell edge in nm. */
export const density=(s:Structure,element:string,a:number)=>{need(element in MASS&&a>0,'density');const p=packing(s);return p.atoms*MASS[element]/6.02214076e23/(p.volume*(a*1e-7)**3);};
export interface Line {hkl:string;/** Lattice spacing in nm. */d:number;/** Angle 2θ in degrees. */angle:number;sum:number}
/** Lines of a cubic crystal for one wavelength: Bragg's law, without those whose waves cancel. */
export function lines(s:'sc'|'bcc'|'fcc',a:number,wavelength:number,most=8):Line[]{need(a>0&&wavelength>0,'lines');const out:Line[]=[];
 for(let h=0;h<=6;h++)for(let k=0;k<=h;k++)for(let l=0;l<=k;l++){const sum=h*h+k*k+l*l;if(!sum||out.some(x=>x.sum===sum))continue;let re=0,im=0;for(const b of CELLS[s].basis){const q=2*Math.PI*(h*b[0]+k*b[1]+l*b[2]);re+=Math.cos(q);im+=Math.sin(q);}if(Math.hypot(re,im)<1e-9)continue;const d=a/Math.sqrt(sum),x=wavelength/(2*d);if(x<1)out.push({hkl:`${h}${k}${l}`,d,sum,angle:2*Math.asin(x)*180/Math.PI});}
 return out.sort((x,y)=>x.sum-y.sum).slice(0,most);}
/** Structure whose lines fit measured angles best: compares the ratios of sin²θ. Simple and body-centred cubic differ only from the seventh line on. */
export function identify(angles:readonly number[]):'sc'|'bcc'|'fcc'{need(angles.length>=2,'identify');const q=angles.map(x=>Math.sin(x*Math.PI/360)**2),off=(s:'sc'|'bcc'|'fcc')=>{const n=lines(s,1,.01,angles.length).map(x=>x.sum);return q.reduce((e,x,i)=>e+(x/q[0]-n[i]/n[0])**2,0);};return (['sc','bcc','fcc'] as const).reduce((a,b)=>off(b)<off(a)?b:a);}

/** Shapes of small molecules from the repulsion of electron pairs (VSEPR), and the sum of their bond dipoles. */
import {createRng,uniform} from './random';
export class MoleculeError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new MoleculeError(code);};
export type Vec3=[number,number,number];
const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=(a:Vec3):Vec3=>{const n=Math.hypot(...a);return [a[0]/n,a[1]/n,a[2]/n];};
export const angle=(a:Vec3,b:Vec3)=>Math.acos(Math.max(-1,Math.min(1,dot(unit(a),unit(b)))))*180/Math.PI;
/** Repulsion energy Σ fᵢⱼ/dⁿ of points on the unit sphere; n = 1 with all factors 1 is Coulomb's law. */
export const repulsion=(p:readonly Vec3[],factor:(i:number,j:number)=>number=()=>1,power=1)=>{let e=0;for(let i=0;i<p.length;i++)for(let j=0;j<i;j++)e+=factor(i,j)/Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1],p[i][2]-p[j][2])**power;return e;};
export interface Push {/** Lone pair against bonding pair, relative to two bonding pairs. */single:number;/** Lone pair against lone pair. */double:number;/** Pairs repel over short distances only, so the energy falls faster than in Coulomb's law. */power:number}
/** Only `single` is fitted, to the angle of ammonia. The angle of water and all other shapes follow; `double` just has to be the largest. */
export const PUSH:Push={single:1.4,double:3,power:6};
/** Directions that minimise the repulsion: gradient descent on the sphere from several seeded starts. Bonds first, then lone pairs. */
export function arrange(bonds:number,lone:number,push:Push=PUSH):{directions:Vec3[];energy:number}{
 const n=bonds+lone,{power}=push;need(Number.isInteger(bonds)&&Number.isInteger(lone)&&bonds>=1&&lone>=0&&n>=2&&n<=6,'pairs');const factor=(i:number,j:number)=>i<bonds&&j<bonds?1:i<bonds||j<bonds?push.single:push.double;let best:{directions:Vec3[];energy:number}|null=null;
 for(let seed=1;seed<=12;seed++){const g=createRng(seed);let p=Array.from({length:n},():Vec3=>{const z=2*uniform(g)-1,f=2*Math.PI*uniform(g),r=Math.sqrt(1-z*z);return [r*Math.cos(f),r*Math.sin(f),z];}),e=repulsion(p,factor,power),h=.2;
  for(let k=0;k<3000&&h>1e-9;k++){const f=p.map((a,i)=>{const s:Vec3=[0,0,0];p.forEach((b,j)=>{if(i===j)return;const d=power*factor(i,j)/Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])**(power+2);for(let c=0;c<3;c++)s[c]+=d*(a[c]-b[c]);});const along=dot(s,a);return [s[0]-along*a[0],s[1]-along*a[1],s[2]-along*a[2]] as Vec3;}),next=p.map((a,i)=>unit([a[0]+h*f[i][0],a[1]+h*f[i][1],a[2]+h*f[i][2]])),en=repulsion(next,factor,power);if(en<e){p=next;e=en;h*=1.1;}else h/=2;}
  if(!best||e<best.energy-1e-7)best={directions:p,energy:e};}
 return best!;
}
export type Shape='linear'|'bent'|'trigonal-planar'|'pyramidal'|'t-shaped'|'tetrahedral'|'seesaw'|'square-planar'|'bipyramidal'|'square-pyramidal'|'octahedral';
/** Shape of the atoms only, read off the angles between the bonds. */
export function shapeOf(b:readonly Vec3[]):Shape{
 const a=b.flatMap((x,i)=>b.slice(0,i).map(y=>angle(x,y))),flat=a.filter(x=>x>165).length,planar=(()=>{for(const u of b)for(const v of b){const n:Vec3=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(...n)>.3)return b.every(w=>Math.abs(dot(unit(n),w))<.1);}return true;})();
 switch(b.length){case 2:return flat?'linear':'bent';case 3:return flat?'t-shaped':planar?'trigonal-planar':'pyramidal';case 4:return planar?'square-planar':flat?'seesaw':'tetrahedral';case 5:return flat===1?'bipyramidal':'square-pyramidal';case 6:return 'octahedral';}
 throw new MoleculeError('shape');
}
export interface Molecule {centre:string;/** Outer atoms with the dipole of their bond in debye; positive points outwards, towards the more negative atom. */outer:readonly (readonly [string,number])[];lone:number}
/** The bond moments of water, ammonia and chloroform are fitted to the measured totals (1.85, 1.47 and 1.04 D) and include the lone pairs. The others are of a typical size. */
export const MOLECULES={CO2:{centre:'C',outer:[['O',2.3],['O',2.3]],lone:0},BF3:{centre:'B',outer:[['F',1.7],['F',1.7],['F',1.7]],lone:0},CH4:{centre:'C',outer:[['H',-.4],['H',-.4],['H',-.4],['H',-.4]],lone:0},CCl4:{centre:'C',outer:[['Cl',1.5],['Cl',1.5],['Cl',1.5],['Cl',1.5]],lone:0},CHCl3:{centre:'C',outer:[['H',-.4],['Cl',.64],['Cl',.64],['Cl',.64]],lone:0},NH3:{centre:'N',outer:[['H',-1.322],['H',-1.322],['H',-1.322]],lone:1},H2O:{centre:'O',outer:[['H',-1.52],['H',-1.52]],lone:2},PCl5:{centre:'P',outer:[['Cl',.8],['Cl',.8],['Cl',.8],['Cl',.8],['Cl',.8]],lone:0},SF4:{centre:'S',outer:[['F',1],['F',1],['F',1],['F',1]],lone:1},ClF3:{centre:'Cl',outer:[['F',.9],['F',.9],['F',.9]],lone:2},SF6:{centre:'S',outer:[['F',1],['F',1],['F',1],['F',1],['F',1],['F',1]],lone:0},XeF4:{centre:'Xe',outer:[['F',1],['F',1],['F',1],['F',1]],lone:2}} as const satisfies Record<string,Molecule>;
export type MoleculeId=keyof typeof MOLECULES;
export interface Built {bonds:Vec3[];lone:Vec3[];shape:Shape;/** Angles between bonds in degrees, smallest first. */angles:number[];dipole:Vec3;moment:number}
export function build(m:Molecule):Built{const {directions}=arrange(m.outer.length,m.lone),bonds=directions.slice(0,m.outer.length),dipole=bonds.reduce<Vec3>((s,b,i)=>[s[0]+m.outer[i][1]*b[0],s[1]+m.outer[i][1]*b[1],s[2]+m.outer[i][1]*b[2]],[0,0,0]);return {bonds,lone:directions.slice(m.outer.length),shape:shapeOf(bonds),angles:bonds.flatMap((x,i)=>bonds.slice(0,i).map(y=>angle(x,y))).sort((a,b)=>a-b),dipole,moment:Math.hypot(...dipole)};}

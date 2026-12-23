/** Rigid bodies at rest: forces and moments add up to zero. SI units, g = 9.81 m/s². */
import {solve} from './linalg';
export const G=9.81;
export class StaticsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new StaticsError(code);};
/** Leaning against a smooth wall on a rough floor. `at` is the place of the person, 0 at the foot and 1 at the top. */
export interface Ladder {length:number;/** Angle to the floor, degrees. */angle:number;mass:number;person:number;at:number}
/** Floor force up, floor friction and wall force, from the three balances. `needed` is the least friction coefficient that holds. */
export function ladder(l:Ladder){need(l.length>0&&l.angle>0&&l.angle<90&&l.mass>=0&&l.person>=0&&l.mass+l.person>0&&l.at>=0&&l.at<=1,'ladder');const a=l.angle*Math.PI/180,c=l.length*Math.cos(a),s=l.length*Math.sin(a),w=l.mass*G,p=l.person*G;
 // Up: N = w + p. Sideways: F − W = 0. Moments about the foot: W·s = w·c/2 + p·at·c.
 const [normal,friction,wall]=solve([[1,0,0],[0,1,-1],[0,0,s]],[w+p,0,w*c/2+p*l.at*c])!;return {normal,friction,wall,needed:friction/normal};}
/** Highest place (0–1) that a person reaches before the foot slides, or null if the ladder does not even stand alone. */
export function highest(l:Omit<Ladder,'at'>,mu:number):number|null{need(mu>=0,'friction');if(ladder({...l,person:0,at:0}).needed>mu)return null;if(ladder({...l,at:1}).needed<=mu)return 1;let lo=0,hi=1;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(ladder({...l,at:m}).needed<=mu)lo=m;else hi=m;}return lo;}
export interface Crate {mass:number;width:number;height:number;/** Height of the horizontal push above the floor. */push:number;mu:number}
/** Push that starts the crate sliding, push that starts it tipping over the far edge, and what comes first. */
export function crate(c:Crate){need(c.mass>0&&c.width>0&&c.height>0&&c.push>=0&&c.push<=c.height&&c.mu>=0,'crate');const w=c.mass*G,slide=c.mu*w,tip=c.push===0?Infinity:w*c.width/2/c.push;return {weight:w,slide,tip,first:tip<slide?'tips' as const:'slides' as const,force:Math.min(slide,tip)};}
/** Distance of the floor force from the middle of the base under a push F that moves nothing. */
export function footing(c:Crate,F:number){need(F>=0,'push');return F*c.push/(c.mass*G);}

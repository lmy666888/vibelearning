import {harmonic,unitCircle} from './models';
export interface VisualSetup {version:1;angle:number;time:number;mass:number;spring:number;amplitude:number}
const initial:VisualSetup={version:1,angle:45,time:0,mass:1,spring:4,amplitude:1};
export function validateVisualSetup(raw:unknown):VisualSetup{const s=raw as VisualSetup;if(!s||Object.keys(s).sort().join()!=='amplitude,angle,mass,spring,time,version'||s.version!==1||!Number.isFinite(s.angle)||s.angle<0||s.angle>360)throw Error('UNKNOWN_VISUAL_SETUP');harmonic(s.amplitude,s.mass,s.spring,s.time);unitCircle(s.angle*Math.PI/180);return {...s};}
export function readVisualSetup(kind:string){try{const raw=localStorage.getItem(`vibelearning.visual.${kind}.v1`);return {state:raw===null?initial:validateVisualSetup(JSON.parse(raw)),blocked:false};}catch{return {state:initial,blocked:true};}}
export function writeVisualSetup(kind:string,state:VisualSetup){localStorage.setItem(`vibelearning.visual.${kind}.v1`,JSON.stringify(validateVisualSetup(state)));}

/** Browser version of backend/app/cs/practice.py for the static site: public samples only, never a verdict. */
import {codingProblem} from '../judge/catalog';
import type {ProblemId} from '../judge/contracts';
/** The whole output must be one flat array of at most 64 integers within ±999. */
export function parseOutput(stdout:string):number[]|null{
 if(new TextEncoder().encode(stdout).length>4096||stdout.split('[').length!==2||stdout.split(']').length!==2||/[^[\]\-0-9, \t\r\n]/.test(stdout))return null;
 try{const v:unknown=JSON.parse(stdout);return Array.isArray(v)&&v.length<=64&&v.every(n=>Number.isInteger(n)&&Math.abs(n)<=999)?v:null;}catch{return null;}
}
const sorted=(v:readonly unknown[])=>JSON.stringify([...v as number[]].sort((a,b)=>a-b));
export function comparePublicSample(id:ProblemId,sampleIndex:number,stdout:string):'matches'|'different'|'format'{
 const sample=codingProblem(id).examples[sampleIndex],out=parseOutput(stdout);if(!sample)throw Error('unknown_sample');if(!out)return 'format';
 const ok=id==='min-heap'?sorted(out)===sorted(sample.input)&&out.every((v,i)=>!i||out[(i-1)>>1]<=v)
  :out.length===sample.expected.length&&out.every((v,i)=>v===sample.expected[i]);
 return ok?'matches':'different';
}

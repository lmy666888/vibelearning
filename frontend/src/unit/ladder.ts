/** Practice levels: a right answer moves up, two misses in a row move down and open a hint. */
export interface Ladder {level:number;misses:number;done:boolean;/** Set when the last answer changed the level. */moved:'up'|'down'|null}
export const startLadder=(level=0):Ladder=>({level,misses:0,done:false,moved:null});
export function climb(s:Ladder,correct:boolean,levels:number):Ladder{
 if(s.done)return s;
 if(correct)return s.level>=levels-1?{level:s.level,misses:0,done:true,moved:null}:{level:s.level+1,misses:0,done:false,moved:'up'};
 if(s.misses===0)return {...s,misses:1,moved:null};
 return {level:Math.max(0,s.level-1),misses:0,done:false,moved:s.level?'down':null};
}

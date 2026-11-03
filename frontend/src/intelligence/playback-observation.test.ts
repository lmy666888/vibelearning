import {describe,it,expect} from 'vitest';
import {sustainedPlayback,type MediaObservation} from '../../e2e/support/realPlayback';
const sample=(i:number):MediaObservation=>({wallMs:i*1000,time:i,paused:false,ready:4,error:null,frames:i*30,ad:false,connected:true});
describe('test-only real playback acceptance guard',()=>{
 it('accepts six seconds after initialization with independent frame growth',()=>expect(sustainedPlayback([{...sample(0),paused:true,ready:0},...Array.from({length:7},(_,i)=>sample(i+1))])).toBe(true));
 it('rejects a loaded player and a tiny currentTime increment',()=>expect(sustainedPlayback(Array.from({length:8},(_,i)=>({...sample(i),time:.021,frames:1})))).toBe(false));
 it('requires five seconds of real and media progression',()=>expect(sustainedPlayback(Array.from({length:5},(_,i)=>sample(i)))).toBe(false));
 it('rejects an interruption, provider error, detached element or advertising',()=>{for(const patch of [{paused:true},{error:3},{connected:false},{ad:true},{ready:1}])expect(sustainedPlayback(Array.from({length:8},(_,i)=>i===5?{...sample(i),...patch}:sample(i)))).toBe(false);});
 it('rejects a seek jump rather than treating it as playback',()=>expect(sustainedPlayback(Array.from({length:8},(_,i)=>({...sample(i),time:i<4?i:i+30})))).toBe(false));
 it('does not accept elapsed wall clock without decoded frame growth',()=>expect(sustainedPlayback(Array.from({length:8},(_,i)=>({...sample(i),frames:1})))).toBe(false));
});

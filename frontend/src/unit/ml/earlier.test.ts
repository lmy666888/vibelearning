// @vitest-environment jsdom
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {localWorkspace} from '../../learning/localWorkspace';
import {initialAdvanced,type AdvancedState} from '../../machineLearning/advanced/state';
import type {AdvancedId} from '../../machineLearning/advanced/definitions';
import {initialParameters} from '../../machineLearning/network';

/** Writes with the code of the older pages, then loads the unit afresh, as after a visit to such a page. */
const keep=(key:string,state:unknown)=>{const w=localWorkspace<unknown>(key,state,x=>x);w.load();expect(w.update(state)).toBe(true);};
async function start(id:string){vi.resetModules();const {made}=await import('../sims/sim');await (await import('../units')).unitLoaders[id]();return made.get(id)!.start as Record<string,unknown>;}
class NoResize{observe(){}unobserve(){}disconnect(){}}
globalThis.ResizeObserver??=NoResize as unknown as typeof ResizeObserver;
beforeEach(()=>localStorage.clear());
const cases:[AdvancedId,Partial<AdvancedState>,object][]=[
 ['ml-cnn',{variant:1,p1:2,p2:1,inputB:[1,2,3,4]},{a:[1,2,3,4,5,6,7,8,9],k:[1,2,3,4],step:'2',border:'1',layers:'2',turned:'no'}],
 ['ml-tokenization',{variant:1,text:'my own words'},{text:'my own words',way:'words'}],
 ['ml-embeddings',{selected:2,inputA:[-1,.5,0,1]},{x:-1,y:.5,word:'car'}],
 ['ml-attention',{variant:1,selected:1,inputA:[2,1,0,1]},{q:[2,1,0,1],k:[1,0,0,1],c:[1,2,3,4],hide:'yes',row:'1'}],
 ['ml-transformers',{selected:1,inputA:[2,1,0,1]},{a:[2,1,0,1],row:'1'}],
 ['ml-inference',{p1:.4,p2:17,inputA:[0,1,2,3]},{s:[0,1,2,3],T:.4,seed:17}],
 ['ml-rag',{variant:1,text:'cache'},{text:'cache',top:'2'}],
 ['ml-evaluation',{variant:2,p1:.8,p2:35,selected:0},{cut:35,group:'train',g:.4,trouble:'shift'}]];
describe('settings from the older machine-learning pages',()=>{
 it.each(cases)('%s',async(id,patch,want)=>{keep(`vibelearning.advanced.${id}.v1`,{...initialAdvanced(id),...patch});expect(await start(id)).toEqual(want);});
 it('the first two pages share one record',async()=>{keep('vibelearning.ml.workspace.v1',{topic:'ml-gradient-descent',surface:'saddle',startX:1,startY:-2,rate:.25,iteration:3,x:0,y:1,target:0,weights:{...initialParameters,w00:2},phase:'ready',updates:1});
  expect(await start('ml-gradient-descent')).toEqual({id:'saddle',x:1,y:-2,r:.25});expect(await start('ml-neural-network')).toMatchObject({x:0,y:1,goal:0,r:.25});expect(((await start('ml-neural-network')).w as number[])[0]).toBe(2);});
 it('ignores what it cannot read',async()=>{const fresh=await start('ml-cnn');localStorage.setItem('vibelearning.advanced.ml-cnn.v1','{"version":1,"state":{"id":"?"}}');expect(await start('ml-cnn')).toEqual(fresh);});
});

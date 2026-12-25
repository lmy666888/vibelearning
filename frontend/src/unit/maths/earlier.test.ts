// @vitest-environment jsdom
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {localWorkspace} from '../../learning/localWorkspace';
import {initialMathAdvanced,type MathAdvancedId} from '../../math/advanced/core';
import {createMathWorkspace,initialMath} from '../../math/state';

/** Writes with the code of the older pages, then loads the unit afresh, as after a visit to such a page. */
const keep=(key:string,state:unknown)=>{const w=localWorkspace<unknown>(key,state,x=>x);w.load();expect(w.update(state)).toBe(true);};
async function start(id:string){vi.resetModules();const {made}=await import('../sims/sim');await (await import('../units')).unitLoaders[id]();return made.get(id)!.start as Record<string,unknown>;}
class NoResize{observe(){}unobserve(){}disconnect(){}}
globalThis.ResizeObserver??=NoResize as unknown as typeof ResizeObserver;
beforeEach(()=>localStorage.clear());
describe('settings from the older maths pages',()=>{
 it('surfaces',async()=>{keep('vibelearning.math.surfaces.v1',{id:'saddle',x:.5,y:-1,scale:2});expect(await start('math-surfaces')).toMatchObject({id:'saddle',x:.5,y:-1,s:2});});
 it('vectors and statistics share one record',async()=>{keep('vibelearning.math.foundations.v1',{x:4,y:2,u:3,v:1,a:1,b:1,c:0,d:1,p:.25,samples:[1,2,9]});expect(await start('math-vectors')).toMatchObject({x:4,y:2,u:3,v:1,a:1,b:1,c:0,d:1});expect(await start('math-probability')).toEqual({samples:[1,2,9],p:.25});});
 it.each(['math-curvature','math-eigensystem','math-constrained-optimization'] as MathAdvancedId[])('%s',async id=>{const fresh=await start(id);keep(`vibelearning.advanced.${id}.v1`,{...initialMathAdvanced(id),a:1.5,b:.5,c:3});const now=await start(id);expect(now).not.toEqual(fresh);expect(Object.values(now)).toContain(3);});
 it('functions',async()=>{const old=createMathWorkspace();old.load();old.update({model:{...initialMath().model,shift:3},probe:4});expect(await start('math-functions')).toMatchObject({b:3});});
 it('ignores what it cannot read',async()=>{localStorage.setItem('vibelearning.math.surfaces.v1','{"version":1,"state":{"id":"?"}}');expect(await start('math-surfaces')).toMatchObject({id:'bowl'});});
});

import {it,expect,vi,afterEach} from 'vitest';
import {createPlayback,connectPlaybackClock} from './store';
import {CS_STORAGE_KEY,persistCS,restoreCS} from '../persistence';
import {algorithms} from '../algorithms/registry';
afterEach(()=>vi.useRealTimers());
it.each(algorithms.map(d=>[d.title,d] as const))('%s steps, reverses, seeks, completes and restarts',(_,d)=>{
 const store=createPlayback(d.id,d.defaultInput),s=store.getState();s.next();expect(store.getState().stepIndex).toBe(1);s.previous();expect(store.getState().stepIndex).toBe(0);s.seek(3);expect(store.getState().stepIndex).toBe(3);s.seek(s.trace.steps.length-1);expect(store.getState().status).toBe('completed');s.play();expect(store.getState().stepIndex).toBe(0);expect(store.getState().status).toBe('playing');s.pause();s.reset();expect(store.getState().stepIndex).toBe(0);for(const n of [-1,.5,s.trace.steps.length,NaN])expect(()=>s.seek(n)).toThrow();expect(()=>s.setSpeed(100)).toThrow();
});
it('clock respects speed and cleans intervals on algorithm load and unmount',()=>{
 vi.useFakeTimers();const store=createPlayback(),disconnect=connectPlaybackClock(store);store.getState().play();vi.advanceTimersByTime(700);expect(store.getState().stepIndex).toBe(1);store.getState().setSpeed(2);vi.advanceTimersByTime(350);expect(store.getState().stepIndex).toBe(2);store.getState().load('min-heap',{kind:'heap',values:[2,1]});vi.advanceTimersByTime(2000);expect(store.getState().stepIndex).toBe(0);expect(vi.getTimerCount()).toBe(0);store.getState().play();disconnect();vi.advanceTimersByTime(2000);expect(store.getState().status).toBe('paused');expect(store.getState().stepIndex).toBe(0);expect(vi.getTimerCount()).toBe(0);
});
it('completion stops clock and invalid inputs preserve existing trace',()=>{
 vi.useFakeTimers();const store=createPlayback('reverse-linked-list',{kind:'list',values:[]}),disconnect=connectPlaybackClock(store);store.getState().play();vi.advanceTimersByTime(10000);expect(store.getState().status).toBe('completed');expect(vi.getTimerCount()).toBe(0);const old=store.getState().trace;expect(()=>store.getState().load('min-heap',{kind:'heap',values:[NaN]})).toThrow();expect(store.getState().trace).toBe(old);disconnect();
});
it('stores only setup, regenerates and restores paused',()=>{
 const data=new Map<string,string>(),storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};const store=createPlayback('binary-tree-traversal',{kind:'tree',values:[1,null,2],order:'postorder'});store.getState().seek(8);store.getState().setSpeed(1.5);store.getState().play();persistCS(store,storage);const raw=JSON.parse(data.get(CS_STORAGE_KEY)!);expect(raw.steps).toBeUndefined();expect(raw.status).toBeUndefined();expect(raw.trace).toBeUndefined();const saved=restoreCS(storage);expect(saved.store.getState().trace).toEqual(store.getState().trace);expect(saved.store.getState().stepIndex).toBe(8);expect(saved.store.getState().speed).toBe(1.5);expect(saved.store.getState().status).toBe('paused');
});
it.each(['{','x'.repeat(4001),JSON.stringify({schemaVersion:99}),JSON.stringify({schemaVersion:1,algorithmVersion:1,algorithmId:'unknown',input:{},stepIndex:0,speed:1})])('rejects corrupted setup %#',raw=>{const r=restoreCS({getItem:()=>raw});expect(r.notice).toContain('invalid');expect(r.store.getState().trace.algorithmId).toBe('reverse-linked-list');expect(r.store.getState().status).toBe('paused');});

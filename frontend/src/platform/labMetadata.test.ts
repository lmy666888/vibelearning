import {it,expect,vi} from 'vitest';
// Import traps establish that pure lookup never evaluates renderer modules or state libraries.
vi.mock('react',()=>{throw Error('React must not load through pure metadata');});
vi.mock('zustand/vanilla',()=>{throw Error('Zustand must not load through pure metadata');});
vi.mock('../math/components/MathLab',()=>{throw Error('Math renderer must remain lazy');});
vi.mock('../cs/components/CSWorkspace',()=>{throw Error('CS renderer must remain lazy');});
vi.mock('../experiments/components/PhysicsLab',()=>{throw Error('Physics renderer must remain lazy');});
import {labMetadata,lab,requireCapability,validateLabMetadata,labFromSearch} from './labMetadata';
it('single pure metadata source is JSON portable and immutable without any renderer or store',()=>{
 expect(JSON.parse(JSON.stringify(labMetadata))).toEqual(labMetadata);
 expect(Object.isFrozen(labMetadata)).toBe(true);
 for(const m of labMetadata){expect(Object.isFrozen(m)).toBe(true);expect('loadWorkspace' in m).toBe(false);}
 expect(lab('math').topicIds).toContain('math-derivatives');
});
it.each(['ios','philosophy','psychology','https://evil.invalid/module','__proto__',null])('unauthorized metadata Lab %s is rejected',id=>{
 expect(()=>lab(id)).toThrow();
});
it('capability validation and old route fallback remain intact',()=>{
 expect(requireCapability('cs','browser-practice').id).toBe('cs');
 expect(()=>requireCapability('math','browser-practice')).toThrow();
 expect(()=>validateLabMetadata([{...labMetadata[0],topicIds:['math-functions']}])).toThrow();
 expect(labFromSearch('?lab=unknown')).toBe('physics');
});

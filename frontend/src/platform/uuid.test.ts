import {expect,it} from 'vitest';
import {uuid4} from './uuid';
it('builds version 4 ids, all different',()=>{
 expect(uuid4(new Uint8Array(16).fill(255))).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff');expect(uuid4(new Uint8Array(16))).toBe('00000000-0000-4000-8000-000000000000');
 expect(new Set(Array.from({length:500},()=>uuid4())).size).toBe(500);
});

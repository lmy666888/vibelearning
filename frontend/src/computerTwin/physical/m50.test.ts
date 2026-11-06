import {it,expect} from 'vitest';
import {parts,views,viewNames,cameras} from './assembly';
import {simulate} from '../systems/engine';
import {systemIds} from '../systems/definitions';
import {flowKind,flowEncodings} from '../systems/flow';
it('M50 has 16 distinct named components, GPU cooling is not the GPU package',()=>{expect(parts).toHaveLength(16);expect(new Set(parts.map(p=>p.id)).size).toBe(16);expect(parts.find(p=>p.id==='gpu-cooler')!.position).not.toEqual(parts.find(p=>p.id==='gpu-package')!.position);for(const p of parts){expect(p.name).toHaveLength(2);expect(p.description.every(x=>x.length>10)).toBe(true);}for(const v of views){expect(viewNames[v][0]).not.toBe(v);expect(cameras[v].eye.every(Number.isFinite)).toBe(true);}});
it('all real scenario paths classify without changing canonical endpoints, instructions or memory',()=>{const kinds=new Set();for(const id of systemIds)for(const variant of [0,1,2] as const)for(const s of simulate(id,{variant,value:42}).steps){const frozen=JSON.stringify(s),k=flowKind(s);kinds.add(k);expect(flowEncodings[k]).toBeDefined();expect(s.flows[0].id).toBe(`${s.source}>${s.destination}`);expect(JSON.stringify(s)).toBe(frozen);}expect([...kinds].sort()).toEqual(Object.keys(flowEncodings).sort());});

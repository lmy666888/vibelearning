import {it,expect,vi} from 'vitest';
import {learningFunnel,pairedChange,type Observation} from './measurement';
import {createBetaAnalytics} from './betaConsent';
import {createDisabledPostHog} from './posthog';
const session='00000000-0000-4000-8000-000000000001';
const first={name:'landing_viewed',data:{source:'direct'}} as const;
it('ordered funnel counts each consenting session once, never late/reversed actions',()=>{
 const records:Observation[]=[{session,offsetSeconds:0,event:first},{session,offsetSeconds:1,event:first},{session,offsetSeconds:2,event:{name:'lab_opened',data:{labId:'math'}}}];
 expect(learningFunnel(records).stages.map(x=>x.reached)).toEqual([1,1,0,0,0,0]);
 expect(learningFunnel([...records.slice(0,1),{...records[2],offsetSeconds:0}, {...records[0],offsetSeconds:2}]).stages[1].reached).toBe(1);
 expect(learningFunnel([]).stages[0].rate).toBeNull();
});
it('rejects free text and invalid/oversized observations',()=>{
 expect(()=>learningFunnel([{session,offsetSeconds:0,event:{...first,data:{source:'direct',prompt:'PRIVATE'}} as never}])).toThrow();
 expect(()=>learningFunnel([{session,offsetSeconds:Infinity,event:first}])).toThrow();
 expect(()=>learningFunnel(Array.from({length:301},()=>({session,offsetSeconds:0,event:first})))).toThrow();
});
it('PostHog remains disabled and withdrawal clears offline preview identity',()=>{
 const fetch=vi.spyOn(globalThis,'fetch');const consent=createBetaAnalytics(),p=createDisabledPostHog(consent);
 expect(p.preview(first)).toBeNull();consent.grant();expect(p.enabled).toBe(false);
 const old=p.preview(first)!;expect(old.properties.$geoip_disable).toBe(true);p.capture(first);
 consent.withdraw();expect(p.preview(first)).toBeNull();consent.grant();expect(p.preview(first)!.properties.distinct_id).not.toBe(old.properties.distinct_id);
 expect(fetch).not.toHaveBeenCalled();fetch.mockRestore();
});
it('paired descriptions preserve missing denominators and never imply mastery',()=>{
 expect(pairedChange([]).meanChange).toBeNull();expect(pairedChange([{before:false,after:true},{before:true,after:true}]).meanChange).toBe(.5);
 expect(()=>pairedChange([{before:false,after:true,prompt:'PRIVATE'} as never])).toThrow();
});

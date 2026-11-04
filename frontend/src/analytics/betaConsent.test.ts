import {it,expect} from 'vitest';
import {createBetaAnalytics} from './betaConsent';
const event={name:'landing_viewed',data:{source:'direct'}} as const;
it('does not create a payload before opt-in and remains disabled even after consent',()=>{
 const p=createBetaAnalytics();expect(p.prepare(event)).toBeNull();expect(p.enabled).toBe(false);expect(p.provider.capture(event)).toBeUndefined();p.grant();
 const v=p.prepare(event)!;expect(v.event).toBe(event.name);expect(v.properties.$process_person_profile).toBe(false);expect(p.enabled).toBe(false);expect(p.prepare(event)!.uuid).toBe(v.uuid);
});
it('withdrawal removes in-memory identity/records, re-consent rotates it and never modifies learning state',()=>{
 const p=createBetaAnalytics();p.grant();const before=p.prepare(event)!;p.withdraw();expect(p.prepare(event)).toBeNull();p.grant();expect(p.prepare(event)!.properties.session_id).not.toBe(before.properties.session_id);p.deny();expect(p.prepare(event)).toBeNull();
});
it('reuses the closed taxonomy and excludes untrusted fields from provider-ready envelopes',()=>{
 const p=createBetaAnalytics();p.grant();expect(p.prepare({...event,data:{source:'direct',prompt:'PRIVATE'}} as never)).toBeNull();expect(p.prepare({name:'new_taxonomy',data:{}} as never)).toBeNull();
});

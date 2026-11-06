import {it,expect} from 'vitest';
import {publicationEligibility,publicationInventory} from './publication';
import {checkedExplanation} from './contentReview';
it('automated checks allow labeled local exploration but never public publication',()=>{
 const r=checkedExplanation('electric-units');expect(publicationEligibility(r,'local-demo').eligible).toBe(true);
 expect(publicationEligibility(r,'public-beta')).toMatchObject({eligible:false,grantsMastery:false});
 expect(()=>publicationEligibility({...r,status:'human_approved',humanApprovalId:'invented'},'public-beta')).toThrow();
});
it('inventory covers original resources and all forty-two extended context activities without fabricated approvals',()=>{
 const inventory=publicationInventory();expect(inventory.extended).toHaveLength(42);expect(inventory.existing.length).toBeGreaterThan(10);
 expect([...inventory.existing,...inventory.extended].every(r=>r.betaEligible===false)).toBe(true);expect(inventory.humanApprovalCount).toBe(0);
});

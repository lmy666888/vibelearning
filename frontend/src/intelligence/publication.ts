/** Reuse the existing review authority. Automated checks never create human approvals. */
import policy from '../../../shared/learning-context-policy.json';
import {validateContentReview,type ContentReview} from './contentReview';
import {educationalReviewQueue} from './coverage';
export function publicationEligibility(review:ContentReview,channel:'local-demo'|'public-beta'){
 const valid=validateContentReview(review);
 return {eligible:channel==='local-demo'||valid.status==='human_approved',label:valid.status==='human_approved'?'human-reviewed':'experimental-human-review-pending',grantsMastery:false as const};
}
export function publicationInventory(){
 const existing=educationalReviewQueue().map(row=>({id:row.id,kind:row.kind,status:row.review.status,betaEligible:publicationEligibility(row.review,'public-beta').eligible,evidence:row.review.evidencePaths}));
 const extended=Object.keys(policy.activities).filter(id=>!['math-functions','math-derivatives','math-integrals','uniform-electric-field','reverse-linked-list'].includes(id));
 return {existing,extended:extended.map(id=>({id,status:'human_review_required',betaEligible:false,checklist:['model assumptions','bilingual wording','worked examples','practice alignment','hardware abstraction and complexity limits']})),humanApprovalCount:0};
}

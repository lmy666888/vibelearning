/** Content governance metadata only. A check record is not human approval or grading authority. */
import type {EducationalReviewState} from '../platform/domain/contracts';
export type ContentReviewState = EducationalReviewState;
export interface ContentReview {
  schemaVersion: 1;
  status: ContentReviewState;
  checkIds: readonly string[];
  evidencePaths: readonly string[];
  humanApprovalId: string | null;
}
// No human approval evidence has been provided. Never manufacture reviewer/date records.
const humanApprovals: readonly string[] = Object.freeze([]);
export const contentChecks = Object.freeze([
  'translation-example', 'derivative-example', 'signed-area-example',
  'electric-units', 'list-prefix', 'resource-registry-integrity',
]);
export function validateContentReview(value: unknown): ContentReview {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('invalid_content_review');
  for (const d of Object.values(Object.getOwnPropertyDescriptors(value))) {
    if (!('value' in d)) throw Error('invalid_content_review');
  }
  const v = value as ContentReview;
  if (Object.keys(v).sort().join() !== 'checkIds,evidencePaths,humanApprovalId,schemaVersion,status'
    || v.schemaVersion !== 1
    || !['unreviewed','automated_checked','human_review_required','human_approved'].includes(v.status)
    || !Array.isArray(v.checkIds) || v.checkIds.length > 8
    || new Set(v.checkIds).size !== v.checkIds.length
    || v.checkIds.some(id => !contentChecks.includes(id))
    || !Array.isArray(v.evidencePaths) || v.evidencePaths.length > 8
    || v.evidencePaths.some(path => typeof path !== 'string' || path.length > 160
      || !/^(frontend\/src|backend\/tests|docs)\/[A-Za-z0-9_./-]+$/.test(path)
      || path.includes('..'))
    || ['automated_checked','human_review_required'].includes(v.status) && (!v.checkIds.length || !v.evidencePaths.length)
    || v.status === 'human_approved' && (!v.humanApprovalId || !humanApprovals.includes(v.humanApprovalId))
    || v.status !== 'human_approved' && v.humanApprovalId !== null) throw Error('invalid_content_review');
  return Object.freeze({...v,checkIds:Object.freeze([...v.checkIds]),evidencePaths:Object.freeze([...v.evidencePaths])});
}
export function checkedExplanation(checkId: string): ContentReview {
  return validateContentReview({schemaVersion:1,status:'automated_checked',checkIds:[checkId],
    evidencePaths:['frontend/src/assistant/contentReview.test.ts'],humanApprovalId:null});
}
export const resourceContentReview = validateContentReview({
  schemaVersion:1,status:'human_review_required',checkIds:['resource-registry-integrity'],
  evidencePaths:['frontend/src/intelligence/contentGovernance.test.ts','docs/M40_VIDEO_RESOURCE_AND_EMBED_POLICY.md'],
  humanApprovalId:null,
});

/** Offline reviewer projection only. No runtime import or content-approval writer. */
import {educationalCoverage} from './coverage';
import {explanations} from '../assistant/content';
import {rules} from './diagnosis';
import type {Concept} from './knowledge';
const annotations:Record<Concept,{assumptions:string;workedExample:string;questions:string[]}>={
 'function-translations':{assumptions:'Registered y=A f(k(x-b))+c model; distinguish collapsed k=0 cases.',workedExample:'(x-2)² has vertex (2,0); x²+2 has vertex (0,2).',questions:['Check age-appropriate wording and degenerate scale/amplitude cases.']},
 'secant-derivative':{assumptions:'Defined endpoint values; derivative must exist; quotient suppressed by the existing engine for |h|<1e-7. UI domain and model guards remain authoritative.',workedExample:'x² at a=1: finite h=.5 gives2.5, h=.01 gives2.01; derivative2. At h=0 quotient undefined.',questions:['Check bilingual secant/tangent/limit terminology.','Distinguish limits of f from the difference-quotient limit.','Review finite-h exact equality misconception and floating cancellation.']},
 'signed-area':{assumptions:'Supported continuous finite intervals only; improper integrals not evaluated by this MVP.',workedExample:'f(x)=x on [-1,1]: signed integral0, geometric area1; reversed bounds reverse signed orientation.',questions:['Review mathematical restrictions versus MVP restrictions.']},
 'charge-direction':{assumptions:'Uniform electric field, positive mass, SI conversion, no other forces.',workedExample:'q=-2nC, m=1mg, Ey=200N/C gives Fy=-4e-7N and ay=-.4m/s².',questions:['Review acceleration versus velocity direction and unit explanations.']},
 'saved-successor':{assumptions:'Built-in singly linked-list reference trace; not execution of student Python.',workedExample:'Original A→B→C. After handling A: A→null, B→C; save C before B.next=A.',questions:['Review original-chain versus current-pointer wording in existing items.']},
};
export function educationalReviewPackage(){return {
 version:1,authority:'reviewer-preparation-only',humanApprovedExplanations:0,humanApprovedVideos:0,
 concepts:educationalCoverage().map(c=>{
  const explanation=explanations.find(e=>e.conceptId===c.conceptId)!,rule=rules.find(r=>r.conceptId===c.conceptId)!;
  return {...c,explanation:{...explanation},...annotations[c.conceptId],commonMisconception:{id:rule.id,explanationKey:rule.explanationKey},
   decision:'pending',reviewer:null,checklist:['scientific correctness','assumptions and domain','worked example','English/Chinese terminology','exercise alignment','feedback does not promise mastery','watch resource before approving suitability'],
   evidenceFiles:['frontend/src/assistant/contentReview.test.ts','frontend/src/intelligence/reviewPackage.test.ts','scripts/validate_science.py']};
 })};}

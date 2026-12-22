import {describe,expect,it,vi} from 'vitest';
// Existing browser tsconfig intentionally has no Node ambient types. Keep the
// optional test-only generator explicit, using Vitest's typed module loader.
const {writeFileSync}=await vi.importActual<{writeFileSync:(path:string,value:string)=>void}>('node:fs');
const {fileURLToPath}=await vi.importActual<{fileURLToPath:(url:URL)=>string}>('node:url');
const {env}=await vi.importActual<{env:Record<string,string|undefined>}>('node:process');
import pro from '../../../shared/pro-curriculum.json';
import policy from '../../../shared/learning-context-policy.json';
import sync from '../../../shared/learning-sync-v2.json';
import legacy from '../../../shared/learning-sync-contract.json';
import {academics,lessons,modules,conceptEdges,validateCurriculum} from './catalog';
import {courses,courseHref} from '../learning/courses/catalog';
import {courseStages} from '../learning/courses/contracts';

/** Executable projection of actual TS catalogs; not a new operational registry. */
function inventory(){
 const activities=courses.map(c=>{const l=lessons.find(l=>l.activityId===c.id)!;
  const anchor=sync.activities[c.id as keyof typeof sync.activities];
  return {activityId:c.id,lab:c.lab,courseId:pro.activityPlacement[c.id as keyof typeof pro.activityPlacement].courseId,moduleId:l.moduleId,lessonId:l.id,conceptIds:l.conceptIds,contextConceptId:policy.activities[c.id as keyof typeof policy.activities].concept,definitionVersion:c.version,progressVersion:c.progressVersion,href:courseHref(c),legacyLesson:c.legacyLesson??null,localAssessment:{owner:l.assessment.owner,predictionItemId:c.predictionItemId,practiceItemId:c.practiceItemId,version:1,authority:l.assessment.verified,mastery:false},account:anchor?{supported:true,releaseId:sync.releaseId,contentRevision:sync.contentRevision,assessmentRevision:sync.assessmentRevision,conceptId:anchor.conceptId,lessonId:anchor.lessonId,assessmentIds:[c.id+':prediction_submitted',c.id+':practice_submitted'],assessmentVersion:1,authority:'server-validated-formative',oracleSource:'backend/app/learning_sync/account_contracts.py:expected_answer'}:{supported:false,releaseId:null,contentRevision:null,assessmentRevision:null,authority:'local-only; no account scorer claimed'},legacySyncScopes:legacy.scopes.filter(s=>s.topicId===c.id)};
 }).sort((a,b)=>a.activityId.localeCompare(b.activityId,'en'));
 return {schemaVersion:1,kind:'read-only-current-content-identity-inventory',counts:{declaredCourses:academics.length,populatedCourses:new Set(activities.map(a=>a.courseId)).size,plannedCourses:academics.length-new Set(activities.map(a=>a.courseId)).size,activityPlacements:Object.keys(pro.activityPlacement).length,distinctActivities:new Set(activities.map(a=>a.activityId)).size,generatedLessons:lessons.length,modules:modules.length,distinctConcepts:new Set(lessons.flatMap(l=>l.conceptIds)).size,authoritativeActivities:Object.keys(sync.activities).length,legacyScopes:legacy.scopes.length},stages:courseStages,courses:academics.map(c=>({id:c.id,lab:c.lab,version:c.version,activityIds:activities.filter(a=>a.courseId===c.id).map(a=>a.activityId),prerequisiteCourseIds:c.prerequisiteCourseIds,relatedCourseIds:c.relatedCourseIds})),activities,legacySync:legacy,accountSync:sync,conceptEdges,limitations:['Placement is not a complete course.','Definition version is not a published content revision.','Local item IDs and server assessment IDs have different namespaces.','Only four account activities have current server numerical oracles.','Concept edge endpoints are activity IDs, not canonical concept IDs.']};
}

describe('M5.2-A existing content identity',()=>{
 it('validates every current TS catalog and placement',()=>{expect(()=>validateCurriculum()).not.toThrow();expect(Object.keys(pro.activityPlacement).sort()).toEqual(courses.map(c=>c.id).sort());expect(courses.every(c=>Object.hasOwn(policy.activities,c.id))).toBe(true);});
 it('distinguishes declared/populated/planned courses from activities',()=>{expect(inventory().counts).toMatchObject({declaredCourses:50,populatedCourses:21,plannedCourses:29,activityPlacements:47,distinctActivities:47,generatedLessons:47,authoritativeActivities:4,legacyScopes:5});});
 it('keeps unique generated lesson IDs and real module references',()=>{expect(new Set(lessons.map(l=>l.id)).size).toBe(lessons.length);for(const l of lessons){expect(l.id).toBe('pro:lesson:'+l.activityId);expect(modules.some(m=>m.id===l.moduleId&&m.lessonIds.includes(l.id))).toBe(true);expect(l.conceptIds.length).toBeGreaterThan(0);}});
 it('preserves four exact account anchors and separates assessment namespaces',()=>{for(const [id,anchor] of Object.entries(sync.activities)){const a=inventory().activities.find(a=>a.activityId===id)!;expect(a.lessonId).toBe(anchor.lessonId);expect(a.conceptIds).toContain(anchor.conceptId);expect(a.account.assessmentIds).toContain(id+':prediction_submitted');expect(a.localAssessment.predictionItemId).not.toBe(id+':prediction_submitted');}expect(sync.contentRevision).toBe('1');expect(sync.assessmentRevision).toBe('1');});
 it('retains legacy aliases without expanding authoritative coverage',()=>{expect(legacy.scopes.map(s=>s.activityId)).toEqual(['mathFunctions','mathDerivatives','mathIntegrals','physics','cs']);expect(inventory().activities.filter(a=>a.account.supported)).toHaveLength(4);expect(inventory().activities.find(a=>a.activityId==='min-heap')!.account.supported).toBe(false);});
 it('does not confuse activity-based pedagogical edges with concept IDs',()=>{for(const e of conceptEdges){expect(courses.some(c=>c.id===e.from)).toBe(true);expect(courses.some(c=>c.id===e.to)).toBe(true);expect(e.claim).toBe('pedagogical-not-mastery');}expect(courseStages).toHaveLength(7);});
 it('can explicitly regenerate the inventory only at the authorized documentation path',()=>{
  const path=env.M52_A_CONTENT_INVENTORY;
  if(path){const allowed=fileURLToPath(new URL('../../../docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json',import.meta.url));expect(path).toBe(allowed);writeFileSync(allowed,JSON.stringify(inventory(),null,2)+'\n');}
  expect(inventory().activities).toHaveLength(47);
 });
});

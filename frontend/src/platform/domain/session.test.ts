import {it,expect,vi} from 'vitest';
import ios from '../../../../shared/fixtures/m44-ios-learning-session.json';
import schema from '../../../../shared/learning-domain.schema.json';
import {webLearningCatalog} from '../subjects';
import {currentResourceReferences,projectLearningSession} from '../adapters/learningSession';
import {projectExistingAssessment,projectLearningProgress} from '../adapters/learningProgress';
import {decodeResourceReference,decodeSessionSnapshot,serializeSessionSnapshot,validateSessionSnapshot} from './session';
import {createReassessmentStore} from '../../intelligence/reassessment';
import {checkpoint,type LearningEvidence} from '../../intelligence/evidence';
import {assessmentItem} from '../../intelligence/reassessmentItems';
const copy=()=>structuredClone(ios.session);
const verify=()=>({currentProgress:projectLearningProgress('mathDerivatives',[],undefined,ios.now),resources:currentResourceReferences(),assessments:[],now:ios.now});
it('iOS-oriented JSON uses the same existing catalog and progress semantics, with explicit pending review',()=>{
 const v=verify(),s=decodeSessionSnapshot(JSON.stringify(copy()),webLearningCatalog,v);
 expect(s.progress).toEqual(v.currentProgress);expect(s.progress.state).toBe('not-started');
 expect(JSON.parse(serializeSessionSnapshot(s,webLearningCatalog,v))).toEqual(ios.session);
 expect(decodeResourceReference(JSON.stringify(ios.resource),webLearningCatalog,v.resources)).toEqual(ios.resource);
 expect(Object.isFrozen(s.progress)).toBe(true);
});
it('optional resource references may be absent, without changing progress or inventing a URL',()=>{
 const {resourceIds,...raw}=copy();const result=validateSessionSnapshot(raw,webLearningCatalog,verify());
 expect(result.resourceIds).toEqual([]);expect(result.progress.state).toBe('not-started');
});
it.each([{schemaVersion:2},{contentVersion:99},{subjectId:'cs'},{activityId:'cs'},
 {durability:'server-authoritative'},{tool:'execute-code'},{resourceIds:['neetcode-reverse']},
 {resourceIds:['3b1b-derivative','3b1b-derivative']},{capturedAt:ios.now-31*86400000}])('rejects session substitution, versions, stale state and authority %j',patch=>{
 expect(()=>validateSessionSnapshot({...copy(),...patch},webLearningCatalog,verify())).toThrow();
});
it.each(['{','[]','null','x'.repeat(32769)])('malformed session never becomes a completion %s',raw=>{
 expect(()=>decodeSessionSnapshot(raw,webLearningCatalog,verify())).toThrow();
});
it.each([{sourceVersion:2},{reviewStatus:'human_approved'},{canonicalUrl:'https://evil.invalid/'},
 {subjectId:'physics'},{conceptId:'charge-direction'},{id:'__proto__'}])('untrusted resource data is not a host approval %j',patch=>{
 expect(()=>decodeResourceReference(JSON.stringify({...ios.resource,...patch}),webLearningCatalog,verify().resources)).toThrow();
});
it('serialization does not depend on JSON object property order and uses no network',()=>{
 const fetch=vi.spyOn(globalThis,'fetch'),raw=copy();
 raw.progress=Object.fromEntries(Object.entries(raw.progress).reverse()) as typeof raw.progress;
 expect(validateSessionSnapshot(raw,webLearningCatalog,verify()).progress.state).toBe('not-started');
 expect(fetch).not.toHaveBeenCalled();fetch.mockRestore();
});
function completed(){
 const now=Date.now(),events:LearningEvidence[]=[{id:`ev-${crypto.randomUUID()}`,topicId:'reverse-linked-list',conceptId:'saved-successor',lessonId:'cs',source:'prediction',outcome:'incorrect',recordedAt:now,checkpointId:checkpoint('cs','prediction')}];
 let raw:string|null=null;const api=createReassessmentStore(()=>({getItem:()=>raw,setItem:(_k,v)=>{raw=v;}}),()=>events,()=>now+1);
 const id=api.start('successor-before-reversal')!,q=assessmentItem(api.store.getState().sessions[0].currentItemId);
 api.select(id,q.correct);api.submit(id);api.finish(id);
 const session=api.store.getState().sessions[0],p=projectLearningSession('cs',events,session,['neetcode-reverse'],now+2);
 const proof=projectExistingAssessment(session,events,now+2)!;
 return {events,session,p,verification:{currentProgress:p.progress,resources:currentResourceReferences(),assessments:[proof],now:now+2}};
}
it('genuine source-linked assessment survives round trip as local workflow evidence, never mastery',()=>{
 const x=completed();expect(x.p.snapshot).not.toBeNull();
 const result=decodeSessionSnapshot(JSON.stringify(x.p.snapshot),webLearningCatalog,x.verification);
 expect(result.progress.state).toBe('reassessment-completed');expect(x.verification.assessments[0].masteryAuthority).toBe(false);
});
it('a stale assessment reference, removed evidence and forged outcome cannot restore completion',()=>{
 const x=completed();expect(()=>decodeSessionSnapshot(JSON.stringify(x.p.snapshot),webLearningCatalog,{...x.verification,assessments:[]})).toThrow('stale_assessment_reference');
 const current=projectLearningSession('cs',[],x.session,[],x.verification.now);
 expect(current.progress.state).toBe('not-started');
 expect(()=>decodeSessionSnapshot(JSON.stringify(x.p.snapshot),webLearningCatalog,{...x.verification,currentProgress:current.progress})).toThrow('stale_or_forged_progress');
 const forged=structuredClone(x.session);forged.attempts[0].outcome='incorrect';
 expect(projectLearningSession('cs',x.events,forged,[],x.verification.now).progress.state).toBe('practice-attempted');
});
it.each(['verified-mastery','Completed','AI-approved'])('serialized progress cannot grant %s',state=>{
 const raw=copy();expect(()=>validateSessionSnapshot({...raw,progress:{...raw.progress,state}},webLearningCatalog,verify())).toThrow();
});
it('new envelopes extend the existing schema with local references and closed properties',()=>{
 expect(schema.$defs.ResourceReference.additionalProperties).toBe(false);
 expect(schema.$defs.SessionSnapshot.additionalProperties).toBe(false);
 expect(schema.$defs.SessionSnapshot.properties.progress).toEqual({$ref:'#/$defs/Progress'});
});

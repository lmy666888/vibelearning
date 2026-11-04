import {labs} from '../labs';
import {it,expect,vi} from 'vitest';
import probes from '../../../../shared/fixtures/m43-subject-probes.json';
import schema from '../../../../shared/learning-domain.schema.json';
import {webLearningCatalog,subjectRegistry,availableWebSubjects,projectExistingCatalog} from '../subjects';
import {createSubjectRegistry} from './registry';
import {validateCatalog,decodeCatalog,validateProgress,serializeProgress,decodeProgress,validateAssessment,validateProvenance} from './validation';
import type {LearningProgress} from './contracts';
import {concepts,knowledgeTopics} from '../../intelligence/knowledge';
const draft=()=>JSON.parse(JSON.stringify(webLearningCatalog));
const base:LearningProgress={schemaVersion:1,subjectId:'math',conceptId:'secant-derivative',activityId:'mathDerivatives',state:'not-started',provenance:null,assessmentReference:null,lastInteractionAt:null,nextActivityId:null};
it('projects the three original registrations and stable concept/lesson/prerequisite identities',()=>{
 expect(availableWebSubjects().map(x=>x.labId)).toEqual(['physics','cs','math','ml']);expect(subjectRegistry.available().map(x=>x.id)).toEqual(['physics','cs','math','ml']);
 expect(webLearningCatalog.concepts.filter(c=>concepts.includes(c.id as typeof concepts[number])).map(c=>c.id).sort()).toEqual([...concepts].sort());expect(webLearningCatalog.activities.filter(a=>knowledgeTopics.some(t=>(t.lessonIds as readonly string[]).includes(a.id))).map(a=>a.id)).toEqual(knowledgeTopics.flatMap(t=>[...t.lessonIds]));
 for(const t of knowledgeTopics)expect(webLearningCatalog.topics.find(x=>x.id===t.id)?.prerequisiteIds).toEqual(t.prerequisiteIds);
 expect(webLearningCatalog.concepts.every(c=>c.prerequisiteIds.length===0)).toBe(true);
 expect(webLearningCatalog.subjects.every(s=>s.name.en&&s.name['zh-CN']&&s.clients.ios==='planned')).toBe(true);
});
it('has an immutable subject facade, unknown IDs cannot load anything',()=>{expect(Object.isFrozen(webLearningCatalog.subjects[0].name)).toBe(true);expect(()=>subjectRegistry.get('philosophy')).toThrow('unknown_subject');expect(()=>subjectRegistry.get('https://example.invalid')).toThrow();});
it.each(['subjects','modules','topics','concepts','objectives','activities','paths','interactions'])('rejects duplicate %s IDs',kind=>{const c=draft();c[kind].push(structuredClone(c[kind][0]));expect(()=>validateCatalog(c)).toThrow();});
it.each(['en','zh-CN'])('rejects missing %s metadata',language=>{const c=draft();delete c.subjects[0].name[language];expect(()=>validateCatalog(c)).toThrow();});
it('rejects broken topic and concept prerequisites',()=>{for(const kind of ['topics','concepts']){const c=draft();c[kind][0].prerequisiteIds=['missing-prerequisite'];expect(()=>validateCatalog(c)).toThrow();}});
it.each(['topics','concepts'])('detects %s prerequisite cycles without inferring equivalence',kind=>{const c=draft();c[kind][0].prerequisiteIds=[c[kind][1].id];c[kind][1].prerequisiteIds=[c[kind][0].id];expect(()=>validateCatalog(c)).toThrow('circular_prerequisite');});
it('rejects broken objectives, module ownership and activity scope',()=>{let c=draft();c.activities[0].objectiveIds=['not-an-objective'];expect(()=>validateCatalog(c)).toThrow();c=draft();c.activities[0].subjectId='cs';expect(()=>validateCatalog(c)).toThrow();c=draft();c.modules[0].topicIds=[];expect(()=>validateCatalog(c)).toThrow();});
it('rejects arbitrary interaction IDs, remote renderers and unavailable capability promotion',()=>{let c=draft();c.interactions[0].id='remote-code';expect(()=>validateCatalog(c)).toThrow();c=draft();c.interactions[0].renderer='https://example.invalid';expect(()=>validateCatalog(c)).toThrow();c=draft();c.interactions[0].availability='planned';c.interactions[0].renderer='none';expect(()=>validateCatalog(c)).toThrow('unavailable_subject_capability');});
it('represents unavailable and experimental interactions without a runnable renderer',()=>{for(const state of ['supported-unavailable','experimental']){const c=structuredClone(probes.probes[0].catalog);c.interactions.find(i=>i.id==='scenario-decision')!.availability=state;expect(createSubjectRegistry(c).available()).toEqual([]);}});
it('rejects unknown schema versions and unexpected executable fields',()=>{const c=draft();c.schemaVersion=99;expect(()=>decodeCatalog(JSON.stringify(c))).toThrow('unsupported_schema_version');const other=draft();other.subjects[0].loadWorkspace='https://example.invalid';expect(()=>validateCatalog(other)).toThrow('unexpected_fields');});
it.each(probes.probes)('$id validates offline, remains disabled and cannot certify a moral/psychological result',probe=>{
 const registry=createSubjectRegistry(probe.catalog);expect(registry.available()).toEqual([]);expect(probe.public).toBe(false);expect(probe.syntheticOnly).toBe(true);expect(probe.reviewedCourse).toBe(false);
 const result=validateAssessment(probe.assessment,registry.catalog);expect(result.kind).toBe('rubric');expect(result.authority).toBe('advisory');expect(result.masteryAuthority).toBe(false);expect(probe.requirements.reviewedResourcesRequired).toBe(true);expect(probe.requirements.measurementMetadata.measured).toBe(false);
 expect(()=>validateAssessment({...probe.assessment,authority:'local-practice'},registry.catalog)).toThrow();expect(()=>validateAssessment({...probe.assessment,outcome:'correct'},registry.catalog)).toThrow();
});
it('requires human review even if rubric metadata claims reviewed, never grants mastery',()=>{
 const p=probes.probes[0],catalog=validateCatalog(p.catalog),a=structuredClone(p.assessment);a.provenance.reviewStatus='reviewed';expect(validateAssessment(a,catalog).authority).toBe('advisory');a.provenance.humanReviewRequired=false;expect(()=>validateAssessment(a,catalog)).toThrow('invalid_provenance');
});
it('separates AI formative information from deterministic correctness',()=>{
 const p=probes.probes[0],a={schemaVersion:1,id:'synthetic-ai',subjectId:'math',conceptId:base.conceptId,activityId:base.activityId,recordedAt:0,trustedExam:false,masteryAuthority:false,kind:'ai-formative',authority:'informational',feedback:p.assessment.limitations,limitations:p.assessment.limitations,confidence:'not-calibrated',provenance:{kind:'ai-formative',referenceIds:[],trust:'informational',provider:'disabled-ai-gateway'}};
 expect(validateAssessment(a,webLearningCatalog).authority).toBe('informational');for(const patch of [{outcome:'correct'},{masteryAuthority:true},{trustedExam:true},{authority:'local-practice'}])expect(()=>validateAssessment({...a,...patch},webLearningCatalog)).toThrow();
});
it.each(['activity-opened','resource-opened','user-reported-completion'] as const)('serializes %s distinctly without creating correctness',state=>{
 const p={...base,state,lastInteractionAt:1,provenance:{kind:state==='user-reported-completion'?'user-report':'local-ui',referenceIds:[],trust:'unverified'}};const checked=validateProgress(p,webLearningCatalog);expect(decodeProgress(serializeProgress(checked,webLearningCatalog),webLearningCatalog)).toEqual(p);expect(checked.assessmentReference).toBeNull();
});
it('keeps an initial progress record round-trippable without storage I/O',()=>{expect(decodeProgress(serializeProgress(base,webLearningCatalog),webLearningCatalog)).toEqual(base);});
it('rejects forged mastery, unknown versions, cross-subject next steps and invalid clocks',()=>{
 for(const patch of [{state:'verified-mastery'},{schemaVersion:2},{nextActivityId:'cs'},{subjectId:'cs'},{lastInteractionAt:Infinity},{lastInteractionAt:0}])expect(()=>validateProgress({...base,...patch},webLearningCatalog)).toThrow();
 const raw=JSON.stringify({...base,schemaVersion:44});expect(()=>decodeProgress(raw,webLearningCatalog)).toThrow('unsupported_schema_version');expect(raw).toContain('44');
});
it('cannot promote video opening or AI provenance into completed reassessment',()=>{
 const reference={sessionId:'rs-synthetic',attemptId:'at-synthetic',itemId:'item-synthetic',itemVersion:1};const p={...base,state:'reassessment-completed',lastInteractionAt:1,assessmentReference:reference,provenance:{kind:'local-ui',referenceIds:[],trust:'unverified'}};
 expect(()=>validateProgress(p,webLearningCatalog)).toThrow('invalid_progress_provenance');expect(()=>validateProvenance({kind:'ai-formative',referenceIds:[],trust:'local-practice-only',provider:'mock'})).toThrow();
});
it('registry access, serialization and fixture validation never contact a provider',()=>{const spy=vi.spyOn(globalThis,'fetch').mockRejectedValue(Error('forbidden'));try{createSubjectRegistry(webLearningCatalog).get('math');serializeProgress(base,webLearningCatalog);for(const p of probes.probes)createSubjectRegistry(p.catalog);expect(spy).not.toHaveBeenCalled();}finally{spy.mockRestore();}});
it('publishes a versioned language-neutral schema with closed structural fields and valid local references',()=>{
 expect(schema.$id).toBe('urn:vibelearning:learning-domain:v1');const definitions=schema.$defs as Record<string,unknown>;function visit(v:unknown){if(!v||typeof v!=='object')return;const o=v as Record<string,unknown>;if(typeof o.$ref==='string')expect(definitions[o.$ref.replace('#/$defs/','')]).toBeDefined();if(o.type==='object')expect(o.additionalProperties).toBe(false);Object.values(o).forEach(visit);}visit(schema);expect(JSON.stringify(definitions.Progress)).not.toContain('verified-mastery');
});

it('future advisory subjects cannot self-promote into deterministic assessment or engine progress',()=>{for(const probe of probes.probes){const c=validateCatalog(probe.catalog),old=probe.assessment;const forged={schemaVersion:1,id:'forged-attempt',subjectId:old.subjectId,conceptId:old.conceptId,activityId:old.activityId,recordedAt:0,trustedExam:false,masteryAuthority:false,kind:'deterministic',authority:'local-practice',outcome:'correct',reference:{sessionId:'forged-session',attemptId:'forged-attempt',itemId:'forged-item',itemVersion:1},provenance:{kind:'local-engine',engineId:'local-reassessment-v1',referenceIds:['forged-source'],trust:'local-practice-only'}};expect(()=>validateAssessment(forged,c)).toThrow('deterministic_assessment_unavailable');expect(()=>validateProgress({...base,subjectId:old.subjectId,conceptId:old.conceptId,activityId:old.activityId,state:'reassessment-completed',lastInteractionAt:0,provenance:forged.provenance,assessmentReference:forged.reference},c)).toThrow('progress_activity_unavailable');}});

it('disabled legacy Lab metadata projects consistently unavailable activities and paths',()=>{const entries=labs.map(l=>l.id==='physics'?{...l,availability:'disabled' as const}:l);const c=validateCatalog(projectExistingCatalog(entries)),r=createSubjectRegistry(c);expect(r.available().map(s=>s.id)).toEqual(['cs','math','ml']);expect(c.topics.filter(t=>t.subjectId==='physics').every(t=>t.availability==='supported-unavailable')).toBe(true);expect(c.activities.filter(a=>a.subjectId==='physics').every(a=>a.availability==='supported-unavailable')).toBe(true);expect(c.paths.find(p=>p.subjectId==='physics')?.availability).toBe('supported-unavailable');});

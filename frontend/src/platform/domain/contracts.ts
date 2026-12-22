/** Language-neutral data contracts. No client runtime, storage, credentials or permissions. */
export type Locale='en'|'zh-CN';
export type Localized=Readonly<Record<Locale,string>>;
export type Availability='implemented'|'supported-unavailable'|'experimental'|'planned';
export type InteractionId='numeric-simulation'|'algorithm-visualization'|'scientific-experiment'|'guided-practice'|'reassessment'|'argument-mapping'|'scenario-decision'|'guided-reflection';
export interface InteractionDefinition {id:InteractionId;availability:Availability;renderer:'existing-web'|'none'}
export interface SubjectDefinition {
 schemaVersion:1;id:string;name:Localized;description:Localized;languages:readonly Locale[];
 conceptIds:readonly string[];moduleIds:readonly string[];pathIds:readonly string[];interactionIds:readonly InteractionId[];
 availability:Availability;resources:'curated-local'|'required-unavailable';assessment:'deterministic-local'|'advisory-only';
 clients:{web:Availability;ios:'planned'};
}
export interface ModuleDefinition {id:string;subjectId:string;name:Localized;topicIds:readonly string[];availability:Availability}
export interface TopicDefinition {id:string;subjectId:string;moduleId:string;name:Localized;description:Localized;conceptIds:readonly string[];prerequisiteIds:readonly string[];objectiveIds:readonly string[];availability:Availability}
export interface ConceptDefinition {id:string;subjectId:string;topicId:string;name:Localized;prerequisiteIds:readonly string[];objectiveIds:readonly string[];availability:Availability}
export interface LearningObjective {id:string;subjectId:string;conceptIds:readonly string[];description:Localized}
export interface LearningActivity {id:string;subjectId:string;topicId:string;conceptIds:readonly string[];objectiveIds:readonly string[];interactionId:InteractionId;availability:Availability}
export interface LearningPath {id:string;subjectId:string;name:Localized;activityIds:readonly string[];optional:boolean;availability:Availability}
export interface LearningCatalog {schemaVersion:1;subjects:readonly SubjectDefinition[];modules:readonly ModuleDefinition[];topics:readonly TopicDefinition[];concepts:readonly ConceptDefinition[];objectives:readonly LearningObjective[];activities:readonly LearningActivity[];paths:readonly LearningPath[];interactions:readonly InteractionDefinition[]}
export type ReviewStatus='unreviewed'|'pending'|'reviewed';
export type EvidenceProvenance=
 |{kind:'local-engine';engineId:'existing-lesson-v1'|'local-reassessment-v1';referenceIds:readonly string[];trust:'local-practice-only'}
 |{kind:'local-ui';referenceIds:readonly string[];trust:'unverified'}
 |{kind:'user-report';referenceIds:readonly string[];trust:'unverified'}
 |{kind:'rubric';referenceIds:readonly string[];trust:'advisory';reviewStatus:ReviewStatus;humanReviewRequired:true}
 |{kind:'ai-formative';referenceIds:readonly string[];trust:'informational';provider:'local-reviewed-tutor'|'mock'|'disabled-ai-gateway'};
export interface AssessmentReference {sessionId:string;attemptId:string;itemId:string;itemVersion:1}
interface AssessmentBase {schemaVersion:1;id:string;subjectId:string;conceptId:string;activityId:string;recordedAt:number;trustedExam:false;masteryAuthority:false}
export type AssessmentRecord=
 |(AssessmentBase&{kind:'deterministic';authority:'local-practice';outcome:'correct'|'incorrect';reference:AssessmentReference;provenance:Extract<EvidenceProvenance,{kind:'local-engine'}>})
 |(AssessmentBase&{kind:'rubric';authority:'advisory';criteria:readonly {id:string;feedback:Localized}[];provenance:Extract<EvidenceProvenance,{kind:'rubric'}>;confidence:'not-calibrated';limitations:Localized})
 |(AssessmentBase&{kind:'ai-formative';authority:'informational';feedback:Localized;provenance:Extract<EvidenceProvenance,{kind:'ai-formative'}>;confidence:'not-calibrated';limitations:Localized});
/** No current issuer can assert verified mastery. Reserved state is rejected in v1 decoders. */
export type ProgressState='not-started'|'activity-opened'|'resource-opened'|'user-reported-completion'|'practice-attempted'|'reassessment-completed'|'verified-mastery';
export interface LearningProgress {schemaVersion:1;subjectId:string;conceptId:string;activityId:string;state:ProgressState;provenance:EvidenceProvenance|null;assessmentReference:AssessmentReference|null;lastInteractionAt:number|null;nextActivityId:string|null}
export interface LearningOutcome {schemaVersion:1;assessment:AssessmentRecord;usage:'formative-only'}
export interface LearningSession {schemaVersion:1;subjectId:string;activityId:string;progress:LearningProgress;durability:'derived-in-memory'}
/** Recommendations reference catalog IDs, never URLs, executable actions or authority grants. */
export interface NextActivityRecommendation {schemaVersion:1;subjectId:string;activityId:string;reason:'existing-feedback';evidenceIds:readonly string[];authority:'advisory'}

/** Review states are claims backed by the host's reviewed content registry, never self-approval. */
export type EducationalReviewState='unreviewed'|'automated_checked'|'human_review_required'|'human_approved';
export interface LearningResourceReference {
 schemaVersion:1;id:string;subjectId:string;conceptId:string;language:Locale;
 sourceVersion:1;reviewStatus:EducationalReviewState;metadataVerification:'historical-metadata-record'|'unverified';
}
/** Read-only resume hint. It contains no DOM state, engine state, code, question or new persistence authority. */
export interface LearningSessionSnapshot extends LearningSession {
 contentVersion:1;capturedAt:number;resourceIds:readonly string[];
}

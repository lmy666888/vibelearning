import type {Localized} from '../platform/domain/contracts';
import type {LearningContext} from '../learningContext/context';
export type CurriculumTier='pro'|'foundations';
export interface Tier {version:1;id:CurriculumTier;name:Localized;availability:'implemented'|'reserved';billingRole:false;audience:Localized}
export interface AcademicCourse {version:1;id:string;tier:'pro';lab:LearningContext['lab'];name:Localized;academicLevel:'undergraduate'|'graduate';difficulty:'introductory'|'intermediate'|'advanced';requiredMath:Localized;outcomes:readonly Localized[];prerequisiteCourseIds:readonly string[];relatedCourseIds:readonly string[];completion:'local-lessons-only-no-credit'}
export interface AcademicModule {version:1;id:string;courseId:string;name:Localized;lessonIds:readonly string[]}
export interface AcademicLesson {version:1;id:string;moduleId:string;activityId:string;conceptIds:readonly string[];outcomes:readonly Localized[];assessment:{owner:'original-math-v1'|'local-formative-course-v1';verified:'deterministic-model';mastery:false};progressCompatibility:'existing-owner-unchanged'}
export interface ConceptEdge {version:1;from:string;to:string;kind:'prerequisite'|'related'|'mathematical-foundation'|'suggested-next';claim:'pedagogical-not-mastery'}

import type {ComponentType} from 'react';
import type {Localized} from '../../platform/domain/contracts';

export type Lang='en'|'zh-CN';
export interface Choice {id:string;label:Localized}
/** Feedback for a wrong answer answers three questions: what was wrong, why, and what to try next. */
export interface Feedback {what:Localized;why:Localized;next:Localized}
export interface Question {
 prompt:Localized;choices:Choice[];
 /** Computed from a deterministic engine run, never typed in by hand. */
 answer:string;
 correct:Localized;wrong:Record<string,Feedback>;hint:Localized;
}
/** Stage components render into two grid areas: `.lp-visual` (centre) and `.lp-controls` (right). */
export interface StageProps {frame:number;lang:Lang;answered:boolean}
export type StepKind='predict'|'explore'|'explain'|'practice'|'summary';
export interface StepDef {
 id:string;kind:StepKind;title:Localized;body:Localized;question?:Question;
 /** Number of animation frames the stage can step through (Space plays them). */
 frames?:number;Stage?:ComponentType<StageProps>;
}
export interface LessonDef {id:string;title:Localized;lead:Localized;steps:StepDef[];note?:Localized}

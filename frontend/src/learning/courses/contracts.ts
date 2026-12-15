import type {LearningContext} from '../../learningContext/context';
import type {Localized} from '../../platform/domain/contracts';
export const courseStages=['Objectives','Concepts','Prediction','Exploration','Practice','Summary','Completion'] as const;
export interface CourseDefinition {version:1;progressVersion:1;id:string;lab:LearningContext['lab'];name:Localized;category:Localized;conceptIds:readonly string[];objectives:readonly Localized[];prerequisites:readonly string[];model:string;explanation:Localized;assumptions:Localized;predictionItemId:string;practiceItemId:string;evidence:'activity-records-v1';contextProjection:'learning-context-v1';resourceIntent:readonly string[];completionPolicy:'verified-prediction+changed-model+verified-practice';legacyLesson?:'mathFunctions'|'mathDerivatives'|'mathIntegrals';}
export interface ModelItem {version:1;id:string;prompt:Localized;unit:string;expected:number;tolerance:number}
export interface CourseSnapshot {checkpoint?:Record<string,unknown>;restoreCheckpoint?:(value:Record<string,unknown>)=>void;version:1;running?:boolean;context:LearningContext;explorationKey:string;prediction:ModelItem;practice:ModelItem}
export const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
export function numericItem(id:string,prompt:Localized,expected:number,unit='',tolerance=1e-6):ModelItem{
 if(!/^[a-z0-9:-]{1,100}$/.test(id)||!Number.isFinite(expected)||Math.abs(expected)>1e9||!Number.isFinite(tolerance)||tolerance<0||tolerance>1e-4)throw Error('UNSUPPORTED_ITEM');
 return {version:1,id,prompt,expected,unit,tolerance};
}
export function checkModelAnswer(item:ModelItem,raw:string){
 if(raw.length>80||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d{1,3})?$/.test(raw.trim()))throw Error('FINITE_DECIMAL_REQUIRED');
 const value=Number(raw);if(!Number.isFinite(value)||Math.abs(value)>1e9)throw Error('FINITE_DECIMAL_REQUIRED');
 return {value,correct:Math.abs(value-item.expected)<=item.tolerance*Math.max(1,Math.abs(item.expected))};
}

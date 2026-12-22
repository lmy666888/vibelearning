export type Stage='elementary'|'middle'|'high'|'undergraduate'|'graduate';
export type TopicId='math-functions'|'math-derivatives'|'math-integrals';
export type MathLesson='mathFunctions'|'mathDerivatives'|'mathIntegrals';
export interface Topic {id:TopicId;subject:'math';titleKey:string;descriptionKey:string;stages:Stage[];framework?:{id:string;reference?:string};prerequisites:TopicId[];modelId:'function-transform-v1'|'differential-v1'|'quadrature-v1';lessonIds:MathLesson[];depth:'foundation'|'introductory';availability:'implemented'}
export const topics:readonly Topic[]=[
 {id:'math-functions',subject:'math',titleKey:'math:functions',descriptionKey:'math:functions_description',stages:['middle','high','undergraduate'],prerequisites:[],modelId:'function-transform-v1',lessonIds:['mathFunctions'],depth:'foundation',availability:'implemented'},
 {id:'math-derivatives',subject:'math',titleKey:'math:derivatives',descriptionKey:'math:derivatives_description',stages:['high','undergraduate'],prerequisites:['math-functions'],modelId:'differential-v1',lessonIds:['mathDerivatives'],depth:'introductory',availability:'implemented'},
 {id:'math-integrals',subject:'math',titleKey:'math:integrals',descriptionKey:'math:integrals_description',stages:['high','undergraduate'],prerequisites:['math-functions'],modelId:'quadrature-v1',lessonIds:['mathIntegrals'],depth:'introductory',availability:'implemented'}
];
export const stages:readonly Stage[]=['elementary','middle','high','undergraduate','graduate'];
export function topic(id:unknown):Topic{const found=topics.find(t=>t.id===id);if(!found)throw Error('invalid_topic');return found;}
export function recommendedTopics(stage:Stage|'unspecified'){return topics.filter(t=>t.availability==='implemented'&&(stage==='unspecified'||t.stages.includes(stage)));}
/** Future providers may consume typed platform models; never student CS source. Not activated. */
export interface ComputationProvider<Input,Output> {id:string;compute(input:Input,signal?:AbortSignal):Promise<Output>}

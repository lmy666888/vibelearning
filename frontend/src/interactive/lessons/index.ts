import type {LessonDef} from '../player/types';

/** Lessons served by the unified Lesson Player at /interactive/:id. Each loads its own chunk. */
export const lessonLoaders:Record<string,()=>Promise<LessonDef>>={
 'pl-evaluation-strategy':()=>import('./evaluationStrategy').then(m=>m.lesson),
 'pl-stack-heap':()=>import('./stackHeap').then(m=>m.lesson),
 'pl-garbage-collection':()=>import('./garbageCollection').then(m=>m.lesson),
 'pl-dynamic-dispatch':()=>import('./dynamicDispatch').then(m=>m.lesson),
 'industrial-revolution-timeline':()=>import('./industrialRevolution').then(m=>m.lesson),
};
export const hasLesson=(id:string)=>Object.hasOwn(lessonLoaders,id);

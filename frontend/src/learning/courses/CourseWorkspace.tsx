import {mathAdvancedIds,type MathAdvancedId} from '../../math/advanced/core';
import {advancedIds,type AdvancedId} from '../../machineLearning/advanced/definitions';
import {systemIds,type SystemId} from '../../computerTwin/systems/definitions';
import {lazy,Suspense} from 'react';
import {course,courseHref,courses} from './catalog';
import {UnifiedJourney} from './UnifiedJourney';
const Systems=lazy(()=>import('../../computerTwin/systems/SystemsWorkspace'));
const CS=lazy(()=>import('../../cs/components/CSWorkspace').then(m=>({default:m.CSWorkspace})));
const Twin=lazy(()=>import('../../computerTwin/ComputerTwin'));
const AdvancedMath=lazy(()=>import('../../math/advanced/AdvancedMathLab'));
const AdvancedML=lazy(()=>import('../../machineLearning/advanced/AdvancedLab'));
const ML=lazy(()=>import('../../machineLearning/MLLab').then(m=>({default:m.MLLab})));
const MathLab=lazy(()=>import('../../math/components/MathLab').then(m=>({default:m.MathLab})));
const Surface=lazy(()=>import('../../math/multivariable/SurfaceWorkspace'));
const Foundations=lazy(()=>import('../../math/multivariable/Foundations'));
const Physics=lazy(()=>import('../../experiments/components/PhysicsLab').then(m=>({default:m.ExperimentPlatform})));
const Visual=lazy(()=>import('../../visualModules/VisualModule'));
export default function CourseWorkspace({id}:{id:string}){const c=course(id);if(!c)return <p role="alert">Unknown course</p>;if(c.legacyLesson)return <Suspense fallback={<p>Loading original mathematics…</p>}><MathLab/></Suspense>;const same=courses.filter(x=>x.lab===c.lab),next=same[(same.indexOf(c)+1)%same.length];return <UnifiedJourney key={id} course={c} nextHref={courseHref(next)}><Suspense fallback={<p role="status">Loading registered model…</p>}>{c.lab==='cs'?(systemIds.includes(id as SystemId)?<Systems id={id as SystemId}/>:['reverse-linked-list','binary-tree-traversal','min-heap'].includes(id)?<CS courseId={id}/>:<Twin initialAlgorithm={id as import('../../computerTwin/engine').TwinAlgorithm}/>):c.lab==='ml'?(advancedIds.includes(id as AdvancedId)?<AdvancedML id={id as AdvancedId}/>:<ML/>):id==='harmonic-motion'||id==='unit-circle'?<Visual kind={id}/>:mathAdvancedIds.includes(id as MathAdvancedId)?<AdvancedMath id={id as MathAdvancedId}/>:id==='math-surfaces'?<Surface/>:id==='math-vectors'||id==='math-probability'?<Foundations topic={id}/>:<Physics courseId={id}/>} </Suspense></UnifiedJourney>;}

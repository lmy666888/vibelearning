import {lazy,Suspense} from 'react';
import type {AssistantProps} from './Assistant';
const Panel=lazy(()=>import('./Assistant').then(m=>({default:m.Assistant})));
export function AssistantAccess(props:AssistantProps){return <Suspense fallback={null}><Panel key={`${props.labId}:${props.topicId}`} {...props}/></Suspense>;}

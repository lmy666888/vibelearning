import {lazy,Suspense,useMemo} from 'react';
import {labLoaders} from '.';

export default function LabRoute({id,loading}:{id:string;loading:string}){
 const Bench=useMemo(()=>lazy(labLoaders[id]),[id]);
 return <Suspense fallback={<p role="status" className="m6-page">{loading}</p>}><Bench/></Suspense>;
}

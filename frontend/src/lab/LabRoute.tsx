import {lazy,Suspense,useMemo} from 'react';
import {labLoaders} from '.';

export default function LabRoute({id,loading}:{id:string;loading:string}){
 const Bench=useMemo(()=>lazy(labLoaders[id]),[id]);
 return <Suspense fallback={<div className="m6-loading"><p role="status">{loading}</p></div>}><Bench/></Suspense>;
}

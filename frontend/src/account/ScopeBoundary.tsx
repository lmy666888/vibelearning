import {useLayoutEffect,useState,type ReactNode} from 'react';
import {setLearningOwner} from '../sync/scope';
/** Unmounts model state on owner changes; leaves all anonymous storage keys untouched. */
export function ScopeBoundary({owner,children}:{owner:string|null;children:ReactNode}){
 const [ready,setReady]=useState(false);
 useLayoutEffect(()=>{setLearningOwner(owner);setReady(true);return()=>setLearningOwner(null);},[owner]);
 return ready?children:<p role="status">Preparing isolated learning workspace…</p>;
}

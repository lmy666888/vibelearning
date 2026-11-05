import {createContext,useContext,useEffect} from 'react';
import {validateContext} from '../../learningContext/context';
import type {CourseSnapshot} from './contracts';
export interface CourseBridgeValue {activityId:string;active:boolean;publish:(snapshot:CourseSnapshot)=>void}
export const CourseBridge=createContext<CourseBridgeValue|null>(null);
/** Existing models remain the owner. This hook only publishes a bounded read-only projection. */
export function useCourseSnapshot(snapshot:CourseSnapshot,ready=true){
 const bridge=useContext(CourseBridge),signature=JSON.stringify(snapshot);
 useEffect(()=>{if(!bridge||!ready)return;validateContext(snapshot.context);bridge.publish(snapshot);},[bridge?.publish,signature,ready]);
 return bridge?.active??true;
}
export function useCourseMode(){return useContext(CourseBridge);}

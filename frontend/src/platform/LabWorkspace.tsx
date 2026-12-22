import {useStore} from 'zustand';
import {accountStore,syncedActivity} from '../account/state';
import {TierNavigation,selectedTier} from '../curriculum/TierNavigation';
import {CourseCatalog} from '../learning/courses/CourseCatalog';
import {course} from '../learning/courses/catalog';
import {lazy} from 'react';
import {labs,lab,loadLabWorkspace} from './webWorkspaces';
/** Stable lazy component identities prevent state loss from rerenders/locale changes. */
const CourseWorkspace=lazy(()=>import('../learning/courses/CourseWorkspace'));
const workspaces=new Map(labs.map(entry=>[entry.id,lazy(()=>loadLabWorkspace(entry))]));
export function LabWorkspace({id}:{id:unknown}){const {account}=useStore(accountStore),params=new URLSearchParams(location.search),entry=lab(id),Workspace=workspaces.get(entry.id)!;const selected=course(params.get('course')??(account&&syncedActivity(params.get('topic')??'')?params.get('topic'):null));return <><TierNavigation/>{selectedTier()==='foundations'?null:<><CourseCatalog lab={entry.id}/>{selected?.lab===entry.id?<CourseWorkspace key={selected.id} id={selected.id}/>:<Workspace/>}</>}</>;}

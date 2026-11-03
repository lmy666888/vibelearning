import {lazy} from 'react';
import {labs,lab,loadLabWorkspace} from './webWorkspaces';
/** Stable lazy component identities prevent state loss from rerenders/locale changes. */
const workspaces=new Map(labs.map(entry=>[entry.id,lazy(()=>loadLabWorkspace(entry))]));
export function LabWorkspace({id}:{id:unknown}){const entry=lab(id),Workspace=workspaces.get(entry.id)!;return <Workspace/>;}

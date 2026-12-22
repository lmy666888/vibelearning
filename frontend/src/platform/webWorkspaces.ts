/** Web-only allowlisted lazy bindings. Metadata lives in labMetadata, never duplicated here. */
import {labMetadata,validateLabMetadata,lab as metadataLab,requireCapability as metadataCapability} from './labMetadata';
import {PlatformContractError} from './labContracts';
import type {LabDefinition,WorkspaceModule} from './contracts';
const loaders:Record<LabDefinition['id'],LabDefinition['loadWorkspace']>={
 physics:()=>import('../experiments/components/PhysicsLab').then(m=>({default:m.ExperimentPlatform})),
 cs:()=>import('../cs/components/CSWorkspace').then(m=>({default:m.CSWorkspace})),
 ml:()=>import('../machineLearning/MLLab').then(m=>({default:m.MLLab})),
 math:()=>import('../math/components/MathLab').then(m=>({default:m.MathLab}))
};
export const labs:readonly LabDefinition[]=Object.freeze(labMetadata.map(entry=>Object.freeze({...entry,loadWorkspace:loaders[entry.id]})));
export function validateLabs(entries:readonly LabDefinition[]){
 validateLabMetadata(entries);
 if(entries.some(entry=>typeof entry.loadWorkspace!=='function'))throw new PlatformContractError('invalid_lab_registration');
}
validateLabs(labs);
export function lab(id:unknown):LabDefinition{const entry=metadataLab(id);return labs.find(l=>l.id===entry.id)!;}
export function requireCapability(id:unknown,capability:import('./labContracts').Capability){metadataCapability(id,capability);return lab(id);}
export function availableLabs(){return labs.filter(l=>l.availability==='implemented');}
export async function loadLabWorkspace(entry:LabDefinition):Promise<WorkspaceModule>{
 if(entry.availability!=='implemented')throw new PlatformContractError('lab_unavailable');try{const module=await entry.loadWorkspace();if(!module||typeof module.default!=='function')throw Error();return module;}catch{throw new PlatformContractError('workspace_load_failed');}
}
/** Adapter implementations remain separate lazy chunks, not eagerly imported engines. */
export async function loadSimulationAdapter(id:unknown){const entry=requireCapability(id,'simulation');if(entry.simulationAdapterId!=='math-function-inspection-v1')throw new PlatformContractError('adapter_unavailable');return (await import('./adapters/mathSimulation')).mathSimulation;}
export async function loadAssessmentProvider(id:unknown){requireCapability(id,'reassessment');return (await import('./adapters/localAssessment')).localAssessmentProvider;}

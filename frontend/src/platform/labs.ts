/** Compatibility facade. New pure consumers use labMetadata; Web UI uses webWorkspaces. */
export {labs,lab,requireCapability,availableLabs,validateLabs,loadLabWorkspace,loadSimulationAdapter,loadAssessmentProvider} from './webWorkspaces';
export {labFromSearch,labHref} from './labMetadata';

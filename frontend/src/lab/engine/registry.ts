import type {AnyExperiment} from './types';
import {titration} from '../experiments/titration/definition';
import {logic} from '../experiments/logic/definition';
import {circuit} from '../experiments/circuit/definition';
import {raftFaultInjection} from '../experiments/raftFaultInjection/definition';
import {physicsDefinitions} from './physicsAdapter';

/** One registry for every experiment: new lab engines plus existing physics engines via the adapter. */
export const labExperiments:readonly AnyExperiment[]=Object.freeze([titration,logic,circuit,raftFaultInjection,...physicsDefinitions]);
if(new Set(labExperiments.map(d=>d.id)).size!==labExperiments.length)throw Error('duplicate_experiment');
export const labExperiment=(id:string)=>labExperiments.find(d=>d.id===id);

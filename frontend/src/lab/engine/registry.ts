import type {AnyExperiment} from './types';
import {titration} from '../experiments/titration/definition';
import {logic} from '../experiments/logic/definition';
import {circuit} from '../experiments/circuit/definition';
import {raftFaultInjection} from '../experiments/raftFaultInjection/definition';
import {gasLaw} from '../experiments/gasLaw/definition';
import {isingMagnet} from '../experiments/isingMagnet/definition';
import {doublePendulum} from '../experiments/doublePendulum/definition';
import {brewsterGlass} from '../experiments/brewsterGlass/definition';
import {photoelectricLab} from '../experiments/photoelectric/definition';
import {sternGerlach} from '../experiments/sternGerlach/definition';
import {simulationTrust} from '../experiments/simulationTrust/definition';
import {heatRodFit} from '../experiments/heatRod/definition';
import {rcFilterLab} from '../experiments/rcFilter/definition';
import {pendulumPid} from '../experiments/pendulumPid/definition';
import {fsmDesign} from '../experiments/fsmDesign/definition';
import {michelsonLab} from '../experiments/michelson/definition';
import {dyeColorimeter} from '../experiments/dyeColorimeter/definition';
import {enzymeInhibitor} from '../experiments/enzymeInhibitor/definition';
import {tensileTest} from '../experiments/tensileTest/definition';
import {distillationColumn} from '../experiments/distillationColumn/definition';
import {physicsDefinitions} from './physicsAdapter';

/** One registry for every experiment: new lab engines plus existing physics engines via the adapter. */
export const labExperiments:readonly AnyExperiment[]=Object.freeze([titration,logic,circuit,raftFaultInjection,gasLaw,isingMagnet,doublePendulum,brewsterGlass,photoelectricLab,sternGerlach,simulationTrust,heatRodFit,michelsonLab,rcFilterLab,pendulumPid,fsmDesign,dyeColorimeter,enzymeInhibitor,tensileTest,distillationColumn,...physicsDefinitions]);
if(new Set(labExperiments.map(d=>d.id)).size!==labExperiments.length)throw Error('duplicate_experiment');
export const labExperiment=(id:string)=>labExperiments.find(d=>d.id===id);

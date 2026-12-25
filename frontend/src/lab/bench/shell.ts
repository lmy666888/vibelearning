import {createContext,type ComponentType,type ReactNode} from 'react';
import type {Localized} from '../../platform/domain/contracts';
import type {ExperimentDefinition} from '../engine/types';
import type {RunApi} from './useRun';

export interface NotebookData {
 hypothesisPrompt:Localized;hypothesisControl?:ReactNode;hypothesisDone?:boolean;
 table:{columns:string[];rows:(string|number)[][];caption:string};chart?:ReactNode;
 results:{label:string;value:string}[];
}
export interface BenchProps<S,A> {def:ExperimentDefinition<S,A>;api:RunApi<S,A>;apparatus:ReactNode;bench:ReactNode;instruments:ReactNode;notebook:NotebookData;steps:Localized[];lead:Localized;extraActions?:ReactNode}
/** Another frame for the same bench. The unit page sets it; on its own page an experiment keeps the frame of LabBench. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const BenchShell=createContext<ComponentType<BenchProps<any,any>>|null>(null);

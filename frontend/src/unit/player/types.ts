import type {ReactNode} from 'react';
import type {Localized} from '../../platform/domain/contracts';
import type {Language} from '../../stores/languageStore';
import type {Scalar,Step,Unit} from '../contract';
import type {MenuItem} from '../ui';

/** What the page tells a unit about the learner's place in it. */
export interface UnitPlace {/** null in free mode. */step:Step|null;/** Marks the current step as tried, which opens “Continue”. */touch:()=>void;/** Choices made in “Take a guess”, by question id. */guesses:Record<string,string>;/** The question on screen in practice and in the closing check. */question?:string|null}
/** The unit's own drawings and controls, joined to its engine. Everything around them is drawn by the page. */
export interface UnitView {
 view:(step:Step)=>ReactNode;/** The easier look after repeated misses. */remedy:()=>ReactNode;/** Every control, no questions. */free:()=>ReactNode;
 facts:Record<string,Scalar>;/** “What just happened?”, computed from the state on screen. */explain:(step:Step,lang:Language)=>string|null;
 menu?:MenuItem[];/** Says what is missing while “Continue” waits. */reasons?:Record<string,Localized>;
}
export interface UnitModule {unit:Unit;/** A React hook; it lives as long as the unit is open. */useView:(place:UnitPlace)=>UnitView;/** Where to go afterwards, and why. */next:{id:string;why:Localized};/** Steps that use the full width on a computer. */wide?:readonly string[];/** Original page with everything that is not part of the path. */original?:string;/** Settings the list of videos needs to look something up. */videoFacts?:Record<string,string|number|readonly number[]>}

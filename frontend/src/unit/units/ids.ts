import copy from '../../../../shared/catalog-copy.json';
import type {Localized} from '../../platform/domain/contracts';

/** What a unit card shows. Small on purpose: the catalog must not download whole units. A test keeps it equal to the units. */
export interface UnitCard {line:Localized;level:'intro'|'core'|'advanced';minutes:number;tags:('experiment'|'code')[]}
export const unitCards=copy.units as unknown as Record<string,UnitCard|undefined>;
/** Units that already use the new page. Every other item still opens in its original page. */
export const unitIds:readonly string[]=Object.keys(copy.units);
export const hasUnit=(id:string)=>Object.hasOwn(copy.units,id);
/** The two units a newcomer starts with. Tips appear only here. */
export const FIRST_UNITS=['min-heap','uniform-electric-field'] as const;

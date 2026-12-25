import {ReviewResources} from '../../learningContext/ReviewResources';
import {baseContext,type ActivityId} from '../../learningContext/context';
import {useSay} from '../../pages/ui';
/** Videos and readings already listed for an activity. A video player loads only when asked. */
export default function Videos({id,facts={}}:{id:string;/** Some activities only accept a complete set of settings. */facts?:Record<string,string|number|readonly number[]>}){const {lang}=useSay();return <ReviewResources context={baseContext(id as ActivityId,lang,facts)}/>;}

import {STATIC} from '../deployment';
/** Browser-only learning tools: chosen by link on the full site, always on without a server. */
export const localMvp=()=>STATIC||new URLSearchParams(location.search).get('demo')==='local';

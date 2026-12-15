/** Selected from a verified /auth/me response only. Never restores identity from browser storage. */
let owner:string|null=null;
export const setLearningOwner=(value:string|null)=>{owner=value;};
export const learningOwner=()=>owner;
export type ScopedStorage=Pick<Storage,'getItem'|'setItem'>&{readonly namespace:string};
export function learningStorage():ScopedStorage{
 const prefix=owner?'vibelearning.account-cache.v2:'+owner+':':'';
 return {namespace:prefix,getItem:key=>localStorage.getItem(prefix+key),setItem:(key,value)=>localStorage.setItem(prefix+key,value)};
}

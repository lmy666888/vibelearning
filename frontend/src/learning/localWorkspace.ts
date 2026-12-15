import {learningStorage} from '../sync/scope';
/** Bounded local model persistence only; no new assessment, cloud or mastery authority. */
import {createStore} from 'zustand/vanilla';
export function localWorkspace<T>(key:string,initial:T,validate:(raw:unknown)=>T,storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>learningStorage()){
 const backing=storage();
 const store=createStore(()=>({state:validate(initial),loaded:false,blocked:false,error:false}));
 const api={store,load(){if(store.getState().loaded)return;try{const raw=backing.getItem(key);if(raw){if(raw.length>32768)throw Error();const v=JSON.parse(raw);if(Object.keys(v).sort().join()!=='state,version'||v.version!==1)throw Error();store.setState({state:validate(v.state)});}store.setState({loaded:true});}catch{store.setState({loaded:true,blocked:true,error:true});}},update(raw:T){try{const state=validate(raw);store.setState({state});if(!store.getState().blocked)backing.setItem(key,JSON.stringify({version:1,state}));return true;}catch{store.setState({error:true});return false;}},reset(){store.setState({blocked:false,error:false});api.update(initial);}};return api;
}

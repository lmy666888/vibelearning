import {STATIC} from '../deployment';
import {createStore} from 'zustand/vanilla';
import contract from '../../../shared/learning-sync-v2.json';
import {setLearningOwner} from '../sync/scope';
import {createAccountHttp,LearningHttpError} from '../sync/http';
export const syncedActivity=(id:string)=>Object.hasOwn(contract.activities,id);
export interface Account {accountId:string;generation:number;expiresAt:number;csrfToken:string}
export interface Progress {activity_id:string;content_revision:string;assessment_revision:string;stage:number;completed_stages:number[];prediction_attempts:number;practice_attempts:number;prediction_correct:boolean;practice_correct:boolean;explored:boolean;completed:boolean;checkpoint:Record<string,unknown>;revision:number;last_activity_at:number}
export type AuthState='anonymous'|'signing-in'|'authenticated'|'not-invited'|'session-expired'|'unavailable'|'offline'|'signing-out'|'no-accounts';
export const accountStore=createStore(()=>({state:(STATIC?'no-accounts':'anonymous') as AuthState,account:null as Account|null,epoch:0}));
let controller=new AbortController();
export const accountRequest=<T>(path:string,method='GET',body?:unknown):Promise<T>=>STATIC?Promise.reject(new LearningHttpError(404,'no_backend')):createAccountHttp(()=>accountStore.getState().account?.csrfToken??null,controller.signal)<T>(path,method,body);
export function clearAccount(state:AuthState){controller.abort();controller=new AbortController();setLearningOwner(null);accountStore.setState(s=>({state,account:null,epoch:s.epoch+1}));}
export async function refreshAccount(){const epoch=accountStore.getState().epoch;try{const value=await accountRequest<Account>('/auth/me');if(epoch!==accountStore.getState().epoch)return;
 if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/.test(value.accountId)||!Number.isSafeInteger(value.generation)||typeof value.csrfToken!=='string')throw Error('invalid_identity_response');
 const old=accountStore.getState().account;
 if(old&&(old.accountId!==value.accountId||old.generation!==value.generation)){clearAccount('anonymous');}
 accountStore.setState({state:'authenticated',account:value});
 }catch(e){if(epoch!==accountStore.getState().epoch)return;if(!navigator.onLine){accountStore.setState({state:'offline'});return;}
 // A static-only deployment answers 404 for /api/*: accounts do not exist there, which is not an outage.
 if(e instanceof LearningHttpError&&e.status===404){clearAccount('no-accounts');return;}
 clearAccount(e instanceof LearningHttpError&&e.status===401?(accountStore.getState().account?'session-expired':'anonymous'):'unavailable');}}
export async function logout(){controller.abort();controller=new AbortController();accountStore.setState(s=>({state:'signing-out',epoch:s.epoch+1}));try{await accountRequest('/auth/logout','POST',{});clearAccount('anonymous');}catch{accountStore.setState({state:'unavailable'});throw Error('logout_not_confirmed');}}

/**
 * Cross-tab leader election over BroadcastChannel: the leader is the tab with the most recent
 * user activation (ties broken by tab id). Only the leader counts learning time, so two visible
 * tabs — or browsers that report focus in several tabs — never double count.
 */
export interface ChannelLike {postMessage(message:unknown):void;close():void;onmessage:((event:{data:unknown})=>void)|null}
export type ChannelFactory=(name:string)=>ChannelLike|null;
export const CHANNEL='vibelearning-learning-time-v1';

interface Claim {tabId:string;at:number}
const newer=(a:Claim,b:Claim|null)=>!b||a.at>b.at||a.at===b.at&&a.tabId>b.tabId;
/** Messages arrive within milliseconds, so a claim this much older than the leader's means the clock rolled back. */
const ROLLBACK_MS=60_000;
/** Every tab applies the same rule to local and remote claims, so concurrent claims converge on one leader. */
const wins=(a:Claim,current:Claim|null)=>newer(a,current)||!!current&&a.at<current.at-ROLLBACK_MS;
const isClaim=(v:unknown):v is Claim&{type:'claim'}=>!!v&&typeof v==='object'&&(v as {type?:unknown}).type==='claim'&&typeof (v as Claim).tabId==='string'&&(v as Claim).tabId.length<=64&&Number.isSafeInteger((v as Claim).at);

export const browserChannel:ChannelFactory=name=>{try{return typeof BroadcastChannel==='function'?new BroadcastChannel(name) as unknown as ChannelLike:null;}catch{return null;}};

export function createLeaderElection(tabId:string,onChange:(leader:boolean)=>void,factory:ChannelFactory=browserChannel){
 const channel=factory(CHANNEL);let leader:Claim|null=null,closed=false;
 const isLeader=()=>!channel||leader===null||leader.tabId===tabId;
 const set=(next:Claim)=>{const before=isLeader();leader=next;const after=isLeader();if(before!==after)onChange(after);};
 if(channel)channel.onmessage=event=>{if(!closed&&isClaim(event.data)&&event.data.tabId!==tabId&&wins(event.data,leader))set({tabId:event.data.tabId,at:event.data.at});};
 return {
  /** Called on every activation/interaction of this tab. Cheap: posts only when leadership must move. */
  claim(at:number){
   if(closed)return;
   const mine={tabId,at};
   if(leader?.tabId===tabId&&at>=leader.at&&at-leader.at<1_000)return; // already leading: re-announce at most once a second
   if(leader&&leader.tabId!==tabId&&!wins(mine,leader))return; // a simultaneous claim from another tab stands
   set(mine);channel?.postMessage({type:'claim',...mine});
  },
  isLeader,
  /** True when no BroadcastChannel exists: each tab then relies on focus alone. */
  degraded:()=>!channel,
  close(){closed=true;if(channel){channel.onmessage=null;channel.close();}},
 };
}

import {createCluster,leader,majority,partition,propose,setUp,tick,type Cluster,type Entry,type RaftEvent} from '../../../engines/raft';
import {err,ok,type ExperimentDefinition} from '../../engine/types';
import type {Localized} from '../../../platform/domain/contracts';

const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
export const SIZE=5,LOSSES=[0,.1,.3] as const,WAIT=30,MAX_TICKS=20_000;
/** Crashes the cluster can take and still commit: whatever leaves a majority. */
export const TOLERATED=SIZE-(Math.floor(SIZE/2)+1);
export interface RaftState {
 c:Cluster;prediction:number|null;/** The prediction was made before time started. */predictedFirst:boolean;elected:boolean;faults:number;sent:number;
 /** Longest committed log prefix ever seen on any node. */done:Entry[];
 /** Term and committed entries at the moment a leader was crashed. */crashed:{term:number;had:number}|null;survived:boolean;
 /** An entry taken by a leader that cannot reach a majority. */stuck:{node:string;value:string;at:number}|null;stalled:boolean;
}
export type RaftAction={type:'predict';value:number}|{type:'advance';ticks:number}|{type:'send';node:string}|{type:'power';node:string}|{type:'side';node:string}|{type:'heal'}|{type:'loss';value:number};
/** Running nodes that `id` can talk to, itself included. */
export const reach=(c:Cluster,id:string)=>c.nodes.filter(n=>n.up&&c.group[n.id]===c.group[id]).length;
export const quorum=(c:Cluster)=>c.nodes.some(n=>n.up&&reach(c,n.id)>=majority(c));
const equal=(a:readonly Entry[],b:readonly Entry[])=>a.length===b.length&&a.every((e,i)=>e.term===b[i].term&&e.value===b[i].value);
/** Everything is running, connected, and every node has committed the same log. */
export const converged=(c:Cluster)=>c.nodes.every(n=>n.up&&c.group[n.id]===c.group[c.nodes[0].id]&&equal(n.log,c.nodes[0].log)&&n.commit===n.log.length);

function watch(s:RaftState){
 const {c}=s,top=c.nodes.reduce((a,b)=>b.commit>a.commit?b:a),lead=leader(c);
 if(top.commit>s.done.length)s.done=top.log.slice(0,top.commit).map(e=>({...e}));
 if(lead)s.elected=true;
 if(lead&&s.crashed&&s.crashed.had>0&&lead.term>s.crashed.term&&equal(lead.log.slice(0,s.crashed.had),s.done.slice(0,s.crashed.had)))s.survived=true;
 if(s.stuck){if(reach(c,s.stuck.node)>=majority(c))s.stuck=null;else if(c.t-s.stuck.at>=WAIT)s.stalled=true;}
 if(c.events.length>300)c.events=c.events.slice(-300);
}
const unknown=(id:string)=>err({code:'bad_node',message:L(`There is no node ${id}.`,`没有节点 ${id}。`),why:L('The cluster has nodes N1 to N5.','集群由 N1 到 N5 组成。'),fix:L('Choose one of them.','请选择其中一个。')});

export const raftFaultInjection:ExperimentDefinition<RaftState,RaftAction>={
 id:'raft-fault-injection',domain:'science',stage:'undergrad',title:L('Raft under faults','故障中的 Raft'),
 objectives:[L('Explain how a new leader is elected after a crash','解释崩溃之后如何选出新的主节点'),L('Show why an entry needs a majority before it counts as committed','说明为什么一条日志要得到多数派才算提交'),L('Predict what happens to entries written on the smaller side of a partition','预测网络分区时较小一侧写入的日志会怎样')],
 safetyRules:[],
 apparatus:[{id:'cluster',name:L('Five nodes','五个节点'),detail:L('Each keeps its term, vote and log on disk','各自把任期、投票和日志存在磁盘上')},{id:'network',name:L('Network','网络'),detail:L('Can be split in two and can lose messages','可以分成两半，也可以丢失消息')}],
 instruments:[{id:'time',name:L('Time','时间'),observable:'time',unit:'',digits:0},{id:'term',name:L('Highest term','最高任期'),observable:'term',unit:'',digits:0},{id:'committed',name:L('Committed entries','已提交条目'),observable:'committed',unit:'',digits:0}],
 init:seed=>({c:createCluster(SIZE,seed),prediction:null,predictedFirst:false,elected:false,faults:0,sent:0,done:[],crashed:null,survived:false,stuck:null,stalled:false}),
 step:s=>s,
 apply(old,a){
  const s=structuredClone(old),{c}=s;
  if('node' in a&&!c.nodes.some(n=>n.id===a.node))return unknown(a.node);
  switch(a.type){
   case 'predict':if(!Number.isInteger(a.value)||a.value<0||a.value>=SIZE)return err({code:'bad_prediction',message:L('Choose a number from 0 to 4.','请选择 0 到 4 之间的数。'),why:L('With all five nodes stopped there is no cluster left.','五个节点全部停止，就没有集群了。'),fix:L('Pick one of the buttons.','请点击其中一个按钮。')});
    s.prediction=a.value;s.predictedFirst=c.t===0;return ok(s);
   case 'advance':if(!Number.isInteger(a.ticks)||a.ticks<1||a.ticks>100||c.t+a.ticks>MAX_TICKS)return err({code:'bad_time',message:L('That time step is not possible.','无法推进这么久。'),why:L(`One step covers 1 to 100 ticks, and a run ends at ${MAX_TICKS}.`,`每次可推进 1 到 100 刻，整个实验最多 ${MAX_TICKS} 刻。`),fix:L('Use a smaller step, or undo some steps.','请用更小的步长，或撤销一些操作。')});
    for(let i=0;i<a.ticks;i++){tick(c);watch(s);}return ok(s);
   case 'send':{const value=`v${s.sent+1}`,n=c.nodes.find(x=>x.id===a.node)!,lead=leader(c);
    if(!propose(c,a.node,value))return err({code:n.up?'not_leader':'node_down',message:n.up?L(`${a.node} is not the leader and refuses the entry.`,`${a.node} 不是主节点，拒绝了这条日志。`):L(`${a.node} is stopped.`,`${a.node} 已停止。`),why:L('In Raft only the leader adds entries, so that all logs grow in one order.','在 Raft 中只有主节点能追加日志，这样所有日志才会按同一顺序增长。'),fix:lead?L(`Send it to ${lead.id}.`,`发给 ${lead.id}。`):L('Let time pass until a leader has been elected.','先推进时间，等选出主节点。')});
    s.sent++;if(reach(c,a.node)<majority(c)&&!s.stuck)s.stuck={node:a.node,value,at:c.t};watch(s);return ok(s);}
   case 'power':{const n=c.nodes.find(x=>x.id===a.node)!;if(n.up){s.faults++;if(leader(c)?.id===n.id)s.crashed={term:n.term,had:n.commit};}setUp(c,a.node,!n.up);watch(s);return ok(s);}
   case 'side':{const far=c.nodes.filter(n=>c.group[n.id]!==c.group.N1).map(n=>n.id);
    // N1 names the first side; moving N1 moves everyone else to the other one instead.
    const next=a.node==='N1'?c.nodes.map(n=>n.id).filter(i=>i!=='N1'&&!far.includes(i)):far.includes(a.node)?far.filter(i=>i!==a.node):[...far,a.node];
    partition(c,[c.nodes.map(n=>n.id).filter(i=>!next.includes(i)),next]);if(next.length)s.faults++;watch(s);return ok(s);}
   case 'heal':partition(c,[]);watch(s);return ok(s);
   case 'loss':if(!(LOSSES as readonly number[]).includes(a.value))return err({code:'bad_loss',message:L('That loss rate is not available.','没有这个丢包率。'),why:L('The experiment offers fixed rates so that runs can be compared.','实验提供固定的丢包率，便于比较。'),fix:L('Choose one from the list.','请从列表中选择。')});c.loss=a.value;return ok(s);
  }
 },
 observe:s=>({time:s.c.t,leader:leader(s.c)?.id??null,term:Math.max(...s.c.nodes.map(n=>n.term)),committed:s.done.length,quorum:quorum(s.c)}),
 checks:[
  {id:'hypothesis',label:L('Predicted before starting','开始前做了预测'),check:s=>s.predictedFirst?{passed:true,detail:!s.stalled?L(`You predicted ${s.prediction}. Test it.`,`你预测 ${s.prediction} 个，来验证一下。`):L(`You predicted ${s.prediction}; a cluster of ${SIZE} keeps working with ${TOLERATED} nodes stopped.`,`你预测 ${s.prediction} 个；${SIZE} 个节点的集群可以承受 ${TOLERATED} 个停止。`)}:{passed:false,detail:L('Record a prediction before time starts. Use undo to go back.','请在时间开始之前记录预测，可以用撤销退回。')}},
  {id:'survive',label:L('A committed entry survived a leader crash','已提交的日志在主节点崩溃后仍然存在'),check:s=>({passed:s.survived,detail:s.survived?L('A new leader took over in a higher term and still has the entry.','新的主节点在更高的任期接管，并且仍然拥有这条日志。'):!s.done.length?L('Elect a leader and commit an entry first.','先选出主节点并提交一条日志。'):s.crashed?L('Let time pass until a new leader is elected.','推进时间，直到选出新的主节点。'):L('Now crash the leader.','现在让主节点崩溃。')})},
  {id:'stall',label:L('Without a majority nothing is committed','没有多数派就无法提交'),check:s=>({passed:s.stalled,detail:s.stalled?L(`A leader without a majority held an entry for ${WAIT} ticks and could not commit it.`,`一个没有多数派的主节点持有日志 ${WAIT} 刻，仍无法提交。`):s.stuck?L(`${s.stuck.value} is waiting on ${s.stuck.node}. Let ${WAIT} ticks pass.`,`${s.stuck.value} 正在 ${s.stuck.node} 上等待。再推进 ${WAIT} 刻。`):L('Leave the leader with at most one other node, then send it an entry.','让主节点最多只能联系另外一个节点，再向它发送日志。')})},
  {id:'converge',label:L('All logs agree after repair','修复后所有日志一致'),check:s=>{const good=s.faults>0&&s.done.length>=2&&converged(s.c);return {passed:good,detail:good?L(`All five nodes have the same ${s.done.length} committed entries.`,`五个节点拥有相同的 ${s.done.length} 条已提交日志。`):L('After at least one fault and two committed entries: restart every node, join the network and let time pass.','在至少一次故障和两条已提交日志之后：重启所有节点，恢复网络，并推进时间。')};}},
 ],
 describe(a){switch(a.type){
  case 'predict':return L(`Predicted ${a.value}`,`预测 ${a.value} 个`);case 'advance':return L(`Let ${a.ticks} tick${a.ticks===1?'':'s'} pass`,`推进 ${a.ticks} 刻`);case 'send':return L(`Sent an entry to ${a.node}`,`向 ${a.node} 发送一条日志`);
  case 'power':return L(`Switched ${a.node} off or on`,`关闭或重启 ${a.node}`);case 'side':return L(`Moved ${a.node} to the other side of the network`,`把 ${a.node} 移到网络另一侧`);case 'heal':return L('Joined the network again','恢复网络连接');case 'loss':return L(`Set message loss to ${Math.round(a.value*100)}%`,`把丢包率设为 ${Math.round(a.value*100)}%`);}},
};
const KIND:Record<RaftEvent['kind'],[string,string]>={timeout:['election timeout, asks for votes','选举超时，请求投票'],leader:['becomes leader','成为主节点'],commit:['commits','提交'],'step down':['steps down','退位'],crash:['crashes','崩溃'],restart:['restarts','重启'],append:['takes the entry','接收日志']};
export const eventText=(e:RaftEvent):Localized=>L(`${KIND[e.kind][0]}${e.detail?` (${e.detail})`:''}`,`${KIND[e.kind][1]}${e.detail?`（${e.detail.replace(/term (\d+)/,'任期 $1').replace(/, (\d+) votes?/,'，$1 票')}）`:''}`);

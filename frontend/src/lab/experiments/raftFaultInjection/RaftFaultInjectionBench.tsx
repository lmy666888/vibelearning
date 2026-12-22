import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {Network,ring,type NetworkSpec} from '../../../interactive/primitives/Network';
import {leader,majority,type Cluster} from '../../../engines/raft';
import {LOSSES,SIZE,eventText,quorum,raftFaultInjection} from './definition';

const at=ring(['N1','N2','N3','N4','N5'],46);
/** Links with a message in the air carry an arrow and its kind; the others show whether the two nodes can talk. */
export function links(c:Cluster,name:(type:Cluster['wire'][number]['type'],entries:number)=>string):NetworkSpec['edges']{
 const air=new Map<string,NetworkSpec['edges'][number]>();for(const m of c.wire)if(c.group[m.from]===c.group[m.to])air.set(m.from+m.to,{from:m.from,to:m.to,directed:true,state:'hot',label:name(m.type,m.entries?.length??0)});
 return [...c.nodes.flatMap((a,i)=>c.nodes.slice(i+1).flatMap(b=>air.has(a.id+b.id)||air.has(b.id+a.id)?[]:[{from:a.id,to:b.id,state:c.group[a.id]===c.group[b.id]?'normal' as const:'cut' as const}])),...air.values()];
}
export default function RaftFaultInjectionBench(){
 const {say,lang,loc}=useSay(),api=useRun(raftFaultInjection,'raft-fault-injection:main'),s=api.state,{c}=s,go=api.dispatch,lead=leader(c),split=new Set(Object.values(c.group)).size>1;
 const role={leader:say('leader','主节点'),candidate:say('candidate','候选者'),follower:say('follower','从节点')},msg=(t:string,n:number)=>t==='vote?'?say('vote?','求票'):t==='vote'?say('vote','投票'):t==='append'?(n?say('entries','日志'):say('heartbeat','心跳')):say('ack','确认'),width=Math.max(1,...c.nodes.map(n=>n.log.length));
 return <LabBench def={raftFaultInjection} api={api} steps={api.run.actions.slice(0,api.run.cursor).map(raftFaultInjection.describe)}
  lead={{en:'Crash nodes, split the network and lose messages. The five nodes run the Raft algorithm tick by tick; nothing here is scripted.','zh-CN':'让节点崩溃、把网络分开、丢失消息。五个节点逐刻运行 Raft 算法，结果都不是预先编排的。'}}
  apparatus={<><label className="lab-field"><span>{say('Message loss','丢包率')}</span><select value={c.loss} onChange={e=>go({type:'loss',value:Number(e.target.value)})}>{LOSSES.map(x=><option key={x} value={x}>{Math.round(x*100)}%</option>)}</select></label>
   <button disabled={!split} onClick={()=>go({type:'heal'})}>{say('Join the network','恢复网络')}</button>
   <p>{say('Each node waits 20 to 39 ticks without hearing from a leader before it asks for votes. A message takes 2 ticks.','节点在 20 到 39 刻内没有收到主节点的消息，就会请求投票。一条消息需要 2 刻。')}</p>
   <p>{say('Not modelled: snapshots, changes of membership, damaged disks.','未包含：快照、成员变更、磁盘损坏。')}</p></>}
  bench={<><div className="lab-row" role="group" aria-label={say('Time','时间')}>{[1,5,20].map(n=><button key={n} onClick={()=>go({type:'advance',ticks:n})}>{n===1?say('+1 tick','+1 刻'):say(`+${n} ticks`,`+${n} 刻`)}</button>)}</div>
   <Network lang={lang} label={say('Cluster','集群')} spec={{nodes:c.nodes.map(n=>({id:n.id,label:n.id,...at[n.id as keyof typeof at],tone:!n.up?'off':n.role==='leader'?'b':n.role==='candidate'?'c':'a',hot:n.role==='leader',badge:n.up?`${role[n.role]} · ${say('term','任期')} ${n.term}`:say('stopped','已停止')})),edges:links(c,msg)}}/>
   <div className="lab-table-wrap" style={{maxHeight:'none'}} tabIndex={0} role="region" aria-label={say('Logs and controls','日志与操作')}><table className="lab-table"><caption>{say('Logs: value and term; ✓ = this node knows it is committed','日志：值与任期；✓ 表示该节点知道它已提交')}</caption><thead><tr><th scope="col">{say('Node','节点')}</th>{Array.from({length:width},(_,i)=><th key={i} scope="col">{i+1}</th>)}<th scope="col">{say('Actions','操作')}</th></tr></thead>
    <tbody>{c.nodes.map(n=><tr key={n.id}><th scope="row">{n.id}{split?` · ${c.group[n.id]===c.group.N1?'A':'B'}`:''}</th>{Array.from({length:width},(_,i)=><td key={i}>{n.log[i]?`${n.log[i].value}·${n.log[i].term}${i<n.commit?' ✓':''}`:''}</td>)}
     <td><div className="lab-row"><button aria-label={say(`Send an entry to ${n.id}`,`向 ${n.id} 发送日志`)} onClick={()=>go({type:'send',node:n.id})}>{say('Send','发送')}</button><button aria-label={n.up?say(`Crash ${n.id}`,`让 ${n.id} 崩溃`):say(`Restart ${n.id}`,`重启 ${n.id}`)} onClick={()=>go({type:'power',node:n.id})}>{n.up?say('Crash','崩溃'):say('Restart','重启')}</button><button aria-label={say(`Move ${n.id} to the other side`,`把 ${n.id} 移到另一侧`)} onClick={()=>go({type:'side',node:n.id})}>{say('Other side','换侧')}</button></div></td></tr>)}</tbody></table></div></>}
  instruments={<>{[[say('Time (ticks)','时间（刻）'),c.t],[say('Leader','主节点'),lead?`${lead.id} · ${say('term','任期')} ${lead.term}`:'—'],[say('Committed entries','已提交条目'),s.done.length]].map(([k,v])=><div className="lab-readout" key={k}><span>{k}</span><output>{v}</output></div>)}
   <p role="status">{quorum(c)?say(`Some side has a majority (${majority(c)} of ${SIZE}).`,`有一侧拥有多数派（${SIZE} 个中的 ${majority(c)} 个）。`):say('No side has a majority: nothing can be committed.','没有任何一侧拥有多数派：无法提交。')}</p></>}
  notebook={{
   hypothesisPrompt:{en:'Five nodes run Raft. How many of them can be stopped while new entries are still committed?','zh-CN':'五个节点运行 Raft。最多停止几个节点，仍能提交新的日志？'},hypothesisDone:s.prediction!==null,
   hypothesisControl:<div className="lab-row" role="group" aria-label={say('Prediction','预测')}>{[0,1,2,3,4].map(n=><button key={n} aria-pressed={s.prediction===n} onClick={()=>go({type:'predict',value:n})}>{n}</button>)}</div>,
   table:{caption:say('Events, latest first','事件（最新的在前）'),columns:[say('Tick','时刻'),say('Node','节点'),say('Event','事件')],rows:[...c.events].reverse().map(e=>[e.t,e.node,loc(eventText(e))])},
   results:[{label:say('Entries sent','已发送'),value:String(s.sent)},{label:say('Committed','已提交'),value:s.done.map(e=>e.value).join(', ')||'—'}],
  }}/>;
}

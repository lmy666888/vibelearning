import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../../contentFactory/checks';
import {leader,majority} from '../../../engines/raft';
import {act,evaluateChecks,startRun,undo,type Run} from '../../engine/core';
import {SIZE,TOLERATED,converged,eventText,raftFaultInjection as def,type RaftAction,type RaftState} from './definition';

type R=Run<RaftState,RaftAction>;
const go=(r:R,...as:RaftAction[])=>as.reduce((x,a)=>{const n=act(def,x,a);expect(n.error,JSON.stringify(a)).toBeNull();return n.run;},r),wait=(ticks:number):RaftAction=>({type:'advance',ticks});
const until=(r:R,ok:(s:RaftState)=>boolean)=>{for(let i=0;i<60&&!ok(r.state);i++)r=go(r,wait(10));expect(ok(r.state)).toBe(true);return r;},send=(r:R)=>go(r,{type:'send',node:leader(r.state.c)!.id});
const others=(r:R)=>r.state.c.nodes.map(n=>n.id).filter(i=>i!==leader(r.state.c)!.id);
describe('raft-fault-injection',()=>{
 it('has a complete, repeatable definition in both languages',()=>{expect(experimentProblems(def)).toEqual([]);});
 it('for many seeds, the intended run passes every check',()=>{for(let seed=1;seed<=20;seed++){
  let r:R=go(startRun(def,seed),{type:'predict',value:2});expect(evaluateChecks(def,r.state).map(c=>c.passed)).toEqual([true,false,false,false]);
  r=until(r,s=>!!leader(s.c));r=until(send(r),s=>s.done.length===1);const first=leader(r.state.c)!.id;
  r=until(go(r,{type:'power',node:first}),s=>s.survived);r=go(r,{type:'power',node:first},wait(20));r=until(r,s=>!!leader(s.c));
  const old=leader(r.state.c)!.id,[friend]=others(r),far=others(r).slice(1);r=[...far].reduce((x,n)=>go(x,{type:'side',node:n}),r);r=go(r,{type:'send',node:old});r=until(r,s=>s.stalled);
  r=until(r,s=>far.includes(leader(s.c)?.id??''));r=until(send(r),s=>s.done.length===2);expect(friend).not.toBe(old);
  r=until(go(r,{type:'heal'}),s=>converged(s.c));expect(evaluateChecks(def,r.state).every(c=>c.passed)).toBe(true);expect(r.state.done.map(e=>e.value)).toEqual(['v1','v3']);}});
 it('commits with TOLERATED nodes stopped and not with one more',()=>{expect(TOLERATED).toBe(2);for(const stopped of [TOLERATED,TOLERATED+1]){let r:R=until(startRun(def,4),s=>!!leader(s.c));for(const n of others(r).slice(0,stopped))r=go(r,{type:'power',node:n});r=go(send(r),wait(100),wait(100));expect(r.state.done.length).toBe(stopped<=SIZE-majority(r.state.c)?1:0);}});
 it('explains refusals, and undo restores the exact state',()=>{const r=startRun(def,1);expect(act(def,r,{type:'send',node:'N1'}).error?.code).toBe('not_leader');expect(act(def,r,{type:'send',node:'N9'}).error?.code).toBe('bad_node');expect(act(def,r,{type:'loss',value:.5}).error?.code).toBe('bad_loss');expect(act(def,r,{type:'advance',ticks:1000}).error?.code).toBe('bad_time');expect(act(def,go(r,{type:'power',node:'N1'}),{type:'send',node:'N1'}).error?.code).toBe('node_down');
  const a=go(r,wait(50));expect(undo(def,go(a,wait(20))).state).toEqual(a.state);expect(evaluateChecks(def,go(r,wait(1),{type:'predict',value:2}).state)[0].passed).toBe(false);});
 it('moving nodes makes two sides, also when N1 moves',()=>{const g=(as:RaftAction[])=>{const c=go(startRun(def,1),...as).state.c;return c.nodes.filter(n=>c.group[n.id]===c.group.N1).map(n=>n.id).join('');};const side=(node:string):RaftAction=>({type:'side',node});expect(g([side('N4'),side('N5')])).toBe('N1N2N3');expect(g([side('N4'),side('N5'),side('N1')])).toBe('N1N4N5');expect(g([side('N4'),side('N4')])).toBe('N1N2N3N4N5');});
 it('event texts are translated',()=>{expect(eventText({t:1,node:'N1',kind:'leader',detail:'term 2, 3 votes'})).toEqual({en:'becomes leader (term 2, 3 votes)','zh-CN':'成为主节点（任期 2，3 票）'});});
});

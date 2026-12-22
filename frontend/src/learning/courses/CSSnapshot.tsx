import {useEffect} from 'react';
import {useStore} from 'zustand';
import {useLocale} from '../../i18n/core';
import {baseContext,twinContext,validateContext} from '../../learningContext/context';
import type {PlaybackStore} from '../../cs/playback/store';
import type {TwinTrace} from '../../computerTwin/engine';
import type {TwinStore} from '../../computerTwin/store';
import {L,numericItem} from './contracts';
import {useCourseSnapshot} from './bridge';
export function AlgorithmCourseSnapshot({store}:{store:PlaybackStore}){
 const s=useStore(store),locale=useLocale(),zh=locale==='zh-CN',t=s.trace,id=t.algorithmId,rs=t.result,empty=rs.length===0;
 const context=validateContext({...baseContext(id,locale,{algorithmId:id,stepIndex:s.stepIndex,nodeCount:t.input.values.filter(x=>x!==null).length}),snapshotId:`${t.traceId}:${s.stepIndex}`,stepIndex:s.stepIndex});
 const prefix=zh?`输入 ${JSON.stringify(t.input)}。`:`Input ${JSON.stringify(t.input)}. `;
 const first=empty?0:rs[0],last=empty?0:rs.at(-1)!;
 const prediction=numericItem(`${id}:prediction:v1`,L(prefix+(empty?(zh?'输出元素数量？':'Output count?'):id==='min-heap'?(zh?'建堆后的最小根值？':'Minimum root after heapify?'):(zh?'最终输出的首个值？':'First final output value?')),prefix+(empty?'输出数量？':id==='min-heap'?'最小根值？':'首个最终输出值？')),first);
 const answer=id==='min-heap'?(rs.length<2?-1:Math.floor((rs.length-2)/2)):last;
 const practice=numericItem(`${id}:practice:v1`,L(prefix+(id==='min-heap'?(zh?'最后数组单元的父索引？无父节点填−1。':'Parent index of last array cell? −1 if none.'):(empty?(zh?'输出元素数量？':'Output count?'):(zh?'最终输出的末值？':'Last final output value?'))),prefix+(id==='min-heap'?'末单元父索引；无父节点填−1。':'末个输出值；空输出填0。')),answer);
 const active=useCourseSnapshot({version:1,running:s.status==='playing',context,explorationKey:JSON.stringify([t.input,s.stepIndex]),...(id==='reverse-linked-list'?{checkpoint:{values:t.input.values,step:s.stepIndex},restoreCheckpoint:(cp:Record<string,unknown>)=>{store.getState().load('reverse-linked-list',{kind:'list',values:cp.values as number[]});store.getState().seek(cp.step as number);}}:{}),prediction,practice});
 useEffect(()=>{if(!active)store.getState().pause();},[active,store]);return null;
}
export function twinCourseItems(t:TwinTrace,locale:'en'|'zh-CN'){const zh=locale==='zh-CN',id=t.algorithm,a=t.input,empty=!a.length;
 let pred=0,practice=0,prompt='',exercise='';
 if(id==='quick-sort'){pred=a.at(-1)??0;practice=empty?0:a.slice(0,-1).filter(x=>x<=pred).length;prompt=zh?'第一次分区的基准值？':'First partition pivot value?';exercise=zh?'第一次分区后基准索引？':'Pivot index after first partition?';}
 else if(id==='heap-sort'){pred=empty?0:Math.max(...a);practice=empty?0:Math.min(...a);prompt=zh?'最大堆根值？':'Max-heap root value?';exercise=zh?'排序结果首值？':'First sorted result value?';}
 else if(id==='binary-search'){pred=empty?-1:Math.floor((a.length-1)/2);practice=t.searchResult??-1;prompt=zh?'首次中点索引？空数组填−1。':'First midpoint index? −1 for empty input.';exercise=zh?'实际返回的查找索引？未找到填−1。':'Returned search index? −1 when absent.';}
 else if(id==='bst'){pred=a[0]??0;practice=a.includes(t.target)?1:0;prompt=zh?'首个根键值？':'First root key?';exercise=zh?'目标存在填1，否则0。':'Enter 1 if target exists, otherwise 0.';}
 else {pred=((t.target%17)+17)%17;practice=t.steps.filter(x=>x.operation==='collision').length;prompt=zh?'目标的初始哈希槽位？':'Initial hash slot of target?';exercise=zh?'插入期间的碰撞探测次数？':'Number of collision steps during insertion?';}
 if(empty&&['quick-sort','heap-sort','bst'].includes(id)){pred=0;prompt=zh?'空输入元素数量？':'Empty input count?';}
 if(id==='quick-sort'&&a.length<2){pred=a.length;practice=0;prompt=zh?'输入元素数量？':'Input element count?';exercise=zh?'此输入实际执行几次分区？':'How many actual partition operations occur for this input?';}
 if(id==='heap-sort'&&empty){practice=0;exercise=zh?'空输入的排序输出数量？':'Sorted output count for empty input?';}
 const prefix=`${zh?'输入':'Input'} [${a}], target=${t.target}. `;
 return {prediction:numericItem(`${id}:prediction:v1`,L(prefix+prompt,prefix+prompt),pred),practice:numericItem(`${id}:practice:v1`,L(prefix+exercise,prefix+exercise),practice)};
}
export function TwinCourseSnapshot({store}:{store:TwinStore}){
 const s=useStore(store),locale=useLocale(),t=s.trace,context=twinContext(s,locale),items=twinCourseItems(t,locale);
 const active=useCourseSnapshot({version:1,running:s.playing,context,explorationKey:JSON.stringify([t.input,t.target,s.index,s.component,s.flow]),...items});
 useEffect(()=>{if(!active)store.getState().pause();},[active,store]);return null;
}

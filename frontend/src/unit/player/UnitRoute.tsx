import {useEffect,useState} from 'react';
import {useStore} from 'zustand';
import {useSearchParams} from 'react-router';
import {accountStore} from '../../account/state';
import {scopeOf} from '../../learningTime/runtime';
import {useSay} from '../../pages/ui';
import {unitLoaders} from '../units';
import type {UnitModule} from './types';
import UnitPlayer from './UnitPlayer';

/** One unit, one page. A learner who signs in or out gets their own place in it, never a mixed one. */
export default function UnitRoute({id}:{id:string}){
 const {say}=useSay(),[params]=useSearchParams(),scope=scopeOf(useStore(accountStore,s=>s.account)),[module,setModule]=useState<UnitModule|null>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{let live=true;setModule(null);setFailed(false);unitLoaders[id]().then(m=>{if(live)setModule(m);},()=>{if(live)setFailed(true);});return()=>{live=false;};},[id]);
 if(failed)throw new TypeError('unit module failed to load');
 return module&&module.unit.id===id?<UnitPlayer key={`${scope}:${id}`} module={module} scope={scope} review={params.get('review')==='1'}/>:<div className="m6-loading"><p role="status">{say('Loading…','正在加载…')}</p></div>;
}

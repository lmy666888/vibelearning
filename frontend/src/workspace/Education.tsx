import {t,l,useLocale,errorText} from '../i18n/index';
import {useStore} from 'zustand';
import content from '../../../shared/education.json' with {type:'json'};
import {useLanguageStore} from '../stores/languageStore';
export function Education({id}:{id:string}){useLocale();const language=useLanguageStore(s=>s.language),data=(content as Record<string,Record<string,Record<string,string>>>)[id][language];const labels=['Overview','Scientific background','Learning objectives','Key equations','Initial setup','Instructions','Observation prompts','Expected behavior','Common misconceptions','AI question'];
 return <section className="lab-education"><h2>{language==='zh-CN'?t("physics:experiment_learning_guide"):t("physics:experiment_learning_guide")}</h2><div>{Object.entries(data).map(([key,value],i)=><details key={key} open={i===0}><summary>{l(labels[i])}</summary><p>{value}</p></details>)}</div></section>;}
